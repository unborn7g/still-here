import test from 'node:test';
import assert from 'node:assert/strict';
import { Readings } from '../src/readings.js';
import { faceAt } from '../madeup/movement.js';

const run = (feed) => { const out = []; const r = new Readings((e) => out.push(e)); feed(r); return out; };
const jitter = (points, t) => points.map((v, i) => v + 2e-4 * Math.sin(t / 37 + i));
const live = (r, from, to) => { for (let t = from; t < to; t += 33) r.face(t, jitter(faceAt(16500).points, t)); };
const statuses = (out) => out.filter((e) => e.kind === 'status').map((e) => e.present);

test('a face that never moves is not a person (Presage found one in an empty chair)', () => {
  const frozen = faceAt(3000).points;
  const out = run((r) => { live(r, 0, 5000); for (let t = 5033; t < 16000; t += 33) r.face(t, frozen); });
  assert.deepEqual(statuses(out), [false, true, false]);
  const gone = out.filter((e) => e.kind === 'status').at(-1).t;
  assert.ok(gone > 7500 && gone < 8600, `said gone at ${gone}`);
  assert.equal(out.filter((e) => e.kind === 'face' && e.t > 5500).length, 0);
});
test('a still face from the start is never believed', () => {
  assert.deepEqual(statuses(run((r) => { for (let t = 0; t < 9000; t += 33) r.face(t, faceAt(3000).points); })), [false]);
});
test('losing the face for under 3 seconds is not leaving', () => {
  const out = run((r) => { live(r, 0, 5000); for (let t = 5000; t < 7700; t += 33) r.chest(t, 0); live(r, 7700, 9000); });
  assert.deepEqual(statuses(out), [false, true]);
});
test('slow breathing comes through, wandering and all', () => {
  const out = run((r) => { for (let t = 0; t < 40000; t += 33) { r.face(t, jitter(faceAt(16500).points, t)); r.chest(t, 3 * Math.sin(t / 955) + t / 4000 + .4 * Math.sin(t / 61)); } });
  const b = out.filter((e) => e.kind === 'breath' && e.t > 12000);
  assert.ok(b.every((e) => e.steady));
  const best = Math.max(...[-400, -300, -200, -100, 0, 100, 200, 300, 400].map((lag) => { const x = b.map((e) => e.value - .5), y = b.map((e) => Math.sin((e.t - lag) / 955)); const s = (p, q) => p.reduce((n, v, i) => n + v * q[i], 0); return s(x, y) / Math.sqrt(s(x, x) * s(y, y)); }));
  assert.ok(best > .95, `match ${best}`);
});
test('shifting in the chair, or a flat line, is not shown as breathing', () => {
  const show = (raw) => run((r) => { for (let t = 0; t < 30000; t += 33) { r.face(t, jitter(faceAt(16500).points, t)); r.chest(t, raw(t)); } }).filter((e) => e.kind === 'breath' && e.steady && e.t > 12000);
  assert.equal(show(() => 0).length, 0);
  assert.equal(show((t) => .1 * Math.sin(t / 955)).length, 0);
  assert.equal(show((t) => 40 * Math.sin(t / 300)).length, 0);
});
test('no breath or heartbeat is sent once nobody is there', () => {
  const out = run((r) => { live(r, 0, 5000); for (let t = 5000; t < 20000; t += 33) { r.pulse(t, 70, true); r.chest(t, 3 * Math.sin(t / 955)); r.wave(t, Math.sin(t / 136)); } });
  assert.equal(out.filter((e) => e.kind !== 'status' && e.t > 5900).length, 0);
});
test('heartbeats land on the peaks of the pulse wave', () => {
  const out = run((r) => { for (let t = 0; t < 20000; t += 33) { r.face(t, jitter(faceAt(16500).points, t)); r.pulse(t, 72, true); r.wave(t, Math.cos((t / 833) * 2 * Math.PI)); } });
  const beats = out.filter((e) => e.kind === 'beat' && e.t > 4000).map((e) => e.t);
  assert.ok(beats.length > 17 && beats.length < 21, `${beats.length} beats`);
  for (const t of beats) assert.ok(Math.abs(t / 833 - Math.round(t / 833)) < .05);
});

test('a slow camera that repeats each picture is still believed, within two seconds', () => {
  for (const hold of [2, 3]) {
    const out = run((r) => { for (let i = 0; i < 120; i++) { const at = Math.floor(i / hold) * hold * 33; r.face(i * 33, jitter(faceAt(16500).points, at)); } });
    const seen = out.find((e) => e.kind === 'face'); assert.ok(seen && seen.t < 2000, `held ${hold}: ${seen?.t}`);
  }
});
