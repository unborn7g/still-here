// Makes a kept minute out of a camera test: node tools/camera-test/replay.js readings.json minute.still 140 60 Name
// It goes through the same checks a call uses, so an empty chair stays an empty chair.
import fs from 'node:fs';
import { Readings } from '../../src/readings.js';
import { pack } from '../../src/recording.js';

const [from, to, start = 0, length = 60, name = 'You', hair = 'short'] = process.argv.slice(2);
const d = JSON.parse(fs.readFileSync(from)), all = [], events = [];
const feed = { face: 'face', breath: 'chest', wave: 'wave', pulse: 'pulse', hints: 'hint', talk: 'talk' };
for (const [list, kind] of Object.entries(feed)) for (const row of d[list]) all.push([row[0], kind, row]);
all.sort((a, b) => a[0] - b[0]);
const r = new Readings((e) => events.push(e));
for (const [, kind, x] of all) {
  if (kind === 'face') r.face(x[1], Float32Array.from(x[3]));
  else if (kind === 'chest' || kind === 'wave') r[kind](x[1], x[2]);
  else if (kind === 'pulse') r.pulse(x[1], x[2], !!x[4]);
  else if (kind === 'hint') r.hint(x[0], x[1]);
  else r.talking = !!x[1];
}
events.sort((a, b) => a.t - b.t);
const a = start * 1000, z = a + length * 1000, here = events.filter((e) => e.kind === 'status' && e.t <= a).at(-1)?.present ?? false;
const kept = [{ kind: 'status', t: 0, present: here }, ...events.filter((e) => e.t > a && e.t < z).map((e) => ({ ...e, t: e.t - a }))];
fs.writeFileSync(to, pack({ name, look: { hair }, madeUp: false, madeAt: new Date().toISOString().slice(0, 10), length: length * 1000 }, kept));
console.log(`${to}: ${(fs.statSync(to).size / 1024).toFixed(0)} KB`);
