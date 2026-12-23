import { Figure } from '../../src/figure.js';
import { BREATH } from './notes.js';
const $ = (id) => document.getElementById(id), figure = new Figure({ hair: 'none' });
let now = null, step = -2, audio, before = performance.now(), started = false, done = false;
const fit = (c) => { const d = devicePixelRatio || 1, w = c.clientWidth, h = c.clientHeight; if (c.width !== Math.round(w * d)) c.width = Math.round(w * d); if (c.height !== Math.round(h * d)) c.height = Math.round(h * d); const x = c.getContext('2d'); x.setTransform(d, 0, 0, d, 0, 0); return [x, w, h]; };
function beep(loud) { for (let i = 0; i < (loud ? 4 : 1); i++) { const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime + i * .28; o.frequency.value = loud ? 880 : 620; g.gain.setValueAtTime(loud ? .35 : .15, t); g.gain.exponentialRampToValueAtTime(.001, t + .22); o.connect(g).connect(audio.destination); o.start(t); o.stop(t + .24); } }
function say(text) { try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text); const v = speechSynthesis.getVoices().find((x) => x.localService && x.lang.startsWith('en')); if (v) u.voice = v; speechSynthesis.speak(u); } catch { /* no voice: the words are on screen */ } }
const post = (url) => fetch(url, { method: 'POST', headers: { 'x-still-here': '1' } });
$('go').onclick = () => { audio = new AudioContext(); started = true; $('go').hidden = true; $('stop').hidden = false; $('big').textContent = 'Starting the camera'; $('small').textContent = 'Sit with your face and upper chest in view.'; post('/start'); };
$('stop').onclick = () => post('/stop');
const live = new EventSource('/live');
live.onmessage = (e) => {
  const m = JSON.parse(e.data);
  if (m.done) {
    done = true; live.close(); beep(true); say(m.ran ? (m.wifi ? 'Done. Turn your Wi-Fi back on.' : 'Done.') : 'It did not start.');
    $('big').textContent = !m.ran ? 'It didn\'t start' : m.wifi ? 'Done. Turn Wi‑Fi back on' : 'Done';
    $('small').textContent = `${m.ran ? 'Now' : 'The reason should be in the files.'} ${m.ran ? 'drag' : 'Drag'} camera-test-notes, camera-test-log and camera-test-readings from this folder into our chat.`;
    $('notes').hidden = false; $('notes').textContent = `${m.folder}\n\n${m.summary}`;
    $('ring').hidden = $('stop').hidden = true; $('left').textContent = $('hint').textContent = ''; return;
  }
  now = m;
  if (started && m.waiting !== null && m.waiting !== undefined) {
    $('big').textContent = 'Presage is getting ready';
    $('small').textContent = m.second ? 'Second try, breathing only this time, so no drawing. Stay in view.' : 'The first time can take a few minutes. Stay with your face and upper chest in view.';
    $('left').textContent = `${m.waiting}s`; $('hint').textContent = m.hint;
  }
  if (started && m.step >= 0) {
    if (m.step !== step) { step = m.step; beep(m.loud); setTimeout(() => say(m.say), m.loud ? 1100 : 250); }
    $('big').textContent = m.big; $('small').textContent = m.small; $('left').textContent = m.id === 'wifi' ? `up to ${m.left}s` : `${m.left}s`;
    $('ring').hidden = !m.ring; $('hint').textContent = m.id === 'leave' ? '' : m.hint;
  }
};
live.onerror = () => { if (!done) $('hint').textContent = 'The black window has closed. If the test didn\'t finish, send me a screenshot of it.'; };
function draw(t) {
  const ms = Math.min(100, t - before); before = t;
  const k = .5 - .5 * Math.cos(((Date.now() % BREATH) / BREATH) * 2 * Math.PI); $('ring').style.transform = `scale(${.45 + .55 * k})`;
  if (now) {
    if (now.face) $('tag').textContent = 'This is really you: face points and breath, live.';
    const [c, w, h] = fit($('face'));
    if (figure.points || now.face) {
      figure.update({ level: now.face ? 'face' : 'away', face: now.face ? Float32Array.from(now.face) : null, breath: now.face ? now.breath : null, beat: null, heartKnown: !!now.pulse && !!now.face }, ms);
      figure.draw(c, w, h);
    }
    const [l, lw, lh] = fit($('line')); l.clearRect(0, 0, lw, lh);
    if (now.trace?.length > 2) { const v = now.trace.map((p) => p[1]), a = Math.min(...v), b = Math.max(...v); l.beginPath(); now.trace.forEach(([ago, y], i) => l[i ? 'lineTo' : 'moveTo'](lw - (ago / 12000) * lw, lh - 12 - ((y - a) / (b - a || 1)) * (lh - 24))); l.strokeStyle = now.breathing ? '#ffc94d' : '#8e86b8'; l.lineWidth = 3; l.lineJoin = 'round'; l.stroke(); }
  }
  requestAnimationFrame(draw);
}
requestAnimationFrame(draw);
