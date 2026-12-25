import assert from 'node:assert/strict';
import test from 'node:test';
import { Judge } from '../src/pace.js';
import { bestStart, STEPS } from '../phone/film.js';
import { EVERY, TAPS } from '../src/ring.js';
import { events, LENGTH } from '../madeup/movement.js';

const run = (gap, seconds, judge = new Judge(), from = 0) => { for (let t = from; t < from + seconds * 1000; t += typeof gap === 'function' ? gap(t) : gap) if (judge.frame(t)) return t; return null; };
test('a device that keeps up is never lowered', () => { assert.equal(run(16.7, 60), null); assert.equal(run(33.4, 60), null); assert.equal(run(55, 60), null); });
test('one bad moment is forgiven', () => { assert.equal(run((t) => (t > 5000 && t < 6400 ? 140 : 17), 40), null); });
test('a struggling phone is noticed within a few seconds, and a frozen one at once', () => { const slow = run(110, 20); assert.ok(slow > 2500 && slow < 4500, `${slow}`); assert.ok(run(1300, 20) < 3000); });
test('the ring has room to breathe between rounds', () => { assert.ok(TAPS.every((t, i) => !i || t > TAPS[i - 1])); assert.ok(EVERY - TAPS.at(-1) > 1500); });
test('the video starts where the person is there and still being read', () => {
  const list = events(), t = bestStart(list, LENGTH), need = STEPS.slice(0, 3).reduce((s, [, ms]) => s + ms, 0);
  assert.ok(t >= 0 && t + need <= LENGTH); assert.ok(list.filter((e) => e.kind === 'face' && e.t >= t && e.t < t + STEPS[0][1]).length > 50); assert.ok(list.some((e) => e.kind === 'beat' && e.t > t + 12_000 && e.t < t + need));
});
