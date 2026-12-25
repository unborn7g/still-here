// Draws what the receiver says is true, and puts it into words.
import { Figure } from '../src/figure.js';
import { lineUp } from '../src/video.js';
export const $ = (id) => document.getElementById(id);
export const set = (id, text) => { if ($(id).textContent !== text) $(id).textContent = text; };

const c = $('picture').getContext('2d');
let W = 0, H = 0, latest = null, told = '';
export function size() {
  const box = $('picture').getBoundingClientRect(), d = Math.min(3, devicePixelRatio || 1);
  W = box.width; H = box.height;
  $('picture').width = Math.round(W * d); $('picture').height = Math.round(H * d);
  c.setTransform(d, 0, 0, d, 0, 0);
}
new ResizeObserver(() => { size(); if (latest) latest.draw(c, W, H); }).observe($('picture'));

// The whole page takes its light from the drawing.
let lit = '';
function paint(figure) {
  latest = figure; figure.draw(c, W, H);
  const { sky, shirt, text } = figure.scene();
  if (lit === sky + shirt) return;
  lit = sky + shirt; const s = document.documentElement.style;
  s.setProperty('--sky', sky); s.setProperty('--shirt', shirt); s.setProperty('--text', text);
  document.querySelector('meta[name=theme-color]').content = sky;
}
// Someone who hasn't been answered yet is only a shape. A kept minute opens on the still photo print.
export function pose(look, awake, photo = null) { const f = new Figure(look); f.photo = photo; f.pose(awake); if (photo) f.points = null; size(); paint(f); }

export const ago = (ms) => {
  const s = Math.max(1, Math.round(ms / 1000));
  if (s < 60) return `${s} second${s === 1 ? '' : 's'} ago`;
  const m = Math.floor(s / 60);
  return m < 60 ? `${m} minute${m === 1 ? '' : 's'} ago` : `${Math.floor(m / 60)} h ${m % 60} min ago`;
};

export function show(seen, figure, who, ms, hasVoice, video = false) {
  const panel = $(document.body.classList.contains('call') ? 'live' : 'replay').getBoundingClientRect(); figure.floor = panel.height ? Math.max(0, innerHeight - panel.top) : 0;      // the small heart stays above the buttons
  figure.video = video; figure.update(seen, ms); paint(figure);
  const cam = $('video');
  if (cam.videoWidth) { const m = $('picture').parentElement; lineUp(cam, cam.videoWidth / cam.videoHeight, figure, { x: m.offsetLeft, y: m.offsetTop, w: W, h: H }, { w: innerWidth, h: innerHeight }); }
  document.body.classList.toggle('video', video);
  let big = '', small = '', over = '';
  if (video) { /* the real picture speaks for itself */ }
  else if (seen.level === 'away') { const v = seen.layers.voice; over = `${v ? 'Last saw' : 'Last heard from'} ${who}`; big = ago(v ? seen.seenAgo : seen.heardAgo); small = v ? 'You can still hear them.' : 'Their camera can’t see them.'; }
  else if (seen.level === 'silent') { over = `Last heard from ${who}`; big = ago(seen.heardAgo); small = 'Nothing is getting through.'; }
  else if (seen.level === 'waiting') { big = seen.opening ? 'One moment' : 'Waiting'; small = seen.opening ? `${who} is coming through.` : `Nothing has arrived from ${who} yet.`; }
  else if (seen.held) { small = seen.level === 'pulse' ? `${who}'s next heartbeat is late.` : 'The network just dropped.'; }
  else if (seen.level === 'pulse') { big = 'Still here'; small = seen.heartKnown ? `That's ${who}'s heartbeat.` : 'Their heartbeat isn\'t readable right now.'; }
  else if (seen.level === 'breath') small = seen.breath === null ? 'The network is too weak for a face.' : `${hasVoice && !seen.layers.voice ? 'Too weak for a face or a voice.' : 'Too weak for a face.'} That's ${who} breathing.`;
  const lost = seen.level === 'away' || seen.level === 'silent' || seen.level === 'waiting';
  if (big || small) { set('over', over); set('big', big); set('small', small); }
  // Said aloud once per change, for people using a screen reader. Not every second.
  const now = `${video}${seen.level}${!!seen.held}${seen.level === 'breath' && seen.breath === null}`;
  if (now !== told) { told = now; set('spoken', video ? `You can see ${who} on video.` : seen.level === 'face' && !seen.held ? `The drawing is moving as ${who} moves.` : [over, big, small].filter(Boolean).join(' ')); }
  $('words').className = big || small ? (lost ? 'on lost' : seen.level === 'breath' || seen.held ? 'on low' : 'on') : '';
  set('name', who);
  $('zones').dataset.now = seen.held ? '' : seen.level;
  $('picture').setAttribute('aria-label', lost || seen.held ? `${who}, not moving` : { face: `A drawing of ${who}, moving as they move`, breath: `${who}'s shoulders, breathing`, pulse: `${who}'s heartbeat` }[seen.level]);
}

export function cover({ big, small = '', button = '', note = '' }) {
  set('caller', big); set('ringsmall', small); set('answer', button); set('ringlabel', note);
  $('answer').hidden = !button; document.body.classList.toggle('quiet', !button); $('ring').hidden = false; document.body.classList.add('covered');
}
export const uncover = () => { $('ring').hidden = true; document.body.classList.remove('covered'); };
export function ending(big, small, button) { set('endbig', big); set('endsmall', small); $('again').textContent = button; $('again').hidden = !button; $('end').hidden = false; if (button) $('again').focus(); }
