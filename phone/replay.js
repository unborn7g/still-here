// Plays a kept minute. It goes through the same sender, network and receiver as a call,
// so turning the network down here does what a weak network does there.
import { Figure } from '../src/figure.js';
import { Link } from '../src/link.js';
import { Portrait } from '../src/portrait.js';
import { Receiver } from '../src/receiver.js';
import { unpack } from '../src/recording.js';
import { Sender } from '../src/sender.js';
import { Speaker } from '../src/voice.js';
import { $, cover, ending, pose, set, show, uncover } from './screen.js';

const TOP = 30;                     // kbit/s with the slider all the way up
const PAUSE = 'M6 4h4v16H6zM14 4h4v16h-4z', PLAY = 'M7 4l13 8-13 8z';
let recording, portrait = null, figure, sender, link, phone, speaker = null;
let clock = 0, index = 0, playing = false, waiting = false, home = false, kbps = TOP, before = null;

// Slider position to kbit/s. Each quarter or so is one level, so none of them is hard to find.
function speedAt(x) {
  const n = sender.needs;
  const stops = [[0, 0], [.1, 0], [.11, n.pulse], [.36, n.breath * .98], [.37, n.breath], [.66, n.face * .98], [.67, n.face], [1, TOP]];
  for (let i = 1; i < stops.length; i++) if (x <= stops[i][0]) {
    const [a, u] = stops[i - 1], [b, v] = stops[i], k = (x - a) / (b - a);
    return u > 0 ? u * (v / u) ** k : k < 1 ? 0 : v;
  }
  return TOP;
}

function connect() {
  phone = new Receiver();
  link = new Link((bytes, now) => phone.accept(bytes, now));
  sender = new Sender(link.send, link.drop, link.backlog); sender.useVoice(recording.voice);
  figure = new Figure(recording.look); figure.photo = portrait;
  speaker?.hush(); clock = index = 0;
}

function step(ms) {
  clock += ms;
  sender.setNetwork(kbps); link.setNetwork(kbps);
  const events = recording.events;
  while (index < events.length && events[index].t <= clock) sender.take(events[index++]);
  link.tick(clock);
}

function frame(now) {
  const ms = Math.min(100, now - (before ?? now)); before = now;
  if (playing) {
    step(ms);
    for (const h of phone.takeVoice(clock)) speaker?.play(h);
    const seen = phone.look(clock);
    if (clock < 2600 && recording.voice && seen.level === 'waiting') figure.fade.body = 1;        // the still shape stays up until they come through
    else show(seen, figure, recording.name, ms, recording.voice);
    const at = Math.min(clock, recording.length);
    $('bar').firstElementChild.style.width = `${(at / recording.length) * 100}%`;
    set('clock', `${Math.floor(at / 60000)}:${String(Math.floor(at / 1000) % 60).padStart(2, '0')}`);
    if (clock >= recording.length) {
      play(false);
      ending('That was the minute', recording.madeUp ? 'In a real call, every movement comes from the person\'s camera. This person and this minute were made on a computer to show how it works.' : `This was a recording, not a live call.${home ? '' : ` Still Here is ${WHAT[0].toLowerCase()}${WHAT.slice(1)}`}`, 'Play again');
    }
  }
  requestAnimationFrame(frame);
}

// With no voice, the first moment goes by unseen, so the drawing is whole from the first frame instead of fading in.
function settle() {
  if (recording.voice || clock) return;
  while (clock < 900) { step(1000 / 60); figure.update(phone.look(clock), 1000 / 60); }
}

function play(on) {
  if (on) settle();
  playing = on; waiting = false; before = null;
  if (on) speaker?.ctx.resume(); else speaker?.hush();
  $('icon').setAttribute('d', on ? PAUSE : PLAY);
  $('toggle').setAttribute('aria-label', on ? 'Pause' : 'Play');
}

function weaken() {
  const x = $('network').value / 1000;
  kbps = speedAt(x);
  $('network').style.setProperty('--at', `${x * 100}%`);
  const text = kbps === 0 ? 'no signal' : `${kbps < 1 ? kbps.toFixed(1) : Math.round(kbps)} kbit/s`;
  $('speed').textContent = text;
  $('network').setAttribute('aria-valuetext', text);
}

const WHAT = 'A call that shows you\'re there when the network can\'t carry video.';

// front: this is the front page, so it also says what Still Here is
export async function replay(bytes, front = false) {
  if (front) document.body.classList.add('front');
  home = front; document.body.classList.toggle('tape', !front);
  recording = unpack(bytes); if (recording.photo) portrait = await Portrait.from(recording.photo).catch((err) => { console.warn('photo', err); return null; });
  const day = new Date(`${recording.madeAt}T12:00`).toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' });
  $('label').textContent = recording.madeUp ? 'A recording of a stand-in, made on a computer' : `A recording, kept ${day}`;
  $('network').addEventListener('input', () => { weaken(); if (!playing && $('ring').hidden && $('end').hidden) play(true); });       // a slider that does nothing looks broken
  $('toggle').addEventListener('click', () => play(!playing));
  $('again').addEventListener('click', () => { $('end').hidden = true; connect(); play(true); });
  // Hidden behind another tab, it waits. A silent one carries on when you're back, unless you were the one who paused it.
  // One with a voice waits for Play, so nobody is startled.
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { if (playing) { play(false); waiting = !recording.voice; } } else if (waiting) play(true);
  });
  connect(); weaken(); set('name', recording.name); requestAnimationFrame(frame);
  const beside = front && matchMedia('(min-width:900px)').matches;       // wide screens have room for the introduction beside it
  if (recording.voice || (front && !beside)) {            // sound needs a tap first
    const sound = recording.voice && import(/* @vite-ignore */ new URL('/sound.js', location.href).href).catch(() => null);
    pose(recording.look, true, portrait);
    if (front && !beside) cover({ big: 'Still Here', small: WHAT, button: 'See how it works', note: recording.madeUp ? 'This person isn\'t real. The face and the movement were made on a computer. Drag the slider to weaken the network.' : `One real minute, recorded on ${day}. It isn't live. Drag the slider to weaken the network.` });
    else cover({ big: recording.name, small: `One minute, kept from a call on ${day}`, button: 'Play', note: `This is a recording. It isn't live. It holds their voice, one small photo and what the camera read, never video.` });
    $('answer').onclick = async () => { uncover(); if (!recording.voice) return play(true); speaker = new Speaker(); const s = await sound; if (s) await speaker.load(s.OpusDecoder); play(true); };
  } else play(true);
  if (location.search.includes('test')) globalThis.stillHere = { get seen() { return phone.look(clock); }, get clock() { return clock; }, get heard() { return speaker?.heard; }, jump(ms) { while (clock < ms) { step(1000 / 60); figure.update(phone.look(clock), 1000 / 60); } }, play };
}
