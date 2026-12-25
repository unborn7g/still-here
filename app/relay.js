// The relay for phones on the same Wi-Fi. The hosted one (relay/worker.js) does the same job for everyone else.
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { WebSocketServer } from 'ws';
import { HEADERS, ID, Room, isMinute, newId } from '../src/room.js';

// Browsers hide a computer's address on the network behind a made-up name (abc.local). Many phones and hotspots can't look such a
// name up, and then the two sides never find each other and there's no video. This relay knows both addresses, so it puts them back.
// They only ever pass between the two people on the call, who are on the same network already.
const HIDDEN = /[0-9a-f-]{36}\.local\b/gi;
export const lan = () => Object.entries(os.networkInterfaces()).flatMap(([n, l]) => (l ?? []).map((i) => ({ ...i, n }))).filter((i) => i.family === 'IPv4' && !i.internal && !i.address.startsWith('169.254') && !/virtual|vethernet|vmware|wsl|loopback/i.test(i.n))[0]?.address;
export function reveal(text, address) {
  const ip = (address ?? '').replace(/^::ffff:/, ''), real = !ip || ip === '::1' || ip.startsWith('127.') ? lan() : ip;
  return real && text.startsWith('{') && text.includes('.local') ? text.replace(HIDDEN, real) : text;
}

export function relay({ files, folder, port }) {
  const rooms = new Map(), store = path.join(folder, 'minutes');
  const server = http.createServer((req, res) => {
    const { pathname } = new URL(req.url, 'http://x'), [, kind, id] = pathname.split('/');
    const reply = (code, body = '', type = 'text/plain; charset=utf-8', extra = {}) => { res.writeHead(code, { ...HEADERS, 'content-type': type, ...extra }); res.end(body); };
    if (kind === 'minute') {
      const at = id && ID.test(id) ? path.join(store, id) : null;
      if (req.method === 'POST' && !id) {
        const parts = []; let size = 0;
        req.on('data', (d) => { size += d.length; if (size > 400_000) req.destroy(); else parts.push(d); });
        req.on('end', () => {
          const bytes = Buffer.concat(parts); if (!isMinute(bytes)) return reply(400, 'not a minute');
          const name = newId(), key = newId(20); fs.mkdirSync(store, { recursive: true });
          fs.writeFileSync(path.join(store, name), bytes); fs.writeFileSync(path.join(store, `${name}.key`), key);
          reply(201, JSON.stringify({ id: name, key }), 'application/json');
        });
        return;
      }
      if (!at || !fs.existsSync(at)) return reply(404, 'gone');
      if (req.method === 'GET') return reply(200, fs.readFileSync(at), 'application/octet-stream', { 'cache-control': 'no-store' });
      if (req.method === 'DELETE') {
        if (req.headers['x-key'] !== fs.readFileSync(`${at}.key`, 'utf8')) return reply(403, 'wrong key');
        fs.rmSync(at); fs.rmSync(`${at}.key`); return reply(204);
      }
      return reply(405);
    }
    if (req.method !== 'GET') return reply(405);
    const page = pathname === '/' || ((kind === 'c' || kind === 'm') && ID.test(id ?? ''));
    const file = files[page ? 'index.html' : pathname.slice(1)];
    return file ? reply(200, file.body, file.type, { 'cache-control': 'no-cache' }) : reply(404, 'not here');
  });
  const sockets = new WebSocketServer({ noServer: true, maxPayload: 16384 });
  server.on('upgrade', (req, socket, head) => {
    const url = new URL(req.url, 'http://x'), id = url.searchParams.get('room') ?? '';
    if (url.pathname !== '/line' || !ID.test(id)) return socket.destroy();
    sockets.handleUpgrade(req, socket, head, (ws) => {
      const room = rooms.get(id) ?? new Room(); rooms.set(id, room);
      const phone = url.searchParams.get('as') === 'phone', { localAddress, remoteAddress } = socket;
      const side = { send: (d) => ws.readyState === 1 && ws.send(phone && typeof d === 'string' ? reveal(d, localAddress) : d), close: (c, r) => ws.close(c, r) };
      ws.on('message', (data, binary) => room.message(side, binary ? new Uint8Array(data) : phone ? reveal(data.toString(), remoteAddress) : data.toString()));
      ws.on('close', () => { room.leave(side); if (room.empty) setTimeout(() => { if (room.empty && rooms.get(id) === room) rooms.delete(id); }, 600_000).unref(); });
      ws.on('error', () => ws.terminate());
      room.enter(side, { as: url.searchParams.get('as'), key: url.searchParams.get('key') });
    });
  });
  return new Promise((ok, no) => { server.on('error', no); server.listen(port, () => ok(server)); });
}
