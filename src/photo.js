// One small still picture of a person. It's sent once, early in a call, so that when the network can't carry video
// the other side can draw them as they really look. After that only readings travel, and only readings move it.
import { COUNT, RANGE } from './points.js';

export const PHOTO = 7, WHOLE = 8;            // first byte of a message: a piece of the picture, or all of it (only inside this laptop)
const VERSION = 1, HEAD = 6, MESH = 478, BIGGEST = 60_000;
const near = (v) => Math.max(0, Math.min(65535, Math.round((v + 1) * 16384)));       // places from -1 to 3

// { type: 1 = one picture with see-through parts, 2 = colour on top and the cut-out below it, w, h, mesh, rest, image }
// mesh: 478 points on the picture. rest: the 76 readings at that same moment, so everything after is measured from there.
export function packPhoto({ type, w, h, mesh, rest, image }) {
  const out = new Uint8Array(HEAD + (MESH + COUNT) * 4 + image.length), d = new DataView(out.buffer);
  out[0] = VERSION; out[1] = type; d.setUint16(2, w); d.setUint16(4, h);
  [...mesh.slice(0, MESH * 2), ...rest].forEach((v, i) => d.setUint16(HEAD + i * 2, near(v)));
  out.set(image, HEAD + (MESH + COUNT) * 4); return out;
}
export function unpackPhoto(b) {
  const start = HEAD + (MESH + COUNT) * 4; if (b.length <= start || b.length > BIGGEST || b[0] !== VERSION || (b[1] !== 1 && b[1] !== 2)) throw new Error('not a picture');
  const d = new DataView(b.buffer, b.byteOffset, b.byteLength), all = Float32Array.from({ length: (MESH + COUNT) * 2 }, (_, i) => d.getUint16(HEAD + i * 2) / 16384 - 1);
  const w = d.getUint16(2), h = d.getUint16(4); if (!w || !h || w > 1200 || h > 1200) throw new Error('not a picture');
  return { type: b[1], w, h, mesh: all.slice(0, MESH * 2), rest: all.slice(MESH * 2), image: b.slice(start) };
}

// Sends it in pieces, one at a time, and only while there's room. The voice always goes first.
export class PhotoOut {
  bytes = null; id = 0; have = 0; sentAt = -Infinity; wait = false;
  constructor(send) { this.send = send; }
  set(bytes) { this.bytes = bytes; this.id = (this.id + 1) & 255; this.again(); }
  again() { this.have = 0; this.wait = false; this.sentAt = -Infinity; }                // a new listener starts from nothing
  heard({ id, have }) { if (id === this.id && Number.isInteger(have) && have >= 0) { this.have = have; this.wait = false; } }
  get done() { return !!this.bytes && this.have >= this.bytes.length; }
  // level: what the line carries. video: real video is getting through, so there's plenty of room.
  tick(now, { level, video, late }) {
    if (!this.bytes || this.done || late > 250) return;
    const size = video ? 4000 : { face: 300, voice: 160 }[level]; if (!size) return;
    if (this.wait ? now - this.sentAt < 5000 : now - this.sentAt < (video ? 0 : 130)) return;
    const n = this.bytes.length, part = this.bytes.subarray(this.have, this.have + size), out = new Uint8Array(8 + part.length);
    out.set([PHOTO, this.id, n >> 16, n >> 8, n, this.have >> 16, this.have >> 8, this.have]); out.set(part, 8);
    this.sentAt = now; this.wait = true; this.send(out);
  }
}
export class PhotoIn {
  id = -1; got = null; have = 0; whole = false;
  // Returns what to answer, and the whole picture once it's complete.
  take(b) {
    if (b.length < 9) return {}; const n = (b[2] << 16) | (b[3] << 8) | b[4], at = (b[5] << 16) | (b[6] << 8) | b[7], part = b.subarray(8);
    if (!n || n > BIGGEST || at + part.length > n) return {};
    if (b[1] !== this.id || this.got?.length !== n) { this.id = b[1]; this.got = new Uint8Array(n); this.have = 0; this.whole = false; }
    if (at === this.have) { this.got.set(part, at); this.have += part.length; }
    const answer = { type: 'photo', id: this.id, have: this.have };
    if (this.have < n || this.whole) return { answer }; this.whole = true; return { answer, whole: this.got };
  }
}

// Finds a good moment for the picture: facing the camera, eyes open, mouth closed, holding still. It asks for less as time goes by.
export class Moment {
  last = []; open = 0; since = null; hurry = false;           // hurry: they pressed the button, so be less fussy
  reset() { this.last = []; this.since = null; this.hurry = false; }
  // Returns the 76 points of that moment, or null if this isn't one.
  feed(t, points) {
    if (this.last.length && t - this.last.at(-1).t > 250) this.last = [];
    this.since ??= t; this.last.push({ t, points }); while (t - this.last[0].t > 500) this.last.shift();
    const P = (i) => [points[i * 2], points[i * 2 + 1]], D = (a, b) => Math.hypot(P(a)[0] - P(b)[0], P(a)[1] - P(b)[1]);
    const o = RANGE.outline[0], tall = D(o, o + 9) || 1, eye = ([a]) => (D(a + 1, a + 7) + D(a + 2, a + 6) + D(a + 3, a + 5)) / 3 / (D(a, a + 4) || 1);
    const eyes = Math.min(eye(RANGE.eyeA), eye(RANGE.eyeB)); this.open = Math.max(this.open * .9995, eyes);
    if (this.last.length < 5 || t - this.last[0].t < 330) return null;
    const ease = this.hurry ? 4 : 1 + Math.max(0, Math.min(2.4, (t - this.since - 4000) / 8000)), n = this.last.length;
    const [mouth] = RANGE.lipsIn, nose = RANGE.nose[0] + 2, turn = Math.abs(D(nose, o + 4) - D(nose, o + 14)) / (D(o + 4, o + 14) || 1);
    if (eyes < this.open * (1 - .22 * ease) || D(mouth + 3, mouth + 9) / tall > .035 * ease || turn > .16 * ease) return null;
    const rest = new Float32Array(COUNT * 2); for (const f of this.last) for (let i = 0; i < rest.length; i++) rest[i] += f.points[i] / n;
    let most = 0; for (const f of this.last) for (let i = 0; i < rest.length; i++) most = Math.max(most, Math.abs(f.points[i] - rest[i]));
    return most / tall < .022 * ease ? rest : null;
  }
}
