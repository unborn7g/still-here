import { Figure } from '../src/figure.js';
import { Link } from '../src/link.js';
import { NEEDS, Sender } from '../src/sender.js';
import { Receiver } from '../src/receiver.js';
import { unpack } from '../src/recording.js';

const $ = (id) => document.getElementById(id);
const TOP = 30;                     // kbit/s with the slider all the way up
const PAUSE = 'M6 4h4v16H6zM14 4h4v16h-4z', PLAY = 'M7 4l13 8-13 8z';

// Slider position to kbit/s. Each quarter or so is one level, so none of them is hard to find.
const STOPS = [[0, 0], [.1, 0], [.11, NEEDS.pulse], [.36, NEEDS.breath * .98], [.37, NEEDS.breath], [.66, NEEDS.face * .98], [.67, NEEDS.face], [1, TOP]];
function speedAt(x) {
  for (let i = 1; i < STOPS.length; i++) if (x <= STOPS[i][0]) {
    const [a, u] = STOPS[i - 1], [b, v] = STOPS[i], k = (x - a) / (b - a);
    return u > 0 ? u * (v / u) ** k : k < 1 ? 0 : v;
  }
  return TOP;
}

let recording, figure, sender, link, phone;
let clock = 0, index = 0, playing = false, kbps = TOP, before = null, inCall = false;

function connect() {                // the replay goes through the same sender, network and receiver as a call
  phone = new Receiver();
  link = new Link((bytes, now) => phone.accept(bytes, now));
  sender = new Sender(link.send, link.drop, link.backlog);
  figure = new Figure(recording.look);
  clock = index = 0;
}

function step(ms) {
  clock += ms;
  sender.setNetwork(kbps); link.setNetwork(kbps);
  const events = recording.events;
  while (index < events.length && events[index].t <= clock) sender.take(events[index++]);
  link.tick(clock);
}

const c = $('picture').getContext('2d');
let W = 0, H = 0;
function size() {
  const box = $('picture').getBoundingClientRect(), d = Math.min(3, devicePixelRatio || 1);
  W = box.width; H = box.height;
  $('picture').width = Math.round(W * d); $('picture').height = Math.round(H * d);
  c.setTransform(d, 0, 0, d, 0, 0);
}
new ResizeObserver(() => { size(); if (figure) figure.draw(c, W, H); }).observe($('picture'));

const ago = (ms) => {
  const s = Math.max(1, Math.round(ms / 1000));
  if (s < 60) return `${s} second${s === 1 ? '' : 's'} ago`;
  const m = Math.floor(s / 60);
  return m < 60 ? `${m} minute${m === 1 ? '' : 's'} ago` : `${Math.floor(m / 60)} h ${m % 60} min ago`;
};

function say(seen) {
  const who = recording.name;
  let big = '', small = '', over = '';
  if (seen.level === 'away') { over = `Last heard from ${who}`; big = ago(seen.heardAgo); small = 'Their camera can’t see them.'; }
  else if (seen.level === 'silent') { over = `Last heard from ${who}`; big = ago(seen.heardAgo); small = 'Nothing is getting through.'; }
  else if (seen.level === 'waiting') { big = 'waiting'; small = `Nothing has arrived from ${who} yet.`; }
  else if (seen.level === 'pulse') { big = 'still here'; small = seen.heartKnown ? `That's ${who}'s heartbeat.` : 'Their heartbeat isn\'t readable right now.'; }
  else if (seen.level === 'breath') { small = seen.breath === null ? 'Not enough network for a face.' : `Not enough network for a face. That's ${who} breathing.`; }
  const lost = seen.level === 'away' || seen.level === 'silent' || seen.level === 'waiting';
  if (big || small) { set('over', over); set('big', big); set('small', small); }
  $('words').className = big || small ? (lost ? 'on lost' : seen.level === 'breath' ? 'on low' : 'on') : '';
  set('name', who);
  $('get-face').classList.toggle('on', !lost && seen.layers.face);
  $('get-breath').classList.toggle('on', !lost && seen.breath !== null);
  $('get-pulse').classList.toggle('on', seen.heartKnown);
  $('picture').setAttribute('aria-label', lost ? `${who}, not moving` : { face: `${who} as a line drawing`, breath: `${who}'s shoulders, breathing`, pulse: `${who}'s heartbeat` }[seen.level]);
}
const set = (id, text) => { if ($(id).textContent !== text) $(id).textContent = text; };

function frame(now) {
  const ms = Math.min(100, now - (before ?? now)); before = now;
  if (playing) {
    step(ms);
    const seen = phone.look(clock);
    figure.update(seen, ms); figure.draw(c, W, H); say(seen);
    const at = Math.min(clock, recording.length);
    $('bar').firstElementChild.style.width = `${(at / recording.length) * 100}%`;
    set('clock', `0:${String(Math.floor(at / 1000)).padStart(2, '0')}`);
    if (clock >= recording.length) finish();
  }
  requestAnimationFrame(frame);
}

function play(on) {
  playing = on; before = null;
  $('icon').setAttribute('d', on ? PAUSE : PLAY);
  $('toggle').setAttribute('aria-label', on ? 'Pause' : 'Play');
}

function finish() {
  play(false);
  $('endbig').textContent = inCall ? 'call ended' : 'that was the minute';
  $('endsmall').textContent = recording.madeUp ? 'The movement was made up to show the drawing. Nobody was measured.' : 'This was a recording, not a live call.';
  $('again').textContent = inCall ? 'Call again' : 'Play again';
  $('end').hidden = false; $('again').focus();
}

function weaken() {
  const x = $('network').value / 1000;
  kbps = speedAt(x);
  $('network').style.setProperty('--at', `${x * 100}%`);
  const text = kbps === 0 ? 'no network' : `${kbps < 1 ? kbps.toFixed(1) : Math.round(kbps)} kbit/s`;
  $('speed').textContent = text;
  $('network').setAttribute('aria-valuetext', text);
}

function start() {
  inCall = location.hash === '#call' && recording.madeUp;
  document.body.classList.toggle('call', inCall);
  $('label').textContent = inCall ? 'made-up movement' : recording.madeUp ? 'recording, made-up movement' : `recording, ${recording.madeAt}`;
  $('end').hidden = true;
  connect();
  $('ring').hidden = !inCall;
  if (inCall) {
    $('caller').textContent = recording.name;
    $('ringlabel').textContent = 'Practice call with made-up movement. Nobody is really calling.';
    kbps = 16; play(false); figure.draw(c, W, H);
  } else { weaken(); play(true); }
}

$('network').addEventListener('input', weaken);
$('toggle').addEventListener('click', () => play(!playing));
$('again').addEventListener('click', start);
$('answer').addEventListener('click', () => { $('ring').hidden = true; play(true); });
$('hang').addEventListener('click', finish);
addEventListener('hashchange', start);

try {
  const bytes = globalThis.STILL_HERE_FILE
    ? Uint8Array.from(atob(globalThis.STILL_HERE_FILE), (ch) => ch.charCodeAt(0))
    : new Uint8Array(await (await fetch('minute.still')).arrayBuffer());
  recording = unpack(bytes);
  await document.fonts.ready;
  size(); start(); requestAnimationFrame(frame);
} catch (err) {
  console.error(err);
  $('label').hidden = true;
  $('words').className = 'on'; $('big').textContent = 'can\'t open this'; $('small').textContent = 'The recording didn\'t load. Check your connection and refresh.';
}
if (location.search.includes('test')) globalThis.stillHere = { get seen() { return phone.look(clock); }, get clock() { return clock; }, jump(ms) { while (clock < ms) { step(1000 / 60); figure.update(phone.look(clock), 1000 / 60); } }, play };
