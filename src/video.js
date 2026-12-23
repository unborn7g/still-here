// Real video, while the network can carry it. It goes straight from the laptop to the phone.
// The drawing keeps running underneath, so there's always something true to fall back to.
const ICE = { iceServers: [{ urls: 'stun:stun.cloudflare.com:3478' }] };
export const LEAST = 90, MOST = 900;               // kbit/s

// The laptop's end. say(message) reaches the phone through the relay.
export class VideoOut {
  wanted = true; cap = Infinity; line = 'face'; sending = false; restUntil = 0; wait = 5000; startedAt = 0; badSince = 0; seen = false; kbps = 0;
  constructor(track, say) { this.track = track; this.say = say; this.timer = setInterval(() => this.tick(), 500); }

  async open() {                    // they answered, or it's time for another try
    this.stale = false;
    this.close(); const pc = this.pc = new RTCPeerConnection(ICE);
    this.early = []; this.top = null; this.startedAt = Date.now(); this.badSince = 0; this.seen = false; this.sending = false; this.last = null;
    pc.onicecandidate = ({ candidate }) => { if (candidate) this.say({ candidate: candidate.toJSON() }); };
    pc.onconnectionstatechange = () => { if (pc === this.pc && pc.connectionState === 'failed') this.rest(); };
    const t = pc.addTransceiver(this.track, { direction: 'sendonly', sendEncodings: [{ maxBitrate: MOST * 1000, maxFramerate: 24 }] });
    this.out = t.sender;
    await pc.setLocalDescription(); if (pc !== this.pc) return;
    this.say({ sdp: pc.localDescription.toJSON() }); this.tick();
  }
  close() { this.pc?.close(); this.pc = null; this.sending = false; this.kbps = 0; }
  end() { clearInterval(this.timer); this.close(); }

  async hear(m) {
    const pc = this.pc; if (!pc) return;
    if (m.sdp) { await pc.setRemoteDescription(m.sdp); for (const c of this.early.splice(0)) await pc.addIceCandidate(c); }
    else if (m.candidate) { if (pc.remoteDescription) await pc.addIceCandidate(m.candidate).catch(() => {}); else this.early.push(m.candidate); }
    else if ('seeing' in m) this.seen = m.seeing;
  }

  rest() {                          // video doesn't fit: give the whole line to the drawing for a while
    const now = Date.now(); if (now < this.restUntil) return;
    this.restUntil = now + this.wait; this.wait = Math.min(this.wait * 2, 30_000); this.badSince = 0; this.stale = true; this.apply();
  }
  get allowed() { return this.wanted && this.cap >= LEAST && Date.now() >= this.restUntil && this.line === 'face'; }

  async apply() {
    if (!this.pc || !this.out) return;
    const on = this.sending ? this.wanted && this.cap >= LEAST && Date.now() >= this.restUntil : this.allowed, top = Math.round(Math.min(MOST, this.cap)) * 1000;
    if (on === this.sending && top === this.top) return;
    if (on && !this.sending && this.stale) return this.open();        // a new line finds its speed in a second; an old one creeps up from where it failed
    if (on && !this.sending) this.startedAt = Date.now();
    if (on !== this.sending) this.say({ picture: on });
    this.sending = on; this.top = top;
    try { const p = this.out.getParameters(); if (!p.encodings?.length) return; p.encodings[0].active = on; p.encodings[0].maxBitrate = top; p.degradationPreference = 'balanced'; await this.out.setParameters(p); } catch { this.top = null; }
  }

  async tick() {
    await this.apply(); const pc = this.pc; if (!pc || !this.sending) { this.kbps = 0; return; }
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
  constructor(element, say) { this.el = element; this.say = say; }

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
  }
  watch(pc) {
    if (this.el.requestVideoFrameCallback) { const next = () => { if (pc !== this.pc) return; this.times.push(performance.now()); this.el.requestVideoFrameCallback(next); }; this.el.requestVideoFrameCallback(next); return; }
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
  close() { const was = this.showing; this.pc?.close(); this.pc = null; this.el.srcObject = null; this.times = []; this.showing = false; if (was) this.say({ seeing: false }); }
}

// Places the video so the real face sits exactly where the drawn one does. That's what lets one melt into the other.
export function lineUp(el, ratio, figure, box, whole) {
  const { S, ox, oy } = figure.settled(box.w, box.h), home = figure.home ?? { x: ratio / 2, y: .45, h: .4 };
  const k = Math.max(S / home.h, whole.h, whole.w / ratio), hold = (v, least) => Math.min(0, Math.max(least, v));
  const x = hold(box.x + ox - home.x * k, whole.w - k * ratio), y = hold(box.y + oy - home.y * k, whole.h - k);
  figure.onFace = { S: home.h * k, ox: x + home.x * k - box.x, oy: y + home.y * k - box.y };
  el.style.width = `${k * ratio}px`; el.style.height = `${k}px`; el.style.transform = `translate(${x}px,${y}px)`;
}
