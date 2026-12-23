// Camera test that takes its own notes.
// Reads the webcam natively at 640x480, 30 fps, tells you what to do, and times everything.
// Your key is read from renderer.js in this folder. It is never shown, sent to the page or saved.
// No picture is saved. Three files are: the notes, the readings (breath, pulse, face points as numbers),
// and Presage's own log, with your key taken out.
import fs from 'node:fs';
import http from 'node:http';
import https from 'node:https';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { SmartSpectraSDK, SmartSpectraLogLevel, CameraSelection, ProcessingStatus, ValidationCode, breathingMetrics, cardioMetrics, faceMetrics } from '@smartspectra/node-sdk';
import { decodeMetrics } from '@smartspectra/node-sdk/messages';
import { pick } from '../../src/points.js';
import { BREATH, report } from './notes.js';
import PAGE from './page.html';

const here = process.cwd(), PORT = Number(process.env.STILL_HERE_TEST_PORT) || 4310, HEIGHT = 480;
const FAST = Number(process.env.STILL_HERE_TEST_SPEED) || 1;          // only for checking this tool itself
let source = '';
try { source = fs.readFileSync(path.join(here, 'renderer.js'), 'utf8'); } catch { /* handled below */ }
const apiKey = (source.match(/^\s*const API_KEY\s*=\s*['"`]([^'"`]*)['"`]/m) || [])[1]?.trim();
if (!apiKey || apiKey === 'YOUR_API_KEY_HERE') {
  console.log('\nI can\'t find your key. Put this file in the electron-quickstart folder, next to renderer.js,\nand check that your key is in the const API_KEY line there.\n');
  process.exit(1);
}

// Presage writes its log straight to the black window. Run the test one level down so the log can be
// cleaned and saved instead: that is where the reason is when it won't start.
if (!process.env.STILL_HERE_INNER) {
  const file = path.join(here, 'camera-test-log.txt'); fs.writeFileSync(file, '');
  const clean = (l) => l.replaceAll(apiKey, '[key]').replace(/Bearer\s+\S+/gi, 'Bearer [hidden]').replace(/[A-Za-z0-9_\-+/=.]{60,}/g, '[long text hidden]');
  const inner = spawn(process.execPath, [...process.execArgv, __filename], { stdio: ['inherit', 'inherit', 'pipe'], env: { ...process.env, STILL_HERE_INNER: '1' } });
  let rest = '', size = 0;
  const keep = (text) => { if (size < 4e6) { size += text.length; fs.appendFileSync(file, text); } };
  inner.stderr.setEncoding('utf8');
  inner.stderr.on('data', (d) => { const lines = (rest + d).split('\n'); rest = lines.pop(); if (lines.length) keep(lines.map(clean).join('\n') + '\n'); });
  inner.on('close', (code) => { if (rest) keep(clean(rest) + '\n'); if (code) console.log(`\nThe test stopped unexpectedly (code ${code}). Send me camera-test-log.txt.\n`); process.exit(code ?? 1); });
  process.on('SIGINT', () => {});               // Ctrl+C reaches the inner one too, which saves the notes first
} else run();

function run() {
const STEPS = [
  { id: 'settle', secs: 10, big: 'Get comfortable', small: 'Face and upper chest in view. Light in front of you.', say: 'Get comfortable. Face and upper chest in view.' },
  { id: 'quiet1', secs: 60, big: 'Breathe with the ring', small: 'In as it grows, out as it shrinks. Stay still and quiet.', say: 'Breathe with the ring. Stay still and quiet.', ring: true },
  { id: 'talk', secs: 20, big: 'Talk out loud', small: 'Say anything. Tell me about your day.', say: 'Now talk out loud. Say anything.' },
  { id: 'quiet2', secs: 35, big: 'Quiet. Breathe with the ring', small: 'In as it grows, out as it shrinks.', say: 'Quiet now. Breathe with the ring.', ring: true },
  { id: 'smile', secs: 5, big: 'Big smile', small: 'Hold it.', say: 'Big smile.' },
  { id: 'eyes', secs: 5, big: 'Close your eyes', small: 'Keep them closed until I speak.', say: 'Close your eyes.' },
  { id: 'open', secs: 5, big: 'Open eyes, mouth wide open', small: '', say: 'Open your eyes, and open your mouth wide.' },
  { id: 'nod', secs: 6, big: 'Nod, then shake your head', small: '', say: 'Nod, then shake your head.' },
  { id: 'leave', secs: 13, big: 'Leave the picture', small: 'Get right out of view. I\'ll call you back.', say: 'Now get up and leave the picture. I will call you back.' },
  { id: 'back', secs: 40, big: 'Come back and sit down', small: 'Then breathe with the ring.', say: 'Come back! Sit down, and breathe with the ring.', ring: true, loud: true },
  { id: 'wifi', secs: 210, big: 'Turn Wi‑Fi off', small: 'Then sit still. This page keeps working. Wait until I say done.', say: 'Now turn your Wi-Fi off, then sit still and wait.' },
];

const log = { tries: [], breath: [], rate: [], pulse: [], wave: [], face: [], blink: [], talk: [], feel: [], hints: [], states: [], errors: [], steps: [], network: [], batches: 0 };
let t0 = null, step = -1, stepAt = 0, sdk = null, over = false, page = null, pageGone = null, lastFace = -Infinity, hint = '', summary = null;
const now = () => (t0 === null ? 0 : Date.now() - t0);
const nameOf = (table, v) => (Object.entries(table).find(([, x]) => x === v) || [`code ${v}`])[0].replace(/^k/, '');
const micros = (v) => Number(v?.toNumber ? v.toNumber() : v ?? 0);
const when = (m) => Math.round(micros(m.timestamp) / 1000 - t0);        // when it was measured, by Presage's clock
const round = (v, n = 4) => +Number(v).toFixed(n);

function online() {
  return Object.values(os.networkInterfaces()).flat().filter((n) => n && !n.internal && n.family === 'IPv4' && !n.address.startsWith('169.254')).length;
}

// Pulse and face each make Presage download an extra model at the start; breathing alone doesn't.
// If everything together won't start, try breathing alone, to see whether that download is what's stuck.
const TRIES = [
  { name: 'everything', metrics: [...breathingMetrics, ...cardioMetrics, ...faceMetrics], secs: 150 },
  { name: 'breathing only', metrics: [...breathingMetrics], secs: 60 },
];
let attempt = -1, triedAt = 0, switching = false;
const hide = (text) => String(text).replaceAll(apiKey, '[key]');

function begin() {
  if (t0 !== null) return;
  t0 = Date.now();
  try { log.cameras = SmartSpectraSDK.availableCameras().map((c) => c.name); } catch (err) { log.cameras = [`couldn't list: ${hide(err.message)}`]; }
  const asked = Date.now(), done = (text) => { log.reach ??= `${text} (${Date.now() - asked} ms)`; };
  https.request('https://cont-api.physiology.presagetech.com/', { method: 'HEAD', timeout: 15000 }, (r) => { done('yes'); r.resume(); })
    .on('timeout', function () { done('no answer in 15 seconds'); this.destroy(); }).on('error', (e) => done(`no, ${e.code ?? e.message}`)).end();
  tryNext();
}

async function tryNext() {
  switching = true;
  const old = sdk; sdk = null;
  if (old) try { await old.stopAsync(); await old.destroy(); } catch { /* it never started */ }
  if (over) return;
  const me = ++attempt, t = TRIES[me]; triedAt = Date.now(); hint = ''; switching = false;
  log.tries.push([now(), t.name]); console.log(`  ${(now() / 1000).toFixed(1)}s  Trying ${t.name}`);
  sdk = new SmartSpectraSDK({ apiKey, requestedMetrics: t.metrics, logLevel: SmartSpectraLogLevel?.kInfo });
  const on = (event, fn) => sdk.on(event, (...a) => { if (me === attempt && !over && !switching) fn(...a); });
  on('processingStatus', (s) => {
    const name = nameOf(ProcessingStatus, s);
    log.states.push([now(), name]); console.log(`  ${(now() / 1000).toFixed(1)}s  Presage: ${name}`);
    if (s === ProcessingStatus.kRunning) started('Presage said so');
    if (s === ProcessingStatus.kError) setTimeout(() => finish('Presage stopped'), 1500);
  });
  on('validationStatus', (code, ts, text) => {
    const n = nameOf(ValidationCode, code); hint = code === ValidationCode.kOk ? '' : text || n;
    if (log.hints.at(-1)?.[1] !== n) { log.hints.push([now(), n]); if (step < 0) console.log(`  ${(now() / 1000).toFixed(1)}s  Camera check: ${n}${text ? ` (${text})` : ''}`); }
  });
  on('error', (code, message) => { log.errors.push([now(), code, hide(message)]); console.log(`  ${(now() / 1000).toFixed(1)}s  Error ${code}: ${hide(message)}`); });
  on('metrics', read);
  try {
    sdk.useCamera(CameraSelection.default, { width: 640, height: 480, fps: 30 });
    sdk.start();
  } catch (err) {
    log.errors.push([now(), err.code ?? 'JS', hide(err.message)]);
    finish('it could not start');
  }
}

function started(why) {
  if (step >= 0) return;
  log.ranAt = now(); log.ranWhy = why; next();
}

function read(buf) {
  if (over) return;
  let m; try { m = decodeMetrics(buf); } catch (err) { log.errors.push([now(), 'decode', err.message]); return; }
  const r = now(); log.batches++;
  if (m.breathing?.upperTrace?.length || m.face?.landmarks?.length) started('readings arrived');
  for (const x of m.breathing?.upperTrace ?? []) log.breath.push([r, when(x), round(x.value, 5), x.stable ? 1 : 0]);
  for (const x of m.breathing?.rate ?? []) log.rate.push([r, when(x), round(x.value, 1), round(x.confidence, 0), x.stable ? 1 : 0]);
  for (const x of m.cardio?.pulseRate ?? []) log.pulse.push([r, when(x), round(x.value, 1), round(x.confidence, 0), x.stable ? 1 : 0]);
  for (const x of m.cardio?.arterialPressureTrace ?? []) log.wave.push([r, when(x), round(x.value, 5), round(x.confidence, 0)]);
  for (const x of m.face?.blinking ?? []) if (log.blink.at(-1)?.[1] !== +x.detected) log.blink.push([r, +x.detected]);
  for (const x of m.face?.talking ?? []) if (log.talk.at(-1)?.[1] !== +x.detected) log.talk.push([r, +x.detected]);
  const f = m.face?.expression?.at(-1);
  if (f?.scores?.length) { const top = [...f.scores].sort((a, b) => b.confidence - a.confidence)[0]; if (log.feel.at(-1)?.[1] !== top.type) log.feel.push([r, top.type, round(top.confidence, 0)]); }
  for (const x of m.face?.landmarks ?? []) {
    if ((x.value?.length ?? 0) < 474) { if (x.value?.length) log.oddFace = x.value.length; continue; }
    lastFace = r;
    log.face.push([r, when(x), x.stable ? 1 : 0, Array.from(pick(x.value, HEIGHT), (v) => round(v))]);
  }
}

function next() {
  do step++; while (attempt > 0 && ['smile', 'eyes', 'open', 'nod'].includes(STEPS[step]?.id));
  stepAt = Date.now();
  if (step >= STEPS.length) return finish('all steps done');
  log.steps.push([now(), STEPS[step].id]);
  console.log(`  ${(now() / 1000).toFixed(1)}s  ${STEPS[step].big}`);
}

let nets = online(), netTimer = 0;
function tick() {
  if (pageGone && Date.now() - pageGone > 15000 && t0 !== null) return finish('the page was closed');
  if (t0 !== null && step < 0 && !switching && (Date.now() - triedAt) * FAST > TRIES[attempt].secs * 1000) {
    log.gaveUp = now();
    if (attempt + 1 < TRIES.length) tryNext(); else return finish('Presage never got going');
  }
  if (step >= 0 && now() - log.ranAt > 8 * 60_000) return finish('time limit');
  if (step >= 0 && !over && (Date.now() - stepAt) * FAST > STEPS[step].secs * 1000) next();
  if (++netTimer % 4 === 0 && t0 !== null) { const n = online(); if (n !== nets) { log.network.push([now(), n < nets ? 'off' : 'on']); nets = n; } }
  if (!page) return;
  const s = STEPS[step], chest = log.breath.filter((b) => now() - b[0] < 12000), values = chest.map((b) => b[2]);
  const lo = Math.min(...values), hi = Math.max(...values), last = chest.at(-1);
  const pulse = log.pulse.at(-1), rate = log.rate.at(-1);
  send({
    waiting: t0 !== null && step < 0 ? Math.floor(now() / 1000) : null, second: attempt > 0,
    step, id: s?.id, big: s?.big, small: s?.small, say: s?.say, loud: s?.loud, ring: s?.ring,
    left: s ? Math.max(0, Math.ceil(s.secs - ((Date.now() - stepAt) * FAST) / 1000)) : 0,
    face: now() - lastFace < 700 ? log.face.at(-1)[3] : null,
    breath: last && last[3] && now() - last[0] < 1500 && hi > lo ? (last[2] - lo) / (hi - lo) : null,
    trace: chest.slice(-240).map((b) => [now() - b[0], b[2]]),
    pulse: pulse && now() - pulse[0] < 3000 && pulse[4] ? 1 : 0, breathing: rate && now() - rate[0] < 3000 && rate[4] ? 1 : 0, hint,
  });
}
const send = (o) => { try { page?.write(`data: ${JSON.stringify(o)}\n\n`); } catch { page = null; } };

async function finish(why) {
  if (over) return; over = true; clearInterval(timer);
  const end = now();
  try { summary = report({ ...log, zero: t0 % BREATH, end, why }); } catch (err) { summary = `Couldn't work out the summary (${err.message}), but the readings are saved.`; }
  const notes = path.join(here, 'camera-test-notes.txt'), readings = path.join(here, 'camera-test-readings.json'), wifi = log.steps.some((x) => x[1] === 'wifi');
  fs.writeFileSync(notes, summary);
  fs.writeFileSync(readings, JSON.stringify({ version: 1, sdk: SmartSpectraSDK.version, os: `${os.platform()} ${os.release()}`, breathGuide: { ms: BREATH, zero: t0 % BREATH }, end, why, ...log }));
  console.log(`\n${summary}\nSaved in this folder:\n  camera-test-notes.txt\n  camera-test-readings.json (${(fs.statSync(readings).size / 1e6).toFixed(1)} MB)\n  camera-test-log.txt\n\n${wifi ? 'Turn Wi-Fi back on. ' : ''}You can close this window.\n`);
  send({ done: true, summary, folder: here, wifi, ran: log.ranAt !== undefined });
  const force = setTimeout(() => process.exit(0), 10000);
  try { if (sdk) { await sdk.stopAsync(); await sdk.destroy(); } } catch { /* already stopped */ }
  clearTimeout(force); setTimeout(() => process.exit(0), 1500);
}
const timer = setInterval(tick, 66);
process.on('SIGINT', () => finish('stopped early'));
process.on('uncaughtException', (err) => { log.errors.push([now(), 'JS', hide(err.message)]); console.log('Something went wrong:', hide(err.message)); finish('an error'); });

const server = http.createServer((req, res) => {
  if (![`localhost:${PORT}`, `127.0.0.1:${PORT}`].includes(req.headers.host)) { res.writeHead(403); return res.end(); }
  if (req.method === 'POST' && req.headers['x-still-here'] === '1') {
    if (req.url === '/start') begin(); else if (req.url === '/stop') finish('stopped early');
    res.writeHead(204); return res.end();
  }
  if (req.url === '/live') { res.writeHead(200, { 'content-type': 'text/event-stream', 'cache-control': 'no-store' }); page = res; pageGone = null;
    res.on('close', () => { if (page === res) { page = null; pageGone = Date.now(); } }); return; }
  if (req.url !== '/') { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' }); res.end(PAGE);
});
server.on('error', () => { console.log('\nThe test is already open in another black window. Close that one first.\n'); process.exit(1); });
server.listen(PORT, '127.0.0.1', () => {
  const url = `http://localhost:${PORT}`;
  console.log(`\nOpening ${url} in your browser. If nothing opens, type that address in yourself.\nNothing is measured until you click Start.\n`);
  if (process.platform === 'win32' && !process.env.STILL_HERE_NO_BROWSER) spawn('cmd', ['/c', 'start', '', url], { stdio: 'ignore', detached: true }).unref();
});
}
