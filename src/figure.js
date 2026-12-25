// The picture of a person when video can't get through. It is made of dots, and drawn only from readings.
// RULE: no movement here comes from a clock. Same readings in, same picture out.
// The only timed changes are fades between levels and one ripple per heartbeat that arrived, and they finish.
//
// If the person allowed one small picture at the start of the call, the dots take their colours from it (see portrait.js).
// If not, they're painted small, with light and shade, from the face points. Then dots are laid out from the heart
// like seeds in a sunflower, and each one takes its size and colour from the painting under it.
// The dots follow the network. Face: thousands of small ones. Breathing: a few hundred big ones.
// Heartbeat: only the dot at the heart is left. When readings stop, the colour drains, the heart is an empty ring and nothing moves.
import { COUNT, RANGE, tilt } from './points.js';

export const COLOURS = { day: '#2338c4', dusk: '#1b2a86', night: '#101842', gone: '#1c2140', ink: '#0b1030', cloth: '#7d95ff', faint: '#93a0dc', heart: '#ff6a2b' };
export const SKIN = ['#7a4226', '#9c5a30', '#bd7a48', '#dba474', '#f2cbab'];
export const HAIR = ['short', 'curls', 'locs', 'bun', 'long', 'wrap', 'none'];

const TAU = Math.PI * 2, GOLDEN = Math.PI * (3 - Math.sqrt(5)), SPREAD = .56;       // SPREAD: how tightly the dots sit
const HAIRTONE = '#120d2c', DARK = '#120812', LIGHT = '#fff0da';
const mix = (a, b, k) => a + (b - a) * k;
const rgb = (q) => (q[0] === '#' ? [1, 3, 5].map((i) => parseInt(q.slice(i, i + 2), 16)) : q.match(/\d+/g).map(Number));
const blend = (a, b, k) => { const A = rgb(a), B = rgb(b); return `rgb(${A.map((v, i) => Math.round(mix(v, B[i], k))).join()})`; };
const clear = (q, a) => `rgba(${rgb(q).join()},${a})`;

// A phone that can't keep up gets fewer, slightly bigger dots. Everyone else always gets all of them. See pace.js.
let thin = false; export const fewer = (on) => { thin = on; };

// Where every dot sits, for a spacing of 1. The first one is the heart.
let seeds = new Float32Array(0);
function field(n) {
  if (seeds.length < n * 2) { const was = seeds.length / 2, s = new Float32Array(Math.ceil(n * 1.3) * 2); s.set(seeds); for (let i = was; i < s.length / 2; i++) { const r = SPREAD * Math.sqrt(i); s[i * 2] = r * Math.cos(i * GOLDEN); s[i * 2 + 1] = r * Math.sin(i * GOLDEN); } seeds = s; }
  return seeds;
}
// Every dot goes straight into the pixels. On a cheap phone that's many times faster than asking the canvas for thousands of circles.
let sheet = null, ink32 = null;
function blank(W, H) { if (!sheet || sheet.width !== W || sheet.height !== H) { sheet = new ImageData(W, H); ink32 = new Uint32Array(sheet.data.buffer); } else ink32.fill(0); return sheet; }
function dot(W, H, x, y, r, rgb, alpha) {
  const out = (r + .5) ** 2, inside = r > .5 ? (r - .5) ** 2 : 0, full = rgb | alpha << 24, y1 = Math.min(H - 1, Math.floor(y + r)), y0 = Math.max(0, Math.floor(y - r));
  for (let j = y0; j <= y1; j++) {
    const dy = j + .5 - y, room = out - dy * dy; if (room <= 0) continue; const half = Math.sqrt(room), x0 = Math.max(0, Math.floor(x - half)), x1 = Math.min(W - 1, Math.floor(x + half));
    for (let i = x0, at = j * W + x0; i <= x1; i++, at++) {
      const dx = i + .5 - x, d = dx * dx + dy * dy; if (d >= out) continue;
      if (d < inside) { ink32[at] = full; continue; }
      const a = (r + .5 - Math.sqrt(d)) * alpha * (r < .5 ? r * 2 : 1) | 0; if (a > ink32[at] >>> 24) ink32[at] = rgb | a << 24;       // soft edge
    }
  }
}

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
  home = null;                      // where the head usually sits, so the picture stays centred
  glide = 0; onFace = null; video = false;
  chest = 0;                        // 0 = breathed out, 1 = breathed in
  fade = { features: 0, body: 0, heart: 0, big: 0, dim: 0 };
  photo = null;                     // a Portrait: the real person's own picture. Without one, a drawing of them is used
  seat = null;                      // a page can give the figure its own place: (w, h) => ({ S, ox, oy })
  floor = [.84, 1.02];              // the shoulders thin out between these heights, so what's below stays readable
  bay = null;                       // { x, y }: the corner of the page's controls. The dots thin out before they reach it
  quiet = false;                    // for someone whose heartbeat can't be read at all: no heart on the chest, and a plain pale dot when only "they're there" gets through
  calm = false;                     // for people who ask for less motion: levels cross-fade and nothing ripples

  constructor(look = {}) { this.look = { hair: 'short', skin: 1, glasses: false, beard: false, ...look }; }

  // seen: what the receiver says is true right now. dt: ms since the last frame, used only for fades.
  update(seen, dt) {
    this.poster = false;
    if (seen.face) {
      this.points = seen.face;
      const f = frame(seen.face);
      const pull = this.home ? 1 - Math.exp(-dt / 4000) : 1;
      if (!this.home) { const from = this.photo?.lean; this.home = { x: f.x, y: f.y, h: f.h, brow: f.brow, lean: from !== undefined && Math.abs(from - f.lean) < .3 ? from : f.lean, since: 0 }; }
      // How they usually hold their head, or how the camera sits, isn't a lean. It's learned in seconds, then very slowly.
      this.home.since += dt; this.home.lean = mix(this.home.lean, f.lean, 1 - Math.exp(-dt / (this.home.since < 4000 ? 2500 : 20000)));
      for (const k of ['x', 'y', 'h', 'brow']) this.home[k] = mix(this.home[k], f[k], pull);
    }
    if (seen.breath !== null) this.chest += (seen.breath - this.chest) * (1 - Math.exp(-dt / 140));
    const lost = seen.level === 'away' || seen.level === 'silent' || seen.level === 'waiting';
    if (!lost) this.kept = seen.level;                            // when lost, the last picture stays, dimmed
    const level = lost ? this.kept : seen.level;
    const want = {
      features: level === 'face' ? 1 : 0,
      body: level === 'face' || level === 'breath' ? 1 : 0,
      heart: seen.heartKnown ? 1 : 0,
      big: level === 'pulse' ? 1 : 0,
      dim: lost ? 1 : seen.held ? .5 : 0,
    };
    for (const k in want) {
      const d = want[k] - this.fade[k], step = dt / 700;
      this.fade[k] = Math.abs(d) <= step ? want[k] : this.fade[k] + Math.sign(d) * step;
    }
    this.beat = seen.beat;
    this.glide = Math.max(0, Math.min(1, this.glide + (this.video ? dt : -dt) / 900));
  }

  middle(points) { return frame(points).x; }

  // Where the face sits and how tall it is on screen.
  settled(w, h) { return this.seat?.(w, h) ?? { S: Math.min(h * .43, w * .66), ox: w * .5, oy: h * .41 }; }
  // While real video is showing, the picture sits on the real face. When the video goes, it glides to its own place.
  anchor(w, h) {
    const a = this.settled(w, h), b = this.onFace, k = ease(this.glide); if (!b || !k) return a;
    return { S: mix(a.S, b.S, k), ox: mix(a.ox, b.ox, k), oy: mix(a.oy, b.oy, k) };
  }

  // Before a call: a plain shape, with no face and no heart, because nothing has been read yet.
  pose(awake = true) {
    this.poster = true; this.points = NEUTRAL(); this.home = null; this.chest = .3; this.beat = null;
    this.fade = { features: 0, body: 1, heart: 0, big: 0, dim: awake ? 0 : 1 };
  }

  // The colours of this moment. The page around the picture uses them too. The light follows the network.
  scene() {
    const { features, big, dim } = this.fade, f = this.poster ? 1 : ease(features);
    const sky = blend(blend(blend(COLOURS.dusk, COLOURS.day, f), COLOURS.night, ease(big)), COLOURS.gone, ease(dim) * .92);
    return { sky };
  }

  draw(c, w, h) {
    const { features, big, dim, body } = this.fade, f = ease(features), k = ease(big), d = ease(dim), beat = this.beat;
    // the push of one heartbeat: quick out, slower back, then still until the next real beat
    const t = beat === null || beat === undefined ? null : beat, push = t === null ? 0 : t < 90 ? t / 90 : Math.max(0, 1 - (t - 90) / 330) ** 2;
    const { S } = this.anchor(w, h), ripple = t !== null && t < 720 && !this.calm && d < .4 && k < .5 ? t : null;
    // Nothing new arrived and nothing is fading: the picture is already right.
    const now = [w, h, this.points?.[0], this.points?.[37], this.points?.[150], this.chest.toFixed(3), this.home?.lean.toFixed(3), f, k, d, body, this.fade.heart, push, ripple, t !== null && t < 1100 && !this.calm ? t : -1, S, this.glide, thin, this.photo?.id ?? JSON.stringify(this.look)].join();
    if (now === this.drawn) return; this.drawn = now;
    c.clearRect(0, 0, w, h);
    if (!this.points && body > 0) this.points = NEUTRAL();
    const fine = Math.max(1.7, S / Math.min(this.photo?.across ?? 66, thin ? 44 : 66)), coarse = this.calm ? 3.4 : mix(3.4, 1, f), pitch = (this.calm && f > 0 ? fine : fine * coarse) * (this.calm ? 1 : 9 ** k);
    const shown = ease(body) * (1 - k) ** (this.calm ? 1 : 3);
    if (this.points) { const H = this.place(w, h, S), chest = this.trunk(H); this.spot = [chest.x + S * .27 * chest.wide, Math.min(chest.sy + S * .2, this.photo?.k ? this.photo.floor - S * .16 : Infinity)]; if (shown > 0) this.dots(c, w, h, S, H, { fine, pitch, shown, f, d, ripple }); }
    this.heart(c, w, h, S, { fine, f, k, d, push });
  }

  dots(c, w, h, S, H, { fine, pitch, shown, f, d, ripple }) {
    const photo = this.photo; if (photo) photo.pose(H, this.trunk(H), f, pitch);
    const res = 1 / (Math.min(pitch, fine * 4) * .6), s = this.small ??= document.createElement('canvas'), W = Math.ceil(w * res), T = Math.ceil(h * res);
    let px = null; if (!photo) { if (s.width !== W || s.height !== T) { s.width = W; s.height = T; }
    const x = s.getContext('2d', { willReadFrequently: true }); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, W, T); x.setTransform(res, 0, 0, res, 0, 0);
    this.paint(x, H, w, h, f);
    px = x.getImageData(0, 0, W, T).data; }
    const [hx, hy] = this.spot, [from, to] = this.floor.map((q) => q * h);
    // Only the part of the screen the person can reach is worked on.
    const scale = c.getTransform().a, x0 = Math.max(0, H.ox - S * 1.45), x1 = Math.min(w, H.ox + S * 1.45), y0 = Math.max(0, H.oy - S * 1.4), y1 = Math.min(h, to), bw = Math.ceil((x1 - x0) * scale), bh = Math.ceil((y1 - y0) * scale); if (bw < 1 || bh < 1) return;
    const left = Math.round(x0 * scale), up0 = Math.round(y0 * scale), page = blank(bw, bh), far = Math.hypot(Math.max(hx - x0, x1 - hx), Math.max(hy - y0, y1 - hy)) / (pitch * SPREAD), n = Math.min(90000, far * far | 0), at = field(n);
    const { bay } = this, [r, g, b] = rgb(COLOURS.faint), wave = ripple === null ? 0 : ripple / 720 * S * 1.5, power = ripple === null ? 0 : (1 - ripple / 720) * .5, band = S * .13, drain = Math.min(1, d * 1.1), alpha = shown * 255 | 0;
    for (let i = 1; i < n; i++) {
      const X = hx + at[i * 2] * pitch, Y = hy + at[i * 2 + 1] * pitch; if (X < x0 - pitch || Y < y0 - pitch || X > x1 + pitch || Y > y1) continue;
      let R, G, B, a; if (photo) { photo.at(X, Y); [R, G, B, a] = photo.out; if (a < .5) continue; a = 1; }
      else { const j = (Math.min(T - 1, Math.max(0, Y * res | 0)) * W + Math.min(W - 1, Math.max(0, X * res | 0))) * 4; a = px[j + 3] / 255; if (a < .12) continue; R = px[j]; G = px[j + 1]; B = px[j + 2]; }
      const v = Math.max(R, G, B) / 255;
      // The page is a middle tone: light is told with bright dots, and hair, brows and shade with dark ones.
      const bright = Math.max(0, Math.min(1, (v - .3) / .16)), up = mix(1, .92 / Math.max(.3, v), .42 * bright);
      let size = pitch * SPREAD * mix(.94 - v * .8, v ** .55, bright) * Math.min(1, a * 1.4); R *= up; G *= up; B *= up;
      if (photo) size = pitch * SPREAD * mix(.82, 1, v) * photo.edge;
      else if (R > B * 1.12) size = Math.max(size, pitch * SPREAD * .84);              // skin in half shade: bigger dots, so the page's blue doesn't show through as a bruise
      if (Y > from) size *= Math.max(0, 1 - (Y - from) / (to - from));
      if (bay) size *= Math.min(1, Math.hypot(Math.max(0, bay.x - X), Math.max(0, bay.y - Y)) / (S * .34));
      if (wave) { const off = Math.abs(Math.hypot(X - hx, Y - hy) - wave); if (off < band) size *= 1 + power * (1 - off / band); }
      if (drain) { const k = drain * bright; size *= mix(1, .58, drain); R = mix(R, r, k); G = mix(G, g, k); B = mix(B, b, k); }
      if (size > .2) dot(bw, bh, X * scale - left, Y * scale - up0, size * scale, Math.min(255, B) << 16 | Math.min(255, G) << 8 | Math.min(255, R), alpha);
    }
    c.putImageData(page, left, up0);
  }

  // The dot at the heart. Small on the chest during a call; when it's all that gets through, it fills the screen.
  // Full: a heartbeat is being read. An empty ring: it isn't.
  heart(c, w, h, S, { fine, f, k, d, push }) {
    const { heart, big, body } = this.fade; if (this.poster || (!big && !body)) return;
    const spot = this.spot ?? [w / 2, h * .41], home = this.settled(w, h), x = mix(spot[0], home.ox, k), y = mix(spot[1], home.hy ?? home.oy, k);
    const small = Math.max(3.5, mix(S * .085, S * .05, f)), size = mix(small, Math.min(S * .43, w * .29), k) * (1 + push * mix(.45, .12, k)), known = ease(heart) * (1 - d);
    c.globalAlpha = this.quiet ? k : Math.max(ease(body), k);
    // A heartbeat that arrived ripples through it like a tap on a drop of water, then it settles. With no new beat it's perfectly still.
    const t = this.beat, live = t !== null && t !== undefined && t < 1100 && !this.calm && known > 0, w8 = live ? Math.sin(t / 95) * Math.exp(-t / 300) * mix(.05, .03, k) : 0, w3 = live ? Math.sin(t / 70 + 1) * Math.exp(-t / 260) * mix(.03, .018, k) : 0;
    const drop = (r) => { c.beginPath(); if (!live) return c.arc(x, y, r, 0, TAU); for (let i = 0; i <= 48; i++) { const a = i / 48 * TAU, q = r * (1 + w8 * Math.cos(2 * a) + w3 * Math.cos(3 * a + .6)); c[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * q, y + Math.sin(a) * q); } c.closePath(); };
    if (this.quiet && d < 1) { drop(size); c.fillStyle = blend(COLOURS.cloth, this.scene().sky, d); c.fill(); return void (c.globalAlpha = 1); }
    if (k < 1 && f > 0) { drop(size + fine * .9); c.fillStyle = this.scene().sky; c.fill(); }
    if (known < 1) { const line = Math.max(1.2, size * .07); c.beginPath(); c.arc(x, y, size - line / 2, 0, TAU); c.strokeStyle = COLOURS.faint; c.lineWidth = line; if (k < 1) { c.fillStyle = this.scene().sky; c.fill(); } c.stroke(); }
    if (known > 0) {
      c.save(); c.globalAlpha *= known; drop(size); const body = c.createRadialGradient(x - size * .25, y - size * .35, size * .1, x, y, size * 1.05); body.addColorStop(0, '#ff8a4a'); body.addColorStop(.55, COLOURS.heart); body.addColorStop(.86, '#f04f14'); body.addColorStop(1, '#ff7a3a'); c.fillStyle = body; c.fill(); c.clip();
      if (size > 7) {               // light passing through: it gathers at the bottom edge, and the window it came from shows at the top
        const pool = c.createRadialGradient(x + size * .22, y + size * .72, 0, x + size * .22, y + size * .72, size * .75); pool.addColorStop(0, 'rgba(255,196,130,.75)'); pool.addColorStop(1, 'rgba(255,196,130,0)'); c.fillStyle = pool; c.fillRect(x - size * 1.2, y - size * 1.2, size * 2.4, size * 2.4);
        c.translate(x - size * .36 + w8 * size * 2, y - size * .5); c.rotate(-.62); const g = c.createLinearGradient(0, -size * .2, 0, size * .2); g.addColorStop(0, 'rgba(255,255,255,.92)'); g.addColorStop(1, 'rgba(255,255,255,.08)'); c.fillStyle = g; c.beginPath(); c.ellipse(0, 0, size * .34, size * .15, 0, 0, TAU); c.fill();
      }
      c.restore();
    }
    c.globalAlpha = 1;
  }

  // Turns camera points into screen points, and works out which way the head is facing.
  place(w, h, S) {
    const base = this.home ?? frame(this.points), k = S / base.h, breath = ease(this.chest);
    const { ox, oy } = this.anchor(w, h), level = -(this.home?.lean ?? 0) * (1 - ease(this.glide)), lc = Math.cos(level) * k, ls = Math.sin(level) * k;      // over real video it stays on the real face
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

  // Shoulders and chest. A breath lifts and widens them.
  trunk(H) {
    const { S, breath: b, ox, oy } = H, grow = mix(1.4, 1, ease(this.fade.features)), lift = b * S * .085 * grow, wide = 1 + b * .06 * grow;
    return { x: mix(ox, H.mid[0], .8), ny: oy + S * .665 - lift * .45, sy: oy + S * .88 - lift, side: S * .84 * wide, nw: S * .2, wide };
  }

  // ---- The painting. Light comes from the upper left. It's only ever seen through the dots.
  paint(c, H, w, h, f) {
    const { S, at, o, lean, chin } = H, skin = SKIN[this.look.skin] ?? SKIN[1];
    this.lw = Math.max(2, S * .019); c.lineCap = c.lineJoin = 'round';
    this.skin = skin; this.lit = blend(skin, '#ffe0bd', .45); this.deep = blend(skin, DARK, .7); this.ink = HAIRTONE; this.sheen = '#7f86ff';
    const glow = (x, y, r, colour, a, flat = 1, turn = lean) => { c.save(); c.translate(x, y); c.rotate(turn); c.scale(1, flat); const g = c.createRadialGradient(0, 0, 0, 0, 0, r); g.addColorStop(0, clear(colour, a)); g.addColorStop(.5, clear(colour, a * .55)); g.addColorStop(1, clear(colour, 0)); c.fillStyle = g; c.fillRect(-r, -r, 2 * r, 2 * r); c.restore(); };
    this.backHair(c, H);
    this.neck(c, H, f, glow); this.torso(c, H, h, glow);
    this.head(c, H, f, glow);
    this.frontHair(c, H, glow);
    if (f > 0) { c.globalAlpha = f; this.brows(c, H); c.globalAlpha = 1; }
    if (this.look.glasses && f > 0) { c.globalAlpha = f; this.glasses(c, H); c.globalAlpha = 1; }
  }
  fill(c, colour) { c.fillStyle = colour; c.fill(); }
  shape(c, points, colour) { c.beginPath(); trace(c, points, true); this.fill(c, colour); }
  line(c, points, width, colour) { c.beginPath(); trace(c, points); c.lineWidth = width; c.strokeStyle = colour; c.stroke(); }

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

  neck(c, H, f, glow) {
    const { S, oy, chin } = H, { x } = this.trunk(H), jaw = (H.mid[0] + x) / 2, w = S * .19, y = oy + S * .86;
    c.save(); c.beginPath(); trace(c, [[jaw - w, oy + S * .2], [x - w, oy + S * .52], [x - w * 1.6, y], [x + w * 1.6, y], [x + w, oy + S * .52], [jaw + w, oy + S * .2]], true);
    this.fill(c, blend(this.skin, this.deep, .25)); c.clip();
    glow(x - S * .13, oy + S * .68, S * .2, this.lit, .7, 1.2); glow(x + S * .2, oy + S * .6, S * .22, DARK, .7, 1.6);
    glow(chin[0] + S * .06, chin[1], S * .34, DARK, mix(.6, 1, f), .62); c.restore();        // the shade under the chin
  }

  torso(c, H, h, glow) {
    const { S, breath: b } = H, { x, ny, sy, side, nw, wide } = this.trunk(H), cloth = COLOURS.cloth;
    const L = [[x - nw * 1.3, ny + S * .004], [x - nw * 1.62, ny + S * .006], [x - S * .5 * wide, sy - S * .075], [x - side * .92, sy + S * .06], [x - side * 1.08, sy + S * .42], [x - side * 1.16, sy + S], [x - side * 1.2, h + 80]];
    const R = L.map(([px, py]) => [2 * x - px, py]).reverse(), collar = [[x + nw * 1.3, ny + S * .004], [x + nw * .98, ny + S * .12], [x, ny + S * .178], [x - nw * .98, ny + S * .12], [x - nw * 1.3, ny + S * .004]];
    c.save(); c.beginPath(); trace(c, L); c.lineTo(...R[0]); trace(c, R, false, false); trace(c, collar, false, false); c.closePath();
    const g = c.createLinearGradient(x - side, sy, x + side, sy + S * .5); g.addColorStop(0, cloth); g.addColorStop(.5, blend(cloth, '#000000', .42)); g.addColorStop(1, blend(cloth, '#000000', .8)); this.fill(c, g); c.clip();
    glow(x - S * .5, sy + S * .1, S * .5, '#e4e9ff', .5 + b * .3, .6, 0); glow(x - S * .18, sy + S * .42, S * .36, '#e4e9ff', .12 + b * .45, 1, 0);       // a full chest catches more light
    glow(x + S * .02, sy + S * .5, S * .14, '#000000', .3, 2.4, 0); glow(x + S * .62, sy - S * .02, S * .24, '#e4e9ff', .35, .5, .3); c.restore();
    this.line(c, collar.map(([px, py]) => [mix(x, px, 1.13), py + S * .026]), S * .02, '#cdd6ff');
  }

  head(c, H, f, glow) {
    const { at, o, S, part, turn, chin } = H, { skin, lit, deep } = this, put = (u, v, r, colour, a, flat = 1) => glow(...at(u, v), S * r, colour, a, flat);
    for (const s of [-1, 1]) {       // ears tuck behind as the head turns
      const inside = (q) => [mix(q[0], H.mid[0], .3), mix(q[1], H.mid[1], .1)], [hi, lo] = s > 0 ? [o[3], o[5]] : [o[15], o[13]], near = s < 0;
      this.shape(c, [inside(hi), ...[[1.07, .27, .6], [1.12, .1, .62], [1.05, -.1, .58], [.95, -.15, .5]].map(([u, v, d]) => at(s * u, v, d)), inside(lo)], near ? blend(skin, lit, .25) : blend(skin, deep, .55));
      this.line(c, [[1.0, .18, .55], [1.06, .14, .58], [1.03, 0, .56]].map(([u, v, d]) => at(s * u, v, d)), S * .016, deep);
    }
    const jaw = o.slice(3, 16), crown = [[-.86, .84, .25], [-.5, 1.12, .4], [0, 1.2, .45], [.5, 1.12, .4], [.86, .84, .25]].map((q) => at(...q));
    c.save(); c.beginPath(); trace(c, [...jaw, ...crown], true);
    const g = c.createLinearGradient(...at(-1, .45), ...at(1, -.15)); g.addColorStop(0, blend(skin, lit, .75)); g.addColorStop(.36, blend(skin, lit, .3)); g.addColorStop(.72, blend(skin, deep, .35)); g.addColorStop(1, blend(skin, deep, .82)); this.fill(c, g); c.clip();
    put(-.24, .62, .3, LIGHT, .5, .6); put(-.5, -.14, .19, LIGHT, .4 + .2 * f, .75); put(.5, -.12, .16, lit, .5, .75);        // forehead and cheekbones
    if (this.look.beard) this.beard(c, H, f, glow);
    if (f > 0) {
      c.globalAlpha = f;
      const nose = part('nose'), [bridge, , tip, under] = nose, eyes = ['eyeA', 'eyeB'].map(part), mid = (e) => [(e[0][0] + e[4][0]) / 2, (e[0][1] + e[4][1]) / 2], lips = part('lipsOut');
      eyes.forEach((e, i) => { const [x, y] = mid(e); glow(x + S * (i ? -.03 : .03), y - S * .035, S * .13, deep, i ? .8 : .62, .55); glow(x, y + S * .075, S * .1, lit, i ? .25 : .5, .4); });      // sockets, and the skin below them
      this.shape(c, [bridge, nose[1], tip, nose[5], [mix(bridge[0], eyes[1][4][0], .8), bridge[1] + S * .03]], clear(deep, .3));                      // the far side of the nose
      this.line(c, [bridge, nose[1], tip].map(([x, y]) => [x - S * .012, y]), S * .03, clear(LIGHT, .42)); glow(tip[0] - S * .012, tip[1], S * .055, LIGHT, .85);
      glow(under[0], under[1] + S * .022, S * .11, deep, .95, .36); for (const i of [4, 5]) glow(mix(nose[i][0], under[0], .4), under[1] + S * .002, S * .03, DARK, 1, .75);
      glow(lips[9][0], lips[9][1] + S * .03, S * .1, deep, .8, .4); if (!this.look.beard) glow(chin[0] - S * .03, chin[1] - S * .07, S * .1, lit, .7, .7);
      for (const [i, s] of [[0, -1], [6, 1]]) glow(lips[i][0] + s * S * .03, lips[i][1] - S * .02, S * .055, deep, .6, 1.4);
      this.mouth(c, lips, part('lipsIn'), S);
      eyes.forEach((e, i) => this.eye(c, e, part('iris')[i], S, i));
      c.globalAlpha = 1;
    }
    c.restore();
  }

  beard(c, H, f, glow) {
    const { o, part, S, at, chin, mid } = H, out = part('lipsOut'), nose = part('nose')[3], up = [mix(nose[0], out[3][0], .5), mix(nose[1], out[3][1], .5)], cheek = (s, u, v) => at(s * u, v, .1);
    c.save(); c.beginPath(); trace(c, [...o.slice(4, 15).map(([x, y]) => [mix(mid[0], x, 1.05), mix(mid[1], y, 1.05)]), cheek(-1, .95, 0), cheek(-1, .8, -.34), [out[0][0] - S * .035, out[0][1] - S * .03], [out[1][0], mix(out[1][1], up[1], .8)], up, [out[5][0], mix(out[5][1], up[1], .8)], [out[6][0] + S * .035, out[6][1] - S * .03], cheek(1, .8, -.34), cheek(1, .95, 0)], true);
    this.fill(c, blend(this.skin, HAIRTONE, mix(.5, .86, f))); c.clip();
    glow(...at(-.7, -.6), S * .13, this.sheen, .34, 1.5, .5); glow(chin[0] - S * .1, chin[1] - S * .05, S * .13, this.sheen, .34, .5); c.restore();
  }

  brows(c, { S, part }) { for (const n of ['browA', 'browB']) this.brush(c, part(n).map(([x, y]) => [x, y - S * .014]), 2.3, DARK, .3, .8); }

  eye(c, e, iris, S, far) {
    const mx = (e[0][0] + e[4][0]) / 2, my = (e[0][1] + e[4][1]) / 2;
    // Drawn taller than life, and more so when a laugh narrows them, so eyes that are open still look open. Shut eyes stay shut.
    const slit = (Math.hypot(e[1][0] - e[7][0], e[1][1] - e[7][1]) + Math.hypot(e[2][0] - e[6][0], e[2][1] - e[6][1]) + Math.hypot(e[3][0] - e[5][0], e[3][1] - e[5][1])) / 3 / (Math.hypot(e[4][0] - e[0][0], e[4][1] - e[0][1]) || 1);
    const tall = 1.55 + .95 * Math.max(0, Math.min(1, (slit - .08) / .05)) * Math.max(0, Math.min(1, (.3 - slit) / .14));
    e = e.map(([x, y]) => [mx + (x - mx) * 1.32, my + (y - my) * tall]);
    const [a, u1, u2, u3, b, l1, l2, l3] = e, width = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const gap = (Math.hypot(u1[0] - l3[0], u1[1] - l3[1]) + Math.hypot(u2[0] - l2[0], u2[1] - l2[1]) + Math.hypot(u3[0] - l1[0], u3[1] - l1[1])) / 3, open = Math.max(0, Math.min(1, (gap / width - .09) / .2));
    if (open > .06) {
      c.save(); c.beginPath(); trace(c, [a, u1, u2, u3, b, l1, l2, l3], true); this.fill(c, far ? '#dcd6ea' : '#ffffff'); c.clip();
      const r = S * .037, x = mx + (iris[0] - mx) * 1.15, y = my + (iris[1] - my) * 1.1 - S * .004; c.beginPath(); c.arc(x, y, r, 0, TAU); this.fill(c, '#07030a'); c.restore();
      this.line(c, [a, u1, u2, u3, b], S * .019, '#07030a');
    } else this.line(c, [a, l3, l2, l1, b], S * .022, '#07030a');
    this.line(c, [a, u1, u2, u3, b].map(([x, y]) => [x, y - S * .034]), S * .016, clear(this.lit, far ? .4 : .75));       // light on the lid
  }

  mouth(c, out, inn, S) {
    const [, u1, u2, u3, u4, u5, , l1, l2, l3, l4, l5] = inn, A = out[0], B = out[6], open = Math.hypot(u3[0] - l3[0], u3[1] - l3[1]) / S, lip = blend(this.skin, '#d23f52', .42);
    this.shape(c, out, blend(lip, DARK, .12)); this.line(c, [out[8], out[9], out[10]].map(([x, y]) => [x - S * .008, y - S * .018]), S * .024, blend(lip, '#ffe3d6', .55));
    if (open <= .036) return this.line(c, [A, u2, u3, u4, B], S * .015, '#07030a');
    const top = [A, u1, u2, u3, u4, u5, B]; c.save(); c.beginPath(); trace(c, [...top, l1, l2, l3, l4, l5], true); this.fill(c, '#07030a'); c.clip();
    if (open > .09) { c.beginPath(); c.ellipse(l3[0], l3[1] + S * .01, S * .075, S * .04, 0, 0, TAU); this.fill(c, '#a8434f'); }       // tongue
    c.beginPath(); trace(c, top); trace(c, [u5, u4, u3, u2, u1].map(([x, y]) => [x, y + S * Math.min(.05, open * .6)]), false, false); c.closePath(); this.fill(c, clear('#ffffff', Math.min(1, (open - .03) / .025))); c.restore();
  }

  glasses(c, H) {
    const { part, S, at } = H, r = S * .145, mids = ['eyeA', 'eyeB'].map((n) => { const e = part(n); return [(e[0][0] + e[4][0]) / 2, (e[0][1] + e[4][1]) / 2 + S * .012]; });
    const [m, n] = mids, l = Math.hypot(n[0] - m[0], n[1] - m[1]) || 1, ux = (n[0] - m[0]) / l, uy = (n[1] - m[1]) / l;
    for (const [width, colour] of [[S * .05, DARK], [S * .02, '#eef1ff']]) {      // light frames, with a dark edge so they stand off the skin
      c.beginPath(); for (const [x, y] of mids) { c.moveTo(x + r, y); c.arc(x, y, r, 0, TAU); }
      trace(c, [[m[0] + ux * r, m[1] + uy * r], [(m[0] + n[0]) / 2, (m[1] + n[1]) / 2 - S * .02], [n[0] - ux * r, n[1] - uy * r]]); trace(c, [[m[0] - ux * r, m[1] - uy * r], at(-1, .2, .45)]); trace(c, [[n[0] + ux * r, n[1] + uy * r], at(1, .2, .45)]);
      c.lineWidth = width; c.strokeStyle = colour; c.stroke();
    }
  }

  backHair(c, H) {
    const { at, S } = H, hair = this.look.hair, P = (l) => l.map((q) => at(...q));
    if (hair === 'long') {
      this.shape(c, P([[-.6, 1.14, .4], [-1.12, .75, .7], [-1.24, 0, .9], [-1.28, -.7, 1], [-1.34, -1.35, 1], [-.95, -1.62, 1], [0, -1.4, 1], [.95, -1.62, 1], [1.34, -1.35, 1], [1.28, -.7, 1], [1.24, 0, .9], [1.12, .75, .7], [.6, 1.14, .4]]), this.ink);
      for (const [u, a] of [[-1.16, .9], [-1.02, .6], [1.14, .45]]) this.line(c, P([[u * .92, .5, .8], [u, -.2, .9], [u * 1.03, -.8, 1], [u, -1.4, 1]]), S * .024, clear(this.sheen, a));
    }
    if (hair === 'bun') {
      this.shape(c, P([[-.42, 1.32, .8], [-.5, 1.66, .9], [-.2, 1.94, .95], [.2, 1.94, .95], [.5, 1.66, .9], [.42, 1.32, .8], [0, 1.2, .7]]), this.ink);
      this.line(c, P([[-.4, 1.5, .85], [-.36, 1.74, .9], [-.12, 1.86, .95], [.14, 1.84, .95]]), S * .03, this.sheen); this.line(c, P([[-.34, 1.36, .8], [0, 1.3, .75], [.34, 1.36, .8]]), S * .05, COLOURS.heart);
    }
    if (hair === 'locs') for (const s of [1, -1]) for (const [u, v, end, out] of [[.45, 1.15, -.95, 1.62], [.6, 1.1, -1.3, 1.44], [.76, 1.0, -1.12, 1.26], [.9, .8, -1.38, 1.09]]) {
      const p = P([[s * u, v, .6], [s * (out - .12), .55, .8], [s * (out - .02), -.3, .9], [s * (out - .04), end, .9]]);
      this.line(c, p, S * .1, DARK); this.line(c, p, S * .076, this.ink); this.line(c, p.map(([x, y]) => [x - S * .016, y]), S * .018, clear(this.sheen, s < 0 ? .95 : .5));
    }
    if (hair === 'curls') {
      const pts = Array.from({ length: 14 }, (_, i) => { const a = mix(-.42, Math.PI + .42, i / 13); return [Math.cos(a) * 1.12, .44 + Math.sin(a) * .94]; });
      this.shape(c, pts.map(([u, v]) => at(u, v, .5)), this.ink);
      for (const [i, [u, v]] of pts.entries()) this.curl(c, at(u, v, .55), S * (.125 + (i % 3) * .013), u < .3 ? .8 : .35);
    }
  }
  curl(c, [x, y], r, a) { c.beginPath(); c.arc(x, y, r, 0, TAU); this.fill(c, this.ink); c.beginPath(); c.arc(x, y, r * .72, Math.PI * .95, Math.PI * 1.65); c.lineWidth = r * .26; c.strokeStyle = clear(this.sheen, a * .8); c.stroke(); }

  frontHair(c, H, glow) {
    const { at, o, S, mid } = H, hair = this.look.hair, P = (l) => l.map((q) => at(...q)), L = o[15], R = o[3], { sheen } = this;
    const rim = (l, a = .95) => this.line(c, P(l), S * .02, clear(sheen, a));                // light catching the edge, on the lit side only
    const crown = (points, colour, lights) => { c.save(); c.beginPath(); trace(c, points, true); this.fill(c, colour); c.clip(); lights(); c.restore(); };
    if (hair === 'none') return glow(...at(-.3, .9, .2), S * .2, LIGHT, .45, .6);
    if (hair === 'short') {
      const side = (q) => [mix(q[0], mid[0], .2), q[1] + S * .02];
      crown([side(o[15]), ...P([[-1.0, .3, .22], [-1.02, .68, .35], [-.84, 1.07, .42], [-.36, 1.28, .45], [.36, 1.28, .45], [.84, 1.07, .42], [1.02, .68, .35], [1.0, .3, .22]]), side(o[3]), ...P([[.86, .5, .08], [.79, .73, .04], [.4, .81, 0], [0, .83, 0], [-.4, .81, 0], [-.79, .73, .04], [-.86, .5, .08]])], this.ink, () => { glow(...at(-.42, 1.1, .4), S * .2, sheen, .42, .5); });
      return rim([[-.99, .45, .24], [-1.0, .7, .35], [-.83, 1.05, .42], [-.36, 1.26, .45], [.1, 1.27, .45]]);
    }
    if (hair === 'curls') {
      const line = [[-.98, .45], [-.76, .74], [-.4, .84], [0, .88], [.4, .84], [.76, .74], [.98, .45]];
      this.shape(c, [L, ...P([[-1.06, .8, .4], [-.7, 1.2, .45], [0, 1.36, .5], [.7, 1.2, .45], [1.06, .8, .4]]), R, ...P(line.slice(1, -1).reverse().map((q) => [...q, .02]))], this.ink);
      for (const [u, v, d] of [[-.5, 1.24, .4], [.05, 1.32, .4], [.6, 1.18, .4], [-.92, .95, .4], [-.25, 1.08, .3], [.32, 1.06, .3], [.9, .9, .4], ...line.map(([p, q]) => [p, q + .07, .03])]) this.curl(c, at(u, v, d), S * .088, u < .2 ? .85 : .4);
      return;
    }
    if (hair === 'wrap') {
      const cloth = '#ff5f7e', fold = '#7a1436';
      crown([at(-.98, .42, .1), ...P([[-1.14, .85, .4], [-1.02, 1.38, .55], [-.36, 1.7, .6], [.5, 1.64, .6], [1.08, 1.26, .55], [1.14, .8, .4]]), at(.98, .42, .1), ...P([[.72, .72, .02], [0, .82, 0], [-.72, .72, .02]])], cloth, () => { glow(...at(-.5, 1.2, .4), S * .36, '#fff1f0', .6, .7); glow(...at(.95, 1.0, .4), S * .4, '#3d0718', .8, 1.2); });
      for (const l of [[[-1.0, .62, .1], [-.3, 1.0, .1], [.5, 1.34, .4], [.86, 1.48, .5]], [[-1.06, .95, .3], [-.5, 1.2, .3], [.1, 1.54, .5]], [[1.0, .62, .1], [.5, 1.0, .1], [.3, 1.14, .1]]]) this.line(c, P(l), S * .02, fold);
      this.shape(c, P([[.05, 1.1, 0], [-.2, 1.34, 0], [.08, 1.48, 0], [.38, 1.32, 0], [.28, 1.08, 0]]), '#ffb3ae'); this.line(c, P([[.02, 1.18, 0], [.1, 1.3, 0], [.28, 1.4, 0]]), S * .018, fold); return;
    }
    const top = P([[-1.03, .72, .4], [-.72, 1.14, .5], [0, 1.32, .55], [.72, 1.14, .5], [1.03, .72, .4]]);
    const line = hair === 'long' ? P([[.9, .5, .1], [.62, .82, .02], [.14, 1.0, 0], [-.42, .84, 0], [-.86, .5, .05]]) : P([[.82, .68, .05], [.4, .86, 0], [0, .9, 0], [-.4, .86, 0], [-.82, .68, .05]]);
    crown([L, ...top, R, ...line], this.ink, () => { glow(...at(-.45, 1.1, .4), S * .2, sheen, .42, .5); });
    const strands = hair === 'locs' ? [-.66, -.34, 0, .34, .66] : hair === 'bun' ? [-.6, -.3, 0, .3, .6] : [];
    for (const u of strands) this.line(c, P([[u, .94 - u * u * .3, 0], [u * .8, 1.08 - u * u * .2, .3], [u * .55, 1.24, .5]]), S * .016, clear(sheen, u < .3 ? .7 : .4));
    if (hair === 'long') this.line(c, P([[.14, 1.02, 0], [.2, 1.16, .3], [.14, 1.3, .5]]), S * .016, clear(sheen, .7));
    rim([[-1.02, .7, .4], [-.71, 1.12, .5], [-.2, 1.29, .54]]);
  }
}

const ease = (x) => x * x * (3 - 2 * x);

function frame(points) {            // middle, height and tilt of the face
  const get = (i) => [points[i * 2], points[i * 2 + 1]], top = get(0), chin = get(9), l = get(14), r = get(4);
  const high = (i) => { const q = get(i), dx = top[0] - chin[0], dy = top[1] - chin[1]; return 2 * ((q[0] - chin[0]) * dx + (q[1] - chin[1]) * dy) / (dx * dx + dy * dy || 1) - 1; };
  const [a] = RANGE.browA, [b] = RANGE.browB;
  return { lean: tilt(points), brow: Math.max(high(a + 2), high(b + 2)), x: (l[0] + r[0]) / 2, y: (top[1] + chin[1]) / 2, h: Math.hypot(top[0] - chin[0], top[1] - chin[1]) };
}

// A plain outline for calls that start on a network too weak to have sent a face yet.
function NEUTRAL() {
  const p = new Float32Array(COUNT * 2);
  for (let i = 0; i < 18; i++) { const a = (i / 18) * TAU; p[i * 2] = .667 + Math.sin(a) * .145; p[i * 2 + 1] = .42 - Math.cos(a) * .18; }
  for (const r of [RANGE.browA, RANGE.browB]) for (let i = r[0]; i < r[1]; i++) { p[i * 2] = .667; p[i * 2 + 1] = .32; }
  const [n] = RANGE.nose; p[(n + 2) * 2] = .667; p[(n + 2) * 2 + 1] = .44;
  return p;
}
