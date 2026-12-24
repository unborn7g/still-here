// The one picture sent at the start of a call.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import { SIDE, cut, open } from '../src/cutout.js';
import { MOST_BYTES, PHOTO, read } from '../src/portrait.js';
import { Room } from '../src/room.js';

test('an empty room has nobody in it', async () => {
  const b = fs.readFileSync(new URL('../phone/face/cutout.bin', import.meta.url)), model = open(b.buffer.slice(b.byteOffset, b.byteOffset + b.length));
  const out = await cut(model, new Float32Array(SIDE * SIDE * 3).fill(.5)); assert.equal(out.length, SIDE * SIDE);
  assert.ok(out.every((v) => v >= 0 && v <= 1)); assert.ok(out.reduce((a, v) => a + v, 0) / out.length < .3);
});
test('the biggest picture still fits through the relay', () => {
  const room = new Room(), got = [], side = (list) => ({ send: (d) => { if (typeof d !== 'string') list.push(d); }, close: () => assert.fail('closed') }), caller = side([]); room.enter(caller, { as: 'caller', key: 'k' }); room.enter(side(got), { as: 'phone' });
  room.message(caller, new Uint8Array(MOST_BYTES)); assert.equal(got.length, 1);
});
test('anything that is not such a picture is refused', async () => {
  await assert.rejects(read(new Uint8Array(400))); const big = new Uint8Array(MOST_BYTES + 1); big[0] = PHOTO; big[1] = 1; await assert.rejects(read(big));
});
