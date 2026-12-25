import assert from 'node:assert/strict';
import test from 'node:test';
import { Figure } from '../src/figure.js';
import { COUNT, tilt } from '../src/points.js';
import { Portrait } from '../src/portrait.js';
import { faceAt } from '../madeup/movement.js';

const DEG = Math.PI / 180, face = faceAt(15000).points, own = tilt(face);
const lean = (deg) => { const p = new Float32Array(COUNT * 2), a = deg * DEG - own, c = Math.cos(a), s = Math.sin(a), x0 = .667, y0 = .45; for (let i = 0; i < COUNT; i++) { const x = face[i * 2] - x0, y = face[i * 2 + 1] - y0; p[i * 2] = x0 + x * c - y * s; p[i * 2 + 1] = y0 + x * s + y * c; } return p; };
const seen = (deg) => ({ level: 'face', face: lean(deg), breath: 0, heartKnown: false, beat: null });
const shown = (f) => tilt(Float32Array.from(f.place(400, 800, 260).p.flat())) / DEG;
const hold = (f, deg, ms) => { for (let t = 0; t < ms; t += 16) f.update(seen(deg), 16); };

test('someone who always holds their head to one side is shown upright', () => { for (const d of [12, -9, 4]) { const f = new Figure(); hold(f, d, 8000); assert.ok(Math.abs(shown(f)) < .5, `${d}: ${shown(f)}`); } });
test('a real lean still shows, almost all of it', () => { const f = new Figure(); hold(f, 8, 8000); hold(f, 20, 800); const d = shown(f); assert.ok(d > 11 && d < 12.3, `${d}`); });
test('a call that starts in the middle of a lean settles in seconds', () => { const f = new Figure(); hold(f, 15, 300); hold(f, 0, 4000); hold(f, 0, 4000); assert.ok(Math.abs(shown(f)) < 3.5, `${shown(f)}`); });
test('over real video the points stay on the real face', () => { const f = new Figure(); f.video = true; hold(f, 12, 8000); assert.ok(Math.abs(shown(f) - 12) < .5); });
test('their own picture is upright too, with a face coming through and without one', () => {
  const W = 196, H = 220, pts = lean(10), ref = pts.map((v, i) => (i % 2 ? (v - .45) * 180 + 80 : (v - .667) * 180 + 98)), photo = new Portrait(new Uint8ClampedArray(W * 2 * H * 4).fill(255), ref), f = new Figure(); f.photo = photo; hold(f, 10, 6000);
  assert.ok(Math.abs(photo.lean / DEG - 10) < .1);
  for (const through of [1, 0]) { const at = f.place(400, 800, 260); photo.pose(at, f.trunk(at), through, 4); assert.ok(Math.abs(tilt(photo.to) / DEG) < .5, `${through}: ${tilt(photo.to) / DEG}`); }
});
