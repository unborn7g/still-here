// One still picture of a person, moved only by readings: 76 face points and the breath.
// The head moves as one solid piece. What's left over (mouth, eyes, brows, jaw) is spread smoothly over the skin around it.
import { COUNT, PICKED, RANGE } from './points.js';

const mix = (a, b, k) => a + (b - a) * k, ramp = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
// In a closed mouth the two lips touch. These say which lip a point belongs to, so they can still part.
const UPPER = new Set([191, 80, 81, 82, 13, 312, 311, 310, 415, 185, 40, 39, 37, 0, 267, 269, 270, 409, 184, 74, 73, 72, 11, 302, 303, 304, 408, 183, 42, 41, 38, 12, 268, 271, 272, 407]);
const LOWER = new Set([324, 318, 402, 317, 14, 87, 178, 88, 95, 146, 91, 181, 84, 17, 314, 405, 321, 375, 77, 90, 180, 85, 16, 315, 404, 320, 307, 96, 89, 179, 86, 15, 316, 403, 319, 325]);
const CORNER = new Set([61, 76, 62, 78, 291, 306, 292, 308]);
export const LIPS = [78, 191, 80, 81, 82, 13, 312, 311, 310, 415, 308, 324, 318, 402, 317, 14, 87, 178, 88, 95];
const [O] = RANGE.outline, [L] = RANGE.lipsIn;

function triangles(P) {             // Bowyer-Watson
  const n = P.length, p = [...P, [-50, -50], [50, -50], [0, 80]]; let T = [[n, n + 1, n + 2]];
  const inside = (t, q) => {
    const [a, b, c] = t.map((i) => p[i]), ax = a[0] - q[0], ay = a[1] - q[1], bx = b[0] - q[0], by = b[1] - q[1], cx = c[0] - q[0], cy = c[1] - q[1];
    const d = (ax * ax + ay * ay) * (bx * cy - cx * by) - (bx * bx + by * by) * (ax * cy - cx * ay) + (cx * cx + cy * cy) * (ax * by - bx * ay);
    return (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) > 0 ? d > 0 : d < 0;
  };
  for (let i = 0; i < n; i++) {
    const bad = new Set(T.filter((t) => inside(t, p[i]))), E = new Map();
    for (const t of bad) for (let k = 0; k < 3; k++) { const a = t[k], b = t[(k + 1) % 3], id = a < b ? `${a}_${b}` : `${b}_${a}`; E.set(id, E.has(id) ? null : [a, b]); }
    T = T.filter((t) => !bad.has(t)); for (const e of E.values()) if (e) T.push([e[0], e[1], i]);
  }
  return T.filter((t) => t.every((i) => i < n));
}
function invert(M) {
  const n = M.length, A = M.map((r, i) => [...r, ...r.map((_, j) => (i === j ? 1 : 0))]);
  for (let i = 0; i < n; i++) {
    let m = i; for (let r = i + 1; r < n; r++) if (Math.abs(A[r][i]) > Math.abs(A[m][i])) m = r; [A[i], A[m]] = [A[m], A[i]];
    const d = A[i][i]; for (let j = 0; j < 2 * n; j++) A[i][j] /= d;
    for (let r = 0; r < n; r++) if (r !== i) { const f = A[r][i]; if (f) for (let j = 0; j < 2 * n; j++) A[r][j] -= f * A[i][j]; }
  }
  return A.map((r) => r.slice(n));
}
// The parts of a face that don't move by themselves say where the head is: its upper outline, the nose, and the inner brows.
const SOLID = [...[14, 15, 16, 17, 0, 1, 2, 3, 4].map((i) => O + i), ...Array.from({ length: 6 }, (_, i) => RANGE.nose[0] + i), RANGE.eyeA[0], RANGE.eyeA[0] + 4, RANGE.eyeB[0], RANGE.eyeB[0] + 4];
// The move, turn and size change that best takes one set of points to another. Both are flat lists.
export function fit(from, to, ids = SOLID) {
  let ax = 0, ay = 0, bx = 0, by = 0, p = 0, q = 0, d = 0; const n = ids.length;
  for (const i of ids) { ax += from[i * 2] / n; ay += from[i * 2 + 1] / n; bx += to[i * 2] / n; by += to[i * 2 + 1] / n; }
  for (const i of ids) { const x = from[i * 2] - ax, y = from[i * 2 + 1] - ay, u = to[i * 2] - bx, v = to[i * 2 + 1] - by; p += x * u + y * v; q += x * v - y * u; d += x * x + y * y; }
  p /= d || 1; q /= d || 1; return { p, q, turn: Math.atan2(q, p), at: (x, y) => [bx + p * (x - ax) - q * (y - ay), by + q * (x - ax) + p * (y - ay)] };
}

export class Puppet {
  gape = 0; smile = 0;
  // mesh: 478 points on the picture. rest: the readings when it was taken. Places are divided by the picture's height.
  constructor(mesh, rest, aspect) {
    const K = Array.from({ length: 478 }, (_, i) => [mesh[i * 2], mesh[i * 2 + 1]]), c = this.ctrl = PICKED.map((i) => K[i]), top = K[10], chin = K[152]; this.aspect = aspect;
    const H = this.H = Math.hypot(chin[0] - top[0], chin[1] - top[1]); this.chin = chin[1]; this.mid = [(top[0] + chin[0]) / 2, (top[1] + chin[1]) / 2];
    this.flat = Float32Array.from(c.flat()); this.onto = fit(rest, this.flat); this.rest = this.carry(rest);
    const verts = this.verts = K.slice(0, 468), out = c.slice(...RANGE.outline);
    const inside = (q) => { let w = false; for (let i = 0, j = out.length - 1; i < out.length; j = i++) { const a = out[i], b = out[j]; if ((a[1] > q[1]) !== (b[1] > q[1]) && q[0] < ((b[0] - a[0]) * (q[1] - a[1])) / (b[1] - a[1]) + a[0]) w = !w; } return w; };
    const step = H * .13; for (let y = -.02; y < 1.021 + step; y += step) for (let x = -.02; x < aspect + step; x += step) { const q = [x, Math.min(1.02, y)]; if (!inside(q) && Math.min(...out.map((o) => Math.hypot(o[0] - q[0], o[1] - q[1]))) > step * .55) verts.push(q); }
    // How much each patch of skin follows each reading, worked out as if the mouth were open.
    const lc = K[78], rc = K[308], part = (id, q) => {
      if (UPPER.has(id)) return 0; if (LOWER.has(id)) return 1; if (CORNER.has(id)) return .5;
      const k = (q[0] - lc[0]) / (rc[0] - lc[0]), y = lc[1] + (rc[1] - lc[1]) * k, r = H * (.02 + Math.max(0, -k, k - 1) * .35); return ramp(-r, r, q[1] - y);
    }, wide = (id, q) => [q[0], q[1] + H * .14 * part(id, q)];
    const all = verts.map((q, i) => wide(i, q)), lips = new Set(LIPS); this.tri = triangles(all); this.mouth = this.tri.filter((t) => t.every((i) => lips.has(i)));
    const co = PICKED.map((id, i) => wide(id, c[i])), phi = (r) => r * r * Math.log(r + 1e-6), M = [];
    for (let i = 0; i < COUNT + 3; i++) { M.push([]); for (let j = 0; j < COUNT + 3; j++) M[i].push(i < COUNT && j < COUNT ? (i === j ? 1e-4 : phi(Math.hypot(co[i][0] - co[j][0], co[i][1] - co[j][1]) / H)) : i < COUNT ? [1, ...co[i]][j - COUNT] : j < COUNT ? [1, ...co[j]][i - COUNT] : 0); }
    const I = invert(M); this.W = all.slice(0, 468).map((v) => { const b = [...co.map((k) => phi(Math.hypot(v[0] - k[0], v[1] - k[1]) / H)), 1, ...v]; return Float32Array.from(c, (_, j) => b.reduce((s, x, i) => s + x * I[i][j], 0)); });
    this.follow = verts.map((v, i) => (i < 468 ? 1 : 1 - ramp(this.chin - .02, this.chin + H * .62, v[1])));     // the neck bends between the head and the still shoulders
    this.lung = verts.map((v) => ramp(this.chin - .1 * H, this.chin + H * .75, v[1])); this.pos = new Float32Array(verts.length * 2);
  }
  carry(points) { const out = new Float32Array(COUNT * 2); for (let i = 0; i < COUNT; i++) { const s = this.onto.at(points[i * 2], points[i * 2 + 1]); out[i * 2] = s[0]; out[i * 2 + 1] = s[1]; } return out; }

  // live: readings already placed on the picture, or null for the picture as it was taken. breath: 0 to 1.
  move(live, breath) {
    const { verts: V, pos: P, H } = this, head = live ? fit(this.rest, live).at : (x, y) => [x, y], D = new Float32Array(COUNT * 2), now = [];
    for (let j = 0; j < COUNT; j++) { if (live) { const s = head(this.rest[j * 2], this.rest[j * 2 + 1]); D[j * 2] = live[j * 2] - s[0]; D[j * 2 + 1] = live[j * 2 + 1] - s[1]; } const c = head(...this.ctrl[j]); now.push([c[0] + D[j * 2], c[1] + D[j * 2 + 1]]); }
    for (let i = 0; i < V.length; i++) {
      const v = V[i], s = head(v[0], v[1]), w = this.follow[i], l = this.lung[i]; let x = mix(v[0], s[0], w), y = mix(v[1], s[1], w);
      if (live && i < 468) { const W = this.W[i]; for (let j = 0; j < COUNT; j++) { x += W[j] * D[j * 2]; y += W[j] * D[j * 2 + 1]; } }
      P[i * 2] = x + (x - this.mid[0]) * l * breath * .022; P[i * 2 + 1] = y - H * .055 * breath * l;
    }
    const far = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]), size = far(now[O], now[O + 9]) || H; this.gape = far(now[L + 3], now[L + 9]) / size;
    this.smile = ramp(.97, 1.09, far(now[L], now[L + 6]) / size / (far(this.ctrl[L], this.ctrl[L + 6]) / H)); return P;
  }
}
