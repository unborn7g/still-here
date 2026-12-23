// The living line drawing. It is drawn only from readings.
// RULE: no movement here comes from a clock. Same readings in, same picture out.
// The only timed changes are fades between levels, and they finish.
import { COUNT, RANGE } from './points.js';

export const COLOURS = { night: '#1b1440', body: '#271d5c', cream: '#fff1d6', gold: '#ffc94d', coral: '#ff6b4a', dim: '#8e86b8' };
export const HAIR = ['curls', 'short', 'long', 'bun', 'locs', 'wrap', 'none'];

const TAU = Math.PI * 2;
const mix = (a, b, k) => a + (b - a) * k;
const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const blend = (a, b, k) => { const A = rgb(a), B = rgb(b); return `rgb(${A.map((v, i) => Math.round(mix(v, B[i], k))).join()})`; };

const blendRgb = (a, b, k) => { const n = (q) => q.match(/\d+/g).map(Number), A = n(a), B = n(b); return `rgb(${A.map((v, i) => Math.round(mix(v, B[i], k))).join()})`; };

// A smooth line through points.
function trace(c, p, closed = false, start = true) {
  const n = p.length, g = (i) => (closed ? p[(i + n) % n] : p[Math.max(0, Math.min(n - 1, i))]);
  if (start) c.moveTo(p[0][0], p[0][1]);
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const a = g(i - 1), b = g(i), d = g(i + 1), e = g(i + 2);
    c.bezierCurveTo(b[0] + (d[0] - a[0]) / 6, b[1] + (d[1] - a[1]) / 6, d[0] - (e[0] - b[0]) / 6, d[1] - (e[1] - b[1]) / 6, d[0], d[1]);
  }
  if (closed) c.closePath();
}

export class Figure {
  points = null;                    // last face we were given
  home = null;                      // where the head usually sits, so the drawing stays centred
  chest = 0;                        // 0 = breathed out, 1 = breathed in
  fade = { features: 0, body: 0, heart: 0, big: 0, dim: 0 };

  constructor(look = {}) { this.look = { hair: 'curls', glasses: false, beard: false, ...look }; }

  // seen: what the receiver says is true right now. dt: ms since the last frame, used only for fades.
  update(seen, dt) {
    if (seen.face) {
      this.points = seen.face;
      const f = frame(seen.face);
      const pull = this.home ? 1 - Math.exp(-dt / 4000) : 1;
      this.home ??= { x: f.x, y: f.y, h: f.h };
      this.home.x = mix(this.home.x, f.x, pull); this.home.y = mix(this.home.y, f.y, pull); this.home.h = mix(this.home.h, f.h, pull);
    }
    if (seen.breath !== null) this.chest += (seen.breath - this.chest) * (1 - Math.exp(-dt / 140));
    const lost = seen.level === 'away' || seen.level === 'silent' || seen.level === 'waiting';
    if (!lost) this.kept = seen.level;                            // when lost, the last picture stays, dimmed
    const level = lost ? this.kept : seen.level;
    const want = {
      features: level === 'face' ? 1 : 0,
      body: level === 'face' || level === 'breath' ? 1 : 0,
      heart: seen.heartKnown || (lost && this.fade.heart > .5) ? 1 : 0,
      big: level === 'pulse' ? 1 : 0,
      dim: lost ? 1 : 0,
    };
    for (const k in want) {
      const d = want[k] - this.fade[k], step = dt / 550;
      this.fade[k] = Math.abs(d) <= step ? want[k] : this.fade[k] + Math.sign(d) * step;
    }
    this.beat = seen.beat;
  }

  draw(c, w, h) {
    c.clearRect(0, 0, w, h);
    const { features, body, dim } = this.fade;
    const S = Math.min(h * .37, w * .56);                          // face height on screen
    this.ink = blend(COLOURS.cream, COLOURS.dim, dim);
    this.lw = Math.max(2.5, S * .021);
    c.lineCap = c.lineJoin = 'round';
    if (!this.points && body > 0) this.points = NEUTRAL();
    const head = this.points && this.place(w, h, S);
    if (head && body > 0) {
      c.save(); c.globalAlpha = ease(body);
      const ink = this.ink, faint = blend(COLOURS.cream, COLOURS.night, .72);
      const far = this.near > 0 ? blendRgb(ink, faint, this.near) : ink;     // the head steps back as we move in
      this.ink = far; this.backHair(c, head); this.ink = ink;
      this.torso(c, head, w, h);
      this.ink = far;
      this.headShape(c, head);
      if (features > 0) { c.globalAlpha = ease(body) * ease(features); this.ink = ink; this.features(c, head); this.ink = far; c.globalAlpha = ease(body); }
      this.frontHair(c, head);
      if (features > 0) { c.globalAlpha = ease(body) * ease(features); this.ink = ink; this.brows(c, head); this.ink = far; c.globalAlpha = ease(body); }   // raised brows go over the hair
      if (this.look.glasses && features > 0) { c.globalAlpha = ease(body) * ease(features); this.glasses(c, head); }
      c.restore();
    }
    this.heart(c, w, h, S, head);
  }

  // Turns camera points into screen points, and works out which way the head is facing.
  place(w, h, S) {
    S *= mix(1, 1.08, ease(1 - this.fade.features));
    const base = this.home ?? frame(this.points), k = S / base.h, breath = ease(this.chest);
    const near = this.near = ease(1 - this.fade.features);          // face gone: move in on the chest
    const ox = w * .5, oy = h * mix(.42, .03, near);
    const p = [];
    for (let i = 0; i < COUNT; i++) p.push([ox + (this.points[i * 2] - base.x) * k, oy + (this.points[i * 2 + 1] - base.y) * k]);
    const part = (name) => p.slice(...RANGE[name]);
    const o = part('outline'), top = o[0], chin = o[9], right = o[4], left = o[14];
    const mid = [(top[0] + chin[0]) / 2, (top[1] + chin[1]) / 2], high = Math.hypot(top[0] - chin[0], top[1] - chin[1]) / 2;
    const lean = Math.atan2(top[0] - chin[0], chin[1] - top[1]);
    const wide = S * .405;
    const nose = part('nose')[2], turn = ((nose[0] - left[0]) / Math.max(1, right[0] - left[0]) - .5) * 2;
    // u: across the face, v: up the face, d: how far back from the face it sits
    const cos = Math.cos(lean), sin = Math.sin(lean), up = S * .5;
    const at = (u, v, d = 0) => {
      const x = u * wide * (1 - Math.abs(turn) * .1) - d * turn * wide * .55, y = -v * up;
      return [mid[0] + x * cos - y * sin, mid[1] + x * sin + y * cos];
    };
    return { S, p, part, o, mid, high, lean, turn, at, chin, breath, ox, oy, wide };
  }

  stroke(c, width = 1, colour = this.ink) { c.lineWidth = this.lw * width; c.strokeStyle = colour; c.stroke(); }
  fill(c, colour = COLOURS.body) { c.fillStyle = colour; c.fill(); }

  brows(c, { S, part }) {
    for (const n of ['browA', 'browB']) { c.beginPath(); trace(c, part(n).map(([x, y]) => [x, y - S * .022])); this.stroke(c, 1.45); }
  }

  torso(c, H, w, h) {
    const { S, breath: b, ox, oy } = H;
    const x = mix(ox, H.mid[0], .8), neckTop = oy + S * .34;
    const lift = b * S * .075, wide = 1 + b * .065;
    const ny = oy + S * .68 - lift * .55, sy = oy + S * .89 - lift, side = S * .84 * wide, nw = S * .2;
    const jaw = H.mid[0] * .5 + x * .5;
    const L = [[jaw - nw * 1.02, neckTop], [x - nw, ny - S * .1], [x - nw * 1.35, ny], [x - S * .52 * wide, sy - S * .055], [x - side, sy + S * .15], [x - side * 1.09, sy + S * .55], [x - side * 1.13, h + 60]];
    const R = L.map(([px, py], i) => [(i ? 2 * x : 2 * jaw) - px, py]).reverse();
    c.beginPath(); trace(c, L); c.lineTo(R[0][0], R[0][1]); trace(c, R, false, false); c.closePath(); this.fill(c);
    c.beginPath(); trace(c, L); trace(c, R); this.stroke(c);
    // collar and sleeves: they move with the chest, so a breath is easy to see
    c.beginPath();
    trace(c, [[x - nw * 1.5, ny + S * .012], [x - nw * .95, ny + S * .13], [x, ny + S * .185], [x + nw * .95, ny + S * .13], [x + nw * 1.5, ny + S * .012]]);
    this.stroke(c);
    for (const s of [-1, 1]) {
      c.beginPath(); trace(c, [[x + s * side * .78, sy + S * .47], [x + s * side * .8, sy + S * .66], [x + s * side * .8, h + 60]]); this.stroke(c);
    }
    this.spot = [x + S * .3 * wide * (1 - this.near * .9), sy + S * .34];
  }

  headShape(c, H) {
    const { at, o } = H;
    for (const s of [-1, 1]) {       // ears tuck behind as the head turns
      const e = [[.97, .2, .5], [1.13, .27, .6], [1.17, .08, .62], [1.08, -.13, .58], [.95, -.16, .5]].map(([u, v, d]) => at(s * u, v, d));
      c.beginPath(); trace(c, e); this.fill(c); this.stroke(c);
    }
    const jaw = [...o.slice(3, 16)];  // temple, down round the chin, up to the other temple
    const crown = [[-.84, .86, .25], [-.5, 1.17, .4], [0, 1.27, .45], [.5, 1.17, .4], [.84, .86, .25]].map((q) => at(...q));
    c.beginPath(); trace(c, [...jaw, ...crown], true); this.fill(c);
    c.beginPath();
    if (this.look.hair === 'none') trace(c, [...jaw, ...crown], true); else trace(c, jaw);
    this.stroke(c);
    if (this.look.beard) this.beard(c, H);
  }

  features(c, H) {
    const { part, S, turn } = H, nose = part('nose');
    // the nose: one line down the bridge, round the tip
    const side = turn > 0 ? 5 : 4, other = side === 5 ? 4 : 5;
    const [bridge, , tip, base] = nose, wing = nose[side], far = nose[other];
    void bridge; void tip;
    c.beginPath();
    trace(c, [[mix(far[0], base[0], .12), mix(far[1], base[1], .1)], [mix(far[0], base[0], .5), base[1] + S * .012], [base[0], base[1] + S * .02], [mix(wing[0], base[0], .5), base[1] + S * .012], [mix(wing[0], base[0], .12), mix(wing[1], base[1], .1)]]);
    this.stroke(c);
    for (const [n, i] of [['eyeA', 0], ['eyeB', 1]]) this.eye(c, part(n), part('iris')[i], S);
    this.mouth(c, part('lipsOut'), part('lipsIn'), S);
  }

  eye(c, e, iris, S) {
    const mx = (e[0][0] + e[4][0]) / 2, my = (e[0][1] + e[4][1]) / 2;
    e = e.map(([x, y]) => [mx + (x - mx) * 1.16, my + (y - my) * 1.16]);
    const [a, u1, u2, u3, b, l1, l2, l3] = e;
    const width = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const gap = (Math.hypot(u1[0] - l3[0], u1[1] - l3[1]) + Math.hypot(u2[0] - l2[0], u2[1] - l2[1]) + Math.hypot(u3[0] - l1[0], u3[1] - l1[1])) / 3;
    const open = Math.max(0, Math.min(1, (gap / width - .08) / .18));
    if (open > .06) {                // open: a light eye with a dark middle, so it reads at arm's length
      const grow = (q, k) => [q[0], q[1] - S * .02 * k * open];
      const top = [a, grow(u1, 1), grow(u2, 1.35), grow(u3, 1), b], low = [l1, l2, l3].map((q) => grow(q, -.55));
      c.save(); c.beginPath(); trace(c, top); trace(c, [b, ...low, a], false, false); c.closePath(); this.fill(c, this.ink); c.clip();
      c.beginPath(); c.arc(iris[0], iris[1] - S * .004, S * .034, 0, TAU); this.fill(c, COLOURS.night); c.restore();
      c.beginPath(); trace(c, top); this.stroke(c, 1.2);
    } else {
      const m = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2 + S * .01];
      c.beginPath(); trace(c, [a, m(u1, l3), m(u2, l2), m(u3, l1), b]); this.stroke(c, 1.35);
    }
  }

  mouth(c, out, inn, S) {
    const [a, u1, u2, u3, u4, u5, b, l1, l2, l3, l4, l5] = inn;
    const open = Math.hypot(u3[0] - l3[0], u3[1] - l3[1]) / S;
    const corner = (p, q) => [mix(p[0], q[0], .6), mix(p[1], q[1], .6)];
    const A = corner(a, out[0]), B = corner(b, out[6]);
    if (open > .02) {
      const top = [A, u1, u2, u3, u4, u5, B], low = [l1, l2, l3, l4, l5];
      c.beginPath(); trace(c, [...top, ...low], true); this.fill(c, COLOURS.night);
      c.save(); c.clip();                                          // teeth appear when the mouth is wide
      const wide = Math.hypot(B[0] - A[0], B[1] - A[1]) / S;
      if (wide > .3 && open > .05) {
        c.beginPath(); trace(c, top); c.lineTo(B[0], B[1] + S * .03);
        trace(c, [u5, u4, u3, u2, u1].map(([x, y]) => [x, y + S * .034]), false, false); c.closePath(); this.fill(c, this.ink);
      }
      c.restore();
      c.beginPath(); trace(c, [...top, ...low], true); this.stroke(c);
    } else {
      c.beginPath(); trace(c, [A, ...[u1, u2, u3, u4, u5].map((q, i) => { const l = [l5, l4, l3, l2, l1][i]; return [(q[0] + l[0]) / 2, (q[1] + l[1]) / 2]; }), B]); this.stroke(c, 1.1);
    }
    c.globalAlpha *= .6; c.beginPath();                            // a hint of the lower lip
    trace(c, [out[8], out[9], out[10]].map(([x, y]) => [x, y + S * .008])); this.stroke(c, .7); c.globalAlpha /= .6;
  }

  glasses(c, H) {
    const { part, S, at } = H, r = S * .135;
    const mids = ['eyeA', 'eyeB'].map((n) => { const e = part(n); return [(e[0][0] + e[4][0]) / 2, (e[0][1] + e[4][1]) / 2 + S * .012]; });
    c.beginPath(); for (const [x, y] of mids) { c.moveTo(x + r, y); c.arc(x, y, r, 0, TAU); }
    const [m, n] = mids, l = Math.hypot(n[0] - m[0], n[1] - m[1]), ux = (n[0] - m[0]) / l, uy = (n[1] - m[1]) / l;
    trace(c, [[m[0] + ux * r, m[1] + uy * r], [(m[0] + n[0]) / 2, (m[1] + n[1]) / 2 - S * .02], [n[0] - ux * r, n[1] - uy * r]]);
    trace(c, [[m[0] - ux * r, m[1] - uy * r], at(-1, .2, .45)]); trace(c, [[n[0] + ux * r, n[1] + uy * r], at(1, .2, .45)]);
    this.stroke(c, .85);
  }

  beard(c, H) {
    const { o, part } = H, m = part('lipsOut')[9];
    c.beginPath();
    for (let i = 5; i < 13; i++) for (const [along, near, far] of [[.15, .1, .2], [.5, .24, .34], [.8, .1, .2]]) {
      const x = mix(o[i][0], o[i + 1][0], along), y = mix(o[i][1], o[i + 1][1], along);
      if (i === 5 && along < .5 || i === 12 && along > .5) continue;
      c.moveTo(mix(x, m[0], near), mix(y, m[1], near)); c.lineTo(mix(x, m[0], far), mix(y, m[1], far));
    }
    this.stroke(c, .75);
  }

  backHair(c, H) {
    const { at } = H, hair = this.look.hair, P = (l) => l.map((q) => at(...q));
    if (hair === 'long') {
      c.beginPath(); trace(c, P([[-.6, 1.1, .4], [-1.12, .7, .7], [-1.3, 0, .9], [-1.36, -.7, 1], [-1.5, -1.45, 1], [-1.05, -1.75, 1], [0, -1.5, 1], [1.05, -1.75, 1], [1.5, -1.45, 1], [1.36, -.7, 1], [1.3, 0, .9], [1.12, .7, .7], [.6, 1.1, .4]]), true);
      this.fill(c); this.stroke(c);
    }
    if (hair === 'bun') {
      c.beginPath(); trace(c, P([[-.36, 1.38, .8], [-.4, 1.68, .9], [0, 1.9, .95], [.4, 1.68, .9], [.36, 1.38, .8], [0, 1.25, .7]]), true); this.fill(c); this.stroke(c);
      c.beginPath(); trace(c, P([[.24, 1.5, .85], [.18, 1.7, .9], [-.06, 1.75, .9], [-.2, 1.6, .9], [-.06, 1.48, .9], [.05, 1.56, .9]])); this.stroke(c, .8);
    }
    if (hair === 'locs') for (const s of [-1, 1]) for (const [u, v, end, out] of [[.62, 1.15, -1.2, 1.46], [.84, .95, -1.42, 1.28], [.96, .7, -1.3, 1.08]]) {
      c.beginPath(); trace(c, P([[s * u, v, .6], [s * (out + .02), .35, .8], [s * (out + .06), -.5, .9], [s * out, end, .9]]));
      this.stroke(c, 5.4); this.stroke(c, 3.4, COLOURS.body);
    }
    if (hair === 'curls') this.curls(c, H);
  }

  curls(c, H) {                     // round curls, one line all the way over
    const { at } = H, pts = [], n = 11;
    for (let i = 0; i <= n; i++) {
      const a = mix(-.3, Math.PI + .3, i / n);
      pts.push([Math.cos(a) * 1.2, .42 + Math.sin(a) * 1.06]);
    }
    c.beginPath();
    pts.forEach(([u, v], i) => {
      if (!i) return c.moveTo(...at(u, v, .55));
      const [pu, pv] = pts[i - 1], push = ([x, y], k) => { const l = Math.hypot(x, y - .42); return at(x + (x / l) * k, y + ((y - .42) / l) * k, .55); };
      const wide = (a, b) => [a[0] + (a[0] - b[0]) * .22, a[1] + (a[1] - b[1]) * .22];
      c.bezierCurveTo(...push(wide([pu, pv], [u, v]), .36), ...push(wide([u, v], [pu, pv]), .36), ...at(u, v, .55));
    });
    this.fill(c); this.stroke(c);
  }

  frontHair(c, H) {
    const { at, o } = H, hair = this.look.hair, P = (l) => l.map((q) => at(...q));
    const L = o[15], R = o[3];
    if (hair === 'curls') {
      c.beginPath(); const line = [[-.98, .42], [-.8, .8], [-.42, .9], [0, .95], [.42, .9], [.8, .8], [.98, .42]];
      line.forEach(([u, v], i) => {
        const q = i === 0 ? L : i === line.length - 1 ? R : at(u, v, .02);
        if (!i) return c.moveTo(...q);
        const [pu, pv] = line[i - 1], m = at((u + pu) / 2, (v + pv) / 2 - .13, .02);
        c.quadraticCurveTo(m[0], m[1], q[0], q[1]);
      });
      this.stroke(c);
    }
    if (hair === 'short') {
      c.beginPath(); trace(c, [L, ...P([[-1.03, .75, .3], [-.8, 1.16, .4], [-.3, 1.38, .45], [.3, 1.38, .45], [.8, 1.16, .4], [1.03, .75, .3]]), R, ...P([[.8, .72, .05], [.3, .84, 0], [-.3, .84, 0], [-.8, .72, .05]])], true);
      this.fill(c); this.stroke(c);
      for (const [u, v] of [[-.55, 1.02], [-.2, 1.1], [.2, 1.1], [.55, 1.02], [-.38, 1.22], [0, 1.27], [.38, 1.22], [-.78, .86], [.78, .86]]) { c.beginPath(); const s = u < 0 ? 1 : -1; trace(c, P([[u - .05, v - .035 * s, .3], [u + .05, v + .035 * s, .3]])); this.stroke(c, .8); }
    }
    if (hair === 'long' || hair === 'bun' || hair === 'locs') {
      const top = P([[-1.05, .72, .4], [-.72, 1.2, .5], [0, 1.4, .55], [.72, 1.2, .5], [1.05, .72, .4]]);
      const line = hair === 'long' ? P([[.86, .62, .1], [.55, .84, .02], [.12, 1.02, 0], [-.4, .9, 0], [-.8, .66, .05]]) : P([[.82, .7, .05], [.4, .93, 0], [0, .98, 0], [-.4, .93, 0], [-.82, .7, .05]]);
      c.beginPath(); trace(c, [L, ...top, R, ...line], true); this.fill(c); this.stroke(c);
      const strands = hair === 'locs' ? [[-.5, .88, 1.28], [0, .98, 1.4], [.5, .88, 1.28]] : hair === 'bun' ? [[-.4, .93, 1.3], [.4, .93, 1.3]] : [];
      for (const [u, a, b] of strands) { c.beginPath(); trace(c, P([[u, a, 0], [u * .86, (a + b) / 2, .3], [u * .55, b, .5]])); this.stroke(c, .75); }
      if (hair === 'long') { c.beginPath(); trace(c, P([[.15, .98, 0], [.2, 1.2, .3], [.12, 1.4, .5]])); this.stroke(c, .75); }
    }
    if (hair === 'wrap') {
      c.beginPath(); trace(c, [L, ...P([[-1.16, .8, .4], [-1.02, 1.42, .55], [-.3, 1.78, .6], [.5, 1.72, .6], [1.1, 1.3, .55], [1.16, .78, .4]]), R, ...P([[.72, .72, .02], [0, .84, 0], [-.72, .72, .02]])], true); this.fill(c); this.stroke(c);
      for (const l of [[[-.95, .62, .1], [-.2, 1.05, .1], [.9, 1.5, .5]], [[.95, .62, .1], [.35, 1.05, .1], [-.75, 1.58, .55]]]) { c.beginPath(); trace(c, P(l)); this.stroke(c, .8); }
      c.beginPath(); trace(c, P([[.05, 1.12, 0], [-.18, 1.36, 0], [.1, 1.46, 0], [.34, 1.3, 0], [.25, 1.1, 0]]), true); this.fill(c); this.stroke(c);
    }
  }

  // Small on the chest during a call. When it's all that gets through, it fills the screen.
  heart(c, w, h, S) {
    const { heart, big, dim } = this.fade, shown = Math.max(heart, big);
    if (!shown) return;
    const k = ease(big), spot = this.spot ?? [w / 2, h * .42];
    const x = mix(spot[0], w / 2, k), y = mix(spot[1], h * .42, k), size = mix(S * mix(.058, .1, this.near ?? 0), S * .44, k);
    // the push of one heartbeat: quick out, slower back, then still until the next real beat
    const t = this.beat, push = t === null || t === undefined ? 0 : t < 90 ? t / 90 : Math.max(0, 1 - (t - 90) / 330) ** 2;
    const s = size * (1 + push * mix(.3, .15, k));
    const known = heart > 0 ? ease(heart) : 0;
    c.save(); c.translate(x, y); c.scale(s, s); c.globalAlpha = ease(shown);
    c.beginPath(); c.moveTo(0, .88);
    c.bezierCurveTo(-.22, .74, -1.04, .28, -1.02, -.32); c.bezierCurveTo(-1, -.92, -.22, -.98, 0, -.42);
    c.bezierCurveTo(.22, -.98, 1, -.92, 1.02, -.32); c.bezierCurveTo(1.04, .28, .22, .74, 0, .88); c.closePath();
    c.restore();
    c.globalAlpha = ease(shown) * known * mix(1, .16 + push * .4, k);
    this.fill(c, blend(COLOURS.coral, COLOURS.dim, dim));
    c.globalAlpha = ease(shown);
    this.stroke(c, mix(.5, 1.5, k), blend(COLOURS.coral, COLOURS.dim, Math.max(dim, 1 - known)));
    c.globalAlpha = 1;
  }
}

const ease = (x) => x * x * (3 - 2 * x);

function frame(points) {            // middle and height of the face outline
  const get = (i) => [points[i * 2], points[i * 2 + 1]], top = get(0), chin = get(9), l = get(14), r = get(4);
  return { x: (l[0] + r[0]) / 2, y: (top[1] + chin[1]) / 2, h: Math.hypot(top[0] - chin[0], top[1] - chin[1]) };
}

// A plain outline for calls that start on a network too weak to have sent a face yet.
function NEUTRAL() {
  const p = new Float32Array(COUNT * 2);
  for (let i = 0; i < 18; i++) { const a = (i / 18) * TAU; p[i * 2] = .667 + Math.sin(a) * .145; p[i * 2 + 1] = .42 - Math.cos(a) * .18; }
  const [n] = RANGE.nose; p[(n + 2) * 2] = .667; p[(n + 2) * 2 + 1] = .44;
  return p;
}
