// MADE-UP MOVEMENT. Nobody was filmed or measured for this.
// It stands in for the camera while the drawing is being built, and everything
// it produces is labelled "made up" on screen.
import { COUNT, RANGE } from '../src/points.js';
import { MODEL } from './face-model.js';

export const LENGTH = 60_000;

// One minute: talk, laugh, go quiet, talk, leave the chair, come back.
const TALK = [[600, 5200], [6000, 8200], [10200, 14600], [31500, 36200], [37200, 41000], [55200, 58600]];
const SMILE = [[4200, 6600, .5], [8300, 10600, 1], [14000, 16000, .45], [40200, 43500, .7], [54200, 60000, .75]];
const BROWS = [[1400, 1900, .8], [3300, 3700, .6], [7000, 7600, .9], [11800, 12300, .7], [33200, 33800, .9], [38600, 39100, .7], [54300, 55000, 1]];
const NODS = [[2300, 3500], [12600, 14000], [34400, 35800], [39400, 40400]];
const BLINKS = [900, 3900, 6900, 9900, 12900, 15800, 19200, 22900, 23250, 27100, 30600, 33900, 37000, 40700, 42900, 54600, 57400, 59000];
const AWAY = [43800, 53600];

const smooth = (x) => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
const inside = (t, [a, b], edge = 250) => smooth((t - a) / edge) * smooth((b - t) / edge);
const total = (t, list, edge) => Math.min(1, list.reduce((s, r) => s + inside(t, r, edge) * (r[2] ?? 1), 0));
const drift = (t, seed) => Math.sin(t / 1700 + seed) * .5 + Math.sin(t / 2900 + seed * 2.3) * .35 + Math.sin(t / 830 + seed * 4.1) * .15;

const at = (name, i) => RANGE[name][0] + i;
const LOWER = { [at('lipsOut', 7)]: .75, [at('lipsOut', 8)]: 1, [at('lipsOut', 9)]: 1, [at('lipsOut', 10)]: 1, [at('lipsOut', 11)]: .75,
  [at('lipsIn', 7)]: .8, [at('lipsIn', 8)]: 1, [at('lipsIn', 9)]: 1, [at('lipsIn', 10)]: 1, [at('lipsIn', 11)]: .8,
  [at('outline', 9)]: .95, [at('outline', 8)]: .9, [at('outline', 10)]: .9, [at('outline', 7)]: .65, [at('outline', 11)]: .65, [at('outline', 6)]: .3, [at('outline', 12)]: .3 };

export function isHere(t) { return t < AWAY[0] || t > AWAY[1]; }

export function faceAt(t) {
  const talk = total(t, TALK, 120), smile = Math.min(1, .16 + total(t, SMILE, 450)), brows = total(t, BROWS, 160);
  const beat = Math.sin(t / 58) * .5 + Math.sin(t / 91 + 1) * .35 + Math.sin(t / 37 + 2) * .25;
  const laugh = inside(t, [8500, 10200], 200) * (0.55 + .35 * Math.sin(t / 62));
  const jaw = Math.max(talk * Math.max(0, .42 + beat * .62), laugh);
  const round = talk * Math.max(0, Math.sin(t / 143 + .7)) * .8 * (1 - smile * .7);
  let blink = 0;
  for (const b of BLINKS) blink = Math.max(blink, smooth(1 - Math.abs(t - b) / 115) * 1.15);
  blink = Math.min(1, blink);
  const nod = NODS.reduce((s, r) => s + inside(t, r) * Math.sin((t - r[0]) / 118), 0);
  const calm = .35 + .65 * talk;
  const yaw = .17 * drift(t, 1) * calm + .05 * smile;
  const pitch = .07 * drift(t, 5) * calm + nod * .085 - laugh * .1;
  const roll = .06 * drift(t, 9) * calm + smile * .045;
  const leaving = smooth((t - (AWAY[0] - 700)) / 900) + smooth((AWAY[1] + 700 - t) / 900) * (t > AWAY[1] ? 1 : 0);

  const out = new Float32Array(COUNT * 2);
  const eyes = [['eyeA', -1], ['eyeB', 1]];
  for (let i = 0; i < COUNT; i++) {
    let [x, y, z] = MODEL[i];
    y -= (LOWER[i] ?? 0) * jaw * 1.9;
    const inLips = i >= RANGE.lipsOut[0] && i < RANGE.lipsIn[1];
    if (inLips) {
      const corner = Math.min(1, Math.abs(x) / 2.4), side = Math.sign(x);
      x += side * corner * (smile * .85 - round * .95 - jaw * .15);
      y += corner ** 2 * smile * .75 - (1 - corner) * smile * .12;
      z += round * .5;
    }
    if (i >= RANGE.browA[0] && i < RANGE.browB[1]) y += brows * .75 + smile * .08;
    for (const [name] of eyes) {
      const [a] = RANGE[name], k = i - a;
      if (k >= 1 && k <= 3) y += (MODEL[a + (k === 1 ? 7 : k === 2 ? 6 : 5)][1] - y) * Math.min(1, blink + smile * .22) + brows * .12;
      if (k >= 5 && k <= 7) y += smile * .14 * (1 - blink);
    }
    if (i >= RANGE.iris[0]) { x += .12 * drift(t, 3) * (1 - talk * .5); y += .05 * drift(t, 7); }
    // turn the head
    let X = x * Math.cos(yaw) + z * Math.sin(yaw), Z = -x * Math.sin(yaw) + z * Math.cos(yaw);
    let Y = y * Math.cos(pitch) + Z * Math.sin(pitch); Z = -y * Math.sin(pitch) + Z * Math.cos(pitch);
    const rx = X * Math.cos(roll) - Y * Math.sin(roll), ry = X * Math.sin(roll) + Y * Math.cos(roll);
    const p = 60 / (60 - Z);
    out[i * 2] = .667 + (rx * .0215) * p + .012 * drift(t, 12) * calm + leaving * .34;
    out[i * 2 + 1] = .42 - (ry * .0215) * p + .006 * drift(t, 15) * calm + leaving * .05;
  }
  return { points: out, talking: talk > .3 };
}

// Moves one particular face: how far the made-up face has moved from its resting place, added to that person's own points.
function onto(rest) {
  const still = faceAt(20500).points, tall = (p) => Math.hypot(p[(RANGE.outline[0] + 9) * 2] - p[RANGE.outline[0] * 2], p[(RANGE.outline[0] + 9) * 2 + 1] - p[RANGE.outline[0] * 2 + 1]), size = tall(rest) / tall(still);
  return (points) => points.map((v, i) => rest[i] + (v - still[i]) * size);
}

export function events(length = LENGTH, rest = null) {
  const move = rest ? onto(rest) : (p) => p;
  const list = [];
  let last = null, phase = 0, nextBeat = 400;
  const quietSince = (t) => TALK.reduce((s, [a, b]) => (t >= a && t <= b ? 0 : t > b ? Math.min(s, t - b) : s), t);
  for (let t = 0; t <= length; t += 1000 / 30) {
    const here = isHere(t);
    if (here !== last) { list.push({ kind: 'status', t, present: here }); last = here; }
    if (here) { const f = faceAt(t); list.push({ kind: 'face', t, ...f, points: move(f.points) }); }
  }
  for (let t = 0; t <= length; t += 125) {
    if (!isHere(t)) continue;
    phase += 125 / (4300 + 500 * Math.sin(t / 9000));
    const f = phase % 1, value = f < .4 ? smooth(f / .4) : 1 - smooth((f - .4) / .56);
    list.push({ kind: 'breath', t, value, steady: quietSince(t) > 500 && (t < AWAY[1] || t > AWAY[1] + 900) });
  }
  while (nextBeat < length) {
    if (isHere(nextBeat)) list.push({ kind: 'beat', t: nextBeat });
    nextBeat += 860 + 45 * Math.sin(nextBeat / 1500) + 22 * Math.sin(nextBeat / 410);
  }
  return list.sort((a, b) => a.t - b.t);
}
