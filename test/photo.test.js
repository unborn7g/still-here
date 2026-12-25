import test from 'node:test';
import assert from 'node:assert/strict';
import { Moment, PhotoIn, PhotoOut, packPhoto, unpackPhoto } from '../src/photo.js';
import { COUNT } from '../src/points.js';
import { pack, unpack } from '../src/recording.js';
import { faceAt } from '../madeup/movement.js';

const picture = (size = 9000) => packPhoto({ type: 1, w: 400, h: 500, mesh: new Float32Array(478 * 2).fill(.25), rest: new Float32Array(COUNT * 2).fill(.5), image: Uint8Array.from({ length: size }, (_, i) => (i * 31) & 255) });

test('a photo comes back as it went in', () => {
  const b = picture(), p = unpackPhoto(b);
  assert.equal(p.w, 400); assert.equal(p.h, 500); assert.equal(p.image.length, 9000); assert.equal(p.image[77], (77 * 31) & 255);
  assert.ok(Math.abs(p.mesh[0] - .25) < 1e-3); assert.ok(Math.abs(p.rest[5] - .5) < 1e-3);
});

test('anything that isn\'t a photo is refused', () => {
  assert.throws(() => unpackPhoto(new Uint8Array(50))); assert.throws(() => unpackPhoto(picture().fill(9, 0, 1))); assert.throws(() => unpackPhoto(new Uint8Array(5_000_000).fill(1)));
});

// Sends over a line that loses some pieces and answers.
function deliver({ level = 'face', video = false, lose = () => false } = {}) {
  let whole = null, wire = [], now = 0, most = 0; const out = new PhotoOut((b) => { most = Math.max(most, b.length); wire.push(b); }), into = new PhotoIn(), bytes = picture(); out.set(bytes);
  for (; now < 600_000 && !out.done; now += 50) {
    out.tick(now, { level, video, late: 0 });
    for (const b of wire.splice(0)) { if (lose()) continue; const r = into.take(b); if (r.whole) whole = r.whole; if (r.answer && !lose()) out.heard(r.answer); }
  }
  return { whole, bytes, now, most, out };
}

test('it arrives whole, in small pieces when the network is weak', () => {
  const weak = deliver(), good = deliver({ video: true });
  assert.deepEqual(weak.whole, weak.bytes); assert.deepEqual(good.whole, good.bytes); assert.ok(weak.most <= 308); assert.ok(good.now < weak.now);
});

test('it survives lost pieces and lost answers', () => {
  let n = 0; const r = deliver({ lose: () => ++n % 4 === 0 }); assert.deepEqual(r.whole, r.bytes);
});

test('nothing of it is sent when only breathing or a heartbeat fits', () => {
  for (const level of ['breath', 'pulse', 'none']) { let sent = 0; const out = new PhotoOut(() => { sent++; }); out.set(picture()); for (let t = 0; t < 20_000; t += 50) out.tick(t, { level, video: false, late: 0 }); assert.equal(sent, 0, level); }
});

test('nothing is sent once the photo is switched off', () => {
  let sent = 0; const out = new PhotoOut(() => { sent++; }); out.set(picture()); out.set(null); for (let t = 0; t < 5000; t += 50) out.tick(t, { level: 'face', video: true, late: 0 }); assert.equal(sent, 0);
});

test('the photo waits for a still face with open eyes and a closed mouth', () => {
  const calm = faceAt(15000).points, m = new Moment(); let got = null; for (let t = 0; t < 1200 && !got; t += 33) got = m.feed(t, calm);
  assert.equal(got?.length, COUNT * 2);
  const talk = new Moment(); let early = null; for (let t = 600; t < 3000; t += 33) early ??= talk.feed(t, faceAt(t).points); assert.equal(early, null);
});

test('a kept minute carries the photo, and one without a photo still opens', () => {
  const events = [{ kind: 'status', t: 0, present: true }], base = { name: 'Tobi', look: { hair: 'short' }, madeUp: false, madeAt: '2026-12-25', length: 60000 }, photo = picture();
  assert.deepEqual(unpack(pack({ ...base, photo }, events)).photo, photo); assert.ok(!unpack(pack(base, events)).photo);
});

test('pressing the button takes the photo even while you talk', () => {
  let got = 0; for (let from = 600; from < 4000; from += 300) { const m = new Moment(); m.hurry = true; for (let t = from; t < from + 2500; t += 33) if (m.feed(t, faceAt(t).points)) { got++; break; } } assert.ok(got >= 10, `${got} of 12`);
});
