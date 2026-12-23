import test from 'node:test';
import assert from 'node:assert/strict';
import { BREATH, report } from '../tools/camera-test/notes.js';

// A pretend session where every answer is known.
function session({ follows = true, keepsWaving = false } = {}) {
  const L = { zero: 1234, end: 260_000, why: 'Presage stopped', states: [[2000, 'Starting'], [3000, 'Running'], [259000, 'Error']], errors: [[255000, 5, 'network']], hints: [[3000, 'Ok'], [150500, 'NoFaceFound'], [163000, 'Ok']],
    network: [[212000, 'off']], steps: [[3000, 'settle'], [13000, 'quiet1'], [73000, 'talk'], [93000, 'quiet2'], [128000, 'smile'], [133000, 'eyes'], [138000, 'open'], [143000, 'nod'], [149000, 'leave'], [162000, 'back'], [202000, 'wifi']],
    breath: [], pulse: [], face: [], rate: [] };
  let seed = 1; const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let t = 15000; t < 254000; t += 33) {
    const talking = t > 73000 && t < 97000, away = t > 151000 && t < 163000;
    if (away && !keepsWaving) continue;
    const ring = -Math.cos(((t - 600 + L.zero) / BREATH) * 2 * Math.PI);
    L.breath.push([t, t, follows && !talking && !away ? ring + (rand() - .5) * .4 : (rand() - .5) * 2, t > 33000 && !talking && !away ? 1 : 0]);
    if (!away) L.face.push([t, t, 1, []]);
    if (t > 20000) L.pulse.push([t, t, 70, 60, 1]);
  }
  return L;
}

test('the notes are right for a good session', () => {
  const text = report(session());
  assert.match(text, /First reading: 12\.0s\. Marked steady: 30\.0s/);
  assert.match(text, /, 0\.6s behind it/);
  const back = Number(text.match(/follows the ring again in ([\d.]+)s/)[1]);
  assert.ok(back <= 5, `after talking: ${back}`);
  assert.match(text, /"no face" after 1\.5s\. Last face points after 2\.0s/);
  assert.match(text, /breathing line stopped, 2\.0s after/);
  assert.match(text, /Last breathing reading 42\.0s later/);
  assert.match(text, /gave an error 43\.0s after/);
});
test('a line that is only noise is not called breathing', () => {
  const text = report(session({ follows: false }));
  assert.match(text, /Follows the ring from: never/);
});
test('it notices if the line keeps going while nobody is there', () => {
  assert.match(report(session({ keepsWaving: true })), /KEPT SENDING while away/);
});
test('when it never starts, the notes say what Presage was complaining about', () => {
  const L = { ...session(), states: [[7000, 'Idle'], [8400, 'Starting']], errors: [], hints: [[9000, 'CameraTuning'], [20000, 'NoFaceFound']], batches: 0, end: 60000, tries: [[0, 'everything']], cameras: ['Webcam'], reach: 'yes (300 ms)' };
  const text = report(L);
  assert.match(text, /Camera checks: CameraTuning \(11\.0s\), NoFaceFound \(40\.0s\)/);
  assert.match(text, /Starting 8\.4s/); assert.match(text, /reach Presage: yes/);
});
