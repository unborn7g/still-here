import qrcode from 'qrcode-generator';
import { OpusDecoder } from 'opus-decoder';
import { Figure } from '../src/figure.js';
import { BUNDLE, THEIRS, unbundle } from '../src/line.js';
import { FILM, FILMED } from '../src/film.js';
import { bar, dress, glass } from '../src/glass.js';
import { fewer } from '../src/figure.js';
import { light, onLight } from '../src/pace.js';
import { Ring } from '../src/ring.js';
import { SAMPLE, chooser } from '../src/looks.js';
import { Pop } from '../src/pop.js';
import { PHOTO, Snapper, read, toDots } from '../src/portrait.js';
import { Opening, Receiver } from '../src/receiver.js';
import { WITH_VOICE } from '../src/sender.js';
import { LEAST, MOST, VideoIn, VideoOut, lineUp } from '../src/video.js';
import { View } from '../src/view.js';
import { felt, landed } from '../src/tap.js';
import { HERE, ago, say as write } from '../src/words.js';
import { Microphone, Speaker } from '../src/voice.js';
import { HEAD, PICTURE } from './wire.js';

const $ = (id) => document.getElementById(id);
const set = (id, text) => { if ($(id).textContent !== text) $(id).textContent = text; };
let s = null, ws, seenBy = new Receiver(), opening = new Opening(), figure = new Figure({ hair: 'short' }), before = null, mic = null, micTrouble = '', speaker = null, asked = '';
let theirs = new Receiver(), begin = new Opening(), theirSession = '';                  // what has arrived from the phone

dress(); bar($('bar')); glass($('barmore'), document.querySelector('main'));
const pop = new Pop({ frame: $('pop'), them: $('them'), me: $('picture'), size: () => (innerWidth >= 1100 ? [276, 210] : [212, 162]), room: () => ({ side: 24, top: 24, bottom: 24, right: document.body.classList.contains('details') ? 480 : 0 }),
  onSwap: (on) => { $('pop').setAttribute('aria-label', `${on ? s?.them || 'Them' : 'Your camera'}. Tap to swap the two views, or use the arrow keys to move it`); figure.drawn = them.figure.drawn = ''; } });
// One small picture of you, taken and cut out here, so the dots look like you. Sent once per call.
let snap = null, photoSent = false, sure = 0; const ring = new Ring('caller'); onLight(() => { fewer(true); figure.drawn = them.figure.drawn = ''; });
// With your video off, camera pictures land here, off the page, only until the small picture is taken. Then this is wiped and they stop coming.
const shade = document.createElement('canvas'), dim = shade.getContext('2d', { alpha: false, willReadFrequently: true }); const wipe = (c) => { c.width = c.height = 1; };
let theirPhoto = null, photoAt = 0;
function picture(points, now) {
  if (!s || s.practice || s.photo === false || s.stage !== 'on') { figure.photo = null; return; } if (!snap) { snap = new Snapper(() => (s.video ? $('cam') : shade), () => fetch('cutout.bin').then((r) => r.arrayBuffer())); snap.done = () => { figure.drawn = ''; wipe(shade); send({ do: 'snapped', on: true }); }; send({ do: 'snapped', on: false }); }
  if (points && now - camAt < 200 && now - photoAt > 90) { photoAt = now; snap.offer(points); } figure.photo = snap.portrait;
  if (snap.bytes && s.phone.answered && !photoSent && s.net?.level === 'face' && s.net.late < 300) { photoSent = true; post(snap.bytes); }
}

const post = (bytes) => { if (ws?.readyState === 1) ws.send(bytes); };
const send = (o) => { if (ws?.readyState === 1) ws.send(JSON.stringify(o)); };
function connect() {
  ws = new WebSocket(`ws://${location.host}/`); ws.binaryType = 'arraybuffer'; const me = ws;
  ws.onmessage = ({ data }) => {
    if (typeof data === 'string') return heard(JSON.parse(data));
    const b = new Uint8Array(data);
    if (b[0] === BUNDLE) { for (const p of unbundle(b).packets) seenBy.accept(p, Date.now()); seenBy.takeVoice(Date.now()); }
    else if (b[0] === THEIRS) { for (const p of unbundle(b).packets) try { theirs.accept(p, Date.now()); } catch (err) { console.warn(err); } }
    else if (b[0] === PICTURE) camera(b);
    else if (b[0] === PHOTO) read(b).then((p) => { if (s?.phone.me?.photo !== false) theirPhoto = p; }, (err) => console.warn('picture', err));
    else if (b[0] === FILM) eyes.take(b); else if (b[0] === FILMED) video?.got(b);
  };
  ws.onclose = ({ code }) => { if (me !== ws) return; ring.stop(); video?.close(); eyes.close(); mic?.stop(); mic = null; document.body.classList.remove('incall', 'details'); pop.show(false); $('them').hidden = $('bar').hidden = $('callhead').hidden = true; for (const id of ['setup', 'starting', 'on', 'keptbox']) $(id).hidden = true; $('bad').hidden = false;
    set('badtext', code === 4001 ? 'Still Here is open in another window.' : 'The black window was closed, so the camera is off.'); set('badmore', code === 4001 ? '' : 'Start it again, then refresh this page.'); };
}

// Your camera picture, as Presage hands it over: shown here, and offered to the call as a video track.
let video = null, writer = null, camAt = 0;
const cam = $('cam').getContext('2d', { alpha: false });
function camera(b) {
  const d = new DataView(b.buffer, b.byteOffset), w = d.getUint16(2, true), h = d.getUint16(4, true);
  const frame = new VideoFrame(b.subarray(HEAD), { format: 'I420', codedWidth: w, codedHeight: h, timestamp: Math.round(performance.now() * 1000) });
  if (!s?.video) { if (snap && !snap.bytes) { if (shade.width !== w || shade.height !== h) { shade.width = w; shade.height = h; } dim.drawImage(frame, 0, 0); camAt = Date.now(); } return frame.close(); }
  if (cam.canvas.width !== w || cam.canvas.height !== h) { cam.canvas.width = w; cam.canvas.height = h; }
  cam.drawImage(frame, 0, 0); camAt = Date.now();
  if (writer && writer.desiredSize > 0) writer.write(frame).catch(() => {}); else frame.close();
}
function track() {
  if (globalThis.MediaStreamTrackGenerator) { const t = new MediaStreamTrackGenerator({ kind: 'video' }); t.contentHint = 'motion'; writer = t.writable.getWriter(); return t; }
  return cam.canvas.captureStream(24).getVideoTracks()[0];
}
function openVideo() {
  if (!s?.video || !globalThis.RTCPeerConnection) return;
  video ??= new VideoOut(track(), (m) => send({ do: 'rtc', message: m }), () => cam.canvas, post);
  video.begin().catch((err) => console.warn('video', err));
}

// The person you're calling: their video when it gets through, their drawing when it doesn't.
const them = new View($('them')), eyes = new VideoIn($('themv'), (m) => send({ do: 'rtc', message: { ...m, way: 'up' } }), post), soft = $('soft').getContext('2d', { alpha: false });
let softAt = 0, spoken = '';
function other(ms, now) {
  const p = s.phone, me = p.me ?? {}, name = s.them || 'They', seen = begin.ease(theirs.look(now), now), real = eyes.look() && me.camera === 'on', quiet = s.quiet > 6000;
  for (const h of theirs.takeVoice(now)) speaker?.play(h);
  if (theirs.takeTap()) { felt($('felt'), `${s.them || 'They'} tapped "I'm here"`, calm); set('spoken', `${s.them || 'They'} tapped I'm here.`); }
  const off = me.video === false; let say = null, line = real ? '' : off ? 'Their video is off, so you see their dots' : 'Their network can\'t carry video';
  const away = (over, t, small) => ({ over, big: ago(t), small });
  if (!p.answered || quiet) { say = away(`Last heard from ${s.them || 'them'}`, s.quiet, 'Nothing is getting through.'); line = 'Trying to reach them'; }
  else if (me.camera === 'asking') { say = { big: 'They answered', small: 'Waiting for them to allow the camera.' }; line = ''; }
  else if (me.camera !== 'on') { say = { big: name === 'They' ? 'On the call' : name, small: me.mic === 'on' ? 'Their camera is off. You can hear them.' : me.camera === 'none' && me.mic === 'none' ? 'They can see and hear you. This link can\'t use their camera.' : 'Their camera is off.' }; line = ''; }
  else if (seen.level === 'away' && me.tracker === 'ready') { const v = seen.layers.voice; say = away(`Last saw ${s.them || 'them'}`, seen.seenAgo ?? 0, v ? 'You can still hear them.' : 'Their camera can\'t see them.'); line = ''; }
  else if (seen.level === 'silent' && me.tracker === 'ready') { say = away(`Last heard from ${s.them || 'them'}`, seen.heardAgo, 'Nothing is getting through.'); line = 'Trying to reach them'; }
  else if (seen.held) line = 'Their network just dropped';
  else if (seen.level === 'face') line = off ? 'Their video is off, so you see their dots' : 'Their network is weak, so this is a drawing that moves as they do';
  else if (seen.level === 'pulse' && theirs.seenT !== undefined) { say = { big: HERE, small: `${name === 'They' ? 'They\'re' : `${name} is`} there. The network is too weak for a picture.` }; line = ''; }
  else { say = { big: Date.now() - (p.since ?? 0) < 6000 ? 'One moment' : 'Connected', small: seen.layers.voice ? 'You can hear them. Their picture isn\'t through yet.' : 'Their picture isn\'t through yet.' }; line = ''; }
  if (real) say = null;
  const change = real ? 'video' : `${seen.level}${line}${say?.over ?? say?.big ?? ''}`;           // for screen readers: said once per change, not every second
  if (change !== spoken) { spoken = change; set('spoken', real ? `You can see ${s.them || 'them'} on video.` : [say?.over, say?.big, say?.small, line].filter(Boolean).join('. ')); }
  const still = !p.answered || quiet ? { ...seen, level: 'silent', face: null, breath: null, beat: null, heartKnown: false } : seen;
  them.figure.photo = me.photo === false ? null : theirPhoto; const small = pop.swapped, over = document.body.classList.contains('details') ? 262 / innerWidth : 0; if (shift !== over) { shift = Math.abs(over - shift) < .002 || matchMedia('(prefers-reduced-motion:reduce)').matches ? over : shift + (over - shift) * .16; them.figure.drawn = ''; } them.seat = small ? null : SEAT; them.floor = small ? [.9, 1.2] : [.8, .96]; const secs = Math.floor((now - (p.since ?? now)) / 1000), time = `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}`;
  if (small) set('popword', real ? '' : say?.over ? `${say.over.split(' ').slice(0, 2).join(' ')} ${say.big}` : line ? (off ? 'Their video is off' : 'Their network is weak') : say?.small ?? '');
  them.draw(still, ms, { real, say, outline: me.camera !== 'on' }); set('themname', small ? 'You' : s.them || 'On the call'); set('themline', small ? `What ${s.them || 'they'} see${s.them ? 's' : ''}` : real || !line ? time : `${time} · ${line}`);
  if (real && now - softAt > 160) { softAt = now; soft.drawImage($('themv'), 0, 0, 32, 24); }
}

function heard(m) {
  if (m.type === 'session') { snap = null; seenBy = new Receiver(); opening = new Opening(); figure = new Figure(s?.look ?? { hair: 'short' }); }
  else if (m.type === 'answered') { photoSent = false; if (!m.back) theirPhoto = null; seenBy = new Receiver(); opening = new Opening(); if (!m.back) { theirs = new Receiver(); begin = new Opening(); them.fresh(); toast(`${s?.them || 'They'} answered`); } openVideo(); }
  else if (m.type === 'hung') { eyes.close(); toast(`${s?.them || 'They'} left the call`); }
  else if (m.type === 'rtc') (m.way === 'up' ? eyes.hear(m) : video?.hear(m))?.catch((err) => console.warn('video', err));
  else if (m.type === 'landed') { landed($('bartap')); set('spoken', `${s?.them || 'They'} got your tap.`); }
  else if (m.type === 'crowded') video?.rest();
  else if (m.type === 'oops') { toast(m.text); $('keep').disabled = false; }
  else if (m.type === 'state') { const old = s; s = m; paint(old); }
}

let toastTimer; function toast(text) { set('toast', text); $('toast').hidden = false; clearTimeout(toastTimer); toastTimer = setTimeout(() => { $('toast').hidden = true; }, 3500); }
const copy = async (text) => { try { await navigator.clipboard.writeText(text); toast('Link copied'); } catch { toast('Select the link and press Ctrl+C'); } };

const look = (change) => { s.look = { ...s.look, ...change }; send({ do: 'setup', look: s.look }); paint(s); };
const paintLooks = chooser($('hair'), $('you'), look);
$('relay').onchange = () => send({ do: 'setup', relay: $('relay').value });
$('themin').oninput = () => send({ do: 'them', name: $('themin').value });
$('name').onchange = () => send({ do: 'setup', name: $('name').value });
$('start').onclick = async () => {
  if (!$('name').value.trim()) { $('name').focus(); return toast('Add your name first'); }
  $('start').disabled = true;
  send({ do: 'setup', name: $('name').value, ...($('key').value.trim() ? { key: $('key').value } : {}) }); $('key').value = '';
  speaker ??= new Speaker(); ring.wake(); if (!speaker.decoder) speaker.load(OpusDecoder);
  if (!mic) {
    const m = new Microphone((at, piece) => { if (ws?.readyState !== 1) return; const out = new Uint8Array(9 + piece.length); new DataView(out.buffer).setFloat64(1, at, true); out.set(piece, 9); ws.send(out); });
    try { await m.start(); mic = m; micTrouble = ''; } catch (err) { micTrouble = err.name === 'NotAllowedError' ? 'Microphone blocked' : 'No microphone'; }
  }
  send({ do: 'start' }); setTimeout(() => { $('start').disabled = false; }, 1500);
};
$('barmore').onclick = () => { const on = document.body.classList.toggle('details'); $('barmore').setAttribute('aria-pressed', on); pop.settle(); };
$('usephoto').onchange = () => { photoSent = false; send({ do: 'setup', photo: $('usephoto').checked }); };
$('bartap').onclick = () => send({ do: 'tap' });          // shows nothing yet: only an answer from their side says it arrived
$('barmic').onclick = () => $('mute').click(); $('barcam').onclick = () => $('videobutton').click();
$('barend').onclick = $('stop').onclick = $('cancel').onclick = () => { ring.stop(); eyes.close(); mic?.stop(); mic = null; speaker?.hush(); send({ do: 'stop' }); };
$('copy').onclick = () => copy(s.link);
$('whatsapp').onclick = () => open(`https://wa.me/?text=${encodeURIComponent(`I'm calling you. Open this: ${s.link}`)}`, '_blank', 'noopener');
// Showing your face in a call takes a second tap.
$('videobutton').onclick = () => { if (!s.video && s.phone.incall && Date.now() > sure) { sure = Date.now() + 3500; return toast('Press again to send your video'); } sure = 0; if (s.video) setTimeout(() => { if (!s.video) wipe($('cam')); }, 900); send({ do: 'video', on: !s.video }); };
$('usevideo').onchange = () => { if (!$('usevideo').checked) wipe($('cam')); send({ do: 'video', on: $('usevideo').checked }); };
$('mute').onclick = () => send({ do: 'mute', on: !s.muted }); $('heart').onclick = () => send({ do: 'hideHeart', on: !s.heartHidden });
// Nothing is kept until you've said what goes in. The dots are off until you tick them.
const askKeep = (on) => { $('keepask').hidden = !on; $('keep').setAttribute('aria-expanded', on); if (on) { $('keepdots').checked = false; $('keepvoice').checked = true; $('dotsrow').hidden = !snap?.portrait || s.practice; $('keepask').scrollIntoView({ behavior: 'smooth', block: 'nearest' }); } };
$('keep').onclick = () => askKeep($('keepask').hidden); $('keepno').onclick = () => askKeep(false);
$('keepyes').onclick = () => {
  const dots = $('keepdots').checked && !$('dotsrow').hidden && snap?.portrait ? btoa(String.fromCharCode(...toDots(snap.portrait))) : null;
  askKeep(false); $('keep').disabled = true; asked = s.lastKept ?? 'none'; send({ do: 'keep', voice: $('keepvoice').checked, dots });
};
const STOPS = [[0, WITH_VOICE.pulse], [.19, WITH_VOICE.breath * .98], [.2, WITH_VOICE.breath], [.39, WITH_VOICE.voice * .98], [.4, WITH_VOICE.voice], [.59, WITH_VOICE.face * .98], [.6, WITH_VOICE.face], [.79, 30], [.8, LEAST], [.99, MOST]];
$('cap').oninput = () => {
  const x = $('cap').value / 1000; $('cap').style.setProperty('--at', `${x * 100}%`); let kbps = null;
  for (let i = 1; i < STOPS.length; i++) if (x <= STOPS[i][0]) { const [a, u] = STOPS[i - 1], [b, v] = STOPS[i]; kbps = u * (v / u) ** ((x - a) / (b - a)); break; }
  send({ do: 'cap', kbps });
};

const named = (id, text) => { $(id).setAttribute('aria-label', text); $(id).title = text; };
function paint(old) {
  if (video) { video.wanted = s.video; video.cap = s.cap ?? Infinity; video.line = (s.net?.late ?? 0) > 1000 ? 'busy' : s.net?.level ?? 'none'; if (s.stage !== 'on' || (!s.phone.answered && (video.pc || video.parked))) video.close(); else if (s.video && s.phone.answered && !video.pc && !video.parked) openVideo(); else video.apply(); }
  else if (s.stage === 'on' && s.phone.answered && s.video) openVideo();
  const incall = s.stage === 'on' && !!s.phone.incall; document.body.classList.toggle('incall', incall); $('them').hidden = $('bar').hidden = $('callhead').hidden = !incall; pop.show(incall); $('usephoto').checked = s.photo !== false; $('usevideo').checked = !!s.video; $('videorow').hidden = !!s.practice;
  // It rings from the moment they open your link until they answer, or either of you gives up.
  if (s.stage === 'on' && s.relayOk && s.phone.here && !s.phone.answered && !s.phone.incall) ring.start(); else ring.stop(); if (s.stage !== 'on' && !$('keepask').hidden) askKeep(false); $('s-photo').hidden = s.practice || s.photo === false;
  if (incall) {
    if (s.phone.me?.look) them.look(s.phone.me.look);
    $('bartap').hidden = !s.phone.me?.taps; $('barmic').hidden = !!micTrouble; $('barmic').setAttribute('aria-pressed', s.muted); named('barmic', s.muted ? 'Unmute' : 'Mute');
    $('barcam').hidden = s.practice; $('barcam').setAttribute('aria-pressed', !s.video); named('barcam', s.video ? 'Turn camera off' : 'Turn camera on');
  } else { document.body.classList.remove('details'); $('barmore').setAttribute('aria-pressed', false); if (eyes.pc) eyes.close(); }
  if (s.stage !== 'on' && old?.stage === 'on') $('themin').value = '';
  $('setup').hidden = s.stage !== 'setup'; $('starting').hidden = s.stage !== 'starting'; $('on').hidden = s.stage !== 'on';
  $('bad').hidden = !s.trouble; set('badtext', s.trouble); set('badmore', s.detail ?? '');
  if (!old) { $('name').value = s.name; $('relay').value = s.relay ?? ''; }
  set('wheresum', s.hosted ? 'Your link opens on any phone' : 'Your link works on this Wi-Fi only. Change that');
  $('keyfield').hidden = s.hasKey; set('cost', s.practice ? 'Practice: made-up movement, no camera, no credits.' : 'Uses about 2 Presage credits a minute while the camera is on.');
  $('presage').hidden = !!s.practice; set('start', s.practice ? 'Start practice' : 'Turn on the camera');
  paintLooks(s.look); figure.look = { ...figure.look, ...s.look };
  set('hint1', s.hint); if (s.stage === 'setup' && mic && old?.stage !== 'setup') { mic.stop(); mic = null; }
  if (s.link && $('link').textContent !== s.link) { set('link', s.link); const q = qrcode(0, 'M'); q.addData(s.link); q.make(); $('qr').innerHTML = q.createSvgTag({ cellSize: 4, margin: 0, scalable: true }); $('qr').querySelector('path').setAttribute('fill', '#0b1030'); $('qr').querySelector('rect')?.setAttribute('fill', '#ffffff'); }
  const p = s.phone; $('share').hidden = p.answered; $('themfield').hidden = $('stop').hidden = !!p.incall; $('network').hidden = !p.answered;
  set('who', p.answered ? 'What they get' : p.incall ? 'They dropped off' : p.here ? 'Ringing' : 'Send the link');
  set('hint', s.relayProblem || s.hint || (p.answered ? '' : p.incall ? 'They can come back with the same link.' : p.here ? 'They opened the link. Waiting for them to answer.' : ''));
  set('nearby', s.hosted ? 'Opens on any phone.' : 'For now this link opens only on phones using the same Wi-Fi as this laptop.');
  $('mute').hidden = !!micTrouble; set('voicetext', micTrouble || (s.muted ? 'Muted' : 'Voice')); $('s-video').hidden = s.practice; set('videotext', s.video ? (p.answered && !p.video ? 'Video, when their network can take it' : 'Video') : 'Video is off'); set('videobutton', s.video ? 'Turn off' : 'Turn on');
  set('mute', s.muted ? 'Unmute' : 'Mute'); set('heart', s.heartHidden ? 'Show' : 'Hide');
  set('senthead', p.answered ? 'What\'s reaching them' : 'What they\'ll get');
  if (s.net) {
    set('netword', s.phone.video ? 'Their network: strong enough for video' : { face: 'Their network: strong enough for the drawing', voice: 'Their network: voice and breathing', breath: 'Their network: only your breathing', pulse: 'Their network: only your heartbeat', none: 'Their network: almost nothing' }[s.net.level]);
    const using = s.net.using + (video?.kbps ?? 0); set('rate', `${using.toFixed(using < 10 ? 1 : 0)} kbit/s`);
    set('caption', s.cap === null ? 'Drag to pretend their network is weaker.' : 'You\'re pretending their network is weaker. Drag right to stop.');
  }
  if ($('keep').disabled && s.lastKept && s.lastKept !== asked) { $('keep').disabled = false; toast('Kept. The link is below.'); $('keptbox').scrollIntoView({ behavior: 'smooth', block: 'end' }); }
  $('keptbox').hidden = !s.minutes.length || s.stage === 'starting';
  set('keptnote', 'Anyone with a link can play that minute until you delete it.');
  const ids = s.minutes.map((m) => m.id).join(); if ($('kept').dataset.ids !== ids) { $('kept').dataset.ids = ids; $('kept').replaceChildren(...s.minutes.map((m) => {
    const li = document.createElement('li'), when = document.createElement('span'), a = document.createElement('a'), c = document.createElement('button'), d = document.createElement('button');
    when.textContent = new Date(m.at).toLocaleString(undefined, { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' }); a.href = m.link; a.target = '_blank'; a.rel = 'noopener'; a.textContent = 'Play'; c.textContent = 'Copy link'; c.onclick = () => copy(m.link);
    d.textContent = 'Delete'; d.onclick = () => { if (d.textContent === 'Delete') { d.textContent = 'Delete for good?'; setTimeout(() => { d.textContent = 'Delete'; }, 4000); } else send({ do: 'forget', id: m.id }); };
    li.append(when, a, c, d); return li; })); }
}

let lit = '';
function frame(t) {
  const ms = Math.min(100, t - (before ?? t)); before = t;
  const canvas = $('canvas'), d = light ? 1 : devicePixelRatio || 1, w = canvas.clientWidth, h = canvas.clientHeight;
  if (canvas.width !== Math.round(w * d) || canvas.height !== Math.round(h * d)) { canvas.width = Math.round(w * d); canvas.height = Math.round(h * d); figure.drawn = ''; }
  const c = canvas.getContext('2d'); c.setTransform(d, 0, 0, d, 0, 0);
  if (s) {
    let big = '', small = '', over = '', on = { }, real = false;
    if (s.stage !== 'on') { snap = theirPhoto = figure.photo = null;         // no picture outlives its call
      // a still sample while choosing: it never moves, so it can't be mistaken for you
      if (figure.home && Math.abs(figure.home.x - SAMPLE_X) > .02) figure = new Figure(s.look);
      figure.update({ level: 'face', face: SAMPLE, breath: null, beat: null, heartKnown: false }, 1000); set('tag', s.stage === 'setup' ? 'A sample. Make it look like you.' : 'You\'ll take over this drawing in a moment.');
    } else {
      const seen = opening.ease(seenBy.look(Date.now()), Date.now()); figure.video = $('picture').classList.contains('video'); figure.update(seen, ms);
      real = s.video && Date.now() - camAt < 800 && (s.phone.answered ? s.phone.video : s.cap === null); on.video = real && s.phone.answered;
      const lost = ['away', 'silent', 'waiting'].includes(seen.level);
      const cut = s.phone.incall && (!s.phone.answered || s.quiet > 6000); $('picture').classList.toggle('faint', cut);
      const mine = cut ? 'Not reaching them' : real || seen.held ? '' : lost ? 'Not reaching them' : { face: 'They see you as dots', breath: 'They see you breathing', pulse: 'They see your heartbeat' }[seen.level] ?? '';
      if (s.phone.incall && !pop.swapped) set('popword', s.practice && !cut ? 'Made-up movement' : mine);
      picture(seen.face, Date.now()); $('s-photo').classList.toggle('on', photoSent);
      set('tag', s.phone.incall ? '' : `What they'll see${s.practice ? '. Made-up movement.' : ''}`);
      if (seen.level === 'away') { over = 'Last heard from you'; big = ago(seen.heardAgo); small = 'The camera can\'t see you.'; }
      else if (seen.level === 'silent') { over = 'Last heard from you'; big = ago(seen.heardAgo); small = 'Nothing is being read.'; }
      else if (seen.level === 'waiting') small = seen.opening ? 'One moment.' : 'Looking for you. Sit where the camera can see your face and chest.';
      else if (seen.level === 'pulse') { big = HERE; small = seen.heartKnown ? 'That\'s your heartbeat.' : 'Your heartbeat isn\'t readable right now.'; }
      else if (seen.level === 'breath') small = seen.breath === null ? 'Too weak for your face.' : 'Too weak for your face. That\'s your breathing.';
      on = { video: on.video, face: !lost && seen.layers.face, voice: seen.layers.voice, breath: !lost && seen.breath !== null, pulse: seen.heartKnown };
      set('breathtext', !lost && seen.breath === null && seen.layers.breath ? 'Breathing: sit still' : 'Breathing');
    }
    if (shownFigure !== figure) { shownFigure = figure; figure.drawn = ''; }
    figure.floor = h > 400 ? [.8, .98] : [.9, 1.2]; figure.calm = calm; figure.draw(c, w, h);
    if (cam.canvas.width > 300) lineUp(cam.canvas, cam.canvas.width / cam.canvas.height, figure, { x: 0, y: 0, w, h }, { w, h });
    $('picture').classList.toggle('video', real); if (real) big = small = '';
    const { sky } = figure.scene(); if (lit !== sky) { lit = sky; $('picture').style.setProperty('--sky', sky); }
    $('words').hidden = !(big || small); $('words').classList.toggle('lost', !!over); set('over', over); write($('big'), big); set('small', small);
    for (const k of ['video', 'face', 'voice', 'breath', 'pulse']) $(`s-${k}`).classList.toggle('on', !!on[k]);
  }
  if (s?.stage === 'on' && s.phone.incall) other(ms, Date.now());
  requestAnimationFrame(frame);
}
let shownFigure = null; const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
// With the details open, they move over so the panel and the pop-up never cover their face.
let shift = 0; const SEAT = (w, h) => ({ S: Math.min(h * .385, w * .3), ox: w * (.5 - shift), oy: h * .41 });
const SAMPLE_X = new Figure().middle(SAMPLE);
connect(); requestAnimationFrame(frame);
if (location.search.includes('test')) globalThis.stillHere = { get late() { return Math.round(theirs.voiceDelay); }, get video() { return video && { sending: video.sending, kbps: Math.round(video.kbps), room: video.room, fps: video.rate, limit: video.limit, high: video.high, state: video.pc?.connectionState, rest: Math.max(0, video.restUntil - Date.now()) }; }, get state() { return s; }, get ring() { return ring; }, get dots() { return snap?.portrait ? toDots(snap.portrait) : null; }, get photo() { return snap?.bytes; }, get shade() { return shade.width; }, get cam() { return $('cam').width; }, get seen() { return seenBy.look(Date.now()); }, get them() { return { level: theirs.look(Date.now()).level, voice: theirs.look(Date.now()).layers.voice, video: eyes.showing, frames: eyes.times.length, big: $('them').querySelector('.words.on .big')?.textContent ?? '', line: $('themline').textContent }; }, get heard() { return speaker?.heard ?? 0; } };
