// Plays a kept minute. It goes through the same sender, network and receiver as a call,
// so turning the network down here does what a weak network does there.
import { Figure } from '../src/figure.js';
import { kind, makeVideo } from './film.js';
import { fromDots } from '../src/portrait.js';
import { glass } from '../src/glass.js';
import { Link } from '../src/link.js';
import { Receiver } from '../src/receiver.js';
import { Ring, pulse, waves } from '../src/ring.js';
import { unpack } from '../src/recording.js';
import { Sender } from '../src/sender.js';
import { Speaker } from '../src/voice.js';
import { HERE, ago } from '../src/words.js';
import { ZONES, placeOf, rangeText, speedAt, speedText, zoneAt } from './meter.js';
import { $, calm, cover, ending, pose, set, show, size, uncover } from './screen.js';
import { BACK, NEED, backAt, bestMoment, networkAt } from './story.js';

const TOP = 30;                     // kbit/s to start with. A kept minute has no video in it, so more than this adds nothing to see
const HINT = 'Drag to make the network worse on purpose and see what each side of a call would see.', YOURS = 'Your turn. Drag to make the network worse on purpose and see what each side sees.', NO_VIDEO = 'A call shows real video at this speed. This minute has none in it, so you still see the dots.';
const PAUSE = 'M6 4h4v16H6zM14 4h4v16h-4z', PLAY = 'M7 4l13 8-13 8z';
const WHAT = 'A call that shows you\'re there when the network can\'t carry video.';
let recording, portrait = null, main, others = [], speaker = null, clock = 0, begin = 0;
let playing = false, waiting = false, home = false, kbps = TOP, before = null;
let stage = 'play', moment = null, face = null, turn = false;          // stage: the front page rings, then tells its story, then hands over the slider. face: when their face came back

// One network carrying the minute to one screen.
class Feed {
  index = 0; phone = new Receiver();
  constructor(at) {
    this.link = new Link((bytes, now) => this.phone.accept(bytes, now));
    this.sender = new Sender(this.link.send, this.link.drop, this.link.backlog); this.sender.useVoice(true);       // a call has a voice on it, so a silent minute keeps to the same limits
    this.figure = new Figure(recording.look); this.figure.calm = calm; this.figure.photo = portrait;
    if (at) { this.sender.take({ kind: 'status', t: at, present: true }); while (recording.events[this.index].t < at) this.index++; }
  }
  step(now, speed) {
    this.sender.setNetwork(speed); this.link.setNetwork(speed); const { events } = recording;
    while (this.index < events.length && events[this.index].t <= now) this.sender.take(events[this.index++]);
    this.link.tick(now);
  }
}

const STOPS = [0, .6, 4, TOP, 300].map((k) => Math.round(placeOf(k) * 1000)), [NONE, HEART, BREATH, FACE] = STOPS;        // where each name under the slider takes you

// from: where in the minute to come in. The moments just before it go by unseen and unheard, while the readings arrive.
function connect(from = recording.voice ? 0 : 900) {
  begin = from; const at = Math.max(0, begin - 3600); clock = at; speaker?.hush();
  main = new Feed(at); for (const o of others) o.feed = new Feed(at);
  while (clock < begin) step(1000 / 60); main.phone.takeVoice(clock);
}

function step(ms) {
  clock += ms; main.step(clock, kbps); main.figure.update(main.phone.look(clock), ms);
  for (const o of others) { o.feed.step(clock, o.speed(clock - begin)); o.feed.figure.update(o.feed.phone.look(clock), ms); }
}

function picture(ms) {
  const seen = main.phone.look(clock);
  if (clock < 2600 && recording.voice && seen.level === 'waiting') main.figure.fade.body = 1;        // the still shape stays up until they come through
  else show(seen, main.figure, recording.name, ms, recording.voice, false, ZONES[zoneAt(kbps)].name === 'video', stage === 'story' ? tale : null);
  for (const o of others) if (o.visible) o.draw();
}

// The front page's story, in words: you're the one with the weak network. Each line waits for what really arrived, not for the timetable.
function tale(seen, said) {
  const who = recording.name;
  if (seen.held && seen.level !== 'pulse') return { big: '', small: 'Your network just dropped.' };
  if (seen.level === 'face') return face === null && clock - begin < backAt ? { big: '', small: `Your network can't carry video, so ${who} gets through as dots.` } : { big: 'There you are', small: 'Your signal is back.' };
  if (seen.level === 'breath') return { big: '', small: seen.breath === null ? 'It got weaker. A face doesn\'t fit now.' : `It got weaker. Only ${who}'s breathing fits now.` };
  if (seen.level === 'pulse' && seen.heartKnown && !seen.held) return { big: HERE, small: `Almost nothing gets through. That's ${who}'s heartbeat.` };
  return said;
}
function told() {
  const at = clock - begin; kbps = networkAt(at); set('speed', speedText(kbps)); const seen = main.phone.look(clock);
  if (at > backAt && seen.level === 'face' && !seen.held) face ??= at;
  if (at > NEED || (face !== null && at - face > BACK)) handOver();
}
// Now it's theirs. The minute starts again from the top, so there's plenty of it to play with.
function handOver(go = true) {
  const had = $('app').contains(document.activeElement); stage = 'play'; turn = true; ring.stop(); uncover(); document.body.classList.remove('calling', 'story'); $('skip').hidden = true; set('name', 'Still Here'); set('netlabel', 'Network speed');
  $('network').value = FACE; weaken(); connect(recording.voice ? 1200 : 900); size(); picture(0); play(go); if (had) $('network').focus({ preventScroll: true });
  if (!calm) for (const e of [$('picture'), $('replay')]) e.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 600, easing: 'ease-out' });
}
const ring = new Ring('phone', () => { if (!calm) { pulse($('answer')); waves($('answer')); } });
function calling(day) {
  stage = 'ring'; moment = bestMoment(recording.events, recording.length); document.body.classList.add('calling'); $('skip').hidden = false; pose(recording.look, true);
  cover({ big: recording.name, small: 'is calling', button: 'Answer', note: `${recording.madeUp ? 'Made-up movement. Nobody is really calling.' : `A real minute, recorded on ${day}. Nobody is calling right now.`} Tap anywhere to hear it ring.` });
  for (const n of ['pointerdown', 'keydown', 'touchend']) addEventListener(n, (e) => { if (ring.on && !e.target.closest?.('#answer,#skip')) ring.wake(); }, { passive: true });
  // The voice, if the minute has one, may only start from a tap.
  const sound = recording.voice ? import(/* @vite-ignore */ new URL('/sound.js', document.baseURI).href).catch(() => null) : null, hear = async () => { if (!sound) return; speaker = new Speaker(); speaker.ctx.resume(); const s = await sound; if (s) await speaker.load(s.OpusDecoder); };
  $('answer').onclick = async () => {
    ring.pickup(); await hear(); if (moment === null) return handOver();         // too short for the story
    uncover(); document.body.classList.remove('calling'); document.body.classList.add('story'); set('name', recording.name); set('netlabel', 'Your network'); $('skip').focus({ preventScroll: true });
    scrollTo(0, 0); stage = 'story'; face = null; kbps = TOP; connect(moment); size(); picture(0); play(true);
  };
  $('skip').onclick = async () => { ring.stop(); if (stage === 'ring') await hear(); handOver(!calm); };      // for people who ask for less motion, it waits for Play
  ring.start();
}

function frame(now) {
  const ms = Math.min(100, now - (before ?? now)); before = now;
  if (playing) {
    if (stage === 'story') told();
    step(ms);
    for (const h of main.phone.takeVoice(clock)) speaker?.play(h);
    picture(0);
    const at = Math.min(clock, recording.length);
    $('bar').firstElementChild.style.width = `${(at / recording.length) * 100}%`;
    set('clock', `${Math.floor(at / 60000)}:${String(Math.floor(at / 1000) % 60).padStart(2, '0')}`);
    if (clock >= recording.length) {
      play(false);
      ending('That was the minute', recording.madeUp ? 'In a real call, every movement comes from the person\'s camera. This minute was made up to show the drawing.' : `This was a recording, not a live call.${home ? '' : ` Still Here is ${WHAT[0].toLowerCase()}${WHAT.slice(1)}`}`, 'Play again');
    }
  }
  else if (stage === 'ring' && !calm && !document.hidden && others.some((o) => o.visible)) { step(ms); for (const o of others) if (o.visible) o.draw(); if (clock >= recording.length) connect(); }        // further down the page, life goes on while it rings
  requestAnimationFrame(frame);
}

function play(on) {
  playing = on; waiting = false; before = null;
  if (on) speaker?.ctx.resume(); else speaker?.hush();
  $('icon').setAttribute('d', on ? PAUSE : PLAY);
  $('toggle').setAttribute('aria-label', on ? 'Pause' : 'Play');
}

function weaken() {
  const x = $('network').value / 1000;
  kbps = speedAt(x);
  $('track').style.setProperty('--at', `${x * 100}%`); $('track').style.setProperty('--v', x);
  const zone = zoneAt(kbps), text = speedText(kbps); set('speed', text); $('zones').dataset.now = ZONES[zone].name; set('hint', ZONES[zone].name === 'video' ? NO_VIDEO : turn ? YOURS : HINT);
  $('network').setAttribute('aria-valuetext', `${text} kbit/s, ${$('zones').children[zone].firstChild.data}`);
}

// The same minute, sent over four networks at once.
function four() {
  const who = recording.name, on = (speed) => () => speed;
  for (const [speed, title, text] of [
    [on(TOP), '30 kbit/s', `A face that moves when ${who} moves.`], [on(2), '2 kbit/s', `${who}'s breathing.`], [on(.3), '0.3 kbit/s', `${who}'s heartbeat.`],
    [(t) => (t < 1500 ? TOP : 0), 'Nothing', 'The last picture, held still, and how long ago it was.'],
  ]) {
    const li = document.createElement('li'), view = document.createElement('div'), canvas = document.createElement('canvas'), since = document.createElement('span'), h = document.createElement('h3'), p = document.createElement('p');
    view.className = 'view'; since.className = 'since'; h.textContent = title; p.textContent = text; canvas.setAttribute('aria-hidden', 'true'); const plate = document.createElement('div'); plate.className = 'plate'; plate.append(h, p); view.append(canvas, since, plate); li.append(view); $('four').append(li); glass(plate);
    const o = { speed, visible: false, draw() {
      const d = Math.min(2, devicePixelRatio || 1), w = canvas.clientWidth, h = canvas.clientHeight, f = o.feed.figure, c = canvas.getContext('2d');
      if (canvas.width !== Math.round(w * d) || canvas.height !== Math.round(h * d)) { canvas.width = Math.round(w * d); canvas.height = Math.round(h * d); f.drawn = ''; }
      if (o.last !== f) { o.last = f; f.drawn = ''; f.floor = [.7, .95]; f.seat = (a, b) => ({ S: Math.min(b * .44, a * .62), ox: a * .5, oy: b * .38, hy: b * .4 }); }
      c.setTransform(d, 0, 0, d, 0, 0); f.draw(c, w, h); view.style.setProperty('--sky', f.scene().sky);
      const seen = o.feed.phone.look(clock), text = seen.level === 'silent' || seen.level === 'away' ? ago(seen.heardAgo) : ''; if (since.textContent !== text) since.textContent = text;
    } };
    others.push(o); new IntersectionObserver(([e]) => { o.visible = e.isIntersecting; if (o.visible && o.feed) o.draw(); }).observe(view);
  }
}

// Weak, breathing only, heartbeat only, then gone, as a video file.
let link = '';
async function save() {
  const was = playing, stop = new AbortController(), madeOf = recording.madeUp ? 'Made-up movement. Nobody was filmed.' : `${$('label').textContent}. Not live.`; play(false); speaker?.hush();
  $('film').hidden = false; $('filmget').hidden = true; set('filmclose', 'Cancel'); set('filmtext', 'Getting ready'); $('filmclose').focus(); $('filmclose').onclick = () => { stop.abort(); $('film').hidden = true; if (was) play(true); };
  try {
    const sound = recording.voice ? await import(/* @vite-ignore */ new URL('/sound.js', document.baseURI).href).catch(() => null) : null;
    const file = await makeVideo({ recording, feed: (at) => new Feed(at), view: $('filmview'), label: madeOf, decoder: sound?.OpusDecoder, signal: stop.signal, onLeft: (s) => set('filmtext', `Making your video. ${s} seconds left. Keep this page open.`) });
    if (link) URL.revokeObjectURL(link); const a = $('filmget'); link = a.href = URL.createObjectURL(file); a.download = file.name; a.hidden = false; a.click(); set('filmtext', `Saved as ${file.name}. Look in your downloads.`); set('filmclose', 'Done');
    if (location.search.includes('test')) globalThis.stillHereFilm = file;
  } catch (err) { if (err.name === 'AbortError') return; console.error(err); set('filmtext', err.message); set('filmclose', 'Close'); }
}

// front: this is the front page, so it also says what Still Here is
export async function replay(bytes, front = false) {
  if (front) document.body.classList.add('front');
  home = front;
  recording = unpack(bytes); if (recording.dots) try { portrait = fromDots(recording.dots); } catch (err) { console.warn('dots', err); }
  const day = new Date(`${recording.madeAt}T12:00`).toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' });
  $('label').textContent = recording.madeUp ? 'Made-up movement. Nobody was filmed.' : `Recording, ${day}${front ? '. Not live.' : ''}`;
  const move = () => { weaken(); if (!playing && $('ring').hidden && $('end').hidden) play(true); };       // a slider that does nothing looks broken
  $('network').addEventListener('input', move);
  [...$('zones').children].forEach((b, i) => { b.querySelector('small').textContent = rangeText(i); b.onclick = () => { $('network').value = STOPS[i]; move(); }; });
  $('toggle').addEventListener('click', () => play(!playing));
  const start = () => { $('network').value = FACE; weaken(); };
  $('again').addEventListener('click', () => { $('end').hidden = true; kbps = TOP; connect(); start(); play(true); });
  // Hidden behind another tab, it waits. A silent one carries on when you're back, unless you were the one who paused it.
  // One with a voice waits for Play, so nobody is startled.
  document.addEventListener('visibilitychange', () => {
    if (stage === 'ring') { if (document.hidden) ring.stop(); else ring.start(); }
    if (document.hidden) { if (playing) { play(false); waiting = !recording.voice || stage === 'story'; } } else if (waiting) play(true);
  });
  if (!front && kind()) { $('save').hidden = false; $('save').onclick = save; }
  if (front) four();
  connect(); start(); if (!front) set('name', recording.name); requestAnimationFrame(frame);
  if (front) calling(day);
  else if (recording.voice) {            // sound needs a tap first
    const sound = import(/* @vite-ignore */ new URL('/sound.js', document.baseURI).href).catch(() => null);
    pose(recording.look, true);
    cover({ big: recording.name, small: 'one minute, kept from a call', button: 'Play', note: `This is a recording from ${day}. It isn't live. Video is never kept, only ${recording.voice ? 'their voice and ' : ''}what the camera read${recording.dots ? ', and the colours of these dots' : ''}.` });
    $('answer').onclick = async () => { uncover(); speaker = new Speaker(); const s = await sound; if (s) await speaker.load(s.OpusDecoder); play(true); };
  } else { picture(0); play(!calm); }          // for people who ask for less motion, it waits for Play
  if (location.search.includes('test')) globalThis.stillHere = { get seen() { return main.phone.look(clock); }, get clock() { return clock; }, get figure() { return main.figure; }, get heard() { return speaker?.heard; }, get stage() { return stage; }, get at() { return clock - begin; }, get kbps() { return kbps; }, ring, jump(ms) { while (clock < ms) { if (stage === 'story') told(); step(1000 / 60); } picture(0); }, play };
}
