// What makes the dots look like the real person: one small picture, taken once when the call starts and cut out of its background.
// The picture itself never moves. It's bent to follow face points and breaths that arrived, and when those stop, it stops.
import { SIDE, cut, open } from './cutout.js';
import { COUNT, RANGE, tilt } from './points.js';

export const PHOTO = 7, MOST_BYTES = 15000;         // first byte of the message, and the most it may weigh
const FACE = 72, WIDE = 196, HIGH = 220, UP = 80;   // pixels: a face's height, the picture, and where the middle of the face sits in it
const HEAD = 2 + COUNT * 4, STEADY = ['outline', 'browA', 'browB', 'nose'];
const mix = (a, b, k) => a + (b - a) * k, soft = (x) => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const P = (p, i) => [p[i * 2], p[i * 2 + 1]], gap = (p, a, b) => Math.hypot(p[a * 2] - p[b * 2], p[a * 2 + 1] - p[b * 2 + 1]);
const [LIPS] = RANGE.lipsIn, [OUT] = RANGE.outline, [EYE] = RANGE.eyeA, [NOSE] = RANGE.nose;

// Middle and height of a face, from its outline.
function middle(p) { const t = P(p, OUT), c = P(p, OUT + 9), l = P(p, OUT + 14), r = P(p, OUT + 4); return { x: (l[0] + r[0]) / 2, y: (t[1] + c[1]) / 2, h: Math.hypot(t[0] - c[0], t[1] - c[1]) }; }

// source: a video or canvas. points: where the face was in that same picture, in picture heights.
export async function take(source, points, model, rest) {
  const w = source.videoWidth || source.width, h = source.videoHeight || source.height, f = middle(points), k = FACE / (f.h * h);
  const still = canvas(w, h); still.getContext('2d').drawImage(source, 0, 0, w, h);                 // the person goes on moving while this is worked out
  const small = canvas(SIDE, SIDE), s = small.getContext('2d', { willReadFrequently: true }); s.imageSmoothingQuality = 'high'; s.drawImage(still, 0, 0, SIDE, SIDE);
  const im = s.getImageData(0, 0, SIDE, SIDE), rgb = new Float32Array(SIDE * SIDE * 3); for (let i = 0, j = 0; i < im.data.length; i += 4) { rgb[j++] = im.data[i] / 255; rgb[j++] = im.data[i + 1] / 255; rgb[j++] = im.data[i + 2] / 255; }
  const mask = await cut(model, rgb, rest);
  // Keep only what's joined to the face. A lamp or a bright leaf that was mistaken for a person falls away.
  // Thin bridges are ignored while looking, then the edge is grown back so hair isn't trimmed.
  const thick = new Uint8Array(SIDE * SIDE), row = new Uint8Array(SIDE * SIDE), T = 4; for (const [from, to, step] of [[(i) => mask[i] > .5, row, 1], [(i) => row[i], thick, SIDE]]) for (let y = 0; y < SIDE; y++) for (let x = 0; x < SIDE; x++) { const i = y * SIDE + x, along = step === 1 ? x : y; let ok = 1; for (let q = -T; q <= T && ok; q++) if (along + q >= 0 && along + q < SIDE && !from(i + q * step)) ok = 0; to[i] = ok; }
  const joined = new Uint8Array(SIDE * SIDE), todo = [Math.min(SIDE - 1, Math.max(0, f.y * SIDE | 0)) * SIDE + Math.min(SIDE - 1, Math.max(0, f.x * h / w * SIDE | 0))]; joined[todo[0]] = 1;
  while (todo.length) { const i = todo.pop(), x = i % SIDE; for (const j of [x > 0 ? i - 1 : -1, x < SIDE - 1 ? i + 1 : -1, i - SIDE, i + SIDE]) if (j >= 0 && j < joined.length && !joined[j] && thick[j]) { joined[j] = 1; todo.push(j); } }
  for (let q = 0; q < T + 3; q++) { const edge = []; for (let i = SIDE; i < joined.length - SIDE; i++) if (!joined[i] && mask[i] > .4 && (joined[i - 1] || joined[i + 1] || joined[i - SIDE] || joined[i + SIDE])) edge.push(i); for (const i of edge) joined[i] = 1; }
  for (let i = 0; i < mask.length; i++) { const v = joined[i] ? soft((mask[i] - .45) / .4) * 255 : 0; im.data[i * 4] = im.data[i * 4 + 1] = im.data[i * 4 + 2] = v; im.data[i * 4 + 3] = 255; } s.putImageData(im, 0, 0);

  const both = canvas(WIDE * 2, HIGH), c = both.getContext('2d', { willReadFrequently: true }); c.imageSmoothingQuality = 'high'; c.fillStyle = '#000'; c.fillRect(0, 0, WIDE * 2, HIGH);
  const lay = (what, left, x) => { c.save(); c.beginPath(); c.rect(left, 0, WIDE, HIGH); c.clip(); c.translate(left + WIDE / 2 - f.x * h * k, UP - f.y * h * k); c.scale(k * w / x, k * h / (what.height)); c.drawImage(what, 0, 0); c.restore(); };
  lay(still, 0, w); lay(small, WIDE, SIDE);
  const all = c.getImageData(0, 0, WIDE * 2, HIGH), d = all.data, at = (x, y) => (y * WIDE * 2 + x) * 4;
  // Is it really a person, and in the right place? If not, the plain drawing is more honest.
  let inside = 0, count = 0; for (let y = UP - 24; y < UP + 24; y++) for (let x = WIDE / 2 - 18; x < WIDE / 2 + 18; x++) { inside += d[at(x + WIDE, y)]; count += 255; } if (inside / count < .75) throw new Error('no clear cutout');
  // Webcams are often dim and flat. Stretch the light so the darkest and brightest parts of the person fill the range.
  const light = []; for (let y = 0; y < HIGH; y += 2) for (let x = 0; x < WIDE; x += 2) if (d[at(x + WIDE, y)] > 200) { const i = at(x, y); light.push(Math.max(d[i], d[i + 1], d[i + 2])); }
  light.sort((a, b) => a - b); const lo = Math.min(70, light[light.length * .02 | 0]) * .8, hi = Math.max(lo + 90, light[light.length * .97 | 0]), sum = [0, 0, 0]; let n = 0;
  for (let y = 0; y < HIGH; y++) for (let x = 0; x < WIDE; x++) { const i = at(x, y); if (d[at(x + WIDE, y)] < 60) continue; const g = (d[i] + d[i + 1] + d[i + 2]) / 3; for (let q = 0; q < 3; q++) { d[i + q] = Math.max(0, Math.min(255, (mix(g, d[i + q], 1.12) - lo) / (hi - lo) * 245)); sum[q] += d[i + q]; } n++; }
  for (let y = 0; y < HIGH; y++) for (let x = 0; x < WIDE; x++) if (d[at(x + WIDE, y)] < 60) { const i = at(x, y); for (let q = 0; q < 3; q++) d[i + q] = sum[q] / n; }                    // nothing of the room is left in the picture that's sent
  c.putImageData(all, 0, 0);

  const head = new Uint8Array(HEAD), view = new DataView(head.buffer); head[0] = PHOTO; head[1] = 1;
  for (let i = 0; i < COUNT; i++) { const [x, y] = P(points, i); view.setUint16(2 + i * 4, Math.max(0, Math.min(65535, ((x - f.x) * h * k + WIDE / 2) * 64)), true); view.setUint16(4 + i * 4, Math.max(0, Math.min(65535, ((y - f.y) * h * k + UP) * 64)), true); }
  for (const q of [.72, .6, .48, .36, .25]) { const blob = await new Promise((ok) => { both.toBlob(ok, 'image/jpeg', q); }), size = HEAD + blob.size; if (size > MOST_BYTES) continue; const out = new Uint8Array(size); out.set(head); out.set(new Uint8Array(await blob.arrayBuffer()), HEAD); return out; }
  throw new Error('picture too big');
}

export async function read(bytes) {
  if (bytes[0] !== PHOTO || bytes[1] !== 1 || bytes.length <= HEAD || bytes.length > MOST_BYTES) throw new Error('not a picture');
  const view = new DataView(bytes.buffer, bytes.byteOffset), ref = new Float32Array(COUNT * 2); for (let i = 0; i < COUNT * 2; i++) ref[i] = view.getUint16(2 + i * 2, true) / 64;
  const image = await createImageBitmap(new Blob([bytes.subarray(HEAD)], { type: 'image/jpeg' })); if (image.width !== WIDE * 2 || image.height !== HIGH) throw new Error('wrong size');
  const c = canvas(WIDE * 2, HIGH).getContext('2d', { willReadFrequently: true }); c.drawImage(image, 0, 0); image.close(); return new Portrait(c.getImageData(0, 0, WIDE * 2, HIGH).data, ref);
}

// ---- Dots for a kept minute.
// The picture itself is never saved. What's saved is a list of dots: is there one here, and what colour, out of 4096 colours.
// They're spaced ACROSS to a face's height, further apart than the picture's own pixels, and everything between them is thrown away.
export const ACROSS = 44;
const PITCH = FACE / ACROSS, TURN = Math.PI * (3 - Math.sqrt(5)), CX = WIDE / 2, CY = UP + 60, SEEDS = Math.ceil((Math.hypot(CX, CY) / (PITCH * .56)) ** 2);
const seed = (i) => { const r = PITCH * .56 * Math.sqrt(i); return [CX + r * Math.cos(i * TURN), CY + r * Math.sin(i * TURN)]; };
export function toDots(portrait) {
  const { px } = portrait.sizes[0], there = new Uint8Array(Math.ceil(SEEDS / 8)), colours = []; let half = null;
  const put = (v) => { if (half === null) half = v; else { colours.push(half << 4 | v); half = null; } };
  for (let i = 0; i < SEEDS; i++) {
    const [x, y] = seed(i); if (x < 0 || y < 0 || x >= WIDE || y >= HIGH) continue; const at = ((y | 0) * WIDE + (x | 0)) * 4, a = px[at + 3]; if (a < .5) continue;
    there[i >> 3] |= 1 << (i & 7); for (let q = 0; q < 3; q++) put(Math.max(0, Math.min(15, Math.round(px[at + q] / a / 17))));
  }
  if (half !== null) colours.push(half << 4);
  const out = new Uint8Array(2 + COUNT * 4 + there.length + colours.length), view = new DataView(out.buffer); out[0] = 1; out[1] = ACROSS;
  for (let i = 0; i < COUNT * 2; i++) view.setUint16(2 + i * 2, Math.max(0, Math.min(65535, portrait.ref[i] * 64)), true); out.set(there, 2 + COUNT * 4); out.set(colours, 2 + COUNT * 4 + there.length); return out;
}
export function fromDots(bytes) {
  const mask = 2 + COUNT * 4, from = mask + Math.ceil(SEEDS / 8); if (bytes[0] !== 1 || bytes[1] !== ACROSS || bytes.length < from) throw new Error('not dots');
  const view = new DataView(bytes.buffer, bytes.byteOffset), ref = new Float32Array(COUNT * 2), d = new Uint8ClampedArray(WIDE * 2 * HIGH * 4), near = new Float32Array(WIDE * HIGH).fill(Infinity), R = PITCH * .95; for (let i = 0; i < COUNT * 2; i++) ref[i] = view.getUint16(2 + i * 2, true) / 64;
  let n = 0; const next = () => { const b = bytes[from + (n >> 1)] ?? 0; return (n++ & 1 ? b & 15 : b >> 4) * 17; };
  for (let i = 0; i < SEEDS; i++) {           // each point of the screen takes the colour of the dot nearest to it
    if (!(bytes[mask + (i >> 3)] >> (i & 7) & 1)) continue; const [x, y] = seed(i), c = [next(), next(), next()];
    for (let Y = Math.max(0, Math.ceil(y - R - .5)); Y <= Math.min(HIGH - 1, y + R - .5); Y++) for (let X = Math.max(0, Math.ceil(x - R - .5)); X <= Math.min(WIDE - 1, x + R - .5); X++) { const D = (X + .5 - x) ** 2 + (Y + .5 - y) ** 2, at = Y * WIDE + X; if (D > R * R || D >= near[at]) continue; near[at] = D; const s = (Y * WIDE * 2 + X) * 4; for (let q = 0; q < 3; q++) { d[s + q] = c[q]; d[s + WIDE * 4 + q] = 255; } }
  }
  const p = new Portrait(d, ref); p.across = ACROSS; return p;
}

let made = 0;
export class Portrait {
  across = 66;                      // how many dots tall the face is drawn
  id = ++made; out = new Float32Array(4); field = new Float32Array(0);
  constructor(d, ref) {
    this.ref = ref; this.f = middle(ref); this.lean = tilt(ref); let w = WIDE, h = HIGH, px = new Float32Array(w * h * 4);
    for (let i = 0; i < w * h; i++) { const x = i % w, y = i / w | 0, s = (y * WIDE * 2 + x) * 4, a = d[s + WIDE * 4] / 255; px[i * 4] = d[s] * a; px[i * 4 + 1] = d[s + 1] * a; px[i * 4 + 2] = d[s + 2] * a; px[i * 4 + 3] = a; }
    // Where the picture really ends: people sit close to the camera, so it often stops at the chest.
    const full = (n, at) => { let c = 0; for (let i = 0; i < n; i++) if (px[at(i) * 4 + 3] > .5) c++; return c; }; this.low = h; while (this.low > UP + 40 && full(w, (x) => (this.low - 1) * w + x) < 6) this.low--; this.left = 0; while (this.left < 60 && full(h, (y) => y * w + this.left) < 3) this.left++; this.right = w; while (this.right > w - 60 && full(h, (y) => y * w + this.right - 1) < 3) this.right--;
    this.sizes = [{ w, h, px }];                    // the same picture at half the size, a quarter and so on: a big dot takes the colour of everything under it
    while (w > 8) { const W = w >> 1, H = h >> 1, out = new Float32Array(W * H * 4); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) for (let q = 0; q < 4; q++) { const at = (a, b) => px[((y * 2 + b) * w + x * 2 + a) * 4 + q]; out[(y * W + x) * 4 + q] = (at(0, 0) + at(1, 0) + at(0, 1) + at(1, 1)) / 4; } w = W; h = H; px = out; this.sizes.push({ w, h, px }); }
  }

  // Works out how the picture is bent for this moment. H: where the face is on screen. f: 1 while face points arrive, 0 when only breathing does.
  pose(H, trunk, f, pitch) {
    const { S, ox, oy, p, breath } = H, { ref, f: mid } = this, k = this.k = FACE / S * (mid.h / FACE), lc = Math.cos(-this.lean) / k, ls = Math.sin(-this.lean) / k, home = (i) => { const x = ref[i * 2] - mid.x, y = ref[i * 2 + 1] - mid.y; return [ox + x * lc - y * ls, oy + x * ls + y * lc]; };         // upright, like the live points
    const to = this.to ??= new Float32Array(COUNT * 2); for (let i = 0; i < COUNT; i++) { const n = home(i); to[i * 2] = mix(n[0], p[i][0], f); to[i * 2 + 1] = mix(n[1], p[i][1], f); }
    // The head moves as one piece: the best single stretch, turn and shift that takes the screen's face back to the picture's.
    let n = 0, mx = 0, my = 0, ux = 0, uy = 0; const each = (fn) => { for (const name of STEADY) for (let i = RANGE[name][0]; i < RANGE[name][1]; i++) fn(to[i * 2], to[i * 2 + 1], ref[i * 2], ref[i * 2 + 1]); };
    each((x, y, u, v) => { n++; mx += x; my += y; ux += u; uy += v; }); mx /= n; my /= n; ux /= n; uy /= n;
    let xx = 0, xy = 0, yy = 0, xu = 0, yu = 0, xv = 0, yv = 0; each((x, y, u, v) => { x -= mx; y -= my; u -= ux; v -= uy; xx += x * x; xy += x * y; yy += y * y; xu += x * u; yu += y * u; xv += x * v; yv += y * v; });
    const det = xx * yy - xy * xy || 1, a = (xu * yy - yu * xy) / det, b = (yu * xx - xu * xy) / det, c = (xv * yy - yv * xy) / det, d = (yv * xx - xv * xy) / det;
    this.head = [a, b, ux - a * mx - b * my, c, d, uy - c * mx - d * my];
    // Then the small things: lips, lids and brows, worked out on a fine grid over the face.
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity; for (let i = 0; i < COUNT; i++) { x0 = Math.min(x0, to[i * 2]); x1 = Math.max(x1, to[i * 2]); y0 = Math.min(y0, to[i * 2 + 1]); y1 = Math.max(y1, to[i * 2 + 1]); }
    const pad = S * .14, cell = this.cell = S / 44, r = S * .15, cut2 = r * r, w = this.gw = Math.ceil((x1 - x0 + pad * 2) / cell) + 2, h = this.gh = Math.ceil((y1 - y0 + pad * 2) / cell) + 2; this.gx = x0 - pad; this.gy = y0 - pad;
    if (this.field.length < w * h * 3) { this.field = new Float32Array(w * h * 3); } const g = this.field; g.fill(0, 0, w * h * 3);
    if (f > 0) {
      for (let i = 0; i < COUNT; i++) {
        const X = to[i * 2], Y = to[i * 2 + 1], e = ref[i * 2] - (a * X + b * Y + this.head[2]), q = ref[i * 2 + 1] - (c * X + d * Y + this.head[5]), cx = (X - this.gx) / cell, cy = (Y - this.gy) / cell, reach = r / cell;
        for (let j = Math.max(0, Math.ceil(cy - reach)); j <= Math.min(h - 1, cy + reach); j++) for (let l = Math.max(0, Math.ceil(cx - reach)); l <= Math.min(w - 1, cx + reach); l++) { const D = ((l - cx) ** 2 + (j - cy) ** 2) * cell * cell / cut2; if (D >= 1) continue; const s = (1 - D) ** 6 + 1e-4, at = (j * w + l) * 3; g[at] += e * s; g[at + 1] += q * s; g[at + 2] += s; }
      }
      for (let i = 0; i < w * h * 3; i += 3) { const s = g[i + 2] + .06; g[i] /= s; g[i + 1] /= s; }
    }
    this.chin = to[(OUT + 9) * 2 + 1]; this.S = S; this.ox = ox; this.oy = oy; this.lift = breath * S * .085; this.spread = 1 + breath * .05; this.grow = mix(1.5, 1, f);
    // The picture was taken with the mouth shut. When it opens, what's behind the lips isn't in the picture, so it's painted.
    const open = gap(to, LIPS + 3, LIPS + 9) / S - gap(ref, LIPS + 3, LIPS + 9) / mid.h; this.mouth = null;
    if (f > .5 && open > .022) { const q = []; for (let i = LIPS; i < LIPS + 12; i++) q.push(P(to, i)); const xs = q.map((z) => z[0]), ys = q.map((z) => z[1]); this.mouth = { q, x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys), teeth: S * Math.min(.045, open * .55) }; }
    this.size = this.sizes[Math.max(0, Math.min(this.sizes.length - 1, Math.round(Math.log2(Math.max(1, pitch * k)))))]; this.by = this.size.w / WIDE;
  }

  // How far down the screen this person's picture reaches.
  get floor() { return this.oy + (this.low - this.f.y) / this.k; }

  // The colour under one dot. Fills this.out with red, green, blue and how much of a person is there.
  at(X, Y) {
    const { head, out, S } = this, m = this.mouth;
    if (m && X > m.x0 && X < m.x1 && Y > m.y0 && Y < m.y1) {
      let inside = false; const { q } = m; for (let i = 0, j = 11; i < 12; j = i++) if ((q[i][1] > Y) !== (q[j][1] > Y) && X < (q[j][0] - q[i][0]) * (Y - q[i][1]) / (q[j][1] - q[i][1]) + q[i][0]) inside = !inside;
      if (inside) { let lip = m.y0; for (let i = 1; i < 6; i++) if (X >= q[i - 1][0] && X <= q[i + 1][0]) lip = q[i][1]; const t = Y - lip < m.teeth; out[0] = t ? 236 : 38; out[1] = t ? 230 : 12; out[2] = t ? 226 : 18; out[3] = 1; this.edge = 1; return; }
    }
    let u = head[0] * X + head[1] * Y + head[2], v = head[3] * X + head[4] * Y + head[5];
    const cx = (X - this.gx) / this.cell, cy = (Y - this.gy) / this.cell, i = cx | 0, j = cy | 0;
    if (cx >= 0 && cy >= 0 && i < this.gw - 1 && j < this.gh - 1) { const g = this.field, a = (j * this.gw + i) * 3, b = a + this.gw * 3, fx = cx - i, fy = cy - j; u += (g[a] * (1 - fx) + g[a + 3] * fx) * (1 - fy) + (g[b] * (1 - fx) + g[b + 3] * fx) * fy; v += (g[a + 1] * (1 - fx) + g[a + 4] * fx) * (1 - fy) + (g[b + 1] * (1 - fx) + g[b + 4] * fx) * fy; }
    const body = soft((Y - this.chin + S * .04) / (S * .42)); let edge = 1;
    if (body > 0) {                 // below the chin the shoulders stay put, and rise and widen with each breath
      const b = this.f.x + (X - this.ox) / (1 + (this.spread - 1) * this.grow * body) * this.k, c = this.f.y + (Y - this.oy + this.lift * this.grow * body) * this.k; u = mix(u, b, body); v = mix(v, c, body);
      edge = Math.min(1, (this.low - 1 - v) / 34, (u - this.left) / 12, (this.right - u) / 12);          // where the picture ends, the dots thin out
    }
    if (u < 0 || v < 0 || u >= WIDE || v >= HIGH || edge <= 0) { out[3] = 0; return; }
    const z = this.size, n = (Math.min(z.h - 1, v * this.by | 0) * z.w + Math.min(z.w - 1, u * this.by | 0)) * 4, a = z.px[n + 3]; out[3] = a; this.edge = edge; if (a > .05) { out[0] = z.px[n] / a; out[1] = z.px[n + 1] / a; out[2] = z.px[n + 2] / a; }
  }
}

// Waits for a good moment, then takes the picture: face to the camera, holding still, mouth shut and eyes open.
// If that moment doesn't come, it settles for less rather than keep someone waiting.
export class Snapper {
  bytes = null; portrait = null; busy = false; tries = 0; last = null; stillSince = 0; first = 0;
  constructor(source, load) { this.source = source; this.load = load; }
  offer(points, now = performance.now()) {
    if (this.bytes || this.busy || this.tries > 3 || !points) return; this.first ||= now; const f = middle(points), was = this.last; this.last = points;
    if (!was) return; let moved = 0; for (let i = 0; i < COUNT * 2; i++) moved = Math.max(moved, Math.abs(points[i] - was[i])); if (moved / f.h > .035) { this.stillSince = 0; return; }
    this.stillSince ||= now; const waited = now - this.first, turned = Math.abs(P(points, NOSE + 2)[0] - f.x) / f.h, mouth = gap(points, LIPS + 3, LIPS + 9) / f.h, eye = gap(points, EYE + 2, EYE + 6) / gap(points, EYE, EYE + 4);
    const good = turned < .1 && mouth < .03 && eye > .16; if (now - this.stillSince < 350 || !(good || (waited > 7000 && turned < .2 && eye > .1) || waited > 14_000)) return;
    this.busy = true; this.go(points).catch((err) => { console.warn('picture', err.message); this.first = 0; }).finally(() => { this.busy = false; });
  }
  async go(points) { this.tries++; const source = this.source(), model = open(await (this.model ??= this.load())); const bytes = await take(source, points, model, () => new Promise((ok) => { setTimeout(ok, 0); })); this.portrait = await read(bytes); this.bytes = bytes; this.done?.(this); }
}
