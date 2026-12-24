import assert from 'node:assert/strict';
import { test } from 'node:test';
import { HERE, ago, halves } from '../src/words.js';

test('how long ago is said in whole seconds, minutes and hours', () => {
  assert.deepEqual([0, 1400, 14_000, 60_000, 185_000, 3_900_000].map(ago), ['1 second ago', '1 second ago', '14 seconds ago', '1 minute ago', '3 minutes ago', '1 h 5 min ago']);
});

test('the big words split either side of the person, and other words stay together', () => {
  assert.deepEqual(halves(HERE), ['Still', 'Here']);
  assert.deepEqual(halves('14 seconds ago'), ['14', 'seconds ago']);
  assert.deepEqual(halves('1 h 5 min ago'), ['1 h 5', 'min ago']);
  assert.equal(halves('Waiting'), null);
});
