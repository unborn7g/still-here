// What a kept minute holds, and what it can't.
import assert from 'node:assert/strict';
import test from 'node:test';
import { Decoder, KIND } from '../src/codec.js';
import { ACROSS, MOST_BYTES, Portrait, fromDots, toDots } from '../src/portrait.js';
import { pack, unpack } from '../src/recording.js';
import { isMinute } from '../src/room.js';
import { events, faceAt, LENGTH } from '../madeup/movement.js';

const about = { name: 'Bola', look: { hair: 'curls' }, madeUp: false, madeAt: '2026-12-25', length: LENGTH };
const talk = Array.from({ length: 300 }, (_, i) => ({ kind: 'voice', t: 1000 + i * 60, piece: Uint8Array.from({ length: 30 }, (_, k) => (i * 7 + k * 13) & 255) }));
const minute = [...events(), ...talk].sort((a, b) => a.t - b.t);
const packets = (b) => { const out = []; let at = 5 + (b[3] | b[4] << 8); while (at + 2 <= b.length) { const n = b[at] | b[at + 1] << 8; out.push(b.slice(at + 2, at + 2 + n)); at += 2 + n; } return out; };

// A picture of nobody: random colours, with a person-shaped cutout, laid out the way read() hands it over.
const W = 196, H = 220, points = faceAt(15000).points, ref = new Float32Array(152);
for (let i = 0; i < 76; i++) { ref[i * 2] = (points[i * 2] - .667) * 180 + 98; ref[i * 2 + 1] = (points[i * 2 + 1] - .45) * 180 + 80; }
const picture = (colour) => { const d = new Uint8ClampedArray(W * 2 * H * 4); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const a = (y * W * 2 + x) * 4, inside = Math.hypot((x - 98) / 60, (y - 90) / 80) < 1 || y > 160; for (let q = 0; q < 3; q++) { d[a + q] = colour(x, y, q); d[a + W * 4 + q] = inside ? 255 : 0; } } return d; };
const noise = (x, y, q) => (x * 73 ^ y * 151 ^ q * 37 ^ x * y) & 255;

test('without the voice, every reading is byte for byte the same', () => {
  const a = packets(pack(about, minute)), b = pack({ ...about, voice: false }, minute), silent = packets(b);
  assert.ok(a.some((p) => p[0] === KIND.voice)); assert.ok(!silent.some((p) => p[0] === KIND.voice));
  assert.deepEqual(silent, a.filter((p) => p[0] !== KIND.voice));
  const r = unpack(b); assert.equal(r.voice, false); assert.deepEqual(r.events, unpack(pack(about, minute)).events.filter((e) => e.kind !== 'voice'));
});

test('dots are kept only when asked for, and an older page just skips them', () => {
  assert.equal(unpack(pack(about, minute)).dots, null);
  const dots = toDots(new Portrait(picture(noise), ref)), file = pack({ ...about, dots }, minute), back = unpack(file);
  assert.deepEqual(back.dots, dots); assert.deepEqual(back.events, unpack(pack(about, minute)).events); assert.ok(isMinute(file));
  assert.equal(new Decoder().decode(packets(file)[0]), null);
});

test('the photo is not in the file: only the dots\' own colours decide what is saved', () => {
  const used = new Set(), spy = new Portrait(picture(noise), ref), { px } = spy.sizes[0];
  spy.sizes[0].px = new Proxy(px, { get: (o, k) => { if (typeof k === 'string' && /^\d+$/.test(k)) used.add(Math.floor(k / 4)); return o[k]; } });
  const one = toDots(spy), kept = used.size / (W * H); assert.ok(kept < .42, `looks at ${kept}`);
  // Every pixel that isn't under a dot becomes something else entirely. The saved bytes don't change, so nobody can work backwards to it.
  const two = toDots(new Portrait(picture((x, y, q) => (used.has(y * W + x) ? noise(x, y, q) : 255 - noise(x, y, q))), ref)); assert.deepEqual(two, one);
  assert.ok(ACROSS < 50); for (let i = 0; i + 2 < one.length; i++) assert.ok(!(one[i] === 0xff && one[i + 1] === 0xd8 && one[i + 2] === 0xff), 'a JPEG starts here');
  assert.ok(one.length < MOST_BYTES * 2);
});

test('saved dots come back as the same dots', () => {
  const dots = toDots(new Portrait(picture((x, y, q) => (x + y * q) & 240), ref)), back = fromDots(dots); assert.equal(back.across, ACROSS);
  assert.deepEqual(toDots(back).slice(0, 306), dots.slice(0, 306)); assert.throws(() => fromDots(new Uint8Array(5000)));
});
