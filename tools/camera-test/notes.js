// Turns the readings into plain notes.
export const BREATH = 6000;         // the ring takes 3 s in, 3 s out, timed from the computer's clock

const mean = (l) => l.reduce((s, v) => s + v, 0) / l.length;
function match(a, b) {              // 1 = moves exactly together, 0 = unrelated
  const x = mean(a), y = mean(b); let xy = 0, xx = 0, yy = 0;
  a.forEach((v, i) => { xy += (v - x) * (b[i] - y); xx += (v - x) ** 2; yy += (b[i] - y) ** 2; });
  return xx && yy ? xy / Math.sqrt(xx * yy) : 0;
}

// How well the chest line follows the ring between two moments, for a given delay.
export function following(breath, zero, from, to, lag) {
  const s = breath.filter((b) => b[0] >= from && b[0] <= to);
  if (s.length < 20 || s.at(-1)[0] - s[0][0] < (to - from) * .7) return 0;
  return match(s.map((b) => b[2]), s.map((b) => -Math.cos(((b[0] - lag + zero) / BREATH) * 2 * Math.PI)));
}

export function report(L) {
  const zero = L.zero ?? 0, sec = (ms) => `${(ms / 1000).toFixed(1)}s`, out = [];
  const at = (id) => L.steps.find((s) => s[1] === id)?.[0], after = (id) => { const i = L.steps.findIndex((s) => s[1] === id); return L.steps[i + 1]?.[0] ?? L.end; };
  const run = L.ranAt ?? L.states.find((s) => s[1] === 'Running')?.[0];
  const held = (list) => { const m = {}; list.forEach((h, i) => { m[h[1]] = (m[h[1]] ?? 0) + (list[i + 1]?.[0] ?? L.end) - h[0]; }); return Object.entries(m).map(([k, v]) => `${k} (${sec(v)})`).join(', ') || 'none'; };
  const first = (list, from, ok = () => true) => list.find((x) => x[0] >= from && ok(x))?.[0];
  const span = (from, t) => (t === undefined || from === undefined ? 'never' : sec(t - from));

  // find the delay once, from the best quiet stretch, then hold it fixed
  let lag = 0, best = 0;
  for (const id of ['quiet1', 'quiet2', 'back']) if (at(id) !== undefined) for (let l = 0; l < BREATH; l += 200) {
    const m = following(L.breath, zero, after(id) - 24000, after(id), l); if (m > best) { best = m; lag = l; }
  }
  const starts = (from, to) => { for (let t = from; t + 9000 <= to; t += 500) if (following(L.breath, zero, t, t + 9000, lag) > .7) return t; };

  out.push('STILL HERE CAMERA TEST', `Ended after ${sec(L.end)}: ${L.why}.`, '');
  out.push(`Presage running after: ${span(0, run)}`);
  if (L.ranWhy) out.push(`How I knew: ${L.ranWhy}.`);
  if (L.tries?.length) out.push(`Tried: ${L.tries.map((t) => `${t[1]} at ${sec(t[0])}`).join(', ')}.`);
  if (L.cameras) out.push(`Cameras: ${L.cameras.join(', ') || 'none found'}.`);
  if (L.reach) out.push(`Can this PC reach Presage: ${L.reach}.`);
  if (run === undefined) {
    out.push('', `Presage went through: ${L.states.map((s) => `${s[1]} ${sec(s[0])}`).join(', ') || 'nothing'}`);
    out.push(`Camera checks: ${held(L.hints)}`, `Batches of readings: ${L.batches ?? 0}`);
    out.push(`Errors: ${L.errors.map((e) => `${sec(e[0])} code ${e[1]}: ${e[2]}`).join(' | ') || 'none'}`);
    return out.join('\n') + '\n';
  }
  out.push('', '1. BREATHING (times count from when Presage started running)');
  out.push(`First reading: ${span(run, first(L.breath, run))}. Marked steady: ${span(run, first(L.breath, run, (b) => b[3]))}.`);
  out.push(`Best match with the ring: ${best.toFixed(2)} (1 is perfect, above 0.7 counts as following), ${sec(lag)} behind it.`);
  if (at('quiet1') !== undefined) out.push(`Follows the ring from: ${span(run, best > .7 ? starts(at('quiet1'), after('quiet1')) : undefined)}`);
  if (at('quiet2') !== undefined) { const t = at('quiet2'); out.push(`After talking, steady again in ${span(t, first(L.breath, t, (b) => b[3]))}, follows the ring again in ${span(t, best > .7 ? starts(t, after('quiet2')) : undefined)}.`); }
  if (at('talk') !== undefined) { const s = L.breath.filter((b) => b[0] >= at('talk') && b[0] < after('talk')); out.push(`While talking: ${s.length} readings, ${s.length ? Math.round((s.filter((b) => b[3]).length / s.length) * 100) : 0}% marked steady.`); }
  out.push('', '2. LEAVING THE PICTURE');
  if (at('leave') !== undefined) {
    const a = at('leave'), b = after('leave'), last = (l) => l.filter((x) => x[0] >= a && x[0] < b).at(-1)?.[0];
    const sat = first(L.hints, a, (h) => h[1] === 'NoFaceFound' && h[0] < b), tail = L.breath.filter((x) => x[0] >= b - 5000 && x[0] < b);
    out.push(`Asked to leave at ${sec(a)}, called back at ${sec(b)}.`);
    out.push(`Presage said "no face" after ${span(a, sat)}. Last face points after ${span(a, last(L.face))}.`);
    out.push(tail.length ? `The breathing line KEPT SENDING while away: ${tail.length} readings in the last 5 seconds, ${tail.filter((x) => x[3]).length} marked steady, moving by ${(Math.max(...tail.map((x) => x[2])) - Math.min(...tail.map((x) => x[2]))).toFixed(4)}.` : `The breathing line stopped, ${span(a, last(L.breath))} after being asked to leave.`);
    out.push(`Coming back: face points in ${span(b, first(L.face, b))}, breathing in ${span(b, first(L.breath, b))}, steady in ${span(b, first(L.breath, b, (x) => x[3]))}, follows the ring in ${span(b, best > .7 ? starts(b, after('back')) : undefined)}.`);
  } else out.push('Not reached.');
  out.push('', '3. WI-FI OFF');
  if (at('wifi') !== undefined) {
    const off = first(L.network, at('wifi') - 5000, (n) => n[1] === 'off'), from = off ?? at('wifi'), end = (l) => l.at(-1)?.[0], err = first(L.errors, at('wifi'));
    out.push(off === undefined ? 'I didn\'t see the network go off, so these count from when I asked.' : `Network went off at ${sec(off)}.`);
    out.push(`Last breathing reading ${span(from, end(L.breath))} later, last pulse ${span(from, end(L.pulse))}, last face points ${span(from, end(L.face))}.`);
    out.push(err === undefined ? 'No error appeared before the test ended.' : `Presage gave an error ${span(from, err)} after.`);
  } else out.push('Not reached.');
  out.push('', '4. PULSE AND FACE');
  out.push(`Heart rate first seen: ${span(run, first(L.pulse, run))}. Marked steady: ${span(run, first(L.pulse, run, (p) => p[4]))}.`);
  const f = L.face.filter((x) => x[0] >= (at('quiet1') ?? run) && x[0] < (after('quiet1') ?? L.end)), len = (f.at(-1)?.[0] - f[0]?.[0]) / 1000;
  out.push(f.length > 1 ? `Face points: ${(f.length / len).toFixed(1)} times a second.` : `Face points: none.${L.oddFace ? ` (Presage sent ${L.oddFace} points, not 478.)` : ''}`);
  out.push('', `Camera warnings: ${held(L.hints)}`);
  out.push(`Errors: ${L.errors.map((e) => `${sec(e[0])} code ${e[1]}: ${e[2]}`).join(' | ') || 'none'}`);
  return out.join('\n') + '\n';
}
