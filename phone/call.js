// A live call, on the phone's side.
import { Figure } from '../src/figure.js';
import { ACK, BUNDLE, ackFor, readAck, unbundle } from '../src/line.js';
import { FILM, FILMED } from '../src/film.js';
import { chooser } from '../src/looks.js';
import { PHOTO, PhotoIn } from '../src/photo.js';
import { Portrait } from '../src/portrait.js';
import { Opening, Receiver } from '../src/receiver.js';
import { warm } from '../src/tracker.js';
import { View } from '../src/view.js';
import { VideoIn } from '../src/video.js';
import { Speaker } from '../src/voice.js';
import { Me } from './me.js';
import { $, cover, ending, pose, set, show, uncover } from './screen.js';

const LOOK = { hair: 'short', skin: 2, glasses: false, beard: false, photo: true };
const memory = { get: () => { try { return { ...LOOK, ...JSON.parse(localStorage.getItem('still-here-look')) }; } catch { return { ...LOOK }; } }, put: (v) => { try { localStorage.setItem('still-here-look', JSON.stringify(v)); } catch { /* private browsing */ } } };
const NO = { level: 'waiting', layers: {}, face: null, breath: null, beat: null, heartKnown: false };

export function call(room) {
  let ws = null, hello = null, here = false, answered = false, over = false, tries = 0, gotAt = Date.now(), before = null, me = null, told = '', weakAt = 0;
  let phone = new Receiver(), opening = new Opening(), figure = new Figure(), speaker = null, warming = null, warmed = false, photo = new PhotoIn(), portrait = null, owed = null, owedAt = 0, ackAt = 0, look = memory.get();
  const sound = import(/* @vite-ignore */ new URL('/sound.js', location.href).href).catch(() => null), mine = new View($('mine'), $('preview'));
  document.body.classList.add('call'); mine.look(look);
  $('label').textContent = 'Connecting';

  const say = (o) => { if (ws?.readyState === 1) ws.send(typeof o === 'string' || o instanceof Uint8Array ? o : JSON.stringify(o)); };
  const video = new VideoIn($('video'), (m) => say({ ...m, type: 'rtc' }), say);
  const waiting = () => {
    if (answered || over || !$('end').hidden) return;
    pose(hello?.look, !!(hello && here));
    const eyes = globalThis.isSecureContext && navigator.mediaDevices?.getUserMedia;
    if (hello && here && eyes && !hello.madeUp && !warming) warm((warming = new AbortController()).signal).then((ok) => { warmed = ok; });
    if (hello && here) cover({ big: hello.name, small: 'is calling', button: 'Answer', note: hello.madeUp ? 'Practice call with made-up movement. Nobody is really calling.' : eyes ? `Your phone asks before it uses your camera or microphone. It sends ${hello.name} your video, and one small photo so they can draw you if the network gets weak. Nothing is kept.` : `You'll see and hear ${hello.name}. If your network gets weak, you'll see them drawn, moving as they move.` });
    else cover({ big: 'Not calling yet', note: 'Keep this page open. It will change when they call.' });
  };

  function connect() {
    if (over) return;
    ws = new WebSocket(`${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}/line?room=${room}&as=phone`);
    ws.binaryType = 'arraybuffer';
    const mineWs = ws;
    ws.onopen = () => { tries = 0; gotAt = Date.now(); if (answered) answer(); };
    ws.onmessage = ({ data }) => {
      if (mineWs !== ws) return;
      gotAt = Date.now();
      if (typeof data === 'string') return data === 'pong' ? null : control(JSON.parse(data));
      const bytes = new Uint8Array(data); if (!answered) return;
      if (bytes[0] === ACK) { if (me?.joined && bytes.length === 4) { me.line.now = me.now; me.line.ack(...readAck(bytes)); } return; }
      if (bytes[0] === FILM) return video.take(bytes);
      if (bytes[0] === PHOTO) { const r = photo.take(bytes); if (r.answer) say(r.answer); if (r.whole) draws(r.whole); return; }
      if (bytes[0] === FILMED) return me?.video?.got(bytes);
      if (bytes[0] !== BUNDLE) return;
      const { seq, packets } = unbundle(bytes);
      for (const p of packets) try { phone.accept(p, Date.now()); } catch (err) { console.warn(err); }
      owed = seq; owedAt = Date.now(); acknowledge();
    };
    ws.onclose = ({ code }) => {
      if (mineWs !== ws || over) return; me?.leave();
      if (code === 4001) { over = true; hang(); return ending('Open somewhere else', 'This call was opened in another place, so it stopped here.', 'Bring it back here'); }
      setTimeout(connect, Math.min(8000, 500 * 1.7 ** tries++));
    };
  }
  // Their one small picture has arrived, so from now on the drawing is them.
  async function draws(bytes) { const from = photo; try { const p = await Portrait.from(bytes); if (from !== photo) return p.end(); portrait?.end(); figure.photo = portrait = p; } catch (err) { console.warn('photo', err); } }
  function plain() { photo = new PhotoIn(); portrait?.end(); figure.photo = portrait = null; }
  function acknowledge() {
    // On a very weak line the answers themselves would fill it, so they slow down.
    const every = { face: 240, voice: 240, breath: 600 }[me?.line.level ?? 'face'] ?? 1200;
    if (owed === null || Date.now() - ackAt < every) return;
    say(ackFor(owed, Date.now() - owedAt)); owed = null; ackAt = Date.now();
  }
  function answer() { told = JSON.stringify(me.about()); say({ type: 'answer', me: me.about() }); if (here) me.join(); }
  function control(m) {
    if (m.type === 'hello') {
      if (m.session !== hello?.session) { phone = new Receiver(); opening = new Opening(); figure = new Figure(m.look); plain(); }
      else if (JSON.stringify(m.look) !== JSON.stringify(hello.look)) figure.look = { ...figure.look, ...m.look };
      hello = m; here = true; set('name', m.name);
      document.title = `${m.name} is calling`;
      if (!answered) $('end').hidden = true;             // they're calling again
      waiting();
    } else if (m.type === 'rtc') { if (answered) (m.way === 'up' ? me.hear(m) : video.hear(m))?.catch((err) => console.warn('video', err)); }
    else if (m.type === 'photo') me?.photo.heard(m); else if (m.type === 'nophoto') plain();
    else if (m.type === 'caller') { const was = here; here = m.here; if (answered) { if (here && !was) answer(); else if (!here) me.leave(); } waiting(); }
    else if (m.type === 'bye') { if (answered) { hang(); plain(); ending('Call ended', `${hello?.name ?? 'They'} ended the call. Their photo and readings are gone from this phone.`, ''); } answered = false; hello = null; here = false; waiting(); }
  }

  const hang = () => { answered = false; plain(); video.close(); document.body.classList.remove('video', 'incall'); $('looks').hidden = true; me?.end(); me = null; speaker?.hush(); navigator.vibrate?.(0); };
  // What you've switched on, told to the other side whenever it changes.
  function changed() {
    if (!me) return; me.look = look; mine.figure.photo = me.portrait ?? null; const now = JSON.stringify(me.about()); if (answered && now !== told) { told = now; say(me.about()); }
    const eyes = me.able, mic = me.mic === 'on', cam = me.camera === 'on';
    speaker?.route(mic); $('talk').hidden = $('look').hidden = $('camera').hidden = !eyes; $('mine').hidden = !eyes || me.camera === 'asking';
    $('talk').setAttribute('aria-pressed', !mic); set('talktext', { blocked: 'Mic blocked', none: 'No mic', off: 'Unmute' }[me.mic] ?? 'Mute');
    $('camera').setAttribute('aria-pressed', !cam); set('cameratext', { blocked: 'Camera blocked', none: 'No camera', off: 'Camera on' }[me.camera] ?? 'Camera off');
  }
  $('answer').onclick = async () => {
    warming?.abort();
    answered = true; uncover(); document.body.classList.add('incall'); phone = new Receiver(); opening = new Opening(); $('end').hidden = true;
    speaker ??= new Speaker(); speaker.ctx.resume();
    me = new Me($('preview'), say, changed); me.look = look; me.noPhoto = !look.photo; me.warmed = warmed; mine.fresh(look); me.open(); answer(); changed();
    navigator.wakeLock?.request('screen').catch(() => {});
    const s = await sound; if (s && !speaker.decoder) speaker.load(s.OpusDecoder);
  };
  $('hang').onclick = () => { say({ type: 'hung' }); hang(); ending('Call ended', 'You hung up.', 'Call back'); };
  $('again').onclick = () => { $('end').hidden = true; if (over) { over = false; connect(); } answered = false; waiting(); };
  $('talk').onclick = () => me?.flipMic(); $('camera').onclick = () => me?.flipCamera();
  const paintLooks = chooser($('hair'), $('you'), (part) => { look = { ...look, ...part }; memory.put(look); mine.look(look); paintLooks(look); changed(); });
  const photoSwitch = () => { $('usephoto').setAttribute('aria-checked', look.photo); $('plain').hidden = look.photo; };
  $('usephoto').onclick = () => { look = { ...look, photo: !look.photo }; memory.put(look); me?.usePhoto(look.photo); photoSwitch(); changed(); };
  $('look').onclick = () => { photoSwitch(); paintLooks(look); $('looks').hidden = false; $('done').focus(); }; $('done').onclick = () => { $('looks').hidden = true; $('look').focus(); };

  addEventListener('online', () => { if (ws?.readyState !== 1) { tries = 0; ws?.close(); connect(); } });
  addEventListener('pagehide', () => { if (answered) say({ type: 'hung' }); });
  addEventListener('pageshow', (e) => { if (e.persisted) location.reload(); });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) { speaker?.ctx.resume(); me?.microphone?.ctx?.resume(); if (answered) navigator.wakeLock?.request('screen').catch(() => {}); } });
  setInterval(() => {               // a line that has gone quiet might be dead without knowing it
    acknowledge();
    if (ws?.readyState !== 1) return;
    const quiet = Date.now() - gotAt;
    if (quiet > 24000) { gotAt = Date.now(); const old = ws; ws = null; old.close(); me?.leave(); connect(); } else if (quiet > 11000 && quiet % 4000 < 260) say('ping');
  }, 250);

  const YOU = { video: '', face: 'They see your drawing', voice: 'They can only hear you', here: 'They know you\'re here', nothing: 'Not reaching them' };
  function self(ms, now) {
    if (!me || $('mine').hidden) return;
    const reach = me.reaching, young = me.joined && now - me.joinedAt < 5000, on = me.camera === 'on', real = on && (reach === 'video' || young || (me.tracker.state !== 'ready' && reach !== 'nothing'));
    mine.draw(on ? me.echo.look(now) : NO, ms, { real, outline: !on }); $('mine').classList.toggle('faint', on && !young && (reach === 'nothing' || (real && reach !== 'video')));
    set('mineword', !on ? 'Camera is off' : young && reach !== 'video' ? '' : reach === 'face' || reach === 'video' || me.mic === 'on' || reach !== 'voice' ? YOU[reach] : YOU.here);
  }
  const frame = (t) => {
    const ms = Math.min(100, t - (before ?? t)); before = t;
    if (answered && hello) {
      const now = Date.now(), seen = opening.ease(phone.look(now), now), real = video.look();
      for (const h of phone.takeVoice(now)) speaker?.play(h);
      show(seen, figure, hello.name, ms, true, real);
      const line = real ? 'Live' : { face: 'Weak network', breath: 'Very weak network', pulse: 'Almost no network', silent: 'Trying to reach them', away: 'Not in the picture' }[seen.level] ?? 'Connecting'; set('label', hello.madeUp ? `${line}. Made-up movement` : line);
      if (real || seen.level === 'face') weakAt = 0; else weakAt ||= now;
      if (me) me.down = weakAt && now - weakAt > 1500 ? 'weak' : 'fine';
      self(ms, now);
    }
    requestAnimationFrame(frame);
  };
  connect(); waiting(); requestAnimationFrame(frame);
  if (location.search.includes('test')) globalThis.stillHere = { get seen() { return phone.look(Date.now()); }, get late() { return Math.round(phone.voiceDelay); }, get heard() { return speaker?.heard ?? 0; }, get answered() { return answered; }, get packets() { return phone.packets; }, get video() { return video.showing; }, get frames() { return video.times.length; },
    get me() { return me && { camera: me.camera, mic: me.mic, tracker: me.tracker.state, rate: Math.round(me.tracker.rate), took: Math.round(me.tracker.took), level: me.line.level, kbps: Math.round(me.line.kbps * 10) / 10, reaching: me.reaching, video: me.video && { sending: me.video.sending, seen: me.video.seen, kbps: Math.round(me.video.kbps), rest: Math.max(0, me.video.restUntil - Date.now()) } }; } };
}
