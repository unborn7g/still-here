import { HEAD } from '../../app/wire.js';
import { BREATH, LEVELS } from './notes.js';
const $ = (id) => document.getElementById(id), W = 640, H = 480;
let step = -2, audio, started = false, done = false, level = -1, writer = null, out = null, pc = null, back = null, door = null, dropped = 0;
const ws = new WebSocket(`ws://${location.host}/`); ws.binaryType = 'arraybuffer';
const send = (o) => { if (ws.readyState === 1) ws.send(JSON.stringify(o)); };
const trouble = (text) => send({ do: 'trouble', text: String(text) });
function beep(loud) { for (let i = 0; i < (loud ? 3 : 1); i++) { const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime + i * .28; o.frequency.value = loud ? 880 : 620; g.gain.setValueAtTime(loud ? .3 : .12, t); g.gain.exponentialRampToValueAtTime(.001, t + .22); o.connect(g).connect(audio.destination); o.start(t); o.stop(t + .24); } }
function speak(text) { if (!text) return; try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text), v = speechSynthesis.getVoices().find((x) => x.localService && x.lang.startsWith('en')); if (v) u.voice = v; speechSynthesis.speak(u); } catch { /* the words are on screen */ } }

if (!globalThis.MediaStreamTrackGenerator || !globalThis.MediaStreamTrackProcessor) { $('big').textContent = 'Open this page in Chrome or Edge'; $('small').textContent = `This browser can't do the test. Copy ${location.origin} into Chrome or Edge.`; $('form').hidden = true; }

// A real video call from this page to itself, so the squeezing is the real thing.
async function call() {
  const near = new MediaStreamTrackGenerator({ kind: 'video' }); near.contentHint = 'motion'; writer = near.writable.getWriter();
  $('nearv').srcObject = new MediaStream([near]); $('nearv').play().catch(() => {});
  pc = new RTCPeerConnection(); back = new RTCPeerConnection();
  pc.onicecandidate = ({ candidate }) => candidate && back.addIceCandidate(candidate).catch(trouble); back.onicecandidate = ({ candidate }) => candidate && pc.addIceCandidate(candidate).catch(trouble);
  pc.onconnectionstatechange = () => { if (pc.connectionState === 'failed') trouble('the call to itself failed'); };
  back.ontrack = ({ track }) => { $('farv').srcObject = new MediaStream([track]); $('farv').play().catch(() => {}); hand(track.clone()).catch(trouble); };
  out = pc.addTransceiver(near, { direction: 'sendonly', sendEncodings: [{ maxBitrate: LEVELS[0].kbps * 1000, maxFramerate: 30 }] }).sender;
  await pc.setLocalDescription(); await back.setRemoteDescription(pc.localDescription); await back.setLocalDescription(); await pc.setRemoteDescription(back.localDescription);
  let last = null;
  setInterval(async () => {
    if (done) return; const s = { do: 'call', dropped }; let bytes = 0, codec;
    for (const r of (await pc.getStats()).values()) if (r.type === 'outbound-rtp') { bytes = r.bytesSent; s.w = r.frameWidth; s.h = r.frameHeight; s.fps = r.framesPerSecond; codec = r.codecId; } else if (r.type === 'codec') s.codec = r.mimeType;
    const at = performance.now(); if (last) { s.kbps = Math.round(((bytes - last.bytes) * 8) / (at - last.at)); send(s); } last = { bytes, at };
  }, 1000);
}
async function quality(l) {
  if (!out || l === level) return; level = l; const p = out.getParameters(); if (!p.encodings?.length) { level = -1; return; }
  p.encodings[0].maxBitrate = LEVELS[l].kbps * 1000; p.degradationPreference = 'maintain-framerate'; await out.setParameters(p).catch(trouble);
}
// Each picture that comes out of the call goes to the second reader, always at the same size.
async function hand(track) {
  const reach = () => { if (done) return; door = new WebSocket(`ws://${location.hostname}:${FAR}/`); door.onclose = () => setTimeout(reach, 400); };       // it takes a moment to open
  reach();
  const c = new OffscreenCanvas(W, H).getContext('2d', { willReadFrequently: true, alpha: false }), reader = new MediaStreamTrackProcessor({ track, maxBufferSize: 3 }).readable.getReader();
  for (;;) {
    const { value: f, done: end } = await reader.read(); if (end || done) { f?.close(); return; }
    if (door.readyState !== 1 || door.bufferedAmount > 6e6) { dropped++; f.close(); continue; }
    const at = f.timestamp; c.drawImage(f, 0, 0, W, H); f.close();
    const b = new Uint8Array(16 + W * H * 4), d = new DataView(b.buffer); d.setUint16(0, W, true); d.setUint16(2, H, true); d.setFloat64(8, at, true); b.set(c.getImageData(0, 0, W, H).data, 16); door.send(b);
  }
}
function picture(b) {
  if (!writer) return; const d = new DataView(b.buffer), w = d.getUint16(2, true), h = d.getUint16(4, true);
  const f = new VideoFrame(b.subarray(HEAD), { format: 'I420', codedWidth: w, codedHeight: h, timestamp: Math.round(performance.now() * 1000) });
  if (writer.desiredSize > 0) writer.write(f).catch(() => {}); else { dropped++; f.close(); }
}

const BEFORE = { near: ['Starting the camera', 'Sit with your face and upper chest in view.'], picture: ['Getting your picture', 'Stay in view.'], far: ['Starting the second reader', 'It reads the video after the call has squeezed it. The first time can take a minute.'] };
ws.onmessage = ({ data }) => {
  if (typeof data !== 'string') return picture(new Uint8Array(data));
  const m = JSON.parse(data);
  if (m.saved) { $('form').hidden = true; $('notes').textContent = m.summary; $('small').textContent = 'Saved. Now drag call-test-notes, call-test-readings and call-test-log from your folder into our chat.'; return; }
  if (m.done) {
    done = true; pc?.close(); back?.close(); door?.close(); beep(true); speak(m.ok ? 'Done.' : 'It stopped early.');
    $('big').textContent = m.ok ? 'Done' : 'It couldn\'t finish'; $('small').textContent = 'Drag call-test-notes, call-test-readings and call-test-log from this folder into our chat.';
    $('notes').hidden = false; $('notes').textContent = `${m.folder}\n\n${m.summary}`; $('ring').hidden = $('stop').hidden = true; $('left').textContent = '';
    if (m.before !== null) { $('form').hidden = false; $('ask').textContent = 'Credits in your account now (it may take a few minutes to update)'; $('credits').value = ''; $('go').textContent = 'Save'; }
    return;
  }
  if (!started) return;
  quality(m.level);
  if (m.step < 0) { const [a, b] = BEFORE[m.phase] ?? BEFORE.near; $('big').textContent = a; $('small').textContent = b; $('left').textContent = `${m.secs}s`; }
  else {
    if (m.step !== step) { step = m.step; beep(); setTimeout(() => speak(m.say), 250); }
    $('big').textContent = m.big; $('small').textContent = m.small; $('left').textContent = `${m.left}s`; $('ring').hidden = !m.ring;
  }
  for (const who of ['near', 'far']) {
    const v = m[who], p = $(`${who}p`); p.hidden = !v.pulse; if (v.pulse) { p.textContent = `${v.pulse[0]} a minute`; p.className = v.pulse[1] ? '' : 'unsure'; }
    const c = $(`${who}c`), w = c.width = c.clientWidth, h = c.height = c.clientHeight, x = c.getContext('2d'); if (v.trace.length < 3) continue;
    const y = v.trace.map((t) => t[1]), lo = Math.min(...y), hi = Math.max(...y); x.beginPath(); v.trace.forEach(([ago, q], i) => x[i ? 'lineTo' : 'moveTo'](w - (ago / 12000) * w, h - 10 - ((q - lo) / (hi - lo || 1)) * (h - 20))); x.strokeStyle = '#ffc02e'; x.lineWidth = 3; x.lineJoin = 'round'; x.stroke();
  }
};
ws.onclose = () => { if (!done) { $('big').textContent = 'The black window has closed'; $('small').textContent = 'Send me a screenshot of it, or start it again and refresh this page.'; $('ring').hidden = $('stop').hidden = $('form').hidden = true; $('left').textContent = ''; } };
$('form').onsubmit = async (e) => {
  e.preventDefault(); const credits = $('credits').value;
  if (done) return send({ do: 'credits', credits });
  audio = new AudioContext(); started = true; $('form').hidden = true; $('stop').hidden = false;
  try { await call(); } catch (err) { trouble(err.message); }
  send({ do: 'start', credits });
};
$('stop').onclick = () => send({ do: 'stop' });
(function ring() { const k = .5 - .5 * Math.cos(((Date.now() % BREATH) / BREATH) * 2 * Math.PI); $('ring').style.transform = `scale(${.45 + .55 * k})`; requestAnimationFrame(ring); })();
