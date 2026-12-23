// Runs on the caller's side. It takes readings in and decides what fits through the network.
// The order never changes: "I'm here" first, then heartbeat, then breath, then the face.
import { FaceEncoder, encodeBreath, encodePulse, encodeStatus } from './codec.js';

export const OVERHEAD = 46;         // bytes the internet itself adds to every packet, about
export const NEEDS = { pulse: 0.15, breath: 0.9, face: 6, smoothFace: 13 };   // kbit/s

export class Sender {
  kbps = Infinity;
  face = new FaceEncoder();
  frames = []; breaths = []; beats = [];
  present = null; heartHidden = false; talking = false; steady = false;
  frameAt = -Infinity; pulseAt = null; statusAt = -Infinity;

  // send(bytes, layer) hands a packet to the network. drop(layers) throws away ones still waiting.
  // backlog() says how many ms of packets are already queued. A late face is worse than a skipped one.
  constructor(send, drop = () => {}, backlog = () => 0) { this.send = send; this.drop = drop; this.backlog = backlog; }

  setNetwork(kbps) {
    const had = this.carries('face'), hadBreath = this.carries('breath');
    this.kbps = kbps;
    if (had && !this.carries('face')) { this.frames = []; this.face.forget(); this.drop(['face']); }
    if (hadBreath && !this.carries('breath')) { this.breaths = []; this.drop(['breath', 'pulse']); this.hurry = true; }
  }
  carries(layer) { return this.kbps >= NEEDS[layer]; }
  get smooth() { return this.kbps >= NEEDS.smoothFace; }

  take(e) {
    if (e.kind === 'status') return this.status(e);
    if (!this.present) return;       // nobody there: nothing to send, whatever the camera says
    if (e.kind === 'face') this.takeFace(e);
    else if (e.kind === 'breath') this.takeBreath(e);
    else if (e.kind === 'beat' && !this.heartHidden) this.beats.push(e.t);
    this.maybePulse(e.t);
  }

  status({ t, present }) {
    if (present === this.present && t - this.statusAt < 3000) return;
    const changed = present !== this.present;
    if (!changed && present) { this.statusAt = t; return; }      // the pulse packet already says so
    this.present = present; this.statusAt = t;
    if (changed) {
      this.frames = []; this.breaths = []; this.beats = []; this.pulseAt = t;
      this.face.forget();
      this.drop(['face', 'breath', 'pulse']);
    }
    if (this.kbps >= NEEDS.pulse) this.send(encodeStatus({ t, present, heartHidden: this.heartHidden }), 'status');
  }

  takeFace({ t, points, talking }) {
    if (!this.carries('face')) return;
    const gap = this.smooth ? 66 : 133;
    if (t - this.frameAt < gap - 8) return;
    if (this.backlog() > 700) { this.frames = []; return; }
    if (t - this.frameAt > gap * 3) this.frames = [];
    this.frameAt = t; this.talking = !!talking;
    this.frames.push(points);
    if (this.frames.length < (this.smooth ? 3 : 2)) return;
    this.send(this.face.encode({ t, step: gap, frames: this.frames, talking: this.talking }), 'face');
    this.frames = [];
  }

  takeBreath({ t, value, steady }) {
    if (!this.carries('breath')) return;
    if (steady !== this.steady) { this.breaths = []; this.steady = steady; }
    this.breaths.push(value);
    if (this.breaths.length < (this.carries('face') ? 4 : 8)) return;
    this.send(encodeBreath({ t, values: this.breaths, steady }), 'breath');
    this.breaths = [];
  }

  maybePulse(t) {
    this.pulseAt ??= t;
    const slow = !this.carries('breath');
    if (t - this.pulseAt < (slow ? 4000 : 2000) && !this.hurry) return;
    if (slow && this.backlog() > 1500) return;           // the last one is still squeezing through: add to the next
    this.pulseAt = t; this.hurry = false;
    if (this.kbps >= NEEDS.pulse) this.send(encodePulse({ t, beats: this.beats, heartHidden: this.heartHidden, slow }), 'pulse');
    this.beats = [];
  }
}
