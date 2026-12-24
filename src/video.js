// Real video, while the network can carry it. It goes straight from the laptop to the phone.
// The drawing keeps running underneath, so there's always something true to fall back to.
import { FILM, FILMED, FilmIn, FilmOut } from './film.js';
const ICE = { iceServers: [{ urls: 'stun:stun.cloudflare.com:3478' }] };
export const LEAST = 90, MOST = 900;               // kbit/s
const TESTS = [[1200, 110], [4500, 330]];          // a test message this big (bytes) has to get through this fast (ms): about 110 kbit/s
const isTest = (b) => b[0] === FILM && (b[1] & 4);

// The laptop's end. say(message) reaches the phone through the relay.
export class VideoOut {
  wanted = true; cap = Infinity; line = 'face'; sending = false; restUntil = 0; wait = 5000; startedAt = 0; badSince = 0; seen = false; kbps = 0;
  // source and post are for the second route, through the relay, when a direct one can't be found
  constructor(track, say, source, post) { this.track = track; this.say = say; this.post = post; if (source && FilmOut.able) this.film = new FilmOut(source, post); this.timer = setInterval(() => this.tick(), 500); }

  // Trying video on a line that can't carry it would drown the voice. So first ask: how long does one small message take, and one
  // bigger one? The difference is the room there is.
  trips = new Map(); turn = 0; answers = 0;
  trip(size) {
    return new Promise((done) => {
      const n = 60000 + (this.turn = (this.turn + 1) % 5000), b = crypto.getRandomValues(new Uint8Array(6 + size)), t = performance.now();
      b.set([FILM, 4, n >> 8, n & 255, 0, 1]); const end = (v) => { clearTimeout(late); this.trips.delete(n); done(v); }, late = setTimeout(() => end(Infinity), 3000);
      this.trips.set(n, () => { this.answers++; end(performance.now() - t); }); this.post(b);
    });
  }
  got(b) { const n = (b[1] << 8) | b[2], mine = this.trips.get(n); if (mine) mine(); else this.film?.got(b); }
  async roomy() {
    if (!this.post) return true;
    const small = await this.trip(2); if (small === Infinity) return !this.answers;                // nobody there who knows this question: just try
    this.smalls = [...(this.smalls ?? []), small].slice(-3); const usual = Math.min(...this.smalls);          // the best of the last few: this one may have waited behind something
    for (const [size, quick] of TESTS) if (await this.trip(size) - usual > quick) return false;        // the small test first: on a weak line the big one would hurt
    return true;
  }
  begin() { this.close(); this.restUntil = 0; this.wait = 5000; this.gap = 900; this.eager = this.parked = true; return this.apply(); }      // they answered
  async retry() {
    if (this.asking) return; this.asking = true; const ok = await this.roomy(); this.asking = false;
    if (!this.parked || !(this.eager || this.allowed)) return;
    if (ok) return this.open();
    this.eager = false; this.restUntil = Date.now() + this.gap; this.gap = Math.min(9000, Math.max(3000, this.gap * 1.3));
  }

  async open() {
    this.stale = false; this.byRelay = false;
    this.close(); const pc = this.pc = new RTCPeerConnection(ICE);
    this.early = []; this.top = null; this.startedAt = Date.now(); this.badSince = 0; this.seen = false; this.sending = false; this.last = null;
    pc.onicecandidate = ({ candidate }) => { if (candidate) this.say({ candidate: candidate.toJSON() }); };
    pc.onconnectionstatechange = () => { if (pc !== this.pc) return; if (pc.connectionState === 'connected') this.linked(); else if (pc.connectionState === 'failed' && !this.byRelay) { if (this.film) this.detour(); else this.rest(); } };
    const t = pc.addTransceiver(this.track, { direction: 'sendonly', sendEncodings: [{ maxBitrate: MOST * 1000, maxFramerate: 24 }] });
    this.out = t.sender;
    await pc.setLocalDescription(); if (pc !== this.pc) return;
    this.say({ sdp: pc.localDescription.toJSON() }); this.tick();
  }
  // No direct road after a few seconds: use the relay. If a direct one turns up later, move over to it.
  detour() { if (this.byRelay || !this.film) return; this.byRelay = true; this.sending = false; this.top = null; this.startedAt = Date.now(); this.badSince = 0; this.apply(); }
  linked() { if (!this.byRelay) return; this.film.stop(); this.byRelay = false; this.sending = false; this.top = null; this.apply(); }
  // On a very weak line even an idle connection's own checks take all the room, so it's closed until things get better.
  park() { this.say({ gone: true }); this.close(); this.parked = true; this.eager = false; this.gap = 3000; }
  close() { this.parked = false; this.lowSince = 0; this.film?.stop(); this.pc?.close(); this.pc = null; this.sending = false; this.kbps = 0; }
  end() { clearInterval(this.timer); this.close(); }

  async hear(m) {
    const pc = this.pc; if (!pc) return;
    if (m.sdp) { await pc.setRemoteDescription(m.sdp); for (const c of this.early.splice(0)) await pc.addIceCandidate(c); }
    else if (m.candidate) { if (pc.remoteDescription) await pc.addIceCandidate(m.candidate).catch(() => {}); else this.early.push(m.candidate); }
    else if ('seeing' in m) this.seen = m.seeing;
  }

  rest() {                          // video doesn't fit: give the whole line to the drawing for a while
    const now = Date.now(); if (now < this.restUntil) return;
    this.restUntil = now + this.wait; this.wait = Math.min(this.wait * 2, 30_000); this.badSince = 0; this.stale = true;
    // Switching a direct video off isn't enough: for seconds it goes on sending what it had queued, and re-sending what got lost.
    // On a weak line that's all the room there is. So hang it up, and connect again when it's time for another try.
    if (this.pc && this.sending && !this.byRelay) { this.say({ picture: false }); this.park(); } else this.apply();
  }
  get allowed() { return this.wanted && this.cap >= LEAST && Date.now() >= this.restUntil && this.line === 'face'; }

  async apply() {
    if (this.parked) { if (this.wanted && this.cap >= LEAST && (this.eager || this.allowed)) await this.retry(); return; }
    if (!this.pc || !this.out) return;
    const on = this.sending ? this.wanted && this.cap >= LEAST && Date.now() >= this.restUntil : this.allowed, top = Math.round(Math.min(MOST, this.cap)) * 1000;
    if (on === this.sending && top === this.top) return;
    if (on && !this.sending && this.stale && !this.byRelay) return this.open();        // a new line finds its speed in a second; an old one creeps up from where it failed
    if (on && !this.sending) this.startedAt = Date.now();
    if (on !== this.sending) this.say({ picture: on });
    this.sending = on; this.top = top;
    if (this.byRelay) { if (on) this.film.start(top / 1000); else this.film.stop(); return; }
    try { const p = this.out.getParameters(); if (!p.encodings?.length) return; p.encodings[0].active = on; p.encodings[0].maxBitrate = top; p.degradationPreference = 'balanced'; await this.out.setParameters(p); } catch { this.top = null; }
  }

  async tick() {
    await this.apply(); const pc = this.pc;
    const low = pc && !this.sending && this.line !== 'face' && this.line !== 'voice'; this.lowSince = low ? this.lowSince || Date.now() : 0;
    if (low && Date.now() - this.lowSince > 2000) return this.park();
    if (pc && this.film && !this.byRelay && this.wanted && Date.now() - this.startedAt > 2200 && !['connected', 'disconnected'].includes(pc.connectionState)) this.detour();
    if (this.byRelay && this.sending) { this.kbps = this.film.kbps; const age = Date.now() - this.startedAt; if (age > 6000 && !this.seen) this.rest(); else if (this.seen && age > 20_000) this.wait = 5000; return; }
    if (!pc || !this.sending) { this.kbps = 0; return; }
    let room = Infinity, bytes = 0; const now = Date.now();
    for (const r of (await pc.getStats()).values()) {
      if (r.type === 'candidate-pair' && r.nominated && r.availableOutgoingBitrate) room = r.availableOutgoingBitrate / 1000;
      if (r.type === 'outbound-rtp') { bytes += r.bytesSent; this.rate = r.framesPerSecond; this.limit = r.qualityLimitationReason; this.high = r.frameHeight; }
    }
    if (this.last) this.kbps = ((bytes - this.last.bytes) * 8) / Math.max(1, now - this.last.now);
    this.last = { bytes, now };
    this.room = Math.round(room); const age = now - this.startedAt, bad = (age > 3500 && room < LEAST) || (age > 5000 && !this.seen);
    if (!bad) this.badSince = 0; else if (!this.badSince) this.badSince = now; else if (now - this.badSince > 1400) this.rest();
    if (this.seen && age > 20_000) this.wait = 5000;
  }
}

// The phone's end. It trusts only pictures that really arrived.
export class VideoIn {
  showing = false; times = []; allowed = true; goodSince = 0; pc = null;
  constructor(element, say, post) { this.el = element; this.say = say; this.film = new FilmIn(post, (stream) => { if (!this.allowed || this.el.srcObject === stream) return; this.el.srcObject = stream; this.el.play().catch(() => {}); this.watch(this.pc); }); }
  take(bytes) { if (isTest(bytes)) this.film.send(Uint8Array.of(FILMED, bytes[2], bytes[3])); else if (this.pc) this.film.take(bytes); }             // a piece of video that came through the relay

  async hear(m) {
    if (m.sdp) {
      this.close(); const pc = this.pc = new RTCPeerConnection(ICE); this.early = []; this.allowed = true;
      pc.onicecandidate = ({ candidate }) => { if (candidate) this.say({ candidate: candidate.toJSON() }); };
      pc.ontrack = ({ track, receiver }) => {
        try { receiver.jitterBufferTarget = 200; } catch { /* only some browsers */ }       // closer to the voice, which takes a little longer
        this.el.srcObject = new MediaStream([track]); this.el.play().catch(() => {}); this.watch(pc);
      };
      await pc.setRemoteDescription(m.sdp); await pc.setLocalDescription();
      if (pc !== this.pc) return;
      this.say({ sdp: pc.localDescription.toJSON() }); for (const c of this.early.splice(0)) await pc.addIceCandidate(c).catch(() => {});
    } else if (m.candidate) { if (this.pc?.remoteDescription) await this.pc.addIceCandidate(m.candidate).catch(() => {}); else this.early?.push(m.candidate); }
    else if ('picture' in m) this.allowed = m.picture;
    else if (m.gone) this.close(true);
  }
  watch(pc) {
    const turn = this.turnNow = {};                       // only the newest watcher counts
    if (this.el.requestVideoFrameCallback) { const next = () => { if (pc !== this.pc || turn !== this.turnNow) return; this.times.push(performance.now()); this.el.requestVideoFrameCallback(next); }; this.el.requestVideoFrameCallback(next); return; }
    let was = 0; const timer = setInterval(() => { if (pc !== this.pc) return clearInterval(timer); const n = this.el.getVideoPlaybackQuality?.().totalVideoFrames ?? this.el.webkitDecodedFrameCount ?? 0; for (; was < n; was++) this.times.push(performance.now()); was = n; }, 60);
  }
  // Called on every screen refresh. True while real video is good enough to show.
  look() {
    const now = performance.now(); this.times = this.times.filter((t) => now - t < 1500);
    const quiet = now - (this.times.at(-1) ?? -Infinity), rate = this.times.length / 1.5;
    if (this.showing) { if (!this.allowed || quiet > 650 || rate < 4) this.turn(false); }
    else if (this.allowed && quiet < 300 && rate > 7) { this.goodSince ||= now; if (now - this.goodSince > 250) this.turn(true); } else this.goodSince = 0;
    return this.showing;
  }
  turn(on) { this.showing = on; this.goodSince = 0; this.say({ seeing: on }); }
  // fading: the last picture stays put while it melts into the drawing
  close(fading = false) {
    this.film.close(); const was = this.showing; this.pc?.close(); this.pc = null; clearTimeout(this.wipe);
    if (fading) this.wipe = setTimeout(() => { if (!this.pc) this.el.srcObject = null; }, 1000); else this.el.srcObject = null;
    this.times = []; this.showing = false; if (was) this.say({ seeing: false }); }
}

// Places the video so the real face sits exactly where the drawn one does. That's what lets one melt into the other.
export function lineUp(el, ratio, figure, box, whole) {
  const { S, ox, oy } = figure.settled(box.w, box.h), home = figure.home ?? { x: ratio / 2, y: .45, h: .4 };
  const tall = ratio < 1 && whole.w > whole.h && whole.w > 400;             // a phone's upright picture on a wide screen: show all of its height
  const k = Math.max(tall ? 0 : S / home.h, whole.h, tall ? 0 : whole.w / ratio), hold = (v, least) => Math.min(Math.max(0, least), Math.max(Math.min(0, least), v));
  const x = hold(box.x + ox - home.x * k, whole.w - k * ratio), y = hold(box.y + oy - home.y * k, whole.h - k);
  figure.onFace = { S: home.h * k, ox: x + home.x * k - box.x, oy: y + home.y * k - box.y };
  el.style.width = `${k * ratio}px`; el.style.height = `${k}px`; el.style.transform = `translate(${x}px,${y}px)`;
}
