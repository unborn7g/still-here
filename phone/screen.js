// Draws what the receiver says is true, and puts it into words.
import { Figure, fewer } from '../src/figure.js';
import { light, onLight } from '../src/pace.js';
import { lineUp } from '../src/video.js';
import { HERE, ago, say } from '../src/words.js';
export const $ = (id) => document.getElementById(id);
export const set = (id, text) => { if ($(id).textContent !== text) $(id).textContent = text; };
export const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;

const c = $('picture').getContext('2d'), body = document.body.classList;
let W = 0, H = 0, latest = null, told = '';
const sharp = innerWidth < 800 ? 2 : 3;
export function size() {
  const box = { width: $('picture').offsetWidth, height: $('picture').offsetHeight }, d = Math.min(light ? 1 : sharp, devicePixelRatio || 1);
  W = box.width; H = box.height;
  $('picture').width = Math.round(W * d); $('picture').height = Math.round(H * d);
  c.setTransform(d, 0, 0, d, 0, 0); if (latest) latest.drawn = '';
}
new ResizeObserver(() => { size(); if (latest) { place(latest); latest.draw(c, W, H); } }).observe($('picture'));

// Where the person goes, so the two big words fit around them. hy: where the heartbeat goes when it's all that's left.
function place(figure) {
  const story = body.contains('story'), front = body.contains('front') && !story, wide = W >= 800 || W > H, ringing = body.contains('calling') && !wide, kept = !front && !story && !body.contains('call') && !figure.poster;       // kept: a kept minute, with the meter under it
  if ($('stage').classList.contains('small')) { figure.bay = null; figure.floor = [.9, 1.2]; figure.seat = null; return; }
  figure.calm = calm; figure.floor = wide ? [.86, 1.01] : ringing ? [1 - 350 / H, 1 - 300 / H] : story ? [.66, .76] : front ? [1 - 416 / H, 1 - 364 / H] : kept ? [1 - 310 / H, 1 - 252 / H] : [.66, .77];
  const box = front && wide ? $('replay').getBoundingClientRect() : null, page = box && $('picture').getBoundingClientRect(); figure.bay = box && { x: box.left - page.left - 14, y: box.top - page.top - 6 };
  figure.seat = (w, h) => (wide ? { S: Math.min(h * (front || figure.poster ? .43 : .385), w * .3), ox: w * .5, oy: h * .41 } : ringing ? { S: (h - 472) * .52, ox: w * .5, oy: 186 + (h - 472) * .52 } : front ? { S: Math.min((h - 296) * .345, w * .56), ox: w * .5, oy: (h - 296) * .41, hy: (h - 296) * .56 } : figure.poster ? { S: Math.min(h * .32, w * .64), ox: w * .5, oy: h * .45 } : kept ? { S: Math.min((h - 231) * .4, w * .62), ox: w * .48, oy: (h - 231) * .47, hy: (h - 231) * .52 } : { S: Math.min(h * .33, w * .66), ox: w * .48, oy: h * .37, hy: h * .43 });
}

// The whole page takes its light from the drawing.
export let brief = '';               // the same, in a few words, for when they're the small view
let lit = '', cost = 0, doneAt = 0;
onLight(() => { fewer(true); size(); });
function paint(figure, now = false) {
  const from = performance.now();
  if (now || figure !== latest || from - doneAt > cost * .8) {            // a slow phone draws less often, so it still answers taps
    if (figure !== latest) figure.drawn = '';
    latest = figure; place(figure); figure.draw(c, W, H);
    doneAt = performance.now(); const took = doneAt - from; if (took > 1) { cost += (Math.min(90, took) - cost) * .15; }
  }
  const { sky } = figure.scene();
  if (lit === sky) return;
  lit = sky; document.documentElement.style.setProperty('--sky', sky);
  document.querySelector('meta[name=theme-color]').content = sky;
}
// Someone who hasn't been answered yet is only a shape.
export function pose(look, awake) { const f = new Figure(look); f.pose(awake); size(); paint(f, true); }

export function show(seen, figure, who, ms, hasVoice, video = false, room = false, tale = null) {        // room: the network could carry video, but this is a kept minute and has none. tale: other words for the same moment
  figure.video = video; figure.update(seen, ms); paint(figure);
  const cam = $('video'), front = body.contains('front') && !tale;
  if (cam.videoWidth) lineUp(cam, cam.videoWidth / cam.videoHeight, figure, { x: 0, y: 0, w: W, h: H }, { w: W, h: H });
  body.toggle('video', video);
  const lost = seen.level === 'away' || seen.level === 'silent' || seen.level === 'waiting';
  let big = front && !lost ? HERE : '', small = '', over = '';
  if (video) { /* the real picture speaks for itself */ }
  else if (seen.level === 'away') { const v = seen.layers.voice; over = `${v ? 'Last saw' : 'Last heard from'} ${who}`; big = ago(v ? seen.seenAgo : seen.heardAgo); small = v ? 'You can still hear them.' : 'Their camera can’t see them.'; }
  else if (seen.level === 'silent') { over = `Last heard from ${who}`; big = ago(seen.heardAgo); small = 'Nothing is getting through.'; }
  else if (seen.level === 'waiting') { big = seen.opening ? 'One moment' : 'Waiting'; small = seen.opening ? `${who} is coming through.` : `Nothing has arrived from ${who} yet.`; }
  else if (seen.held) { small = seen.level === 'pulse' ? `${who}'s next heartbeat is late.` : 'The network just dropped.'; if (seen.level === 'pulse') big = HERE; }
  else if (seen.level === 'pulse') { big = HERE; small = seen.heartKnown ? `That's ${who}'s heartbeat.${front ? ' Nothing else fits.' : ''}` : 'Their heartbeat isn\'t readable right now.'; }
  else if (seen.level === 'breath') small = seen.breath === null ? 'The network is too weak for a face.' : `${hasVoice && !seen.layers.voice ? 'Too weak for a face or a voice.' : 'Too weak for a face.'} That's ${who} breathing.`;
  else if (front) small = `${room ? '' : 'Too weak for video. '}These dots move because ${who} moves.`;
  if (tale) ({ big, small } = tale(seen, { big, small }));
  set('over', over); say($('big'), big); set('small', small);
  // Said aloud once per change, for people using a screen reader. Not every second.
  brief = video ? '' : lost ? `Last heard ${ago(seen.heardAgo ?? 0)}` : { face: 'Their network is weak', breath: 'Only their breathing gets through', pulse: 'Only their heartbeat gets through' }[seen.level] ?? '';
  const now = `${video}${seen.level}${!!seen.held}${seen.level === 'breath' && seen.breath === null}${tale ? big : ''}`;
  if (now !== told) { told = now; set('spoken', video ? `You can see ${who} on video.` : seen.level === 'face' && !seen.held && !tale ? `The drawing is moving as ${who} moves.` : [over, big, small].filter(Boolean).join('. ')); }
  body.toggle('lost', lost && !video); body.toggle('ring', figure.fade.big > .4);
  $('picture').setAttribute('aria-label', lost || seen.held ? `${who}, not moving` : { face: `A drawing of ${who} made of dots, moving as they move`, breath: `${who}'s shoulders, breathing`, pulse: `${who}'s heartbeat` }[seen.level]);
}

export function cover({ big, small = '', button = '', note = '' }) {
  set('caller', big); $('caller').classList.toggle('long', big.length > 6); set('ringsmall', small); set('answer', button); set('ringlabel', note);
  $('answer').hidden = !button; $('ring').hidden = false; body.add('covered');
}
export const uncover = () => { $('ring').hidden = true; body.remove('covered'); };
export function ending(big, small, button) { set('endbig', big); set('endsmall', small); $('again').textContent = button; $('again').hidden = !button; $('end').hidden = false; if (button) $('again').focus({ preventScroll: true }); }
