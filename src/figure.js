// The living drawing. It is drawn only from readings.
// RULE: no movement here comes from a clock. Same readings in, same picture out.
// The only timed changes are fades between levels, and they finish.
//
// The light follows the network. Day: the face is getting through. Sunset: only breathing.
// Night: only a heartbeat. When readings stop, the colour drains and nothing moves.
import { COUNT, RANGE } from './points.js';
import { INKS } from './portrait.js';

export const COLOURS = { day: '#ffc02e', dusk: '#f4603c', night: '#1b1440', gone: '#40347f', shirt: '#2a1e68', seam: '#5546a8', ink: '#170f38', cream: '#fff1d6', gold: '#ffc02e', coral: '#ff5a3c' };
export const SKIN = ['#6f3f2a', '#94552f', '#b97443', '#dba06b', '#f3c9a0'];
export const HAIR = ['short', 'curls', 'locs', 'bun', 'long', 'wrap', 'none'];

const TAU = Math.PI * 2;
const mix = (a, b, k) => a + (b - a) * k;
const rgb = (q) => (q[0] === '#' ? [1, 3, 5].map((i) => parseInt(q.slice(i, i + 2), 16)) : q.match(/\d+/g).map(Number));
const blend = (a, b, k) => { const A = rgb(a), B = rgb(b); return `rgb(${A.map((v, i) => Math.round(mix(v, B[i], k))).join()})`; };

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
  glide = 0; onFace = null; video = false;
  chest = 0;                        // 0 = breathed out, 1 = breathed in
  fade = { features: 0, body: 0, heart: 0, big: 0, dim: 0 };

  photo = null;                     // their own picture, once it has arrived. Without one, the plain drawing below stands in

  constructor(look = {}) { this.look = { hair: 'short', skin: 1, glasses: false, beard: false, ...look }; }

  // seen: what the receiver says is true right now. dt: ms since the last frame, used only for fades.
  update(seen, dt) {
    this.poster = false;
    if (seen.face) {
      this.points = seen.face;
      const f = frame(seen.face);
      const pull = this.home ? 1 - Math.exp(-dt / 4000) : 1;
      if (!this.home) { const from = this.photo ? frame(this.photo.rest) : f, same = this.photo && Math.abs(from.x - f.x) < f.h && Math.abs(from.h / f.h - 1) < .3; this.home = { x: f.x, y: f.y, h: f.h, brow: f.brow, lean: same ? from.lean : f.lean, since: 0 }; }
      // How they usually hold their head, or how the camera sits, isn't a lean. It's learned in seconds, then very slowly.
      this.home.since += dt; this.home.lean = mix(this.home.lean, f.lean, 1 - Math.exp(-dt / (this.home.since < 4000 ? 2500 : 20000)));
      this.home.x = mix(this.home.x, f.x, pull); this.home.y = mix(this.home.y, f.y, pull); this.home.h = mix(this.home.h, f.h, pull); this.home.brow = mix(this.home.brow, f.brow, pull);
    }
    if (seen.breath !== null) this.chest += (seen.breath - this.chest) * (1 - Math.exp(-dt / 140));
    const lost = seen.level === 'away' || seen.level === 'silent' || seen.level === 'waiting';
    if (!lost) this.kept = seen.level;                            // when lost, the last picture stays, dimmed
    const level = lost ? this.kept : seen.level;
    const want = {
      features: level === 'face' ? 1 : 0,
      body: level === 'face' || level === 'breath' ? 1 : 0,
      heart: seen.heartKnown || (lost && level === 'pulse' && this.fade.heart > .5) ? 1 : 0,      // the small one would sit behind the words
      big: level === 'pulse' ? 1 : 0,
      dim: lost ? 1 : seen.held ? .5 : 0,
    };
    for (const k in want) {
      const d = want[k] - this.fade[k], step = dt / 550;
      this.fade[k] = Math.abs(d) <= step ? want[k] : this.fade[k] + Math.sign(d) * step;
    }
    this.beat = seen.beat;
    this.glide = Math.max(0, Math.min(1, this.glide + (this.video ? dt : -dt) / 900));
  }

  middle(points) { return frame(points).x; }

  // Where the face sits and how tall it is on screen.
  settled(w, h) {
    const S = Math.min(h * .4, w * .56), ox = w * .5, oy = h * mix(.45, .4, ease(1 - this.fade.features)); if (!this.photo?.ok) return { S, ox, oy };
    const tall = Math.min(h * .52, w * .72, Math.max(S, (h - oy) / this.photo.below)); return { S: tall, ox, oy: Math.max(oy, h - tall * this.photo.below) };
  }
  // While real video is showing, the drawing sits on the real face. When the video goes, it glides to its own place.
  anchor(w, h) {
    const a = this.settled(w, h), b = this.onFace, k = ease(this.glide); if (!b || !k) return a;
    return { S: mix(a.S, b.S, k), ox: mix(a.ox, b.ox, k), oy: mix(a.oy, b.oy, k) };
  }

  // Before a call: a plain shape, with no face, because nothing has been read yet.
  pose(awake = true) {
    this.poster = true; this.points = NEUTRAL(); this.home = null; this.chest = .3;
    this.fade = { features: 0, body: 1, heart: 0, big: 0, dim: awake ? 0 : 1 };
  }

  // The colours of this moment. The page around the drawing uses them too.
  scene() {
    const { features, big, dim } = this.fade, f = ease(features), n = ease(big), d = ease(dim) * .74;
    if (this.photo?.ok) { const k = ease(dim), sky = blend(INKS.sky, INKS.gone, k * .8), at = (q) => blend(q, sky, k * .55); return { sky, shirt: blend(INKS.shirt, INKS.gone, k), text: INKS.text, out: (q) => at(q === COLOURS.coral || q === '#8e86b8' ? INKS.light : q) }; }
    const out = (q) => blend(q, COLOURS.night, d), fk = Math.max(f, this.poster ? 1 : 0);
    const sky = blend(blend(blend(COLOURS.dusk, COLOURS.day, fk), COLOURS.night, n), COLOURS.gone, ease(dim) * (1 - n) * .94), shirt = out(blend(COLOURS.shirt, COLOURS.night, n));
    const [r, g, b] = rgb(sky);
    return { sky, shirt, text: r * .3 + g * .59 + b * .11 > 105 ? COLOURS.ink : COLOURS.cream, out };
  }

  draw(c, w, h) {
    if (this.video && this.glide >= 1 && this.under === w * h) return; this.under = this.video && this.glide >= 1 ? w * h : 0;       // real video covers it, so save the battery
    c.clearRect(0, 0, w, h);
    const { features, body } = this.fade, f = ease(features), { shirt, out } = this.scene();
    const { S } = this.anchor(w, h);
    if (this.photo?.ok && this.printed(c, w, h)) return this.heart(c, w, h, S, out);
    // With no face getting through, everything about the person turns into one silhouette.
    this.tone = (q) => blend(shirt, out(q), f);
    this.skin = SKIN[this.look.skin] ?? SKIN[1];
    this.shirt = shirt; this.seam = blend(shirt, out(COLOURS.seam), .3 + f * .5);
    this.ink = this.tone(COLOURS.ink);
    this.lw = Math.max(2, S * .019);
    c.lineCap = c.lineJoin = 'round';
    if (!this.points && body > 0) this.points = NEUTRAL();
    const head = this.points && this.place(w, h, S);
    if (head && body > 0) {
      const seen = ease(body); if (seen < 1) { this.person(this.sheet(c), head, w, h, f); this.lay(c, seen); } else this.person(c, head, w, h, f);
    }
    this.heart(c, w, h, S, out);
  }

  // Fading in or out, the person is drawn whole on a sheet of their own, so nothing shows through anything else.
  sheet(c) {
    const s = this.spare ??= document.createElement('canvas'), { width, height } = c.canvas; if (s.width !== width || s.height !== height) { s.width = width; s.height = height; }
    const x = s.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, width, height); x.setTransform(c.getTransform()); x.lineCap = x.lineJoin = 'round'; return x;
  }
  lay(c, alpha) { c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = alpha; c.drawImage(this.spare, 0, 0); c.restore(); }

  person(c, head, w, h, f) {
    const { features } = this.fade;
    c.save();
    this.backHair(c, head);
    this.neck(c, head);
    this.torso(c, head, w, h);
    this.headShape(c, head);
    if (features > 0) { c.globalAlpha = f; this.features(c, head); c.globalAlpha = 1; }
    this.frontHair(c, head);
    if (features > 0) { c.globalAlpha = f; this.brows(c, head); if (this.look.glasses) this.glasses(c, head); }
    c.restore();
  }

  // Their own picture, moved by the readings. Where they usually sit becomes where they sat when it was taken.
  printed(c, w, h) {
    const { photo } = this, a = this.anchor(w, h), { sky } = this.scene(), part = (q) => rgb(q).map((v) => v / 255); let live = null;
    if (this.points && this.home) {
      const r = frame(photo.rest), k = r.h / this.home.h, turn = r.lean - this.home.lean, cos = Math.cos(turn) * k, sin = Math.sin(turn) * k; live = new Float32Array(COUNT * 2);
      for (let i = 0; i < COUNT; i++) { const x = this.points[i * 2] - this.home.x, y = this.points[i * 2 + 1] - this.home.y; live[i * 2] = r.x + x * cos - y * sin; live[i * 2 + 1] = r.y + x * sin + y * cos; }
    }
    const { features, body, dim } = this.fade, breath = ease(this.chest); this.near = 0;
    this.spot = [a.ox + a.S * .5, a.oy + a.S * Math.min(1.18, photo.below - .22) - breath * a.S * .055];
    return photo.draw(c, w, h, live, a, { features: ease(features), body: ease(body), gone: ease(dim), breath, sky: part(sky), light: part(INKS.light) });
  }

  // Turns camera points into screen points, and works out which way the head is facing.
  place(w, h, S) {
    const base = this.home ?? frame(this.points), k = S / base.h, breath = ease(this.chest);
    const near = this.near = ease(1 - this.fade.features);          // face gone: a little more room for the chest
    const { ox, oy } = this.anchor(w, h), level = -(this.home?.lean ?? 0) * (1 - ease(this.glide)), lc = Math.cos(level) * k, ls = Math.sin(level) * k;
    const p = [];
    for (let i = 0; i < COUNT; i++) { const x = this.points[i * 2] - base.x, y = this.points[i * 2 + 1] - base.y; p.push([ox + x * lc - y * ls, oy + x * ls + y * lc]); }
    const part = (name) => p.slice(...RANGE[name]);
    const o = part('outline'), top = o[0], chin = o[9], right = o[4], left = o[14];
    const mid = [(top[0] + chin[0]) / 2, (top[1] + chin[1]) / 2], high = Math.hypot(top[0] - chin[0], top[1] - chin[1]) / 2;
    const lean = Math.atan2(top[0] - chin[0], chin[1] - top[1]);
    const wide = S * .405;
    const nose = part('nose')[2], turn = ((nose[0] - left[0]) / Math.max(1, right[0] - left[0]) - .5) * 2;
    // u: across the face, v: up the face, d: how far back from the face it sits
    const cos = Math.cos(lean), sin = Math.sin(lean), up = S * .5;
    const rise = Math.min(.3, Math.max(0, (this.home?.brow ?? .5) + .2 - .8));     // keeps the hairline clear of this person's brows
    const at = (u, v, d = 0) => {
      if (v > .5) v += rise * Math.min(1, (v - .5) / .25);
      const x = u * wide * (1 - Math.abs(turn) * .1) - d * turn * wide * .55, y = -v * up;
      return [mid[0] + x * cos - y * sin, mid[1] + x * sin + y * cos];
    };
    return { S, p, part, o, mid, high, lean, turn, at, chin, breath, ox, oy, wide };
  }

  stroke(c, width = 1, colour = this.ink) { c.lineWidth = this.lw * width; c.strokeStyle = colour; c.stroke(); }
  fill(c, colour) { c.fillStyle = colour; c.fill(); }
  shape(c, points, colour) { c.beginPath(); trace(c, points, true); this.fill(c, colour); }

  // A brush line: thin at the ends, full in the middle.
  brush(c, p, width, colour = this.ink, from = .25, to = .25) {
    const n = p.length, A = [], B = [];
    p.forEach(([x, y], i) => {
      const a = p[Math.max(0, i - 1)], b = p[Math.min(n - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, k = i / (n - 1);
      const r = this.lw * width * .5 * mix(k < .5 ? from : to, 1, Math.sin(k * Math.PI)), nx = -(b[1] - a[1]) / l * r, ny = (b[0] - a[0]) / l * r;
      A.push([x + nx, y + ny]); B.unshift([x - nx, y - ny]);
    });
    this.shape(c, [...A, ...B], colour);
  }

  brows(c, { S, part }) {
    for (const n of ['browA', 'browB']) this.brush(c, part(n).map(([x, y]) => [x, y - S * .016]), 2.5, this.ink, .3, .75);
  }

  neck(c, H) {
    const { S, oy, at } = H, x = mix(H.ox, H.mid[0], .8), jaw = (H.mid[0] + x) / 2, w = S * .2, y = oy + S * .86;
    const p = [[jaw - w * 1.04, oy + S * .2], [x - w, oy + S * .52], [x - w * 1.5, y], [x + w * 1.5, y], [x + w, oy + S * .52], [jaw + w * 1.04, oy + S * .2]];
    c.beginPath(); trace(c, p.slice(0, 3)); c.lineTo(...p[3]); trace(c, p.slice(3), false, false); c.closePath(); this.fill(c, this.tone(this.skin));
    c.save(); c.clip();                                            // the shade under the chin
    this.shape(c, H.o.slice(3, 16).map(([a, b]) => [a, b + S * .075]).concat([at(-.8, .3), at(.8, .3)]), this.tone(blend(this.skin, COLOURS.ink, .3))); c.restore();
  }

  torso(c, H, w, h) {
    const { S, breath: b, ox, oy } = H;
    const x = mix(ox, H.mid[0], .8), grow = mix(1, 1.35, this.near);
    const lift = b * S * .085 * grow, wide = 1 + b * .06 * grow;
    const ny = oy + S * .665 - lift * .45, sy = oy + S * .88 - lift, side = S * .84 * wide, nw = S * .2;
    const L = [[x - nw * 1.3, ny + S * .004], [x - nw * 1.62, ny + S * .006], [x - S * .5 * wide, sy - S * .075], [x - side * .92, sy + S * .06], [x - side * 1.08, sy + S * .42], [x - side * 1.16, sy + S], [x - side * 1.2, h + 80]];
    const R = L.map(([px, py]) => [2 * x - px, py]).reverse();
    const collar = [[x + nw * 1.3, ny + S * .004], [x + nw * .98, ny + S * .12], [x, ny + S * .178], [x - nw * .98, ny + S * .12], [x - nw * 1.3, ny + S * .004]];
    c.beginPath(); trace(c, L); c.lineTo(...R[0]); trace(c, R, false, false); trace(c, collar, false, false); c.closePath(); this.fill(c, this.shirt);
    // collar and sleeves move with the chest, so a breath is easy to see
    c.beginPath(); trace(c, [[x + nw * 1.62, ny + S * .035], [x + nw * 1.1, ny + S * .165], [x, ny + S * .232], [x - nw * 1.1, ny + S * .165], [x - nw * 1.62, ny + S * .035]]); this.stroke(c, .9, this.seam);
    for (const s of [-1, 1]) this.brush(c, [[x + s * side * .74, sy + S * .4], [x + s * side * .79, sy + S * .62], [x + s * side * .8, sy + S * .95], [x + s * side * .8, sy + S * 1.5]], 1.3, this.seam, .2, 1);
    this.spot = [x + S * .3 * wide * (1 - this.near), sy + S * mix(.33, .24, this.near)];
  }

  headShape(c, H) {
    const { at, o } = H, skin = this.tone(this.skin), shade = this.tone(blend(this.skin, COLOURS.ink, .35));
    for (const s of [-1, 1]) {       // ears tuck behind as the head turns
      const inside = (q) => [mix(q[0], H.mid[0], .3), mix(q[1], H.mid[1], .1)], [hi, lo] = s > 0 ? [o[3], o[5]] : [o[15], o[13]];   // rooted in the head, so no gap can open
      this.shape(c, [inside(hi), ...[[1.12, .28, .6], [1.17, .09, .62], [1.08, -.13, .58], [.95, -.17, .5]].map(([u, v, d]) => at(s * u, v, d)), inside(lo)], skin);
      this.brush(c, [[1.02, .17, .55], [1.09, .16, .58], [1.07, .02, .58], [1.02, -.04, .55]].map(([u, v, d]) => at(s * u, v, d)), .85, shade);
    }
    const jaw = [...o.slice(3, 16)];  // temple, down round the chin, up to the other temple
    const crown = [[-.86, .86, .25], [-.5, 1.17, .4], [0, 1.27, .45], [.5, 1.17, .4], [.86, .86, .25]].map((q) => at(...q));
    this.shape(c, [...jaw, ...crown], skin);
    if (this.fade.features < 1) { c.beginPath(); trace(c, [...jaw, ...crown], true); this.stroke(c, 1.1 * (1 - this.fade.features), skin); }      // one solid shape, with no light between hair and head
    c.save(); c.beginPath(); trace(c, [...jaw, ...crown], true); c.clip();
    c.globalAlpha *= .22;             // warm cheeks
    for (const s of [-1, 1]) { const [x, y] = at(s * .56, -.2, .08); c.beginPath(); c.ellipse(x, y, H.S * .072, H.S * .055, H.lean, 0, TAU); this.fill(c, this.tone(COLOURS.coral)); }
    c.globalAlpha /= .22;
    if (this.look.beard) this.beard(c, H);
    c.restore();
  }

  beard(c, H) {
    const { o, part, S, at } = H, out = part('lipsOut'), nose = part('nose')[3], up = [mix(nose[0], out[3][0], .45), mix(nose[1], out[3][1], .45)];
    const jaw = o.slice(4, 15).map(([x, y], i) => { const k = 1 + .05 * Math.sin((i / 10) * Math.PI); return [H.mid[0] + (x - H.mid[0]) * k, H.mid[1] + (y - H.mid[1]) * k]; });
    const cheek = (s, u, v) => at(s * u, v, .1);
    const left = [cheek(-1, .9, -.02), cheek(-1, .74, -.36), [out[0][0] - S * .035, out[0][1] - S * .03]], right = [[out[6][0] + S * .035, out[6][1] - S * .03], cheek(1, .74, -.36), cheek(1, .9, -.02)];
    this.shape(c, [...jaw, ...left, [out[1][0], mix(out[1][1], up[1], .8)], up, [out[5][0], mix(out[5][1], up[1], .8)], ...right], this.ink);
    this.shape(c, [[out[0][0] + S * .02, out[0][1]], [out[2][0], out[2][1] - S * .012], [out[4][0], out[4][1] - S * .012], [out[6][0] - S * .02, out[6][1]], [out[8][0], out[8][1] + S * .018], [out[10][0], out[10][1] + S * .018]], this.tone(this.skin));
  }

  features(c, H) {
    const { part, S, turn } = H, nose = part('nose'), shade = this.tone(blend(this.skin, COLOURS.ink, .72));
    // the nose: one line round the tip, with a little shade down the far side
    const side = turn > 0 ? 5 : 4, other = side === 5 ? 4 : 5, base = nose[3], wing = nose[side], far = nose[other];
    this.brush(c, [[mix(far[0], base[0], .02), mix(far[1], base[1], -.25)], [mix(far[0], base[0], .06), mix(far[1], base[1], .35)], [mix(far[0], base[0], .5), base[1] + S * .008], [base[0], base[1] + S * .02], [mix(wing[0], base[0], .5), base[1] + S * .008], [mix(wing[0], base[0], .06), mix(wing[1], base[1], .35)], [mix(wing[0], base[0], .02), mix(wing[1], base[1], -.25)]], 1.15, shade, .2, .2);
    for (const [n, i] of [['eyeA', 0], ['eyeB', 1]]) this.eye(c, part(n), part('iris')[i], S);
    this.mouth(c, part('lipsOut'), part('lipsIn'), S);
  }

  eye(c, e, iris, S) {
    const mx = (e[0][0] + e[4][0]) / 2, my = (e[0][1] + e[4][1]) / 2, big = 1.26;
    e = e.map(([x, y]) => [mx + (x - mx) * big, my + (y - my) * big]);
    const [a, u1, u2, u3, b, l1, l2, l3] = e;
    const width = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const gap = (Math.hypot(u1[0] - l3[0], u1[1] - l3[1]) + Math.hypot(u2[0] - l2[0], u2[1] - l2[1]) + Math.hypot(u3[0] - l1[0], u3[1] - l1[1])) / 3;
    const open = Math.max(0, Math.min(1, (gap / width - .08) / .18));
    if (open > .06) {
      const grow = (q, k) => [q[0], q[1] - S * .032 * k * open];
      const top = [a, grow(u1, 1), grow(u2, 1.35), grow(u3, 1), b], low = [l1, l2, l3].map((q) => grow(q, -.6));
      const r = S * .043, ix = mx + (iris[0] - mx) * 1.1, iy = my + (iris[1] - my) * 1.1 - S * .006;
      c.save(); c.beginPath(); trace(c, top); trace(c, [b, ...low, a], false, false); c.closePath(); this.fill(c, this.tone(COLOURS.cream)); c.clip();
      c.beginPath(); c.arc(ix, iy, r, 0, TAU); this.fill(c, this.ink);
      c.beginPath(); c.arc(ix + r * .32, iy - r * .36, r * .3, 0, TAU); this.fill(c, this.tone(COLOURS.cream)); c.restore();
      this.brush(c, top, 1.75, this.ink, .45, .45);
    } else {
      const m = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2 + S * .012];
      this.brush(c, [a, m(u1, l3), m(u2, l2), m(u3, l1), b], 1.7, this.ink, .4, .4);
    }
  }

  mouth(c, out, inn, S) {
    const [, u1, u2, u3, u4, u5, , l1, l2, l3, l4, l5] = inn, [a, b] = [inn[0], inn[6]];
    const open = Math.hypot(u3[0] - l3[0], u3[1] - l3[1]) / S, corner = (p, q) => [mix(p[0], q[0], .7), mix(p[1], q[1], .7)];
    const lifted = ([x, y]) => [x, y - S * UPTURN], A = lifted(corner(a, out[0])), B = lifted(corner(b, out[6])), lip = this.tone(blend(this.skin, '#b8323c', .42)), low = this.tone(blend(this.skin, '#d8555a', .46));
    const mid = open > .02 ? null : [u1, u2, u3, u4, u5].map((q, i) => { const l = [l5, l4, l3, l2, l1][i]; return [(q[0] + l[0]) / 2, (q[1] + l[1]) / 2]; });
    this.shape(c, [A, ...(mid ?? [l5, l4, l3, l2, l1]), B, ...out.slice(7)], low);           // lower lip
    this.shape(c, [A, ...out.slice(1, 6), B, ...(mid ?? [u1, u2, u3, u4, u5]).slice().reverse()], lip);
    if (mid) { this.brush(c, [A, ...mid, B], 1.35, this.ink, .5, .5); return; }
    const top = [A, u1, u2, u3, u4, u5, B], wide = Math.hypot(B[0] - A[0], B[1] - A[1]) / S;
    c.save(); c.beginPath(); trace(c, [...top, l1, l2, l3, l4, l5], true); this.fill(c, this.ink); c.clip();
    if (open > .1) { c.beginPath(); c.ellipse(l3[0], l3[1] + S * .012, wide * S * .27, S * .05, 0, 0, TAU); this.fill(c, this.tone('#e0525a')); }   // tongue
    if (wide > .26 && open > .035) {                               // teeth appear when the mouth is wide
      c.beginPath(); trace(c, top); c.lineTo(B[0], B[1]);
      trace(c, [u5, u4, u3, u2, u1].map(([x, y]) => [x, y + S * Math.min(.045, open * .55)]), false, false); c.closePath(); this.fill(c, this.tone(COLOURS.cream));
    }
    c.restore();
  }

  glasses(c, H) {
    const { part, S, at } = H, r = S * .148;
    const mids = ['eyeA', 'eyeB'].map((n) => { const e = part(n); return [(e[0][0] + e[4][0]) / 2, (e[0][1] + e[4][1]) / 2 + S * .012]; });
    c.beginPath(); for (const [x, y] of mids) { c.moveTo(x + r, y); c.arc(x, y, r, 0, TAU); }
    const [m, n] = mids, l = Math.hypot(n[0] - m[0], n[1] - m[1]) || 1, ux = (n[0] - m[0]) / l, uy = (n[1] - m[1]) / l;
    trace(c, [[m[0] + ux * r, m[1] + uy * r], [(m[0] + n[0]) / 2, (m[1] + n[1]) / 2 - S * .02], [n[0] - ux * r, n[1] - uy * r]]);
    trace(c, [[m[0] - ux * r, m[1] - uy * r], at(-1, .2, .45)]); trace(c, [[n[0] + ux * r, n[1] + uy * r], at(1, .2, .45)]);
    this.stroke(c, 1.05);
  }

  backHair(c, H) {
    const { at } = H, hair = this.look.hair, P = (l) => l.map((q) => at(...q));
    if (hair === 'long') this.shape(c, P([[-.6, 1.2, .4], [-1.16, .75, .7], [-1.3, 0, .9], [-1.34, -.7, 1], [-1.42, -1.35, 1], [-.95, -1.62, 1], [0, -1.4, 1], [.95, -1.62, 1], [1.42, -1.35, 1], [1.34, -.7, 1], [1.3, 0, .9], [1.16, .75, .7], [.6, 1.2, .4]]), this.ink);
    if (hair === 'bun') {
      this.shape(c, P([[-.44, 1.42, .8], [-.52, 1.78, .9], [-.2, 2.08, .95], [.22, 2.08, .95], [.52, 1.78, .9], [.44, 1.42, .8], [0, 1.3, .7]]), this.ink);
      this.brush(c, P([[-.34, 1.47, .8], [0, 1.4, .75], [.34, 1.47, .8]]), 2.6, this.tone(COLOURS.coral), .8, .8);
    }
    if (hair === 'locs') for (const s of [-1, 1]) for (const [u, v, end, out] of [[.45, 1.22, -.95, 1.62], [.6, 1.16, -1.3, 1.44], [.76, 1.04, -1.12, 1.26], [.9, .84, -1.38, 1.09]]) {
      c.beginPath(); trace(c, P([[s * u, v, .6], [s * (out - .1), .55, .8], [s * (out + .02), -.3, .9], [s * out, end, .9]])); this.stroke(c, 5.6);
    }
    if (hair === 'curls') this.curls(c, H);
  }

  curls(c, H) {                     // a round cloud of curls behind the head
    const { at } = H, n = 13, pts = [];
    for (let i = 0; i <= n; i++) { const a = mix(-.42, Math.PI + .42, i / n); pts.push([Math.cos(a) * 1.16, .46 + Math.sin(a) * 1.0]); }
    c.beginPath(); trace(c, pts.map(([u, v]) => at(u, v, .5)), true); this.fill(c, this.ink);
    for (const [i, [u, v]] of pts.entries()) { const [x, y] = at(u, v, .55); c.beginPath(); c.arc(x, y, H.S * (.125 + (i % 3) * .013), 0, TAU); this.fill(c, this.ink); }
  }

  frontHair(c, H) {
    const { at, o } = H, hair = this.look.hair, P = (l) => l.map((q) => at(...q)), L = o[15], R = o[3];
    const inner = this.tone(blend(COLOURS.ink, COLOURS.seam, .75));      // light catching the hair
    if (hair === 'none') return;
    if (hair === 'short') {
      const side = (q) => [mix(q[0], H.mid[0], .2), q[1] + H.S * .02];
      this.shape(c, [side(o[15]), ...P([[-1.02, .3, .22], [-1.05, .7, .35], [-.86, 1.14, .42], [-.36, 1.38, .45], [.36, 1.38, .45], [.86, 1.14, .42], [1.05, .7, .35], [1.02, .3, .22]]), side(o[3]), ...P([[.86, .52, .08], [.79, .73, .04], [.4, .81, 0], [0, .83, 0], [-.4, .81, 0], [-.79, .73, .04], [-.86, .52, .08]])], this.ink);
      return;
    }
    if (hair === 'curls') {
      const line = [[-.98, .45], [-.76, .76], [-.4, .86], [0, .9], [.4, .86], [.76, .76], [.98, .45]];
      this.shape(c, [L, ...P([[-1.06, .8, .4], [-.7, 1.24, .45], [0, 1.42, .5], [.7, 1.24, .45], [1.06, .8, .4]]), R, ...P(line.slice(1, -1).reverse().map((q) => [...q, .02]))], this.ink);
      for (const [u, v] of line) { const [x, y] = at(u, v + .07, .03); c.beginPath(); c.arc(x, y, H.S * .085, 0, TAU); this.fill(c, this.ink); }
      for (const [u, v] of [[-.5, 1.32], [.1, 1.5], [.62, 1.22], [-.95, .95], [-.14, 1.14]]) this.brush(c, P([[u - .1, v, .4], [u, v + .09, .4], [u + .1, v, .4]]), .9, inner);
      return;
    }
    if (hair === 'wrap') {
      const cloth = this.tone(COLOURS.coral), fold = this.tone('#a92a24');
      this.shape(c, [at(-.98, .42, .1), ...P([[-1.18, .85, .4], [-1.06, 1.45, .55], [-.36, 1.82, .6], [.5, 1.76, .6], [1.12, 1.34, .55], [1.18, .8, .4]]), at(.98, .42, .1), ...P([[.72, .72, .02], [0, .84, 0], [-.72, .72, .02]])], cloth);
      for (const l of [[[-1.0, .62, .1], [-.3, 1.0, .1], [.5, 1.4, .4], [.86, 1.55, .5]], [[-1.08, .95, .3], [-.5, 1.26, .3], [.1, 1.62, .5]], [[1.0, .62, .1], [.5, 1.0, .1], [.3, 1.14, .1]]]) this.brush(c, P(l), 1.1, fold);
      this.shape(c, P([[.05, 1.1, 0], [-.2, 1.36, 0], [.08, 1.5, 0], [.38, 1.34, 0], [.28, 1.08, 0]]), this.tone('#ff8a5c')); this.brush(c, P([[.02, 1.18, 0], [.1, 1.3, 0], [.28, 1.4, 0]]), 1, fold);
      return;
    }
    const top = P([[-1.07, .72, .4], [-.74, 1.22, .5], [0, 1.42, .55], [.74, 1.22, .5], [1.07, .72, .4]]);
    const line = hair === 'long' ? P([[.9, .5, .1], [.62, .82, .02], [.14, 1.06, 0], [-.42, .86, 0], [-.86, .5, .05]]) : P([[.82, .68, .05], [.4, .88, 0], [0, .93, 0], [-.4, .88, 0], [-.82, .68, .05]]);
    this.shape(c, [L, ...top, R, ...line], this.ink);
    const strands = hair === 'locs' ? [-.66, -.34, 0, .34, .66] : hair === 'bun' ? [-.5, 0, .5] : [];
    for (const u of strands) this.brush(c, P([[u, .96 - u * u * .3, 0], [u * .8, 1.14 - u * u * .2, .3], [u * .55, 1.32, .5]]), .9, inner);
    if (hair === 'long') this.brush(c, P([[.14, 1.08, 0], [.2, 1.24, .3], [.14, 1.4, .5]]), 1, inner);
  }

  // Small on the chest during a call. When it's all that gets through, it fills the night.
  heart(c, w, h, S, out) {
    const { heart, big } = this.fade, shown = Math.max(heart, big);
    if (!shown) return;
    const k = ease(big), spot = this.spot ?? [w / 2, h * .42];
    const x = mix(spot[0], w / 2, k), y = mix(spot[1], h * .4, k), size = mix(S * mix(.062, .13, this.near ?? 0), S * .5, k);
    // the push of one heartbeat: quick out, slower back, then still until the next real beat
    const t = this.beat, none = t === null || t === undefined, push = none ? 0 : t < 90 ? t / 90 : Math.max(0, 1 - (t - 90) / 330) ** 2;
    const known = heart > 0 ? ease(heart) : 0, coral = out(COLOURS.coral);
    const path = (s) => {
      c.save(); c.translate(x, y); c.scale(s, s);
      c.beginPath(); c.moveTo(0, .88);
      c.bezierCurveTo(-.22, .74, -1.04, .28, -1.02, -.32); c.bezierCurveTo(-1, -.92, -.22, -.98, 0, -.42);
      c.bezierCurveTo(.22, -.98, 1, -.92, 1.02, -.32); c.bezierCurveTo(1.04, .28, .22, .74, 0, .88); c.closePath(); c.restore();
    };
    const wide = Math.max(k, (this.near ?? 0) * .55);
    if (!none && t < 620 && known && wide > 0) for (const late of [0, 130]) {   // one ripple per beat that arrived, then nothing
      const r = (t - late) / 490; if (r <= 0 || r >= 1) continue;
      path(size * (1.1 + r * .75)); c.globalAlpha = (1 - r) ** 1.5 * .55 * wide * known; this.stroke(c, 1.6, coral);
    }
    if (this.photo?.ok && k < 1) { const r = size * 1.9; c.globalAlpha = ease(heart) * (1 - k); c.beginPath(); c.arc(x, y, r, 0, TAU); this.fill(c, this.scene().sky); }     // clear of the dots, so a beat is easy to see
    path(size * (1 + push * mix(.3, .13, k)));
    c.globalAlpha = ease(shown) * known; this.fill(c, coral);
    if (known < 1) { c.globalAlpha = ease(shown) * (1 - known); this.stroke(c, 1.5, out('#8e86b8')); }
    c.globalAlpha = 1;
  }
}

const ease = (x) => x * x * (3 - 2 * x);
const UPTURN = .016;                // part of the drawing style, always the same: a mouth at rest shouldn't look sad

function frame(points) {            // middle, height and tilt of the face
  const get = (i) => [points[i * 2], points[i * 2 + 1]], top = get(0), chin = get(9), l = get(14), r = get(4);
  const high = (i) => { const q = get(i), dx = top[0] - chin[0], dy = top[1] - chin[1]; return 2 * ((q[0] - chin[0]) * dx + (q[1] - chin[1]) * dy) / (dx * dx + dy * dy || 1) - 1; };
  const [a] = RANGE.browA, [b] = RANGE.browB;
  const slope = (i, j) => { const p = get(i), q = get(j); return Math.atan2(q[1] - p[1], q[0] - p[0]); }, lean = (slope(RANGE.outline[0] + 14, RANGE.outline[0] + 4) + slope(RANGE.eyeA[0], RANGE.eyeB[0])) / 2;
  return { lean, brow: Math.max(high(a + 2), high(b + 2)), x: (l[0] + r[0]) / 2, y: (top[1] + chin[1]) / 2, h: Math.hypot(top[0] - chin[0], top[1] - chin[1]) };
}

// A plain outline for calls that start on a network too weak to have sent a face yet.
function NEUTRAL() {
  const p = new Float32Array(COUNT * 2);
  for (let i = 0; i < 18; i++) { const a = (i / 18) * TAU; p[i * 2] = .667 + Math.sin(a) * .145; p[i * 2 + 1] = .42 - Math.cos(a) * .18; }
  for (const r of [RANGE.browA, RANGE.browB]) for (let i = r[0]; i < r[1]; i++) { p[i * 2] = .667; p[i * 2 + 1] = .32; }
  const [n] = RANGE.nose; p[(n + 2) * 2] = .667; p[(n + 2) * 2 + 1] = .44;
  return p;
}
