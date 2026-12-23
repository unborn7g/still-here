// The hosted relay, on Cloudflare. It passes a call's messages along and keeps none of them.
// The only thing it stores is a minute someone chose to keep, until they delete it.
import { DurableObject } from 'cloudflare:workers';
import { HEADERS, ID, Room, isMinute, newId } from '../src/room.js';

export class Call extends DurableObject {
  room = new Room();
  async fetch(request) {
    const url = new URL(request.url), [mine, theirs] = Object.values(new WebSocketPair());
    theirs.accept(); theirs.binaryType = 'arraybuffer';
    const side = { send: (d) => { try { theirs.send(d); } catch { /* already closing */ } }, close: (c, r) => { try { theirs.close(c, r); } catch { /* already closed */ } } };
    theirs.addEventListener('message', ({ data }) => this.room.message(side, typeof data === 'string' ? data : new Uint8Array(data)));
    const gone = () => this.room.leave(side);
    theirs.addEventListener('close', () => { gone(); side.close(1000, 'bye'); }); theirs.addEventListener('error', gone);
    this.room.enter(side, { as: url.searchParams.get('as'), key: url.searchParams.get('key') });
    return new Response(null, { status: 101, webSocket: mine });
  }
}

export class Minute extends DurableObject {
  async save(bytes, key) { await this.ctx.storage.put({ bytes, key }); }
  async read() { return this.ctx.storage.get('bytes'); }
  async forget(key) { const real = await this.ctx.storage.get('key'); if (!real) return 404; if (real !== key) return 403; await this.ctx.storage.deleteAll(); return 204; }
}

const reply = (status, body = null, type = 'text/plain; charset=utf-8') => new Response(body, { status, headers: { ...HEADERS, 'content-type': type, 'cache-control': 'no-store' } });

export default {
  async fetch(request, env) {
    const url = new URL(request.url), [, kind, id = ''] = url.pathname.split('/');
    if (url.pathname === '/line') {
      const room = url.searchParams.get('room') ?? '';
      if (!ID.test(room) || request.headers.get('upgrade') !== 'websocket') return reply(400, 'not a call');
      return env.CALL.get(env.CALL.idFromName(room)).fetch(request);
    }
    if (kind === 'minute') {
      if (request.method === 'POST' && !id) {
        if (Number(request.headers.get('content-length') ?? 1e9) > 400_000) return reply(413, 'too big');
        const bytes = new Uint8Array(await request.arrayBuffer()); if (!isMinute(bytes)) return reply(400, 'not a minute');
        const name = newId(), key = newId(20); await env.MINUTE.get(env.MINUTE.idFromName(name)).save(bytes, key);
        return reply(201, JSON.stringify({ id: name, key }), 'application/json');
      }
      if (!ID.test(id)) return reply(404, 'gone');
      const one = env.MINUTE.get(env.MINUTE.idFromName(id));
      if (request.method === 'GET') { const bytes = await one.read(); return bytes ? reply(200, bytes, 'application/octet-stream') : reply(404, 'gone'); }
      if (request.method === 'DELETE') return reply(await one.forget(request.headers.get('x-key')));
      return reply(405);
    }
    if (request.method !== 'GET' && request.method !== 'HEAD') return reply(405);
    if ((kind === 'c' || kind === 'm') && ID.test(id)) url.pathname = '/';
    const page = await env.SITE.fetch(new Request(url, { method: request.method, headers: request.headers })), out = new Response(page.body, page);
    for (const [k, v] of Object.entries(HEADERS)) if (k !== 'x-robots-tag' || kind) out.headers.set(k, v);
    if (kind === 'face') out.headers.set('cache-control', 'public, max-age=604800');         // the face tracker is big: fetch it once
    if (!(out.headers.get('content-type') ?? '').includes('text/html')) return out;
    return new HTMLRewriter().on('meta[property="og:image"]', { element: (e) => { e.setAttribute('content', `${new URL(request.url).origin}/card.png`); } }).transform(out);       // chat apps want the whole address
  },
};
