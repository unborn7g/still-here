import test from 'node:test';
import assert from 'node:assert/strict';
import { BREATH, compare, report, verdict } from '../tools/call-test/notes.js';

// One minute of a person breathing with the ring, heart at 66. The call side is late, and can be made wrong.
function made({ late = 700, pulse = 0, sure = 1, flat = false, webcamSure = 1 } = {}) {
  const side = (delay, off, ok, still) => {
    const s = { breath: [], rate: [], pulse: [], wave: [], face: [], hints: [], states: [], errors: [], frames: [], ranAt: 0 };
    for (let t = 0; t < 60000; t += 50) {
      const r = t + delay, noise = Math.sin(t * 12.9898) * 43758.5453 % 1;
      s.breath.push([r, t, still ? noise : -Math.cos((t / BREATH) * 2 * Math.PI), 1]); s.wave.push([r, t, still ? noise : Math.sin((t / 909) * 2 * Math.PI) ** 3]);
      if (t % 1000 === 0) { s.rate.push([r, t, 10, 90, still ? 0 : 1]); s.pulse.push([r, t, 66 + off, 90, (t / 1000) % 10 < ok * 10 ? 1 : 0]); }
      if (t % 200 === 0) s.frames.push([r, 6, 0]);
    }
    return s;
  };
  return { near: side(200, 0, webcamSure, false), far: side(late, pulse, sure, flat), steps: [[0, 'good']], call: [[20000, 850, 640, 480, 30, 0, 'video/VP8']], cpu: [[20000, 40]], credits: { before: 2950, after: 2938 }, zero: 0, end: 60000, why: 'all steps done', picture: { w: 640, h: 480, at: 100 } };
}
const judge = (o) => verdict(compare(made(o), 0, 60000));

test('a good copy counts as readable', () => {
  assert.deepEqual(judge(), { breath: 'yes', heart: 'yes' });
  const c = compare(made(), 0, 60000); assert.ok(c.beats > .95, `beats ${c.beats}`); assert.ok(Math.abs(c.far.fps - 30) < 1);
});
test('a wrong or unsure heart rate does not', () => {
  assert.equal(judge({ pulse: 15 }).heart, 'partly');
  assert.equal(judge({ sure: .1 }).heart, 'no');
});
test('noise is not called breathing', () => { assert.equal(judge({ flat: true }).breath, 'no'); });
test('it won\'t judge the call when the webcam itself was unsure', () => { assert.equal(judge({ webcamSure: .2 }).heart, 'unclear'); });
test('the notes say what the credits came to', () => {
  const text = report(made()); assert.match(text, /12 used/); assert.match(text, /Heartbeat readable: YES/); assert.match(text, /MIDDLING CALL.*\nNot reached/);
});
