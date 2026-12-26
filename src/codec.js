// How a reading becomes a few bytes. Five kinds of packet:
//   status  is the person there at all
//   pulse   when each heartbeat happened
//   breath  how far the chest has moved, 8 times a second
//   face    76 points, sent as small changes from the frame before
//   voice   small pieces of sound, 60 ms each, already squeezed by Opus
import { COUNT } from './points.js';

export const KIND = { status: 0, pulse: 1, breath: 2, face: 3, voice: 4, empty: 15 };        // empty: only there to see how long it takes
export const VOICE_STEP = 60;       // ms of sound in each piece
export const BREATH_STEP = 125;     // ms between breath readings
const TAP = 72;                     // the second byte of an "I'm here" tap. It's of the kind older versions skip, so they show nothing
const GRID = 1200;                  // steps per picture height
const BEAT_UNIT = 8;                // ms

class Writer {
  bytes = []; hold = 0; used = 0;
  bit(b) { this.hold = (this.hold << 1) | b; if (++this.used === 8) { this.bytes.push(this.hold); this.hold = this.used = 0; } }
  bits(v, n) { while (n--) this.bit((v >> n) & 1); }
  flush() { while (this.used) this.bit(0); }
  byte(v) { this.flush(); this.bytes.push(v & 255); }
  varint(v) { this.flush(); while (v > 127) { this.bytes.push((v % 128) | 128); v = Math.floor(v / 128); } this.bytes.push(v); }
  rice(v, k) {                      // small changes cost 1 to 3 bits, rare big ones cost more
    const u = fold(v), q = u >> k;
    if (q >= LIMIT) { this.bits(4095, LIMIT); this.bits(u, 13); return; }
    for (let i = 0; i < q; i++) this.bit(1);
    this.bit(0); this.bits(u & ((1 << k) - 1), k);
  }
  done() { this.flush(); return Uint8Array.from(this.bytes); }
}

class Reader {
  at = 0; used = 0;
  constructor(bytes) { this.bytes = bytes; }
  bit() { if (this.at >= this.bytes.length) throw new Error('packet too short');
    const b = (this.bytes[this.at] >> (7 - this.used)) & 1; if (++this.used === 8) { this.used = 0; this.at++; } return b; }
  bits(n) { let v = 0; while (n--) v = (v << 1) | this.bit(); return v; }
  flush() { if (this.used) { this.used = 0; this.at++; } }
  byte() { this.flush(); if (this.at >= this.bytes.length) throw new Error('packet too short'); return this.bytes[this.at++]; }
  varint() { let v = 0, m = 1, b; do { b = this.byte(); v += (b & 127) * m; m *= 128; } while (b > 127); return v; }
  rice(k) { let q = 0; while (q < LIMIT && this.bit()) q++; return unfold(q === LIMIT ? this.bits(13) : (q << k) | this.bits(k)); }
}

const LIMIT = 12;
const fold = (v) => (v < 0 ? -v * 2 - 1 : v * 2);
const unfold = (u) => (u & 1 ? -(u + 1) / 2 : u / 2);
const riceCost = (v, k) => { const q = fold(v) >> k; return q >= LIMIT ? LIMIT + 13 : q + 1 + k; };

export function encodeStatus({ t, present, heartHidden }) {
  const w = new Writer();
  w.byte(KIND.status); w.varint(Math.round(t));
  w.byte((present ? 1 : 0) | (heartHidden ? 2 : 0));
  return w.done();
}

export function encodeTap({ t, id }) { const w = new Writer(); w.byte(KIND.empty); w.byte(TAP); w.varint(Math.round(t)); w.byte(id); return w.done(); }

// slow: the next one of these may take a while, so don't call it silence too early
export function encodePulse({ t, beats, heartHidden, slow }) {
  const w = new Writer();
  w.byte(KIND.pulse); w.varint(Math.round(t));
  w.byte((heartHidden ? 128 : 0) | (slow ? 64 : 0) | Math.min(beats.length, 63));
  let last = Math.round(t);
  for (const beat of beats.slice(-63).reverse()) {       // counted backwards from t
    const gap = Math.max(0, Math.round((last - beat) / BEAT_UNIT));
    w.varint(gap); last -= gap * BEAT_UNIT;
  }
  return w.done();
}

export function encodeBreath({ t, values, steady }) {
  const w = new Writer();
  w.byte(KIND.breath); w.varint(Math.round(t));
  w.byte((steady ? 128 : 0) | values.length);
  for (const v of values) w.byte(Math.round(Math.max(0, Math.min(1, v)) * 255));
  return w.done();
}

export function encodeVoice({ t, pieces }) {           // t is when the first piece starts
  const w = new Writer();
  w.byte(KIND.voice); w.varint(Math.round(t)); w.byte(pieces.length);
  for (const p of pieces) { w.varint(p.length); for (const b of p) w.byte(b); }
  return w.done();
}

// Most of what a head does is move, turn and tilt as one piece. So each frame says how the
// whole face moved (six numbers), then only what's left over: the mouth, the eyes, the brows.
const TURN = 512;
const START = () => ({ cx: 0, cy: 0, rel: new Int32Array(COUNT * 2) });

function guess(rel, m) {
  const out = new Int32Array(COUNT * 2);
  for (let i = 0; i < COUNT; i++) {
    const x = rel[i * 2], y = rel[i * 2 + 1];
    out[i * 2] = x + Math.round((m[0] * x + m[1] * y) / TURN);
    out[i * 2 + 1] = y + Math.round((m[2] * x + m[3] * y) / TURN);
  }
  return out;
}

function howItMoved(from, to) {     // best fit for "the whole face moved like this"
  let xx = 0, xy = 0, yy = 0, ax = 0, ay = 0, bx = 0, by = 0;
  for (let i = 0; i < COUNT; i++) {
    const x = from[i * 2], y = from[i * 2 + 1], dx = to[i * 2] - x, dy = to[i * 2 + 1] - y;
    xx += x * x; xy += x * y; yy += y * y; ax += dx * x; ay += dx * y; bx += dy * x; by += dy * y;
  }
  const det = xx * yy - xy * xy;
  if (!det) return [0, 0, 0, 0];
  return [(ax * yy - ay * xy) / det, (ay * xx - ax * xy) / det, (bx * yy - by * xy) / det, (by * xx - bx * xy) / det]
    .map((v) => Math.max(-500, Math.min(500, Math.round(v * TURN))));
}

export class FaceEncoder {
  last = null;
  forget() { this.last = null; }
  encode({ t, step, frames, talking }) {
    const w = new Writer();
    w.byte(KIND.face); w.varint(Math.round(t)); w.byte(Math.round(step / 2));
    w.byte(frames.length | (talking ? 64 : 0) | (this.last ? 0 : 128));
    for (const points of frames) {
      const before = this.last ?? START();
      let cx = 0, cy = 0;
      for (let i = 0; i < COUNT; i++) { cx += points[i * 2]; cy += points[i * 2 + 1]; }
      cx = Math.round((cx / COUNT) * GRID); cy = Math.round((cy / COUNT) * GRID);
      const want = new Int32Array(COUNT * 2);
      for (let i = 0; i < COUNT * 2; i++) want[i] = Math.round(points[i] * GRID) - (i % 2 ? cy : cx);
      const turn = howItMoved(before.rel, want), base = guess(before.rel, turn);
      const left = Array.from(want, (v, i) => Math.max(-4000, Math.min(4000, v - base[i])));
      const costs = [0, 1, 2, 3, 4, 5, 6, 7].map((k) => left.reduce((s, v) => s + riceCost(v, k), 0));
      const k = costs.indexOf(Math.min(...costs));
      w.bits(k, 3);
      w.rice(cx - before.cx, 3); w.rice(cy - before.cy, 3);
      turn.forEach((v) => w.rice(v, 2));
      left.forEach((v) => w.rice(v, k));
      this.last = { cx, cy, rel: base.map((v, i) => v + left[i]) };
    }
    return w.done();
  }
}

export class Decoder {
  face = null;
  decode(bytes) {
    const r = new Reader(bytes);
    if (bytes[0] === KIND.empty) { if (bytes[1] !== TAP) return null; r.at = 2; return { kind: 'tap', t: r.varint(), id: r.byte() }; }
    const kind = r.byte(), t = r.varint();
    if (kind === KIND.status) { const f = r.byte(); return { kind, t, present: !!(f & 1), heartHidden: !!(f & 2) }; }
    if (kind === KIND.pulse) {
      const f = r.byte(), beats = [];
      let at = t;
      for (let i = 0; i < (f & 63); i++) { at -= r.varint() * BEAT_UNIT; beats.unshift(at); }
      return { kind, t, beats, heartHidden: !!(f & 128), slow: !!(f & 64) };
    }
    if (kind === KIND.breath) {
      const f = r.byte(), values = [];
      for (let i = 0; i < (f & 127); i++) values.push(r.byte() / 255);
      return { kind, t, values, steady: !!(f & 128) };
    }
    if (kind === KIND.face) {
      const step = r.byte() * 2, f = r.byte(), frames = [];
      if (f & 128) this.face = START();
      if (!this.face) return null;                // changes to a frame we never got
      for (let n = 0; n < (f & 63); n++) {
        const k = r.bits(3);
        const cx = this.face.cx + r.rice(3), cy = this.face.cy + r.rice(3);
        const base = guess(this.face.rel, [r.rice(2), r.rice(2), r.rice(2), r.rice(2)]);
        const rel = base.map((v) => v + r.rice(k));
        this.face = { cx, cy, rel };
        frames.push(Float32Array.from(rel, (v, i) => (v + (i % 2 ? cy : cx)) / GRID));
      }
      return { kind, t, step, frames, talking: !!(f & 64) };
    }
    if (kind === KIND.voice) {
      const pieces = [];
      for (let n = r.byte(); n > 0; n--) { const size = r.varint(); if (r.at + size > bytes.length) throw new Error('packet too short'); pieces.push(bytes.slice(r.at, r.at + size)); r.at += size; }
      return { kind, t, pieces };
    }
    throw new Error(`unknown packet ${kind}`);
  }
}
