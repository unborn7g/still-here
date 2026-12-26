// A live call, on the phone's side.
import { Figure } from '../src/figure.js';
import { ACK, BUNDLE, ackFor, readAck, unbundle } from '../src/line.js';
import { FILM, FILMED } from '../src/film.js';
import { bar, glass } from '../src/glass.js';
import { Pop } from '../src/pop.js';
import { PHOTO, read } from '../src/portrait.js';
import { Ring, pulse } from '../src/ring.js';
import { chooser } from '../src/looks.js';
import { Opening, Receiver } from '../src/receiver.js';
import { warm } from '../src/tracker.js';
import { View } from '../src/view.js';
import { VideoIn } from '../src/video.js';
import { Speaker } from '../src/voice.js';
import { felt, landed } from '../src/tap.js';
import { Me } from './me.js';
import { $, brief, calm, cover, ending, pose, set, show, uncover } from './screen.js';

const LOOK = { hair: 'short', skin: 2, glasses: false, beard: false };
const memory = { get: () => { try { return { ...LOOK, ...JSON.parse(localStorage.getItem('still-here-look')) }; } catch { return { ...LOOK }; } }, put: (v) => { try { localStorage.setItem('still-here-look', JSON.stringify(v)); } catch { /* private browsing */ } } };
const NO = { level: 'waiting', layers: {}, face: null, breath: null, beat: null, heartKnown: false };

export function call(room) {
  let ws = null, hello = null, here = false, answered = false, over = false, tries = 0, gotAt = Date.now(), before = null, me = null, told = '', weakAt = 0;
  let phone = new Receiver(), opening = new Opening(), figure = new Figure(), speaker = null, warming = null, warmed = false, owed = null, owedAt = 0, ackAt = 0, look = memory.get(), theirPhoto = null, since = 0, miniMs = 0, sure = 0;
  // It rings while someone is calling and hasn't been answered. Any touch lets the sound in, except the one that answers.
  const ring = new Ring('phone', () => { if (!calm) pulse($('answer')); });
  for (const n of ['pointerdown', 'keydown', 'touchend']) addEventListener(n, (e) => { if (ring.on && !e.target.closest?.('#answer')) ring.wake(); }, { passive: true });
  const sound = import(/* @vite-ignore */ new URL('/sound.js', document.baseURI).href).catch(() => null), mine = new View($('mine'), $('preview'));
  document.body.classList.add('call'); mine.look(look); bar($('live')); glass($('look'), $('looks'));
  const pop = new Pop({ frame: $('pop'), them: $('stage'), me: $('mine'), size: () => (innerWidth >= 800 ? [246, 190] : innerWidth > innerHeight ? [150, 116] : [Math.round(Math.min(128, innerWidth * .31)), Math.round(Math.min(172, innerWidth * .42))]),
    room: () => (innerWidth >= 800 ? { side: 24, top: 24, bottom: 24 } : { side: 12, top: 12, bottom: innerWidth > innerHeight ? 12 : 106 }), onSwap: (on) => { set('name', on ? 'You' : hello?.name ?? ''); $('pop').setAttribute('aria-label', `${on ? hello?.name ?? 'Them' : 'Your camera'}. Tap to swap the two views, or use the arrow keys to move it`); figure.drawn = mine.figure.drawn = ''; } });
  $('label').textContent = 'Connecting';

  const say = (o) => { if (ws?.readyState === 1) ws.send(typeof o === 'string' || o instanceof Uint8Array ? o : JSON.stringify(o)); };
  const video = new VideoIn($('video'), (m) => say({ ...m, type: 'rtc' }), say);
  const waiting = () => {
    if (hello && here && !answered && !over && $('end').hidden) ring.start(); else ring.stop();
    if (answered || over || !$('end').hidden) return;
    pose(hello?.look, !!(hello && here));
    const eyes = globalThis.isSecureContext && navigator.mediaDevices?.getUserMedia;
    if (hello && here && eyes && !hello.madeUp && !warming) warm((warming = new AbortController()).signal).then((ok) => { warmed = ok; });
    if (hello && here) cover({ big: hello.name, small: 'is calling', button: 'Answer', note: hello.madeUp ? 'Practice call with made-up movement. Nobody is really calling.' : eyes ? `You'll be asked for your camera and microphone. ${look.photo === false ? '' : 'One small picture of you is sent when the call starts, so you still look like you if the network drops.'}` : 'You\'ll see them on video. If your network gets weak, a picture of them made of dots takes over.' });
    $('ringvideo').hidden = !(hello && here && eyes) || hello.madeUp; $('ringvideo').setAttribute('aria-checked', look.video === false);
    if (!(hello && here)) cover({ big: 'Not calling yet', note: 'Keep this page open. It will change when they call.' });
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
      if (bytes[0] === PHOTO) return read(bytes).then((p) => { if (hello?.photo !== false) theirPhoto = figure.photo = p; }, (err) => console.warn('picture', err));
      if (bytes[0] === FILM) return video.take(bytes);
      if (bytes[0] === FILMED) return me?.video?.got(bytes);
      if (bytes[0] !== BUNDLE) return;
      const { seq, packets } = unbundle(bytes);
      for (const p of packets) try { phone.accept(p, Date.now()); } catch (err) { console.warn(err); }
      owed = seq; owedAt = Date.now(); acknowledge();
    };
    ws.onclose = ({ code }) => {
      if (mineWs !== ws || over) return; me?.leave(); if (!answered) setTimeout(() => { if (!answered && ws?.readyState !== 1) { here = false; waiting(); } }, 4000);
      if (code === 4001) { over = true; hang(); return ending('Open somewhere else', 'This call was opened in another place, so it stopped here.', 'Bring it back here'); }
      setTimeout(connect, Math.min(8000, 500 * 1.7 ** tries++));
    };
  }
  function acknowledge() {
    // On a very weak line the answers themselves would fill it, so they slow down.
    const every = { face: 240, voice: 240, breath: 600 }[me?.line.level ?? 'face'] ?? 1200;
    if (owed === null || Date.now() - ackAt < every) return;
    say(ackFor(owed, Date.now() - owedAt)); owed = null; ackAt = Date.now();
  }
  function answer() { told = JSON.stringify(me.about()); say({ type: 'answer', me: me.about() }); if (here) me.join(); }
  function control(m) {
    if (m.type === 'hello') {
      if (m.session !== hello?.session) { phone = new Receiver(); opening = new Opening(); figure = new Figure(m.look); theirPhoto = null; }
      else if (JSON.stringify(m.look) !== JSON.stringify(hello.look)) figure.look = { ...figure.look, ...m.look };
      hello = m; here = true; if (me) $('here').hidden = !m.taps; if (!pop.swapped) set('name', m.name); if (m.photo === false) theirPhoto = figure.photo = null;
      if (!answered) $('label').textContent = m.madeUp ? 'Made-up movement' : ''; document.title = `${m.name} is calling`;
      if (!answered) $('end').hidden = true;             // they're calling again
      waiting();
    } else if (m.type === 'rtc') { if (answered) (m.way === 'up' ? me.hear(m) : video.hear(m))?.catch((err) => console.warn('video', err)); }
    else if (m.type === 'caller') { const was = here; here = m.here; if (answered) { if (here && !was) answer(); else if (!here) me.leave(); } waiting(); }
    else if (m.type === 'bye') { if (answered) { hang(); ending('Call ended', `${hello?.name ?? 'They'} ended the call.`, ''); } answered = false; hello = null; here = false; waiting(); }
  }

  const hang = () => { ring.stop(); answered = false; video.close(); document.body.classList.remove('video', 'incall', 'lost'); $('looks').hidden = true; pop.show(false); theirPhoto = figure.photo = null; $('look').hidden = true; set('popword', ''); me?.end(); me = null; speaker?.hush(); navigator.vibrate?.(0); };
  const name = (el, text) => { el.setAttribute('aria-label', text); el.title = text; };
  // What you've switched on, told to the other side whenever it changes.
  function changed() {
    if (!me) return; me.look = look; me.photo = look.photo !== false; mine.figure.photo = me.photo ? me.snap.portrait : null; mine.figure.drawn = ''; const now = JSON.stringify(me.about()); if (answered && now !== told) { told = now; say(me.about()); }
    const eyes = me.able, mic = me.mic === 'on', cam = me.camera === 'on' && !me.veil;
    $('here').hidden = !hello?.taps; speaker?.route(mic); $('talk').hidden = $('look').hidden = $('camera').hidden = !eyes; $('mine').hidden = !eyes || me.camera === 'asking'; pop.show(!$('mine').hidden);
    $('talk').setAttribute('aria-pressed', !mic); name($('talk'), { blocked: 'Microphone blocked', none: 'No microphone', off: 'Unmute' }[me.mic] ?? 'Mute');
    $('camera').setAttribute('aria-pressed', !cam); name($('camera'), { blocked: 'Camera blocked', none: 'No camera', off: 'Turn camera on' }[me.camera] ?? (me.veil ? 'Turn your video on' : me.quiet ? 'Turn your video off' : 'Turn camera off'));
  }
  $('answer').onclick = async () => {
    warming?.abort(); ring.stop();
    answered = true; uncover(); document.body.classList.add('incall'); phone = new Receiver(); opening = new Opening(); $('end').hidden = true; since = Date.now();
    speaker ??= new Speaker(); speaker.ctx.resume();
    me = new Me($('preview'), say, changed); me.look = look; me.veil = me.quiet = look.video === false; me.warmed = warmed; me.landed = () => { landed($('here')); set('spoken', `${hello?.name ?? 'They'} got your tap.`); }; mine.fresh(look); me.open(); answer(); changed();
    navigator.wakeLock?.request('screen').catch(() => {});
    const s = await sound; if (s && !speaker.decoder) speaker.load(s.OpusDecoder);
  };
  $('hang').onclick = () => { say({ type: 'hung' }); hang(); ending('Call ended', 'You ended the call.', 'Rejoin'); };
  $('again').onclick = () => { $('end').hidden = true; if (over) { over = false; connect(); } answered = false; waiting(); };
  $('here').onclick = () => me?.line.sayHere();         // shows nothing yet: only an answer from their side says it arrived
  $('talk').onclick = () => me?.flipMic(); $('camera').onclick = () => { if (me?.veil && Date.now() > sure) { sure = Date.now() + 3500; return; } sure = 0; me?.flipCamera(); };         // showing your face takes a second tap
  $('ringvideo').onclick = () => { look = { ...look, video: look.video === false }; memory.put(look); waiting(); };
  const paintLooks = chooser($('hair'), $('you'), (part) => { look = { ...look, ...part }; memory.put(look); mine.look(look); paintLooks(look); changed(); }), photoSwitch = () => { const on = look.photo !== false; $('usephoto').setAttribute('aria-checked', on); $('looks').classList.toggle('withphoto', on); };
  $('usephoto').onclick = () => { look = { ...look, photo: look.photo === false }; memory.put(look); if (me && look.photo) me.sent = false; photoSwitch(); changed(); };
  $('look').onclick = () => { paintLooks(look); photoSwitch(); $('looks').hidden = false; $('done').focus(); }; $('done').onclick = () => { $('looks').hidden = true; $('look').focus(); };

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

  const YOU = { video: '', face: 'They see you as dots', voice: 'They can only hear you', here: 'They know you\'re here', nothing: 'Not reaching them' };
  function self(ms, now) {
    if (!me || $('mine').hidden) return;
    const reach = me.reaching, young = me.joined && now - me.joinedAt < 5000, on = me.camera === 'on', real = on && !me.veil && (reach === 'video' || young || (me.tracker.state !== 'ready' && reach !== 'nothing'));
    // A corner this small looks the same at a dozen pictures a second, which leaves a slow phone's time for the big one.
    miniMs += ms; if (pop.swapped || real || miniMs > 80) { mine.draw(on ? me.echo.look(now) : NO, miniMs, { real, outline: !on }); miniMs = 0; } $('mine').classList.toggle('faint', on && !young && (reach === 'nothing' || (real && reach !== 'video')));
    set('popword', sure > now ? 'Tap again to show your video' : pop.swapped ? (brief === 'Their network is weak' && hello.video === false ? 'Their video is off' : brief) : !on ? 'Camera is off' : young && reach !== 'video' ? '' : reach === 'face' || reach === 'video' || me.mic === 'on' || reach !== 'voice' ? YOU[reach] : YOU.here);
  }
  const frame = (t) => {
    const ms = Math.min(100, t - (before ?? t)); before = t;
    if (answered && hello) {
      const now = Date.now(), seen = opening.ease(phone.look(now), now), real = video.look();
      for (const h of phone.takeVoice(now)) speaker?.play(h);
      if (phone.takeTap()) { felt($('felt'), `${hello.name} tapped "I'm here"`, calm); set('spoken', `${hello.name} tapped I'm here.`); }
      show(seen, figure, hello.name, ms, true, real);
      const s = Math.floor((now - since) / 1000); set('label', pop.swapped ? `What ${hello.name} sees` : `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}${hello.madeUp ? ' · Made-up movement' : hello.video === false && !real ? ' · Video off' : ''}`);
      if (real || seen.level === 'face') weakAt = 0; else weakAt ||= now;
      if (me) me.down = weakAt && now - weakAt > 1500 ? 'weak' : 'fine';
      self(ms, now);
    }
    requestAnimationFrame(frame);
  };
  connect(); waiting(); requestAnimationFrame(frame);
  if (location.search.includes('test') || globalThis.previewKit) globalThis.stillHere = { get seen() { return phone.look(Date.now()); }, get late() { return Math.round(phone.voiceDelay); }, get heard() { return speaker?.heard ?? 0; }, get answered() { return answered; }, get their() { return theirPhoto; }, get figure() { return figure; }, get mini() { return mine.figure; }, get mine() { return me?.snap.portrait; }, get myself() { return me; }, ring, pop, get packets() { return phone.packets; }, get video() { return video.showing; }, get frames() { return video.times.length; },
    get me() { return me && { camera: me.camera, mic: me.mic, tracker: me.tracker.state, rate: Math.round(me.tracker.rate), took: Math.round(me.tracker.took), level: me.line.level, kbps: Math.round(me.line.kbps * 10) / 10, reaching: me.reaching, video: me.video && { sending: me.video.sending, seen: me.video.seen, kbps: Math.round(me.video.kbps), rest: Math.max(0, me.video.restUntil - Date.now()) } }; } };
}
