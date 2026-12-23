// A live call, on the phone's side.
import { Figure } from '../src/figure.js';
import { BUNDLE, TALK, ackFor, unbundle } from '../src/line.js';
import { Opening, Receiver } from '../src/receiver.js';
import { VideoIn } from '../src/video.js';
import { Microphone, Speaker, canListen } from '../src/voice.js';
import { $, cover, ending, pose, set, show, uncover } from './screen.js';

export function call(room) {
  let ws = null, hello = null, here = false, answered = false, over = false, tries = 0, gotAt = Date.now(), before = null;
  let phone = new Receiver(), opening = new Opening(), figure = new Figure(), speaker = null, mic = null, owed = null, ackAt = 0;
  const sound = import(/* @vite-ignore */ new URL('/sound.js', location.href).href).catch(() => null);
  document.body.classList.add('call');
  $('label').textContent = 'connecting';

  const say = (o) => { if (ws?.readyState === 1) ws.send(typeof o === 'string' || o instanceof Uint8Array ? o : JSON.stringify(o)); };
  const video = new VideoIn($('video'), (m) => say({ ...m, type: 'rtc' }));
  const waiting = () => {
    if (answered || over || !$('end').hidden) return;
    pose(hello?.look, !!(hello && here));
    if (hello && here) cover({ big: hello.name, small: 'is calling', button: 'Answer', note: hello.madeUp ? 'Practice call with made-up movement. Nobody is really calling.' : 'You\'ll see them on video. If your network gets weak, a drawing that moves as they do takes over.' });
    else cover({ big: 'not calling yet', note: 'Keep this page open. It will change when they call.' });
  };

  function connect() {
    if (over) return;
    ws = new WebSocket(`${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}/line?room=${room}&as=phone`);
    ws.binaryType = 'arraybuffer';
    const me = ws;
    ws.onopen = () => { tries = 0; gotAt = Date.now(); if (answered) say({ type: 'answer' }); };
    ws.onmessage = ({ data }) => {
      if (me !== ws) return;
      gotAt = Date.now();
      if (typeof data === 'string') return data === 'pong' ? null : control(JSON.parse(data));
      const bytes = new Uint8Array(data);
      if (bytes[0] !== BUNDLE || !answered) return;
      const { seq, packets } = unbundle(bytes);
      for (const p of packets) try { phone.accept(p, Date.now()); } catch (err) { console.warn(err); }
      owed = seq; acknowledge();
    };
    ws.onclose = ({ code }) => {
      if (me !== ws || over) return;
      if (code === 4001) { over = true; hang(); return ending('open somewhere else', 'This call was opened in another place, so it stopped here.', 'Bring it back here'); }
      setTimeout(connect, Math.min(8000, 500 * 1.7 ** tries++));
    };
  }
  function acknowledge() {
    if (owed === null || Date.now() - ackAt < 240) return;
    say(ackFor(owed)); owed = null; ackAt = Date.now();
  }
  function control(m) {
    if (m.type === 'hello') {
      if (m.session !== hello?.session) { phone = new Receiver(); opening = new Opening(); figure = new Figure(m.look); }
      else if (JSON.stringify(m.look) !== JSON.stringify(hello.look)) figure.look = { ...figure.look, ...m.look };
      hello = m; here = true; set('name', m.name);
      $('label').textContent = m.madeUp ? 'made-up movement' : 'live'; document.title = `${m.name} is calling`;
      if (!answered) $('end').hidden = true;             // they're calling again
      waiting();
    } else if (m.type === 'rtc') { if (answered) video.hear(m).catch((err) => console.warn('video', err)); }
    else if (m.type === 'caller') { here = m.here; waiting(); }
    else if (m.type === 'bye') { if (answered) { hang(); ending('call ended', `${hello?.name ?? 'They'} ended the call.`, ''); } answered = false; hello = null; here = false; waiting(); }
  }

  const quiet = () => { mic?.stop(); mic = null; $('talk').setAttribute('aria-pressed', 'false'); $('talk').textContent = 'Talk back'; };
  const hang = () => { video.close(); document.body.classList.remove('video'); mic?.stop(); mic = null; speaker?.hush(); $('talk').setAttribute('aria-pressed', 'false'); $('talk').textContent = 'Talk back'; };
  $('answer').onclick = async () => {
    answered = true; uncover(); phone = new Receiver(); opening = new Opening(); $('end').hidden = true;
    speaker ??= new Speaker(); speaker.ctx.resume();
    $('talk').hidden = !canListen();
    say({ type: 'answer' });
    navigator.wakeLock?.request('screen').catch(() => {});
    const s = await sound; if (s && !speaker.decoder) speaker.load(s.OpusDecoder);
  };
  $('hang').onclick = () => { say({ type: 'hung' }); answered = false; hang(); ending('call ended', 'You ended the call.', 'Rejoin'); };
  $('again').onclick = () => { $('end').hidden = true; if (over) { over = false; connect(); } answered = false; waiting(); };
  $('talk').onclick = async () => {
    if (mic) return quiet();
    const m = mic = new Microphone((at, piece) => {
      if (!answered || ws?.readyState !== 1 || ws.bufferedAmount > 1500) return;      // late words are dropped, not piled up
      const out = new Uint8Array(5 + piece.length); out[0] = TALK; new DataView(out.buffer).setUint32(1, at % 4294967296); out.set(piece, 5); say(out);
    });
    try { await m.start(); $('talk').setAttribute('aria-pressed', 'true'); $('talk').textContent = 'Mic is on'; }
    catch { mic = null; $('talk').textContent = 'Microphone blocked'; }
  };

  addEventListener('online', () => { if (ws?.readyState !== 1) { tries = 0; ws?.close(); connect(); } });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) { speaker?.ctx.resume(); if (answered) navigator.wakeLock?.request('screen').catch(() => {}); } });
  setInterval(() => {               // a line that has gone quiet might be dead without knowing it
    acknowledge();
    if (ws?.readyState !== 1) return;
    const quiet = Date.now() - gotAt;
    if (quiet > 24000) { gotAt = Date.now(); const old = ws; ws = null; old.close(); connect(); } else if (quiet > 11000 && quiet % 4000 < 260) say('ping');
  }, 250);
  const frame = (t) => {
    const ms = Math.min(100, t - (before ?? t)); before = t;
    if (answered && hello) {
      const now = Date.now();
      for (const h of phone.takeVoice(now)) speaker?.play(h);
      show(opening.ease(phone.look(now), now), figure, hello.name, ms, true, video.look());
    }
    requestAnimationFrame(frame);
  };
  connect(); waiting(); requestAnimationFrame(frame);
  if (location.search.includes('test')) globalThis.stillHere = { get seen() { return phone.look(Date.now()); }, get heard() { return speaker?.heard ?? 0; }, get answered() { return answered; }, get packets() { return phone.packets; }, get video() { return video.showing; }, get frames() { return video.times.length; } };
}
