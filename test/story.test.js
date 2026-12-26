// The front page's story: whoever is in the minute, the same thing is told, from what really gets through.
import assert from 'node:assert/strict';
import test from 'node:test';
import { Link } from '../src/link.js';
import { Receiver } from '../src/receiver.js';
import { pack, unpack } from '../src/recording.js';
import { Sender } from '../src/sender.js';
import { BACK, NEED, backAt, bestMoment, networkAt } from '../phone/story.js';
import { events, LENGTH } from '../madeup/movement.js';

const talk = (from, to) => Array.from({ length: Math.floor((to - from) / 60) }, (_, i) => ({ kind: 'voice', t: from + i * 60, piece: Uint8Array.from({ length: 24 }, (_, k) => (i * 7 + k) & 255) }));
const minute = (list, more = {}) => unpack(pack({ name: 'Ada', look: { hair: 'curls' }, madeUp: false, madeAt: '2026-12-26', length: LENGTH, ...more }, list));
const both = [...events(), ...talk(2000, 9000)].sort((a, b) => a.t - b.t);

function play(rec) {
  const from = bestMoment(rec.events, rec.length), r = new Receiver(), l = new Link((b, n) => r.accept(b, n)), s = new Sender(l.send, l.drop, l.backlog); s.useVoice(true);
  const at = Math.max(0, from - 3600), seen = []; let i = 0, back = null, prev = 1e9, beats = 0; s.take({ kind: 'status', t: at, present: true }); while (rec.events[i].t < at) i++;
  for (let t = at; t < from + NEED; t += 16) {
    const m = t - from, k = networkAt(Math.max(0, m)); s.setNetwork(k); l.setNetwork(k); while (i < rec.events.length && rec.events[i].t <= t) s.take(rec.events[i++]); l.tick(t); if (m < 0) continue;
    const q = r.look(t); if (!q.held && q.level !== seen.at(-1)) seen.push(q.level); if (q.level === 'pulse' && q.beat !== null) { if (q.beat < prev - 5) beats++; prev = q.beat; } if (m > backAt && q.level === 'face') back ??= m;
  }
  return { from, seen, beats, end: back + BACK, back };
}

for (const [what, rec] of [['the made-up minute', minute(events(), { madeUp: true })], ['a minute with a voice', minute(both)], ['a minute kept without its voice', minute(both, { voice: false })], ['a shorter one', minute(events().filter((e) => e.t < 34_000), { length: 34_000 })]]) test(`it tells its story with ${what}`, () => {
  const p = play(rec); assert.deepEqual(p.seen, ['face', 'breath', 'pulse', 'face']); assert.ok(p.beats >= 4, `${p.beats} heartbeats`); assert.ok(p.back !== null && p.end < 30_000, `${p.end}`);
  assert.ok(!rec.events.some((e) => e.kind === 'status' && !e.present && e.t > p.from && e.t < p.from + NEED), 'they leave the picture in the middle');
});
test('it starts while they talk', () => { const rec = minute(both), from = bestMoment(rec.events, rec.length); assert.ok(rec.events.filter((e) => e.kind === 'voice' && e.t >= from && e.t < from + 6000).length > 70); });
test('a minute too short for the story says so', () => { assert.equal(bestMoment(events(), 20_000), null); });
test('it is always over in under 30 seconds, and the network only falls, then comes back', () => {
  assert.ok(NEED < 30_000); let was = 99; for (let t = 0; t < backAt; t += 50) { const k = networkAt(t); assert.ok(k <= was); was = k; } assert.equal(networkAt(backAt + 1), 30);
});
