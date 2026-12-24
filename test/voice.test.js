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
test('while catching up, pieces of sound are skipped, never played over each other', async () => {
  const { Speaker } = await import('../src/voice.js');
  const played = [], ctx = { state: 'running', currentTime: 0, destination: {}, createBuffer: () => ({ copyToChannel() {} }), createBufferSource: () => ({ connect() {}, start(at) { played.push(at); } }) };
  const s = Object.assign(Object.create(Speaker.prototype), { end: 0, next: null, playing: new Set(), ctx, decoder: { decodeFrame: () => ({ samplesDecoded: 2880, channelData: [new Float32Array(2880)] }) } });
  // Steady speech. It runs 1.4 s behind for a while, then the network recovers and 0.3 s is enough.
  for (let i = 0; i < 300; i++) { ctx.currentTime = i * .06; const lag = i < 100 ? 1400 : Math.max(300, 1400 * .95 ** (i - 100)); s.play({ t: i * 60, pieces: [new Uint8Array(5)], wait: lag }); }
  for (let i = 1; i < played.length; i++) assert.ok(played[i] - played[i - 1] > .06 - 1e-6, `overlap at ${played[i]}`);
  assert.ok(s.end - ctx.currentTime < .6, `still ${s.end - ctx.currentTime} s behind`);
  assert.ok(played.length > 270, `${played.length} of 300 played`);
});
