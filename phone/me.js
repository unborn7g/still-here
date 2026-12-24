// The phone's own side of the call: its camera and microphone, sent as well as the network allows.
// Good network: real video. Weak: the voice, and face points this phone finds by itself. Almost nothing: proof that someone is there.
import { Line, unbundle } from '../src/line.js';
import { Moment, PhotoOut } from '../src/photo.js';
import { Portrait } from '../src/portrait.js';
import { Readings } from '../src/readings.js';
import { Receiver } from '../src/receiver.js';
import { newId } from '../src/room.js';
import { apart, develop } from '../src/studio.js';
import { APART, Tracker } from '../src/tracker.js';
import { VideoOut } from '../src/video.js';
import { HEAR, Microphone, canListen } from '../src/voice.js';

const EYES = { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 }, frameRate: { ideal: 30 } };
const spare = async () => (await import(/* @vite-ignore */ new URL('/spare.js', location.href).href)).spare();

export class Me {
  t0 = Date.now(); session = newId(); camera = 'off'; mic = 'off'; stream = null; echo = new Receiver(); joined = false; askedAt = 0; weakSince = 0;
  // preview: the small video of yourself. send(bytes or object). changed(): something to show or tell.
  constructor(preview, send, changed) {
    this.preview = preview; this.send = send; this.changed = changed;
    this.line = new Line((bundle) => { for (const p of unbundle(bundle).packets) try { this.echo.accept(p, Date.now()); } catch { /* nothing to show */ } if (this.joined) send(bundle); });
    this.line.sender.heartHidden = true; this.line.sender.own = true;       // a phone can't read a heartbeat, so it never claims one
    this.line.crowded = () => this.video?.rest();
    this.readings = new Readings((e) => { if (e.t >= 0) this.line.take(e); });
    this.tracker = new Tracker(preview, (at, points) => { this.line.sender.rate = this.tracker.rate; if (points) { this.readings.face(at - this.t0, points); this.pose(at, points); } else this.readings.say(at - this.t0); }, () => changed());
    this.photo = new PhotoOut((b) => { if (this.joined) send(b); }); this.moment = new Moment(); this.snapAt = 0;
    this.timer = setInterval(() => this.tick(), 30);
  }
  get now() { return Date.now() - this.t0; }
  get able() { return !!(globalThis.isSecureContext && navigator.mediaDevices?.getUserMedia); }
  about() { return { type: 'me', session: this.session, camera: this.camera, mic: this.mic, tracker: this.tracker.state, look: this.look }; }

  // One small still picture of you, taken once on a good moment, so the laptop can draw you as you look.
  async pose(at, points) {
    if (this.photo.bytes || this.noPhoto || this.snapping) return; const rest = this.moment.feed(at, points); if (!rest || at - this.snapAt < 2500) return;
    this.snapAt = at; this.snapping = true; const v = this.preview;
    try {
      const w = v.videoWidth, h = v.videoHeight, c = Object.assign(document.createElement('canvas'), { width: w, height: h }); c.getContext('2d').drawImage(v, 0, 0);
      const got = await this.tracker.cut(await createImageBitmap(c)); if (!got || apart(got.mesh, rest) > APART) return;
      const bytes = await develop(c, w, h, got, rest), portrait = await Portrait.from(bytes); if (this.over || this.noPhoto) return portrait.end();
      this.photo.set(bytes); this.portrait = portrait; this.changed();
    } catch (err) { console.warn('photo', err); } finally { this.snapping = false; }
  }
  usePhoto(on) { this.noPhoto = !on; if (on) return; this.photo.set(null); this.portrait?.end(); this.portrait = null; this.moment.reset(); this.send({ type: 'nophoto' }); }

  // One question for both, so there's one box to tap. If there's no camera, the voice still goes.
  async open() {
    if (!this.able) { this.camera = this.mic = 'none'; return this.changed(); }
    this.camera = this.mic = 'asking'; this.changed();
    const ask = (what) => navigator.mediaDevices.getUserMedia(what);
    let s = null, refused = false; try { s = await ask({ video: EYES, audio: HEAR }); } catch (err) { refused = err.name === 'NotAllowedError'; }
    if (!s) s = await ask({ audio: HEAR }).catch(() => null) ?? await ask({ video: EYES }).catch(() => null);
    if (this.over) { s?.getTracks().forEach((t) => t.stop()); return; }
    const eye = s?.getVideoTracks()[0], ear = s?.getAudioTracks()[0];
    this.camera = eye ? 'on' : refused ? 'blocked' : 'none'; this.mic = ear ? 'on' : refused ? 'blocked' : 'none';
    if (eye) this.show(eye);
    if (ear) await this.listen(new MediaStream([ear])).catch((err) => { console.warn('mic', err); this.mic = 'none'; });
    this.changed(); this.tick();
  }
  show(track) {
    this.eye = track; this.preview.srcObject = new MediaStream([track]); this.preview.play().catch(() => {});
    track.onended = () => { if (this.eye === track) { this.shut('blocked'); this.changed(); } };        // a phone call or another app took it
    if (this.video) this.video.track = track; else this.video = new VideoOut(track, (m) => { if ('picture' in m) this.line.sharing = m.picture; this.send({ ...m, type: 'rtc', way: 'up' }); }, () => this.preview, (bytes) => { if (this.joined) this.send(bytes); });
    this.video.wanted = true; this.tracker.start(); if (this.joined) this.video.begin().catch((err) => console.warn('video', err));
  }
  shut(why = 'off') {
    const t = this.eye; this.eye = null; if (t) { t.onended = null; t.stop(); } this.preview.srcObject = null; this.camera = why; this.tracker.stop();
    if (this.video) { this.video.wanted = false; this.video.close(); this.send({ type: 'rtc', way: 'up', picture: false }); } this.line.sharing = false;
  }
  async listen(stream) {
    this.microphone = new Microphone((at, piece) => { if (this.joined) this.line.take({ kind: 'voice', t: at - this.t0, piece }); }, spare); await this.microphone.start(stream);
  }
  async flipMic() {
    if (this.mic === 'on') { this.mic = 'off'; if (this.microphone) this.microphone.muted = true; }
    else if (this.microphone) { this.mic = 'on'; this.microphone.muted = false; }
    else if (canListen()) try { await this.listen(null); this.mic = 'on'; } catch (err) { this.mic = err.name === 'NotAllowedError' ? 'blocked' : 'none'; }
    this.changed();
  }
  async flipCamera() {
    if (this.camera === 'on') this.shut();
    else if (this.able) try { const s = await navigator.mediaDevices.getUserMedia({ video: EYES }); this.camera = 'on'; this.show(s.getVideoTracks()[0]); } catch (err) { this.camera = err.name === 'NotAllowedError' ? 'blocked' : 'none'; }
    this.changed();
  }

  join() { this.joined = true; this.joinedAt = Date.now(); this.line.now = this.now; this.line.join(); this.photo.again(); if (this.eye) this.video.begin().catch((err) => console.warn('video', err)); }
  leave() { this.joined = false; this.line.leave(); this.video?.close(); }
  hear(m) { if ('seeing' in m && m.seeing) this.line.sharing = true; return this.video?.hear(m); }
  end() { this.over = true; this.photo.set(null); this.portrait?.end(); clearInterval(this.timer); this.leave(); this.video?.end(); this.tracker.stop(); this.tracker.pause(); this.tracker.worker?.terminate(); this.microphone?.stop(); this.shut(); }

  // down: how well the other person is reaching this phone. A slow line shouldn't be filled with a download.
  tick(down = this.down) {
    const t = this.now; if (this.camera === 'on' && this.tracker.state === 'ready') this.readings.say(t);      // until it can look, it can't say nobody's there
    this.line.tick(t);
    if (this.joined) this.photo.tick(Date.now(), { level: this.line.level, video: this.video?.seen && this.video.sending, late: this.line.backlog() });
    // Setting up video takes messages of its own, so not while things are queued.
    if (this.video) { this.video.line = this.line.backlog() > 1000 ? 'busy' : this.line.level; this.video.apply(); }
    if (this.camera !== 'on' || !this.joined || Date.now() - this.askedAt < 1000) return; this.askedAt = Date.now();
    // The voice and picture come first. The tracker is fetched only once video has held for a few seconds, or the line has
    // been good for a long while. If fetching it hurts the call, it stops and waits longer before the next try.
    const now = Date.now(), age = now - this.joinedAt, good = down !== 'weak' && this.line.level === 'face';
    this.goodAt = good ? this.goodAt || now : 0; this.videoAt = this.video?.seen && good ? this.videoAt || now : 0;
    if (this.tracker.state === 'loading' && age > 3500 && !good && !(this.warmed && age < 9000)) { this.warmed = false; this.tracker.pause(); this.patience = Math.min(120_000, (this.patience ?? 10_000) * 2); this.pausedAt = now; }
    // A line that has carried proper video for a few seconds is clearly good again, so there's no need to sit out the wait.
    const strong = this.videoAt && now - this.videoAt > 3000 && this.video.sending && this.video.kbps > 350;
    if (this.tracker.state === 'off' && (this.tracker.sorry ?? 0) < 4 && (strong || now - (this.pausedAt ?? 0) > (this.pausedAt ? this.patience : 0))
      && (this.warmed || (this.videoAt && now - this.videoAt > 2000) || (this.goodAt && now - this.goodAt > 15_000))) this.tracker.load();
  }
  // What's really reaching them of you: 'video', 'face', 'voice', 'here' or 'nothing'
  get reaching() {
    if (!this.joined) return 'nothing'; if (this.video?.seen && this.video.sending) return 'video';
    if (this.line.backlog() > 6000) return 'nothing';
    return this.echo.look(Date.now()).layers.face ? 'face' : this.line.sender.carries('voice') ? 'voice' : 'here';
  }
}
