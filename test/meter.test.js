import assert from 'node:assert/strict';
import test from 'node:test';
import { ZONES, placeOf, rangeText, speedAt, speedText, zoneAt } from '../phone/meter.js';
import { Sender } from '../src/sender.js';
import { LEAST } from '../src/video.js';

test('the meter names the ranges a call really uses', () => { assert.deepEqual(ZONES.map((_, i) => rangeText(i)), ['below 0.3', '0.3 to 1.5', '1.5 to 14', '14 to 90', '90 and up']); });
test('at every point of the slider, the named range is what the sender would carry', () => {
  const s = new Sender(() => {}); s.useVoice(true); let was = -1;
  for (let i = 0; i <= 1000; i++) {
    const k = speedAt(i / 1000), n = Number(speedText(k)); s.setNetwork(k); assert.ok(k >= was, `goes back at ${i}`); was = k;
    const carried = k >= LEAST ? 'video' : s.carries('face') ? 'face' : s.carries('breath') ? 'breath' : s.carries('pulse') ? 'pulse' : 'nothing';
    assert.equal(ZONES[zoneAt(k)].name, carried); assert.equal(zoneAt(n), zoneAt(k), `${k} shows as ${n}`);
  }
});
test('a speed and its place on the slider agree', () => { for (const k of [0, .1, .3, .6, 1.5, 4, 14, 30, 90, 300]) assert.ok(Math.abs(speedAt(placeOf(k)) - k) < 1e-6 * Math.max(1, k), `${k}`); assert.equal(speedText(speedAt(Math.round(placeOf(30) * 1000) / 1000)), '30'); });
