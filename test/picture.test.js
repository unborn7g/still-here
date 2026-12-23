import test from 'node:test';
import assert from 'node:assert/strict';
import { shrink } from '../app/picture.js';
import { HEAD, PICTURE } from '../app/wire.js';

test('a camera picture keeps its size and colours, whichever way round they arrive', () => {
  const w = 640, h = 480, make = (n, order, pad = 0) => { const s = w * n + pad, b = Buffer.alloc(s * h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) order.forEach((v, i) => { b[y * s + x * n + i] = v; }); return [b, w, h, s]; };
  for (const [format, n, order, pad] of [[0, 3, [200, 100, 50], 0], [1, 3, [50, 100, 200], 12], [2, 4, [200, 100, 50, 255], 0], [3, 4, [50, 100, 200, 255], 0]]) {
    const out = shrink(...make(n, order, pad), format);
    assert.equal(out[0], PICTURE); assert.equal(out.length, HEAD + w * h * 1.5);
    const at = (o) => out[HEAD + o + 100];
    assert.deepEqual([at(0), at(w * h), at(w * h * 1.25)].map((v, i) => Math.abs(v - [124, 90, 176][i]) <= 2), [true, true, true], `${format}: ${at(0)} ${at(w * h)} ${at(w * h * 1.25)}`);
  }
  assert.equal(shrink(Buffer.alloc(10), 2, 2, 2, 7), null);
});
test('a big camera picture is made smaller', () => {
  const out = shrink(Buffer.alloc(1280 * 720 * 3), 1280, 720, 1280 * 3, 0);
  assert.deepEqual([out.readUInt16LE(2), out.readUInt16LE(4)], [640, 360]);
  const t = performance.now(); for (let i = 0; i < 30; i++) shrink(Buffer.alloc(640 * 480 * 3), 640, 480, 1920, 0);
  console.log(`   one picture takes ${((performance.now() - t) / 30).toFixed(1)} ms`);
});
