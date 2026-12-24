import test from 'node:test';
import assert from 'node:assert/strict';
import { Line, ackFor, readAck, unbundle } from '../src/line.js';
import { Receiver } from '../src/receiver.js';
import { pack, unpack } from '../src/recording.js';
import { events } from '../madeup/movement.js';

const MADE = events();
const speech = []; for (let t = 1000; t < 60000; t += 60) if (t % 9000 < 6000) speech.push({ kind: 'voice', t, piece: Uint8Array.from({ length: 58 }, (_, i) => (i * 7 + t) & 255) });
const ALL = [...MADE, ...speech].sort((a, b) => a.t - b.t);

// A phone at the end of a real pipe: one direction at `speed(t)` kbit/s, everything in order, like the internet's TCP.
function call(speed, { from = 0, to = 60000, each } = {}) {
  const pipe = [], back = [], phone = new Receiver(); let i = 0, ackAt = -Infinity, owed = null;
  const line = new Line((m) => pipe.push({ m, left: (m.length + 80) * 8 }));
  line.now = 0; line.join();
  for (let now = 0; now < to; now += 10) {
    while (i < ALL.length && ALL[i].t <= now) line.take(ALL[i++]);
    line.tick(now);
    let bits = speed(now) * 10;
    while (pipe.length && bits > 0) {
      const p = pipe[0], used = Math.min(bits, p.left); p.left -= used; bits -= used; if (p.left > 0) break;
      pipe.shift(); const { seq, packets } = unbundle(p.m);
      for (const q of packets) phone.accept(q, now + 150); owed = seq;
    }
    if (owed !== null && now - ackAt > 240) { back.push({ at: now + 300, seq: owed }); owed = null; ackAt = now; }
    while (back.length && back[0].at <= now) line.ack(back.shift().seq);
    if (now >= from) each?.({ now, line, phone, seen: phone.look(now + 150), waiting: pipe.reduce((s, p) => s + p.left, 0) / Math.max(.01, speed(now)) });
  }
  return { line, phone };
}
const share = (speed, from, ok) => { let n = 0, yes = 0; call(speed, { from, each: (x) => { n++; yes += ok(x) ? 1 : 0; } }); return yes / n; };

test('a call finds the right level for the network by itself', () => {
  assert.ok(share(() => 40, 8000, (x) => x.seen.level === 'face' || x.seen.level === 'away' || x.seen.level === 'silent') > .98);
  assert.ok(share(() => 6, 20000, (x) => x.line.level === 'breath') > .7, 'at 6 kbit/s it should mostly settle on breathing');
  assert.ok(share(() => .8, 25000, (x) => x.line.level === 'pulse') > .7, 'at 0.8 kbit/s it should mostly settle on the heartbeat');
});
test('what the phone shows stays close to live, even on a bad network', () => {
  for (const [kbps, limit] of [[40, 400], [12, 2600], [3, 4000]]) {
    const late = []; call(() => kbps, { from: 15000, each: (x) => late.push(x.waiting) });
    late.sort((a, b) => a - b); assert.ok(late[Math.floor(late.length * .95)] < limit, `${kbps} kbit/s: ${late[Math.floor(late.length * .95)]} ms waiting`);
  }
});
test('a call recovers after the network disappears for 10 seconds', () => {
  let level = [], lied = 0;
  call((t) => (t > 20000 && t < 30000 ? 0 : 40), { each: (x) => { if (x.now > 26000 && x.now < 30000 && x.seen.level !== 'silent') lied++; if (x.now > 40000 && x.now < 43000) level.push(x.seen.level); } });
  assert.equal(lied, 0);
  assert.ok(level.every((l) => l === 'face'), `after: ${[...new Set(level)]}`);
});
test('voice arrives whole and in order', () => {
  const heard = []; call(() => 60, { each: (x) => { for (const h of x.phone.takeVoice(x.now + 150)) h.pieces.forEach((p, i) => heard.push([h.t + i * 60, p])); } });
  assert.ok(heard.length > speech.length * .97, `${heard.length} of ${speech.length}`);
  for (const [t, p] of heard) assert.deepEqual([...p], [...speech.find((s) => Math.abs(s.t - t) < 2).piece]);
});
test('a kept minute keeps the voice too', () => {
  const file = pack({ name: 'Tobi', look: {}, madeUp: true, madeAt: '2026-12-23', length: 60000 }, ALL), back = unpack(file);
  assert.equal(back.voice, true); assert.equal(back.madeUp, true);
  const v = back.events.filter((e) => e.kind === 'voice'); assert.equal(v.length, speech.length);
  assert.deepEqual([...v[100].piece], [...speech[100].piece]);
  console.log(`   one minute with voice: ${(file.length / 1024).toFixed(0)} KB`);
});

test('answers that wait before leaving are not mistaken for a slow network', () => {
  const pipe = [], back = []; let owed = null, owedAt = 0, ackAt = 0, i = 0, low = 0, n = 0;
  const line = new Line((m) => pipe.push({ m, at: line.now + 150 })); line.now = 0; line.join();
  for (let now = 0; now < 40000; now += 10) {
    while (i < ALL.length && ALL[i].t <= now) line.take(ALL[i++]);
    line.tick(now);
    while (pipe.length && pipe[0].at <= now) { owed = unbundle(pipe.shift().m).seq; owedAt = now; }
    if (owed !== null && now - ackAt >= 1200) { back.push({ at: now + 150, b: ackFor(owed, now - owedAt) }); owed = null; ackAt = now; }
    while (back.length && back[0].at <= now) line.ack(...readAck(back.shift().b));
    if (now > 12000) { n++; if (line.level !== 'face') low++; }
  }
  assert.ok(low / n < .05, `dropped below the face ${(low / n * 100).toFixed(0)}% of the time on a perfect network`);
});

test('someone with only a microphone still gets heard', () => {
  const pipe = [], back = [], out = new Receiver(); let i = 0, first = null;
  const line = new Line((m) => pipe.push({ m, at: line.now + 120 })); line.now = 0; line.join();
  for (let now = 0; now < 20000; now += 10) {
    while (i < speech.length && speech[i].t <= now) line.take(speech[i++]);
    line.tick(now);
    while (pipe.length && pipe[0].at <= now) { const { seq, packets } = unbundle(pipe.shift().m); for (const p of packets) { out.accept(p, now); first ??= now; } back.push({ at: now + 120, seq }); }
    while (back.length && back[0].at <= now) line.ack(back.shift().seq);
  }
  assert.ok(first !== null && first < 6000, `first heard at ${first}`);
});

test('a sudden drop to a trickle settles on "still here" instead of flickering', () => {
  let silent = 0, n = 0;
  call((t) => t < 15000 ? 900 : 3, { from: 32000, each: ({ seen }) => { n++; if (seen.level === 'silent') silent++; } });
  assert.ok(silent / n < .1, `silent ${(silent / n * 100).toFixed(0)}% of the time`);
});
test('after a dip, the face is back within a few seconds', () => {
  for (const low of [.0001, 1, 3, 6]) for (const long of [5000, 12000]) for (const off of [0, 700, 1500]) {
    const a = 12000 + off, b = a + long; let at = Infinity;
    call((t) => (t > a && t < b ? low : 40), { to: b + 9000, from: b, each: (x) => { if (at === Infinity && x.line.level === 'face' && x.waiting < 300) at = x.now - b; } });
    assert.ok(at < 5500, `${low} kbit/s for ${long / 1000} s: took ${at} ms`);
  }
});
test('asking for more does not drown a line that stays weak', () => {
  for (const kbps of [1, 3, 6]) {
    const late = []; call((t) => (t < 12000 ? 40 : kbps), { from: 22000, each: (x) => late.push(x.waiting) });
    late.sort((a, b) => a - b); assert.ok(late[late.length >> 1] < 1500, `${kbps} kbit/s: ${late[late.length >> 1]} ms waiting`);
  }
});
test('after a dip, the voice is soon close to live again', () => {
  for (const low of [.0001, 1, 3, 6, 12]) {
    let most = 0, after = 0;
    call((t) => (t > 12000 && t < 18000 ? low : 40), { to: 32000, each: (x) => { most = Math.max(most, x.phone.voiceDelay); if (x.now > 24000) after = Math.max(after, x.phone.voiceDelay, x.seen.layers.face ? x.phone.face.delay : 0); } });
    assert.ok(most <= 1500 && after < 600, `${low} kbit/s: up to ${Math.round(most)} ms, later ${Math.round(after)} ms`);
  }
});
