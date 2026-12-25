// The laptop side. This program reads the camera through Presage and holds the line to the phone.
// The window you see is a page served to this computer only.
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { WebSocketServer } from 'ws';
import { ACK, BUNDLE, Line, THEIRS, ackFor, readAck } from '../src/line.js';
import { pack } from '../src/recording.js';
import { newId } from '../src/room.js';
import { FILM, FILMED } from '../src/film.js';
import { ACROSS, PHOTO } from '../src/portrait.js';
import { shrink } from './picture.js';
import { relay } from './relay.js';
import { startPretend } from './pretend.js';
import files from 'pages';                          // the built pages, put in by scripts/build.js

const PORT = Number(process.env.STILL_HERE_PORT) || 4310, NEAR = PORT + 1, folder = process.cwd();
const PRETEND = process.argv.includes('--practice'), IDLE = 10 * 60_000;
const settingsAt = path.join(folder, 'still-here-settings.json');
let settings = { name: '', look: { hair: 'short', skin: 1, glasses: false, beard: false }, relay: '', video: true, photo: true, minutes: [] };
try { settings = { ...settings, ...JSON.parse(fs.readFileSync(settingsAt, 'utf8')) }; } catch { /* first time */ }
const save = () => fs.writeFileSync(settingsAt, JSON.stringify(settings, null, 2));

function key() {
  if (settings.key || process.env.PRESAGE_API_KEY) return settings.key || process.env.PRESAGE_API_KEY;
  try { const k = fs.readFileSync(path.join(folder, 'renderer.js'), 'utf8').match(/^\s*const API_KEY\s*=\s*['"`]([^'"`]*)['"`]/m)?.[1]?.trim(); return k && k !== 'YOUR_API_KEY_HERE' ? k : ''; } catch { return ''; }
}
// People paste addresses in all shapes. Keep the part that matters.
function address(text) {
  const t = text.trim(); if (!t) return '';
  try { const u = new URL(/^https?:\/\//i.test(t) ? t : `https://${t}`); if (!u.hostname.includes('.') && u.hostname !== 'localhost') throw 0; return u.origin; } catch { throw new Error('That doesn\'t look like a web address.'); }
}
const lan = () => Object.entries(os.networkInterfaces()).flatMap(([n, l]) => (l ?? []).map((i) => ({ ...i, n }))).filter((i) => i.family === 'IPv4' && !i.internal && !i.address.startsWith('169.254') && !/virtual|vethernet|vmware|wsl|loopback/i.test(i.n))[0]?.address;
const hosted = () => (process.env.STILL_HERE_RELAY ?? settings.relay ?? '').replace(/\/+$/, '');
const base = () => hosted() || `http://127.0.0.1:${NEAR}`;

let stage = 'setup', camera = null, t0 = 0, hint = '', trouble = '', detail = '', startedAt = 0, aloneSince = 0;
let ws = null, room = '', secret = '', session = '', phone = { here: false, answered: false }, them = '', phoneAt = 0, owed = null, owedAt = 0, ackAt = 0, tries = 0, relayOk = false, relayProblem = '';
let line = null, kept = [], muted = false, heartHidden = false, page = null, lastKept = null, snapped = false, gotAt = 0, pictureAt = 0;
const clock = () => Date.now() - t0;

function newLine() {
  const l = new Line((bundle) => {
    page?.send(bundle);                                         // the laptop shows the very same bytes the phone gets
    if (phone.answered && ws?.readyState === 1) ws.send(bundle);
  });
  l.crowded = () => page?.send(JSON.stringify({ type: 'crowded' }));
  l.now = clock(); l.sender.heartHidden = heartHidden; l.cap = line?.cap ?? Infinity; return l;
}
// The first time each thing works, the black window says so. It helps when something doesn't.
let firsts = new Set();
function first(what, more = '') { if (firsts.has(what)) return; firsts.add(what); console.log(`  ${String(Math.round((Date.now() - startedAt) / 1000)).padStart(3)} s  ${what}${more}`); }
function event(e) {
  if (!line || e.t < 0) return;
  if (e.kind === 'face') first('your face is being read'); else if (e.kind === 'breath' && e.steady) first('your breathing is steady enough to show'); else if (e.kind === 'beat') first('your heartbeat is being read');
  line.take(e);
  if (e.kind === 'beat' && heartHidden) return;
  kept.push(e); const oldest = clock() - 62_000;
  if (kept.length > 400 && kept[200].t < oldest) kept = kept.filter((k) => k.t >= oldest || (k.kind === 'status' && k.t >= oldest - 600_000));
}

async function start() {
  if (camera || stage !== 'setup') return;
  if (!PRETEND && !key()) { trouble = 'Add your Presage key first.'; return tell(); }
  t0 = startedAt = aloneSince = Date.now(); trouble = detail = hint = ''; kept = []; snapped = false; firsts = new Set(); stage = 'starting'; console.log(PRETEND ? 'Practice started.' : 'Camera started.'); session = newId();
  room ||= newId(); secret ||= newId(20); line = null; line = newLine(); page?.send(JSON.stringify({ type: 'session', session }));
  const on = {
    event,
    status(name) { if (name === 'Running' && stage === 'starting') { stage = 'on'; first('Presage is running'); } tell(); },
    hint(text) { hint = text; },
    picture(buf, w, h, stride, format) {                // to our own window, at most 24 a second, and never in a queue
      first('the camera picture is arriving', `: ${w} x ${h}, format ${format}${format in [0, 1, 2, 3] ? '' : ', which I can\'t show as video'}`);
      const now = Date.now(); if (!(settings.video || (settings.photo && !snapped)) || !page || page.waiting() > 1e6 || now - pictureAt < 38) return;
      const small = shrink(buf, w, h, stride, format); if (small) { pictureAt = now; page.send(small); }
    },
    error(text, more) { stop(text, more); },
  };
  tell();
  try { camera = PRETEND ? startPretend({ t0, on }) : (await import('./presage.js')).startCamera({ apiKey: key(), t0, on }); }
  catch (err) { return stop('The camera didn\'t start.', String(err.message).replaceAll(key() || '\0', '[key]')); }
  connect(); tell();
}
async function stop(text = '', more = '') {
  const c = camera; camera = null; stage = 'setup'; trouble = text; detail = more; hint = '';
  if (text) console.log(`${text}\n  ${more}`);
  if (ws?.readyState === 1) ws.send(JSON.stringify({ type: 'bye' }));
  const old = ws; ws = null; setTimeout(() => old?.close(), 300); phone = { here: false, answered: false }; relayOk = false;
  room = secret = them = ''; owed = null; tell(); await c?.stop();
}

function connect() {
  if (!camera) return;
  const me = ws = new WebSocket(`${base().replace(/^http/, 'ws')}/line?room=${room}&as=caller&key=${secret}`);
  me.binaryType = 'arraybuffer';
  me.onopen = () => { tries = 0; relayOk = true; relayProblem = ''; gotAt = Date.now(); hello(); tell(); };
  me.onmessage = ({ data }) => {
    if (me !== ws) return; gotAt = Date.now();
    if (typeof data !== 'string') {
      const b = new Uint8Array(data);
      if (!phone.answered) return; phoneAt = gotAt;
      if (b[0] === ACK && b.length === 4) { line.now = clock(); line.ack(...readAck(b)); }
      else if (b[0] === FILM || b[0] === FILMED || b[0] === PHOTO) page?.send(b);
      else if (b[0] === BUNDLE && b.length >= 3) { owed = (b[1] << 8) | b[2]; owedAt = Date.now(); const copy = b.slice(); copy[0] = THEIRS; page?.send(copy); }
      return;
    }
    if (data === 'pong') return;
    let m; try { m = JSON.parse(data); } catch { return; }
    if (m.type === 'phone') { phone.here = m.here; if (!m.here) { phone.answered = phone.video = false; line.leave(); } }
    else if (m.type === 'answer') { first('they answered'); const back = phone.incall && phone.me?.session === m.me?.session; phoneAt = gotAt; owed = null;
      phone = { here: true, answered: true, incall: true, video: false, me: m.me ?? null, since: phone.since ?? Date.now() }; line.now = clock(); line.join(); page?.send(JSON.stringify({ type: 'answered', back })); }
    else if (m.type === 'me') { if (phone.incall) phone.me = m; phoneAt = gotAt; }
    else if (m.type === 'rtc' && m.way === 'up') { if (phone.answered) page?.send(JSON.stringify(m)); return; }
    else if (m.type === 'rtc') { if ('seeing' in m) { phone.video = !!m.seeing; if (phone.video) { line.sharing = true; first('your video is reaching them'); } } page?.send(JSON.stringify(m)); if (!('seeing' in m)) return; }
    else if (m.type === 'hung') { phone = { here: phone.here, answered: false }; line.leave(); page?.send(JSON.stringify({ type: 'hung' })); }
    tell();
  };
  me.onerror = () => { relayProblem = hosted() ? 'Can\'t reach the relay. Trying again.' : 'The link isn\'t ready. Trying again.'; };
  me.onclose = () => { if (me !== ws) return; relayOk = false; phone.here = phone.answered = phone.video = false; line?.leave(); tell(); if (camera) setTimeout(connect, Math.min(8000, 500 * 1.7 ** tries++)); };
}
const hello = () => { if (ws?.readyState === 1) ws.send(JSON.stringify({ type: 'hello', name: settings.name || 'Someone', look: settings.look, photo: settings.photo, video: settings.video && !PRETEND, session, madeUp: PRETEND })); };

// The dots come from the window, and only when the person ticked the box. Anything that isn't dots is refused: a photo can't get in.
function dotsFrom(text) {
  if (!text || PRETEND) return null; const b = new Uint8Array(Buffer.from(String(text), 'base64')); if (b[0] !== 1 || b[1] !== ACROSS || b.length > 40_000) throw new Error('The dots didn\'t save. Try again.'); return b;
}
async function keep({ voice = true, dots = null } = {}) {
  const now = clock(), from = Math.max(0, now - 60_000), here = kept.filter((e) => e.kind === 'status' && e.t <= from).at(-1)?.present ?? false;
  const length = now - from; if (length < 10_000) throw new Error('Talk for at least 10 seconds first.');
  const list = [{ kind: 'status', t: 0, present: here }, ...kept.filter((e) => e.t > from).map((e) => ({ ...e, t: e.t - from }))].sort((a, b) => a.t - b.t);
  const d = new Date(), day = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const file = pack({ name: settings.name || 'Someone', look: settings.look, madeUp: PRETEND, madeAt: day, length, voice, dots: dotsFrom(dots) }, list);
  const r = await fetch(`${base()}/minute`, { method: 'POST', body: file, signal: AbortSignal.timeout(20_000) });
  if (!r.ok) throw new Error('The minute didn\'t save. Check the internet and try again.');
  const { id, key: k } = await r.json();
  settings.minutes.unshift({ id, key: k, base: hosted(), at: Date.now(), size: file.length }); save();
  lastKept = id;
}
async function forget(id) {
  const m = settings.minutes.find((x) => x.id === id); if (!m) return;
  const r = await fetch(`${m.base || `http://127.0.0.1:${NEAR}`}/minute/${id}`, { method: 'DELETE', headers: { 'x-key': m.key }, signal: AbortSignal.timeout(15_000) });
  if (!r.ok && r.status !== 404) throw new Error('It wasn\'t deleted. Check the internet and try again.');
  settings.minutes = settings.minutes.filter((x) => x !== m); save();
}

const linkBase = () => hosted() || `http://${lan() ?? 'localhost'}:${NEAR}`;
function state() {
  return {
    type: 'state', stage, hint, trouble, detail, them, quiet: phone.incall ? Date.now() - phoneAt : 0, practice: PRETEND, hasKey: PRETEND || !!key(), name: settings.name, look: settings.look,
    link: camera ? `${linkBase()}/c/${room}` : '', hosted: !!hosted(), relay: settings.relay, relayOk, relayProblem, phone, muted, heartHidden, video: settings.video && !PRETEND, photo: settings.photo,
    waited: camera ? Math.round((Date.now() - startedAt) / 1000) : 0,
    net: line && phone.answered ? { level: line.level, kbps: line.speed, using: line.using, sent: line.sentBytes, late: Math.round(line.backlog()) } : null,
    cap: line && line.cap !== Infinity ? line.cap : null,
    minutes: settings.minutes.map(({ id, at, base: b }) => ({ id, at, link: `${b || `http://${lan() ?? 'localhost'}:${NEAR}`}/m/${id}` })), lastKept,
  };
}
const tell = () => page?.send(JSON.stringify(state()));

async function order(m) {
  if (m.do === 'setup') {
    if (typeof m.name === 'string') settings.name = m.name.trim().slice(0, 24);
    if (m.look) settings.look = { hair: String(m.look.hair), skin: Number(m.look.skin) || 0, glasses: !!m.look.glasses, beard: !!m.look.beard };
    if (typeof m.photo === 'boolean') settings.photo = m.photo;
    if (m.key) settings.key = String(m.key).trim();
    if (typeof m.relay === 'string') settings.relay = address(m.relay);
    save(); hello();
  } else if (m.do === 'them') them = String(m.name).trim().slice(0, 24);
  else if (m.do === 'start') await start();
  else if (m.do === 'stop') await stop();
  else if (m.do === 'mute') muted = !!m.on;
  else if (m.do === 'hideHeart') { heartHidden = !!m.on; if (line) { line.sender.heartHidden = heartHidden; line.sender.beats = []; line.sender.hurry = true; } if (heartHidden) kept = kept.filter((e) => e.kind !== 'beat'); }
  else if (m.do === 'video') { settings.video = !!m.on; save(); hello(); }
  else if (m.do === 'snapped') snapped = !!m.on;          // with the video off, the window needs the camera only until the one small picture is taken
  else if (m.do === 'rtc') { if (!m.message.way && 'picture' in m.message) line.sharing = !!m.message.picture; if (ws?.readyState === 1 && phone.answered) ws.send(JSON.stringify({ ...m.message, type: 'rtc' })); return; }
  else if (m.do === 'cap' && line) line.cap = m.kbps === null ? Infinity : Number(m.kbps);
  else if (m.do === 'keep') await keep({ voice: m.voice !== false, dots: m.dots });
  else if (m.do === 'forget') await forget(m.id);
  tell();
}

setInterval(() => {
  if (line && camera) line.tick(clock());
  if (owed !== null && Date.now() - ackAt >= 240 && ws?.readyState === 1) { ws.send(ackFor(owed, Date.now() - owedAt)); owed = null; ackAt = Date.now(); }       // tells the phone what got here
}, 30);
setInterval(() => {
  tell();
  if (!camera) return;
  if (phone.answered) aloneSince = Date.now();
  else if (Date.now() - aloneSince > IDLE) stop('Stopped after 10 minutes with nobody on the call, to save your Presage credits.');
  if (ws?.readyState === 1) { if (Date.now() - gotAt > 25_000) ws.close(); else if (Date.now() - gotAt > 9000) ws.send('ping'); }
}, 500);

const server = http.createServer((req, res) => {
  if (![`localhost:${PORT}`, `127.0.0.1:${PORT}`].includes(req.headers.host)) { res.writeHead(403); return res.end(); }
  const file = files.caller[req.url.split('?')[0].slice(1) || 'index.html'];
  res.writeHead(file ? 200 : 404, { 'content-type': file?.type ?? 'text/plain', 'cache-control': 'no-store' }); res.end(file?.body);
});
const sockets = new WebSocketServer({ noServer: true, maxPayload: 131_072 });
let closing = null;
server.on('upgrade', (req, socket, head) => {
  if (![`http://localhost:${PORT}`, `http://127.0.0.1:${PORT}`].includes(req.headers.origin)) return socket.destroy();
  sockets.handleUpgrade(req, socket, head, (s) => {
    page?.close(4001); page = { send: (d) => s.readyState === 1 && s.send(d), close: (c) => s.close(c), waiting: () => s.bufferedAmount }; const me = page; clearTimeout(closing);
    if (session) page.send(JSON.stringify({ type: 'session', session })); if (line) { line.sender.again(line.now); }
    s.on('message', (data, binary) => {
      if (binary) {                 // your voice: when it started, then the sound
        if (data[0] === PHOTO) { if (settings.photo && phone.answered && ws?.readyState === 1) { ws.send(data); first('your picture was sent'); } return; }
        if (data[0] === FILM || data[0] === FILMED) { if (phone.answered && ws?.readyState === 1 && ws.bufferedAmount < 60_000) ws.send(data); return; }
        if (!camera || muted || data.length < 10) return;
        event({ kind: 'voice', t: data.readDoubleLE(1) - t0, piece: new Uint8Array(data.subarray(9)) }); return;
      }
      let m; try { m = JSON.parse(data); } catch { return; }
      order(m).catch((err) => { page?.send(JSON.stringify({ type: 'oops', text: err.message })); tell(); });
    });
    s.on('close', () => {
      if (page !== me) return; page = null;       // window closed: the camera must not stay on
      closing = setTimeout(async () => { console.log('The window was closed, so the camera is off.'); await stop(); process.exit(0); }, 8000);
    });
    tell();
  });
});
server.on('error', () => { console.log(`\nStill Here is already open. Go to http://localhost:${PORT}, or close the other black window first.\n`); process.exit(1); });
process.on('SIGINT', async () => { setTimeout(() => process.exit(0), 6000).unref(); await stop(); process.exit(0); });

relay({ files: files.phone, folder, port: NEAR }).catch(() => console.log('The same-Wi-Fi link could not start.'));
server.listen(PORT, '127.0.0.1', () => {
  const url = `http://localhost:${PORT}`;
  console.log(`\nStill Here is open at ${url}\nKeep this black window open during the call. Close it to stop everything.${PRETEND ? '\nPractice: made-up movement, no camera, no credits.' : ''}\n`);
  if (process.env.STILL_HERE_NO_BROWSER) return;
  if (process.platform === 'win32') spawn('cmd', ['/c', 'start', '', 'msedge', `--app=${url}`, '--window-size=1240,820'], { stdio: 'ignore', detached: true }).unref();
  else spawn(process.platform === 'darwin' ? 'open' : 'xdg-open', [url], { stdio: 'ignore', detached: true }).on('error', () => {}).unref();
});
