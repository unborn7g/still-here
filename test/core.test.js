import test from 'node:test';
import assert from 'node:assert/strict';
import { COUNT, PICKED, pick } from '../src/points.js';
import { Decoder, FaceEncoder, encodeBreath, encodePulse, encodeStatus } from '../src/codec.js';
import { NEEDS, Sender } from '../src/sender.js';
import { Link } from '../src/link.js';
import { Receiver } from '../src/receiver.js';
import { pack, unpack } from '../src/recording.js';
import { events, faceAt, LENGTH } from '../madeup/movement.js';

const minute = events();

// Runs a call at one or more network speeds and calls look() on every screen refresh.
function call({ kbps, until = LENGTH, look = () => {}, list = minute }) {
  const phone = new Receiver(), link = new Link((b, now) => phone.accept(b, now));
  const sender = new Sender(link.send, link.drop, link.backlog);
  let i = 0, peak = 0, worst = 0;
  for (let now = 0; now <= until; now += 1000 / 60) {
    const speed = typeof kbps === 'function' ? kbps(now) : kbps;
    sender.setNetwork(speed); link.setNetwork(speed);
    while (i < list.length && list[i].t <= now) sender.take(list[i++]);
    link.tick(now);
    if (now > 4000) peak = Math.max(peak, link.rate);
    if (now > 4000) worst = Math.max(worst, link.backlog());
    look(phone.look(now), now, phone);
  }
  return { phone, link, peak, worst, average: (link.bytes * 8) / until };
}

test('the picked points match Presage\'s list and scale by picture height', () => {
  const points = Array.from({ length: 478 }, (_, i) => ({ x: i, y: i * 2 }));
  const out = pick(points, 480);
  assert.equal(out.length, COUNT * 2);
  assert.ok(Math.abs(out[2] - PICKED[1] / 480) < 1e-6);
});

test('a face survives the trip to within a third of a percent of the picture', () => {
  const enc = new FaceEncoder(), dec = new Decoder();
  for (let t = 0; t < 12000; t += 198) {
    const frames = [0, 66, 132].map((d) => faceAt(t + d).points);
    const got = dec.decode(enc.encode({ t: t + 132, step: 66, frames, talking: true }));
    got.frames.forEach((f, n) => f.forEach((v, k) => assert.ok(Math.abs(v - frames[n][k]) < 0.0033)));
  }
});

test('beats, breath and status survive the trip', () => {
  const d = new Decoder();
  assert.deepEqual(d.decode(encodePulse({ t: 5000, beats: [2008, 2904, 3800], heartHidden: false })).beats, [2008, 2904, 3800]);
  const b = d.decode(encodeBreath({ t: 100000, values: [0, .5, 1], steady: true }));
  assert.ok(b.steady && Math.abs(b.values[1] - .5) < .003);
  assert.equal(d.decode(encodeStatus({ t: 1, present: false })).present, false);
});

test('each level fits inside the speed it asks for', () => {
  for (const [layer, kbps] of Object.entries(NEEDS)) {
    const { peak, average, worst } = call({ kbps });
    console.log(`   ${layer}: needs ${kbps} kbit/s, used ${average.toFixed(2)} on average, ${peak.toFixed(2)} at peak, ${Math.round(worst)} ms queued at worst`);
    assert.ok(average <= kbps * 0.92, layer);
    assert.ok(worst < (layer === 'pulse' ? 5000 : 1000), `${layer} falls ${worst} ms behind`);
  }
});

test('weaker network: face, then breath, then heartbeat, then nothing', () => {
  const seen = {};
  for (const kbps of [30, 7, 2, 0.2, 0]) call({ kbps, until: 24000, look: (s) => { seen[kbps] = s.level; } });
  assert.deepEqual(seen, { 30: 'face', 7: 'face', 2: 'breath', 0.2: 'pulse', 0: 'waiting' });
});

test('when they leave the chair, everything stops within half a second (5 s when almost nothing gets through)', () => {
  for (const kbps of [30, 7, 2, 0.2]) {
    const start = 43800;
    call({ kbps, until: 53000, look: (s, now) => {
      if (now < start + (kbps < 1 ? 5000 : 500)) return;
      assert.equal(s.level, 'away', `${kbps} at ${now}`);
      assert.equal(s.face, null); assert.equal(s.breath, null); assert.equal(s.beat, null);
    } });
  }
});

test('when they come back, the drawing wakes up', () => {
  let back = null;
  call({ kbps: 30, until: 56000, look: (s, now) => { if (now > 53600 && s.face && !back) back = now; } });
  assert.ok(back - 53600 < 900, `took ${back - 53600} ms`);
});

test('if the network dies, nothing keeps moving on its own', () => {
  let last = null;
  call({ kbps: (now) => (now < 20000 ? 30 : 0), until: 40000, look: (s, now) => {
    if (now < 21500) return;
    assert.equal(s.face, null); 
    if (now > 24000) { assert.equal(s.breath, null); assert.equal(s.beat, null); }
    last = s;
  } });
  assert.equal(last.level, 'silent');
});

test('"still here" is never claimed from old news', () => {
  // cut the network dead from every level: the phone must hold still, then admit silence in time
  for (const [kbps, limit] of [[30, 4300], [7, 4800], [2, 5200], [0.2, 11500]]) {
    const seen = [];
    let at = null;
    call({ kbps: (now) => (now < 24000 ? kbps : 0), until: 38000, look: (s, now) => {
      if (now < 24400) return;
      if (seen.at(-1) !== s.level) seen.push(s.level);
      if (s.level === 'silent') at ??= now - 24000;
    } });
    const before = { 30: 'face', 7: 'face', 2: 'breath', 0.2: 'pulse' }[kbps];
    assert.deepEqual(seen, [before, 'silent'], `${kbps} kbit/s`);
    assert.ok(at < limit, `${kbps} kbit/s: admitted after ${at} ms`);
  }
});

test('sliding from strong to almost nothing never flashes a false "silent"', () => {
  const seen = [];
  call({ kbps: (now) => (now < 15000 ? 30 : now < 20000 ? 2 : 0.2), until: 42000, look: (s, now) => {
    if (now > 4000 && seen.at(-1) !== s.level) seen.push(s.level);
  } });
  assert.deepEqual(seen, ['face', 'breath', 'pulse']);
});

test('"last heard" is right to within half a second', () => {
  let away, silent;
  call({ kbps: 30, until: 50000, look: (s) => { away = s.heardAgo; } });
  assert.ok(Math.abs(away - 6200) < 500, `away ${away}`);
  call({ kbps: (now) => (now < 20000 ? 30 : 0), until: 32000, look: (s) => { silent = s.heardAgo; } });
  assert.ok(Math.abs(silent - 12000) < 500, `silent ${silent}`);
});

test('played movement never runs backwards or ahead of what arrived', () => {
  let t = -Infinity;
  call({ kbps: (now) => 8 + 7 * Math.sin(now / 3000), until: 30000, look: (s, now, phone) => {
    assert.ok(phone.face.playT >= t); t = phone.face.playT;
  } });
});

test('a hidden heartbeat never leaves the caller', () => {
  const kinds = [], s = new Sender((b) => kinds.push(new Decoder().decode(b)));
  s.heartHidden = true;
  minute.filter((e) => e.kind !== 'face').forEach((e) => s.take(e));
  assert.ok(kinds.filter((p) => p?.beats).every((p) => p.beats.length === 0 && p.heartHidden));
});

test('a kept minute is small, plays back the same, and carries its own label', () => {
  const file = pack({ name: 'Tobi', look: { hair: 'curls' }, madeUp: true, madeAt: '2026-12-23', length: LENGTH }, minute);
  const r = unpack(file);
  console.log(`   one minute without voice: ${(file.length / 1024).toFixed(0)} KB`);
  assert.equal(r.madeUp, true);
  assert.ok(file.length < 120_000);
  assert.equal(r.events.filter((e) => e.kind === 'status').length, minute.filter((e) => e.kind === 'status').length);
  assert.ok(Math.abs(r.events.filter((e) => e.kind === 'beat').length - minute.filter((e) => e.kind === 'beat').length) <= 3);
  assert.throws(() => unpack(new Uint8Array(20)));
});
