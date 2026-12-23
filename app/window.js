import qrcode from 'qrcode-generator';
import { OpusDecoder } from 'opus-decoder';
import { faceAt } from '../madeup/movement.js';
import { Figure, HAIR, SKIN } from '../src/figure.js';
import { BUNDLE, TALK, unbundle } from '../src/line.js';
import { Opening, Receiver } from '../src/receiver.js';
import { WITH_VOICE } from '../src/sender.js';
import { LEAST, MOST, VideoOut, lineUp } from '../src/video.js';
import { Microphone, Speaker } from '../src/voice.js';
import { HEAD, PICTURE } from './wire.js';

const $ = (id) => document.getElementById(id);
const set = (id, text) => { if ($(id).textContent !== text) $(id).textContent = text; };
let s = null, ws, seenBy = new Receiver(), opening = new Opening(), figure = new Figure({ hair: 'short' }), before = null, mic = null, micTrouble = '', speaker = null, theirs = null, asked = '';

const send = (o) => { if (ws?.readyState === 1) ws.send(JSON.stringify(o)); };
function connect() {
  ws = new WebSocket(`ws://${location.host}/`); ws.binaryType = 'arraybuffer'; const me = ws;
  ws.onmessage = ({ data }) => {
    if (typeof data === 'string') return heard(JSON.parse(data));
    const b = new Uint8Array(data);
    if (b[0] === BUNDLE) { for (const p of unbundle(b).packets) seenBy.accept(p, Date.now()); seenBy.takeVoice(Date.now()); }
    else if (b[0] === TALK) talk(b);
    else if (b[0] === PICTURE) camera(b);
  };
  ws.onclose = ({ code }) => { if (me !== ws) return; video?.close(); mic?.stop(); mic = null; for (const id of ['setup', 'starting', 'on', 'keptbox']) $(id).hidden = true; $('bad').hidden = false;
    set('badtext', code === 4001 ? 'Still Here is open in another window.' : 'The black window was closed, so the camera is off.'); set('badmore', code === 4001 ? '' : 'Start it again, then refresh this page.'); };
}

// Your camera picture, as Presage hands it over: shown here, and offered to the call as a video track.
let video = null, writer = null, camAt = 0;
const cam = $('cam').getContext('2d', { alpha: false });
function camera(b) {
  const d = new DataView(b.buffer, b.byteOffset), w = d.getUint16(2, true), h = d.getUint16(4, true);
  const frame = new VideoFrame(b.subarray(HEAD), { format: 'I420', codedWidth: w, codedHeight: h, timestamp: Math.round(performance.now() * 1000) });
  if (cam.canvas.width !== w || cam.canvas.height !== h) { cam.canvas.width = w; cam.canvas.height = h; }
  cam.drawImage(frame, 0, 0); camAt = Date.now();
  if (writer && writer.desiredSize > 0) writer.write(frame).catch(() => {}); else frame.close();
}
function track() {
  if (globalThis.MediaStreamTrackGenerator) { const t = new MediaStreamTrackGenerator({ kind: 'video' }); t.contentHint = 'motion'; writer = t.writable.getWriter(); return t; }
  return cam.canvas.captureStream(24).getVideoTracks()[0];
}
function openVideo() {
  if (!s?.video || !globalThis.RTCPeerConnection) return;
  video ??= new VideoOut(track(), (m) => send({ do: 'rtc', message: m }));
  video.restUntil = 0; video.wait = 5000; video.open().catch((err) => console.warn('video', err));
}

// The other person talking back
function talk(b) {
  if (!speaker) return;
  const t = new DataView(b.buffer, b.byteOffset).getUint32(1), now = Date.now();
  if (!theirs || Math.abs(t - theirs.last) > 60_000) theirs = { gap: Infinity, wait: 0 };
  theirs.last = t; theirs.gap = Math.min(theirs.gap, now - t); theirs.wait = Math.max(now - theirs.gap - t + 60, theirs.wait * .995);
  speaker.play({ t, pieces: [b.slice(5)], wait: t + theirs.wait - (now - theirs.gap) });
}

function heard(m) {
  if (m.type === 'session') { seenBy = new Receiver(); opening = new Opening(); figure = new Figure(s?.look ?? { hair: 'short' }); }
  else if (m.type === 'answered') { seenBy = new Receiver(); opening = new Opening(); toast('They answered'); openVideo(); }
  else if (m.type === 'rtc') video?.hear(m).catch((err) => console.warn('video', err));
  else if (m.type === 'crowded') video?.rest();
  else if (m.type === 'oops') { toast(m.text); $('keep').disabled = false; }
  else if (m.type === 'state') { const old = s; s = m; paint(old); }
}

let toastTimer; function toast(text) { set('toast', text); $('toast').hidden = false; clearTimeout(toastTimer); toastTimer = setTimeout(() => { $('toast').hidden = true; }, 3500); }
const copy = async (text) => { try { await navigator.clipboard.writeText(text); toast('Link copied'); } catch { toast('Select the link and press Ctrl+C'); } };

// Little heads to choose from
for (const hair of HAIR) {
  const b = document.createElement('button'), c = document.createElement('canvas'); b.className = 'head'; b.dataset.hair = hair; c.width = c.height = 168; b.append(c);
  b.setAttribute('aria-label', { none: 'no hair', wrap: 'headwrap', short: 'short hair', long: 'long hair' }[hair] ?? hair); b.onclick = () => look({ hair }); $('hair').append(b);
}
SKIN.forEach((colour, skin) => { const b = document.createElement('button'); b.className = 'tone'; b.style.background = colour; b.dataset.skin = skin; b.setAttribute('aria-label', `skin ${skin + 1} of ${SKIN.length}`); b.onclick = () => look({ skin }); $('glasses').before(b); });
let drawn = '';
function heads() {
  const now = JSON.stringify([s.look.skin, s.look.glasses, s.look.beard]); if (now === drawn) return; drawn = now;
  for (const b of $('hair').children) {
    const f = new Figure({ ...s.look, hair: b.dataset.hair }), c = b.firstChild.getContext('2d');
    f.update({ level: 'face', face: SAMPLE, breath: null, beat: null, heartKnown: false }, 5000);
    c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, 168, 168); c.setTransform(1.12, 0, 0, 1.12, -9, -36); f.draw(c, 166, 246);
  }
}
const look = (change) => { s.look = { ...s.look, ...change }; send({ do: 'setup', look: s.look }); paint(s); };
$('glasses').onclick = () => look({ glasses: !s.look.glasses }); $('beard').onclick = () => look({ beard: !s.look.beard });
$('name').onchange = () => send({ do: 'setup', name: $('name').value });
$('start').onclick = async () => {
  if (!$('name').value.trim()) { $('name').focus(); return toast('Add your name first'); }
  $('start').disabled = true;
  send({ do: 'setup', name: $('name').value, ...($('key').value.trim() ? { key: $('key').value } : {}) }); $('key').value = '';
  speaker ??= new Speaker(); if (!speaker.decoder) speaker.load(OpusDecoder);
  if (!mic) {
    const m = new Microphone((at, piece) => { if (ws?.readyState !== 1) return; const out = new Uint8Array(8 + piece.length); new DataView(out.buffer).setFloat64(0, at, true); out.set(piece, 8); ws.send(out); });
    try { await m.start(); mic = m; micTrouble = ''; } catch (err) { micTrouble = err.name === 'NotAllowedError' ? 'Microphone blocked' : 'No microphone'; }
  }
  send({ do: 'start' }); setTimeout(() => { $('start').disabled = false; }, 1500);
};
$('stop').onclick = $('cancel').onclick = () => { mic?.stop(); mic = null; speaker?.hush(); send({ do: 'stop' }); };
$('copy').onclick = () => copy(s.link);
$('whatsapp').onclick = () => open(`https://wa.me/?text=${encodeURIComponent(`I'm calling you. Open this: ${s.link}`)}`, '_blank', 'noopener');
$('videobutton').onclick = () => send({ do: 'video', on: !s.video });
$('mute').onclick = () => send({ do: 'mute', on: !s.muted }); $('heart').onclick = () => send({ do: 'hideHeart', on: !s.heartHidden });
$('keep').onclick = () => { $('keep').disabled = true; asked = s.lastKept ?? 'none'; send({ do: 'keep' }); };
const STOPS = [[0, WITH_VOICE.pulse], [.19, WITH_VOICE.breath * .98], [.2, WITH_VOICE.breath], [.39, WITH_VOICE.voice * .98], [.4, WITH_VOICE.voice], [.59, WITH_VOICE.face * .98], [.6, WITH_VOICE.face], [.79, 30], [.8, LEAST], [.99, MOST]];
$('cap').oninput = () => {
  const x = $('cap').value / 1000; $('cap').style.setProperty('--at', `${x * 100}%`); let kbps = null;
  for (let i = 1; i < STOPS.length; i++) if (x <= STOPS[i][0]) { const [a, u] = STOPS[i - 1], [b, v] = STOPS[i]; kbps = u * (v / u) ** ((x - a) / (b - a)); break; }
  send({ do: 'cap', kbps });
};

function paint(old) {
  if (video) { video.wanted = s.video; video.cap = s.cap ?? Infinity; video.line = s.net?.level ?? 'none'; if (s.stage !== 'on' || (!s.phone.answered && video.pc)) video.close(); else if (s.video && s.phone.answered && !video.pc) openVideo(); else video.apply(); }
  else if (s.stage === 'on' && s.phone.answered && s.video) openVideo();
  $('setup').hidden = s.stage !== 'setup'; $('starting').hidden = s.stage !== 'starting'; $('on').hidden = s.stage !== 'on';
  $('bad').hidden = !s.trouble; set('badtext', s.trouble); set('badmore', s.detail ?? '');
  if (!old) $('name').value = s.name;
  $('keyfield').hidden = s.hasKey; set('cost', s.practice ? 'Practice: made-up movement, no camera, no credits.' : 'Uses about 2 Presage credits a minute while the camera is on.');
  set('start', s.practice ? 'Start practice' : 'Turn on the camera');
  for (const b of $('hair').children) b.setAttribute('aria-pressed', b.dataset.hair === s.look.hair);
  for (const b of document.querySelectorAll('.tone')) b.setAttribute('aria-pressed', Number(b.dataset.skin) === s.look.skin); heads();
  $('glasses').setAttribute('aria-pressed', s.look.glasses); $('beard').setAttribute('aria-pressed', s.look.beard); figure.look = { ...figure.look, ...s.look };
  set('hint1', s.hint); if (s.stage === 'setup' && mic && old?.stage !== 'setup') { mic.stop(); mic = null; }
  if (s.link && $('link').textContent !== s.link) { set('link', s.link); const q = qrcode(0, 'M'); q.addData(s.link); q.make(); $('qr').innerHTML = q.createSvgTag({ cellSize: 4, margin: 0, scalable: true }); $('qr').querySelector('path').setAttribute('fill', '#1b1440'); $('qr').querySelector('rect')?.setAttribute('fill', '#fff1d6'); }
  const p = s.phone; $('share').hidden = p.answered; $('network').hidden = !p.answered;
  set('who', p.answered ? 'they\'re with you' : p.here ? 'ringing' : 'send the link');
  set('hint', s.relayProblem || s.hint || (p.answered ? '' : p.here ? 'They opened the link. Waiting for them to answer.' : ''));
  set('nearby', s.hosted ? 'Opens on any phone.' : 'For now this link opens only on phones using the same Wi-Fi as this laptop.');
  $('mute').hidden = !!micTrouble; set('voicetext', micTrouble || (s.muted ? 'Muted' : 'Voice')); $('s-video').hidden = s.practice; set('videotext', s.video ? (p.answered && !p.video ? 'Video, when their network can take it' : 'Video') : 'Video is off'); set('videobutton', s.video ? 'Turn off' : 'Turn on');
  set('mute', s.muted ? 'Unmute' : 'Mute'); set('heart', s.heartHidden ? 'Show' : 'Hide');
  set('senthead', p.answered ? 'What\'s reaching them' : 'What they\'ll get');
  if (s.net) {
    set('netword', s.phone.video ? 'Their network: strong enough for video' : { face: 'Their network: strong enough for the drawing', voice: 'Their network: voice and breathing', breath: 'Their network: only your breathing', pulse: 'Their network: only your heartbeat', none: 'Their network: almost nothing' }[s.net.level]);
    const using = s.net.using + (video?.kbps ?? 0); set('rate', `${using.toFixed(using < 10 ? 1 : 0)} kbit/s`);
    set('caption', s.cap === null ? 'Drag to pretend their network is weaker.' : 'You\'re pretending their network is weaker. Drag right to stop.');
  }
  if ($('keep').disabled && s.lastKept && s.lastKept !== asked) { $('keep').disabled = false; toast('Kept. The link is below.'); $('keptbox').scrollIntoView({ behavior: 'smooth', block: 'end' }); }
  $('keptbox').hidden = !s.minutes.length || s.stage === 'starting';
  set('keptnote', 'Anyone with a link can play that minute until you delete it.');
  const ids = s.minutes.map((m) => m.id).join(); if ($('kept').dataset.ids !== ids) { $('kept').dataset.ids = ids; $('kept').replaceChildren(...s.minutes.map((m) => {
    const li = document.createElement('li'), when = document.createElement('span'), a = document.createElement('a'), c = document.createElement('button'), d = document.createElement('button');
    when.textContent = new Date(m.at).toLocaleString(undefined, { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' }); a.href = m.link; a.target = '_blank'; a.rel = 'noopener'; a.textContent = 'Play'; c.textContent = 'Copy link'; c.onclick = () => copy(m.link);
    d.textContent = 'Delete'; d.onclick = () => { if (d.textContent === 'Delete') { d.textContent = 'Delete for good?'; setTimeout(() => { d.textContent = 'Delete'; }, 4000); } else send({ do: 'forget', id: m.id }); };
    li.append(when, a, c, d); return li; })); }
}

const ago = (ms) => { const n = Math.max(1, Math.round(ms / 1000)); return n < 60 ? `${n} second${n === 1 ? '' : 's'} ago` : `${Math.floor(n / 60)} min ago`; };
let lit = '';
function frame(t) {
  const ms = Math.min(100, t - (before ?? t)); before = t;
  const canvas = $('canvas'), d = devicePixelRatio || 1, w = canvas.clientWidth, h = canvas.clientHeight;
  if (canvas.width !== Math.round(w * d) || canvas.height !== Math.round(h * d)) { canvas.width = Math.round(w * d); canvas.height = Math.round(h * d); }
  const c = canvas.getContext('2d'); c.setTransform(d, 0, 0, d, 0, 0);
  if (s) {
    let big = '', small = '', over = '', on = { }, real = false;
    if (s.stage !== 'on') {         // a still sample while choosing: it never moves, so it can't be mistaken for you
      if (figure.home && Math.abs(figure.home.x - SAMPLE_X) > .02) figure = new Figure(s.look);
      figure.update({ level: 'face', face: SAMPLE, breath: null, beat: null, heartKnown: false }, 1000); set('tag', s.stage === 'setup' ? 'A sample. Make it look like you.' : 'You\'ll take over this drawing in a moment.');
    } else {
      const seen = opening.ease(seenBy.look(Date.now()), Date.now()); figure.video = $('picture').classList.contains('video'); figure.update(seen, ms);
      real = s.video && Date.now() - camAt < 800 && (s.phone.answered ? s.phone.video : s.cap === null); on.video = real && s.phone.answered;
      const lost = ['away', 'silent', 'waiting'].includes(seen.level);
      set('tag', `${s.phone.answered ? 'What they see' : 'What they\'ll see'}${s.practice ? '. Made-up movement.' : ''}`);
      if (seen.level === 'away') { over = 'Last heard from you'; big = ago(seen.heardAgo); small = 'The camera can\'t see you.'; }
      else if (seen.level === 'silent') { over = 'Last heard from you'; big = ago(seen.heardAgo); small = 'Nothing is being read.'; }
      else if (seen.level === 'waiting') small = seen.opening ? 'One moment.' : 'Looking for you. Sit where the camera can see your face and chest.';
      else if (seen.level === 'pulse') { big = 'still here'; small = seen.heartKnown ? 'That\'s your heartbeat.' : 'Your heartbeat isn\'t readable right now.'; }
      else if (seen.level === 'breath') small = seen.breath === null ? 'Too weak for your face.' : 'Too weak for your face. That\'s your breathing.';
      on = { video: on.video, face: !lost && seen.layers.face, voice: seen.layers.voice, breath: !lost && seen.breath !== null, pulse: seen.heartKnown };
      set('breathtext', !lost && seen.breath === null && seen.layers.breath ? 'Breathing: sit still' : 'Breathing');
    }
    figure.draw(c, w, h);
    if (cam.canvas.width > 300) lineUp(cam.canvas, cam.canvas.width / cam.canvas.height, figure, { x: 0, y: 0, w, h }, { w, h });
    $('picture').classList.toggle('video', real); if (real) big = small = '';
    const { sky, shirt, text } = figure.scene();
    if (lit !== sky + shirt) { lit = sky + shirt; const p = $('picture').style; p.setProperty('--sky', sky); p.setProperty('--shirt', shirt); p.setProperty('--text', text); }
    $('words').hidden = !(big || small); set('over', over); set('big', big); set('small', small);
    for (const k of ['video', 'face', 'voice', 'breath', 'pulse']) $(`s-${k}`).classList.toggle('on', !!on[k]);
  }
  requestAnimationFrame(frame);
}
const SAMPLE = faceAt(15000).points, SAMPLE_X = new Figure().middle(SAMPLE);
connect(); requestAnimationFrame(frame);
if (location.search.includes('test')) globalThis.stillHere = { get video() { return video && { sending: video.sending, kbps: Math.round(video.kbps), room: video.room, fps: video.rate, limit: video.limit, high: video.high, state: video.pc?.connectionState, rest: Math.max(0, video.restUntil - Date.now()) }; }, get state() { return s; }, get seen() { return seenBy.look(Date.now()); }, get heard() { return speaker?.heard ?? 0; } };
