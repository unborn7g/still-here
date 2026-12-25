// Cuts a person out of one picture, on the device itself: hair, head, shoulders, and nothing of the room behind them.
// It runs once at the start of a call, on a 256x256 copy. The numbers in cutout.bin are Google's MediaPipe Selfie
// Segmentation model (Apache 2.0); this file is only the arithmetic, so there's no 14 MB engine to fetch for one picture.
export const SIDE = 256;

// Small numbers are kept in 2 bytes each. Not every phone's browser can read those by itself.
function half(view, at, n) {
  const out = new Float32Array(n);
  for (let i = 0; i < n; i++) { const v = view.getUint16(at + i * 2, true), e = (v >> 10) & 31, m = v & 1023; out[i] = (v & 32768 ? -1 : 1) * (e ? 2 ** (e - 15) * (1 + m / 1024) : m * 2 ** -24); }
  return out;
}
export function open(buffer) {
  const view = new DataView(buffer), size = view.getUint32(0, true), head = JSON.parse(new TextDecoder().decode(new Uint8Array(buffer, 4, size))), at = 4 + size;
  return { ...head, w: half(view, at, (buffer.byteLength - at) / 2) };
}

// rgb: 256 x 256 x 3 numbers from 0 to 1. Gives 256 x 256 numbers from 0 (room) to 1 (person). rest() lets the page breathe between steps.
export async function cut(model, rgb, rest = async () => {}) {
  const { ops, w } = model, last = {}, made = { [model.in]: { d: rgb, h: SIDE, w: SIDE, c: 3 } }; let spent = performance.now(), out;
  ops.forEach((o, i) => { last[o[2]] = i; if (o[0] === '+' || o[0] === '*') last[o[4]] = i; });
  for (const [i, [kind, id, from, [h, wide, c], k, stride, W, B]] of ops.entries()) {
    const x = made[from], a = x.d, d = new Float32Array(h * wide * c); out = d;
    if (kind === 'c') {
      const n = x.c, pt = Math.max(0, (h - 1) * stride + k - x.h) >> 1, pl = Math.max(0, (wide - 1) * stride + k - x.w) >> 1;
      for (let y = 0, q = 0; y < h; y++) for (let X = 0; X < wide; X++) for (let f = 0; f < c; f++, q++) {
        let s = w[B + f], p = W + f * k * k * n;
        for (let j = 0; j < k; j++) { const yy = y * stride - pt + j; for (let e = 0; e < k; e++, p += n) { const xx = X * stride - pl + e; if (yy < 0 || xx < 0 || yy >= x.h || xx >= x.w) continue; const r = (yy * x.w + xx) * n; for (let z = 0; z < n; z++) s += a[r + z] * w[p + z]; } }
        d[q] = s;
      }
    } else if (kind === 'd') {
      const pt = Math.max(0, (h - 1) * stride + k - x.h) >> 1, pl = Math.max(0, (wide - 1) * stride + k - x.w) >> 1;
      for (let y = 0, q = 0; y < h; y++) for (let X = 0; X < wide; X++, q += c) {
        for (let f = 0; f < c; f++) d[q + f] = w[B + f];
        for (let j = 0; j < k; j++) { const yy = y * stride - pt + j; if (yy < 0 || yy >= x.h) continue; for (let e = 0; e < k; e++) { const xx = X * stride - pl + e; if (xx < 0 || xx >= x.w) continue; const r = (yy * x.w + xx) * c, p = W + (j * k + e) * c; for (let f = 0; f < c; f++) d[q + f] += a[r + f] * w[p + f]; } }
      }
    } else if (kind === 't') {      // twice as big: each point becomes a 2 x 2 patch
      for (let y = 0; y < h; y++) for (let X = 0; X < wide; X++) { const r = ((y >> 1) * x.w + (X >> 1)) * x.c, p = W + ((y & 1) * 2 + (X & 1)) * x.c; let s = w[B]; for (let z = 0; z < x.c; z++) s += a[r + z] * w[p + z]; d[y * wide + X] = s; }
    } else if (kind === 'p') { for (let q = 0; q < a.length; q++) d[q % c] += a[q]; for (let f = 0; f < c; f++) d[f] /= x.h * x.w; }
    else if (kind === '+' || kind === '*') { const b = made[k].d, one = b.length < a.length; for (let q = 0; q < d.length; q++) { const v = b[one ? q % c : q]; d[q] = kind === '+' ? a[q] + v : a[q] * v; } }
    else if (kind === 'r') {
      for (let y = 0, q = 0; y < h; y++) {
        const sy = Math.max(0, y * model.scale[0] + model.scale[1]), y0 = Math.min(x.h - 1, sy | 0), y1 = Math.min(x.h - 1, y0 + 1), fy = sy - y0;
        for (let X = 0; X < wide; X++) { const sx = Math.max(0, X * model.scale[0] + model.scale[1]), x0 = Math.min(x.w - 1, sx | 0), x1 = Math.min(x.w - 1, x0 + 1), fx = sx - x0, A = (y0 * x.w + x0) * c, C = (y0 * x.w + x1) * c, D = (y1 * x.w + x0) * c, E = (y1 * x.w + x1) * c; for (let f = 0; f < c; f++, q++) d[q] = (a[A + f] * (1 - fx) + a[C + f] * fx) * (1 - fy) + (a[D + f] * (1 - fx) + a[E + f] * fx) * fy; }
      }
    } else for (let q = 0; q < d.length; q++) { const v = a[q]; d[q] = kind === 'l' ? (v > 0 ? v : 0) : kind === 's' ? 1 / (1 + Math.exp(-v)) : v * Math.max(0, Math.min(6, v + 3)) / 6; }
    made[id] = { d, h, w: wide, c };
    for (const key of [from, k]) if (last[key] === i) delete made[key];
    if (performance.now() - spent > 12) { await rest(); spent = performance.now(); }
  }
  return out;
}
