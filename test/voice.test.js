import test from 'node:test';
import assert from 'node:assert/strict';
import { Microphone } from '../src/voice.js';

test('a piece of sound the browser loses does not shift the ones after it', () => {
  const m = new Microphone(() => {}); for (let i = 0; i < 10; i++) m.queue.push({ stamp: i * 60000, at: 1000 + i * 60 });
  assert.equal(m.when(0), 1000); assert.equal(m.when(60000), 1060);
  assert.equal(m.when(5 * 60000), 1300);                // 2, 3 and 4 never came out
  assert.equal(m.when(6 * 60000 - 6500), 1360);         // some browsers count from a little earlier
  assert.equal(m.queue.length, 3);
});
