// Can Presage read someone from call video? This compares your webcam with the same picture after a call has squeezed it.
//   near: Presage reads the webcam. It hands each picture to the page.
//   page: sends the pictures through a real video call to itself, at three qualities.
//   far:  a second Presage, in its own process, reads what came out of that call.
// Your key is read from this folder. It is never shown, sent to the page or saved. No picture is saved.
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { WebSocketServer } from 'ws';
import { SmartSpectraSDK, SmartSpectraErrorCode, SmartSpectraLogLevel, CameraSelection, PixelFormat, ProcessingStatus, ValidationCode, breathingMetrics, cardioMetrics, faceMetrics } from '@smartspectra/node-sdk';
import { decodeMetrics } from '@smartspectra/node-sdk/messages';
import { shrink } from '../../app/picture.js';
import { BREATH, LEVELS, report } from './notes.js';
import PAGE from './page.html';

const here = process.cwd(), PORT = Number(process.env.STILL_HERE_TEST_PORT) || 4310, FAR = PORT + 1;
const FAST = Number(process.env.STILL_HERE_TEST_SPEED) || 1;          // only for checking this tool itself
const read = (f) => { try { return fs.readFileSync(path.join(here, f), 'utf8'); } catch { return ''; } };
let apiKey = (read('renderer.js').match(/^\s*const API_KEY\s*=\s*['"`]([^'"`]*)['"`]/m) || [])[1]?.trim();
if (!apiKey || apiKey === 'YOUR_API_KEY_HERE') try { apiKey = JSON.parse(read('still-here-settings.json')).key; } catch { /* handled below */ }
if (!apiKey || apiKey === 'YOUR_API_KEY_HERE') {
  console.log('\nI can\'t find your key. Put this file in the electron-quickstart folder, next to renderer.js,\nand check that your key is in the const API_KEY line there.\n');
  process.exit(1);
}
const hide = (text) => String(text).replaceAll(apiKey, '[key]');
const nameOf = (table, v) => (Object.entries(table).find(([, x]) => x === v) || [`code ${v}`])[0].replace(/^k/, '');
const allowed = (req) => [`localhost:${PORT}`, `127.0.0.1:${PORT}`, `localhost:${FAR}`, `127.0.0.1:${FAR}`].includes(req.headers.host) && [undefined, `http://localhost:${PORT}`, `http://127.0.0.1:${PORT}`].includes(req.headers.origin);

const role = process.env.STILL_HERE_ROLE;
if (role === 'far') far(); else if (role === 'near') near(); else {
  // Presage writes its log straight to the black window, so run one level down, clean the log and save it.
  const file = path.join(here, 'call-test-log.txt'); fs.writeFileSync(file, '');
  const clean = (l) => hide(l).replace(/Bearer\s+\S+/gi, 'Bearer [hidden]').replace(/[A-Za-z0-9_\-+/=.]{60,}/g, '[long text hidden]');
  const inner = spawn(process.execPath, [...process.execArgv, __filename], { stdio: ['inherit', 'inherit', 'pipe'], env: { ...process.env, STILL_HERE_ROLE: 'near' } });
  let rest = '', size = 0; const keep = (t) => { if (size < 4e6) { size += t.length; fs.appendFileSync(file, t); } };
  inner.stderr.setEncoding('utf8');
  inner.stderr.on('data', (d) => { const lines = (rest + d).split('\n'); rest = lines.pop(); if (lines.length) keep(lines.map(clean).join('\n') + '\n'); });
  inner.on('close', (code) => { if (rest) keep(clean(rest) + '\n'); if (code) console.log(`\nThe test stopped unexpectedly (code ${code}). Send me call-test-log.txt.\n`); process.exit(code ?? 1); });
  process.on('SIGINT', () => {});
}

// One Presage. tell(kind, ...) gets the readings as plain numbers.
function presage(tell) {
  const sdk = new SmartSpectraSDK({ apiKey, requestedMetrics: [...breathingMetrics, ...cardioMetrics, ...faceMetrics], enableTelemetry: false, logLevel: SmartSpectraLogLevel?.kError });
  const ms = (m) => Math.round(Number(m.timestamp?.toNumber ? m.timestamp.toNumber() : m.timestamp ?? 0) / 1000), n = (v, d) => +Number(v).toFixed(d);
  sdk.on('processingStatus', (s) => tell('state', nameOf(ProcessingStatus, s)));
  sdk.on('validationStatus', (code) => tell('hint', nameOf(ValidationCode, code)));
  sdk.on('error', (code, message) => tell('error', nameOf(SmartSpectraErrorCode, code), hide(message)));
  sdk.on('metrics', (buf) => {
    let m; try { m = decodeMetrics(buf); } catch { return; }
    for (const x of m.breathing?.upperTrace ?? []) tell('breath', ms(x), n(x.value, 5), x.stable ? 1 : 0);
    for (const x of m.breathing?.rate ?? []) tell('rate', ms(x), n(x.value, 1), n(x.confidence, 0), x.stable ? 1 : 0);
    for (const x of m.cardio?.pulseRate ?? []) tell('pulse', ms(x), n(x.value, 1), n(x.confidence, 0), x.stable ? 1 : 0);
    for (const x of m.cardio?.arterialPressureTrace ?? []) tell('wave', ms(x), n(x.value, 5));
    const faces = (m.face?.landmarks ?? []).filter((x) => x.value?.length >= 474).length; if (faces) tell('face', faces);
  });
  return sdk;
}

// ---- the second Presage: reads pictures that came through the call
function far() {
  const out = []; let sdk = null, last = 0, base = null, over = false, taken = 0, refused = 0;
  const say = (...row) => out.push([Date.now(), ...row]);
  setInterval(() => { if (taken || refused) say('frames', taken, refused); taken = refused = 0; if (out.length && process.connected) process.send(out.splice(0)); }, 200);
  const stop = async () => { if (over) return; over = true; const force = setTimeout(() => process.exit(0), 7000); try { await sdk?.stopAsync(); await sdk?.destroy(); } catch { /* already stopped */ } clearTimeout(force); process.exit(0); };
  process.on('message', (m) => { if (m === 'stop') stop(); }); process.on('disconnect', stop); process.on('SIGINT', () => {});
  process.on('uncaughtException', (err) => say('error', 'JS', hide(err.message)));
  const wss = new WebSocketServer({ host: '127.0.0.1', port: FAR, verifyClient: ({ req }) => allowed(req), maxPayload: 4e6, perMessageDeflate: false });
  wss.on('error', () => { say('error', 'Port', 'the second reader could not open its door'); });
  wss.on('connection', (ws) => ws.on('message', (b) => {
    if (over || b.length < 16) return;
    const w = b.readUInt16LE(0), h = b.readUInt16LE(2), at = b.readDoubleLE(8); if (b.length !== 16 + w * h * 4) return;   // at: the call's own clock, in microseconds
    base ??= Date.now() * 1000 - at; const ts = Math.round(base + at); if (ts <= last) { refused++; return; } last = ts;
    try {
      if (!sdk) { sdk = presage(say); sdk.useCustomInput(); sdk.start(); say('asked'); }
      if (sdk.sendFrame(b.subarray(16), w, h, w * 4, PixelFormat.kRGBA, ts)) taken++; else refused++;
    } catch (err) { refused++; if (!over && !stop.said) { stop.said = true; say('error', 'Frame', hide(err.message)); } }
  }));
}

// ---- the first Presage, the steps and the page
function near() {
  const STEPS = [
    { id: 'settle', secs: 12, level: 0, big: 'Get comfortable', small: 'Face and upper chest in view. Light in front of you.', say: 'Get comfortable. Face and upper chest in view.' },
    { id: 'good', secs: 65, level: 0, big: 'Breathe with the ring', small: 'In as it grows, out as it shrinks. Stay still and quiet.', say: 'Breathe with the ring. Stay still and quiet.', ring: true },
    { id: 'middling', secs: 45, level: 1, big: 'Keep breathing with it', small: 'The call video just got worse. Stay still and quiet.', ring: true },
    { id: 'poor', secs: 40, level: 2, big: 'Nearly done', small: 'Now it\'s as bad as call video gets. Keep breathing with the ring.', ring: true },
  ];
  const side = () => ({ breath: [], rate: [], pulse: [], wave: [], face: [], hints: [], states: [], errors: [], frames: [] });
  const log = { near: side(), far: side(), steps: [], call: [], cpu: [], credits: {} };
  let t0 = null, sdk = null, kid = null, over = false, page = null, step = -1, stepAt = 0, sent = 0, pageGone = null, summary = '', phase = 'waiting', saved = false;
  const now = () => (t0 === null ? 0 : Date.now() - t0), say = (o) => { if (page?.readyState === 1) page.send(JSON.stringify(o)); };
  const LIST = { state: 'states', hint: 'hints', error: 'errors' };
  function take(who, at, kind, ...row) {
    const s = log[who], r = at - t0;
    if (['breath', 'rate', 'pulse', 'wave'].includes(kind)) row[0] -= t0;
    if (kind === 'asked') { s.askedAt = r; return; }
    if (kind === 'hint' && s.hints.at(-1)?.[1] === row[0]) return;
    if (kind === 'state' || kind === 'error') console.log(`  ${(r / 1000).toFixed(1)}s  ${who === 'near' ? 'Webcam reader' : 'Call reader'}: ${row.join(' ')}`);
    (s[LIST[kind] ?? kind]).push([r, ...row]);
    if (kind === 'state' && row[0] === 'Running') s.ranAt ??= r;
    if (kind === 'breath') s.ranAt ??= r;
    if (kind === 'error' && who === 'near') setTimeout(() => finish('the webcam reader stopped'), 1000);
    if (kind === 'error' && who === 'far') setTimeout(() => finish('the call reader stopped'), 6000);        // long enough to see whether the first one carries on
  }

  function begin() {
    if (t0 !== null) return; t0 = Date.now();
    kid = spawn(process.execPath, [...process.execArgv, __filename], { stdio: ['ignore', 'inherit', 'inherit', 'ipc'], env: { ...process.env, STILL_HERE_ROLE: 'far' } });
    kid.on('message', (rows) => { if (!over) for (const [at, ...x] of rows) take('far', at, ...x); });
    kid.on('exit', (code) => { if (!over) { log.far.errors.push([now(), 'Exit', `it closed by itself (code ${code})`]); finish('the call reader closed by itself'); } });
    sdk = presage((...x) => { if (!over) take('near', Date.now(), ...x); });
    let count = 0; setInterval(() => { if (count) log.near.frames.push([now(), count, 0]); count = 0; }, 200);
    sdk.on('videoOutput', (buf, w, h, stride, format) => {
      if (over) return; count++; log.picture ??= { w, h, format, at: now() };
      if (page?.readyState === 1 && page.bufferedAmount < 2e6) { const p = shrink(buf, w, h, stride, format); if (p) { page.send(p); sent++; } }
    });
    try { sdk.useCamera(CameraSelection.default, { width: 640, height: 480, fps: 30 }); sdk.start(); }
    catch (err) { log.near.errors.push([now(), err.code ?? 'JS', hide(err.message)]); finish('the camera could not start'); }
  }

  let busy = os.cpus();
  const load = () => { const a = busy, b = busy = os.cpus(); let idle = 0, all = 0; b.forEach((c, i) => { for (const k in c.times) { const d = c.times[k] - (a[i]?.times[k] ?? 0); all += d; if (k === 'idle') idle += d; } }); return all ? Math.round(100 - (idle / all) * 100) : 0; };
  let cpuAt = Date.now();
  function tick() {
    if (over || t0 === null) return;
    const t = now();
    if (Date.now() - cpuAt > 2000) { cpuAt = Date.now(); log.cpu.push([t, load()]); }
    if (pageGone && Date.now() - pageGone > 8000) return finish('the page was closed');
    if (step < 0) {
      phase = log.near.ranAt === undefined ? 'near' : !log.picture ? 'picture' : 'far';
      if (log.near.ranAt !== undefined && log.far.ranAt !== undefined) next();
      else if (log.near.ranAt !== undefined && !log.picture && t - log.near.ranAt > 20_000) return finish('Presage read the webcam but never handed the picture over');
      else if (t > 120_000) return finish(log.near.ranAt === undefined ? 'the webcam reader never got going' : 'the call reader never got going');
    } else if ((Date.now() - stepAt) * FAST > STEPS[step].secs * 1000) next();
    if (over) return;
    const s = STEPS[step], view = (w) => {
      const l = log[w], b = l.breath.slice(-400).filter((x) => t - x[0] < 12000), p = l.pulse.at(-1);
      return { trace: b.map((x) => [t - x[0], x[2]]), pulse: p && t - p[0] < 3000 ? [Math.round(p[2]), p[4]] : null, hint: l.hints.at(-1)?.[1] ?? '' };
    };
    say({ step, phase, secs: Math.floor(t / 1000), big: s?.big, small: s?.small, say: s?.say, ring: s?.ring, level: s?.level ?? 0, left: s ? Math.max(0, Math.ceil(s.secs - ((Date.now() - stepAt) * FAST) / 1000)) : 0, near: view('near'), far: view('far') });
  }
  function next() {
    step++; stepAt = Date.now(); if (step >= STEPS.length) return finish('all steps done');
    log.steps.push([now(), STEPS[step].id]); console.log(`  ${(now() / 1000).toFixed(1)}s  ${STEPS[step].big}${STEPS[step].id === 'settle' ? '' : ` (call video at ${LEVELS[STEPS[step].level].kbps} kbit/s)`}`);
  }

  function save() {
    fs.writeFileSync(path.join(here, 'call-test-notes.txt'), summary);
    fs.writeFileSync(path.join(here, 'call-test-readings.json'), JSON.stringify({ version: 1, sdk: SmartSpectraSDK.version, os: `${os.platform()} ${os.release()}`, cpu: `${os.cpus()[0]?.model} x${os.cpus().length}`, memory: Math.round(os.totalmem() / 1e9), breathGuide: { ms: BREATH, zero: t0 % BREATH }, ...log }));
  }
  const write = () => { try { summary = report({ ...log, zero: t0 % BREATH }); } catch (err) { summary = `Couldn't work out the summary (${err.message}), but the readings are saved.\n`; } save(); };
  async function finish(why) {
    if (over) return; over = true; log.end = now(); log.why = why; log.sent = sent;
    // Stop both readers first, because that's what uses credits.
    try { kid?.send('stop'); } catch { /* already gone */ }
    const stopped = (async () => { try { await sdk?.stopAsync(); await sdk?.destroy(); } catch { /* already stopped */ } })();
    if (t0 === null) return process.exit(0);
    write();
    console.log(`\n${summary}\nSaved in this folder:\n  call-test-notes.txt\n  call-test-readings.json\n  call-test-log.txt\n`);
    say({ done: true, summary, folder: here, ok: step >= 0, before: log.credits.before ?? null });
    await Promise.race([stopped, new Promise((r) => setTimeout(r, 8000))]);
    console.log('Both readers have stopped, so no more credits are being used. You can close this window.\n');
    if (page?.readyState !== 1) process.exit(0);
    setTimeout(() => process.exit(0), 10 * 60_000);
  }
  setInterval(tick, 80);
  process.on('SIGINT', () => { if (over) process.exit(0); finish('stopped early').then(() => process.exit(0)); });
  process.on('uncaughtException', (err) => { log.near.errors.push([now(), 'JS', hide(err.message)]); console.log('Something went wrong:', hide(err.message)); finish('an error'); });

  const amount = (v) => (v !== '' && v !== null && Number.isFinite(Number(v)) && Number(v) >= 0 && Number(v) < 1e6 ? Number(v) : undefined);
  const server = http.createServer((req, res) => {
    if (!allowed(req)) { res.writeHead(403); return res.end(); }
    if (req.url !== '/') { res.writeHead(404); return res.end(); }
    res.writeHead(200, { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' }); res.end(PAGE.replace('/*FAR*/', String(FAR)));
  });
  const wss = new WebSocketServer({ server, verifyClient: ({ req }) => allowed(req) && !!req.headers.origin, maxPayload: 1e5, perMessageDeflate: false });
  wss.on('error', () => {});
  wss.on('connection', (ws) => {
    page?.close(); page = ws; pageGone = null;
    ws.on('close', () => { if (page !== ws) return; page = null; pageGone = Date.now(); if (over) process.exit(0); });
    ws.on('message', (d) => {
      let m; try { m = JSON.parse(d); } catch { return; }
      if (m.do === 'start') { log.credits.before = amount(m.credits); begin(); }
      else if (m.do === 'stop') finish('stopped early');
      else if (m.do === 'call' && !over && t0 !== null) log.call.push([now(), m.kbps, m.w, m.h, m.fps, m.dropped, m.codec]);
      else if (m.do === 'trouble' && !over && t0 !== null) { log.trouble = String(m.text).slice(0, 300); console.log('  The page said:', log.trouble); }
      else if (m.do === 'credits' && over && !saved) { log.credits.after = amount(m.credits); if (log.credits.after !== undefined) { saved = true; write(); ws.send(JSON.stringify({ saved: true, summary })); } }
    });
  });
  server.on('error', () => { console.log('\nStill Here or another test is already open in a black window. Close that one first.\n'); process.exit(1); });
  server.listen(PORT, '127.0.0.1', () => {
    const url = `http://localhost:${PORT}`;
    console.log(`\nOpening ${url} in your browser. If nothing opens, type that address in yourself (use Chrome or Edge).\nNothing is measured until you click Start.\n`);
    if (process.platform === 'win32' && !process.env.STILL_HERE_NO_BROWSER) spawn('cmd', ['/c', 'start', '', url], { stdio: 'ignore', detached: true }).unref();
  });
}
