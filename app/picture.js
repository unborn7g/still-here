// Presage hands back each camera picture as raw colour. This makes it small enough to pass to the window (I420).
// The pictures go to this computer's own window and, during a call, straight to the other phone. None are stored.
import { HEAD, PICTURE } from './wire.js';

const BYTES = { 0: [3, 0, 2], 1: [3, 2, 0], 2: [4, 0, 2], 3: [4, 2, 0] };        // Presage's formats: RGB, BGR, RGBA, BGRA

export function shrink(buf, width, height, stride, format) {
  const kind = BYTES[format]; if (!kind) return null;
  const [n, R, B] = kind, by = Math.max(1, Math.round(width / 640)), w = Math.floor(width / by) & ~1, h = Math.floor(height / by) & ~1;
  const out = Buffer.allocUnsafe(HEAD + w * h * 1.5); out.fill(0, 0, HEAD);
  out[0] = PICTURE; out.writeUInt16LE(w, 2); out.writeUInt16LE(h, 4);
  let y = HEAD, u = HEAD + w * h, v = u + (w * h) / 4;
  for (let j = 0; j < h; j++) {
    let p = j * by * stride; const colour = !(j & 1);
    for (let i = 0; i < w; i++, p += n * by) {
      const r = buf[p + R], g = buf[p + 1], b = buf[p + B];
      out[y++] = (66 * r + 129 * g + 25 * b + 4224) >> 8;
      if (colour && !(i & 1)) { out[u++] = (-38 * r - 74 * g + 112 * b + 32896) >> 8; out[v++] = (112 * r - 94 * g - 18 * b + 32896) >> 8; }
    }
  }
  return out;
}
