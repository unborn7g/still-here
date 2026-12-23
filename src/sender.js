// Runs on the caller's side. It takes readings in and decides what fits through the network.
// The order never changes: "I'm here" first, then heartbeat, then breath, then voice, then the face.
import { FaceEncoder, VOICE_STEP, encodeBreath, encodePulse, encodeStatus, encodeVoice } from './codec.js';

export const OVERHEAD = 46;         // bytes the internet itself adds to every packet, about
export const NEEDS = { pulse: 0.15, breath: 0.9, face: 6, smoothFace: 13 };   // kbit/s
export const WITH_VOICE = { pulse: 0.3, breath: 1.5, voice: 10, face: 14, smoothFace: 20 };

export class Sender {
  kbps = Infinity; needs = NEEDS; pieces = []; pieceAt = null;
  face = new FaceEncoder();
  frames = []; breaths = []; beats = [];
  present = null; heartHidden = false; talking = false; steady = false;
  own = false; rate = 30; firstAt = 0;      // own: the phone's tracker, which keeps its own uneven time
  frameAt = -Infinity; pulseAt = null; statusAt = -Infinity;

  // send(bytes, layer) hands a packet to the network. drop(layers) throws away ones still waiting.
  // backlog() says how many ms of packets are already queued. A late face is worse than a skipped one.
  constructor(send, drop = () => {}, backlog = () => 0) { this.send = send; this.drop = drop; this.backlog = backlog; }

  setNetwork(kbps) {
    const had = this.carries('face'), hadBreath = this.carries('breath');
    this.kbps = kbps;
    if (!this.carries('voice')) this.pieces = [];
    if (had && !this.carries('face')) { this.frames = []; this.face.forget(); this.drop(['face']); }
    if (hadBreath && !this.carries('breath')) { this.breaths = []; this.drop(['breath', 'pulse']); this.hurry = true; }
  }
  carries(layer) { return this.kbps >= (this.needs[layer] ?? Infinity); }
  useVoice(on) { this.needs = on ? WITH_VOICE : NEEDS; }
  get smooth() { return this.carries('smoothFace') && this.rate >= 13; }

  take(e) {
    if (e.kind === 'status') return this.status(e);
    if (e.kind === 'voice') return this.takeVoice(e);            // you can be heard from outside the picture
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
    if (this.carries('pulse')) this.send(encodeStatus({ t, present, heartHidden: this.heartHidden }), 'status');
  }

  // Someone just opened the call: start from scratch so they aren't waiting for changes to a face they never got.
  again(t) {
    this.frames = []; this.face.forget(); this.pieces = []; this.breaths = []; this.pulseAt = t;
    if (this.present !== null && this.carries('pulse')) this.send(encodeStatus({ t, present: this.present, heartHidden: this.heartHidden }), 'status');
  }

  takeVoice({ t, piece }) {
    if (!this.carries('voice') || this.backlog() > 900) { this.pieces = []; return; }
    if (this.pieces.length && Math.abs(t - this.pieceAt - this.pieces.length * VOICE_STEP) > VOICE_STEP * .75) this.sendVoice();
    if (!this.pieces.length) this.pieceAt = t;
    this.pieces.push(piece);
    if (this.pieces.length >= 2) this.sendVoice();
  }
  sendVoice() { if (this.pieces.length) this.send(encodeVoice({ t: this.pieceAt, pieces: this.pieces }), 'voice'); this.pieces = []; }

  takeFace({ t, points, talking }) {
    if (!this.carries('face')) return;
    const gap = this.smooth ? 66 : this.own && this.carries('smoothFace') ? 100 : 133;
    if (t - this.frameAt < gap - 8) return;
    if (this.backlog() > 700) { this.frames = []; return; }
    if (t - this.frameAt > gap * 3) this.frames = [];
    this.frameAt = t; this.talking = !!talking; if (!this.frames.length) this.firstAt = t;
    this.frames.push(points);
    if (this.frames.length < (this.smooth ? 3 : 2)) return;
    const step = this.own ? Math.max(30, Math.min(400, (t - this.firstAt) / (this.frames.length - 1))) : gap;
    this.send(this.face.encode({ t, step, frames: this.frames, talking: this.talking }), 'face');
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
    if (this.carries('pulse')) this.send(encodePulse({ t, beats: this.beats, heartHidden: this.heartHidden, slow }), 'pulse');
    this.beats = [];
  }
}
