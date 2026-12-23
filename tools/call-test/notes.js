// Turns both sets of readings into plain notes. The webcam reader is the yardstick, and the ring is the true breathing speed.
import { BREATH } from '../camera-test/notes.js';
export { BREATH };
export const LEVELS = [{ id: 'good', name: 'Good call', kbps: 900 }, { id: 'middling', name: 'Middling call', kbps: 300 }, { id: 'poor', name: 'Poor call', kbps: 120 }];
const TRUE = 60000 / BREATH, SETTLE = 8000;       // each change gets 8 s to settle before it counts

const middle = (l) => { const s = [...l].sort((a, b) => a - b); return s.length ? s[s.length >> 1] : undefined; };
const mean = (l) => (l.length ? l.reduce((a, b) => a + b, 0) / l.length : undefined);

function even(rows, from, to, shift = 0) {        // a pulse wave, resampled every 40 ms
  const out = []; let i = 0;
  for (let t = from; t < to; t += 40) { while (i < rows.length - 1 && rows[i + 1][1] - shift <= t) i++; const a = rows[i]; if (!a || Math.abs(a[1] - shift - t) > 300) return null; out.push(a[2]); }
  return out;
}
function match(a, b) { const x = mean(a), y = mean(b); let xy = 0, xx = 0, yy = 0; a.forEach((v, i) => { xy += (v - x) * (b[i] - y); xx += (v - x) ** 2; yy += (b[i] - y) ** 2; }); return xx && yy ? xy / Math.sqrt(xx * yy) : 0; }

// How well a line matches another, in short stretches so a slow drift doesn't count against it. Tries each delay and keeps the best.
function best(line, other, from, to, size, lags) {
  let top, at = 0;
  const parts = []; for (let t = from; t + size <= to; t += size / 2) parts.push(t);
  for (const l of lags) {
    const m = []; for (const t of parts) { const a = other(t, t + size), b = even(line, t, t + size, l); if (a && b) m.push(match(a, b)); }
    if (m.length >= Math.max(1, parts.length / 2) && mean(m) > (top ?? 0)) { top = mean(m); at = l; }
  }
  return [top, at];
}
const steps = (from, to, by) => Array.from({ length: Math.floor((to - from) / by) }, (_, i) => from + i * by);

export function compare(L, from, to) {
  const a = from + SETTLE, within = (l) => l.filter((x) => x[0] >= a && x[0] < to), secs = (to - a) / 1000;
  const side = (s) => {
    const [follows = 0] = best(s.breath, (t, z) => steps(t, z, 40).map((x) => -Math.cos(((x + (L.zero ?? 0)) / BREATH) * 2 * Math.PI)), a, to - 2500, 12000, steps(-500, BREATH - 500, 200));
    const rate = within(s.rate), pulse = within(s.pulse), frames = within(s.frames);
    return { follows, breaths: middle(rate.filter((x) => x[4]).map((x) => x[2])), pulse: middle(pulse.filter((x) => x[4]).map((x) => x[2])),
      sure: pulse.length ? pulse.filter((x) => x[4]).length / pulse.length : 0, fps: frames.reduce((n, x) => n + x[1], 0) / secs };
  };
  const near = side(L.near), far = side(L.far), good = within(L.near.pulse).filter((x) => x[4]), gaps = [];
  for (const p of within(L.far.pulse)) if (p[4]) { const n = good.reduce((m, x) => (!m || Math.abs(x[1] - p[1]) < Math.abs(m[1] - p[1]) ? x : m), null); if (n && Math.abs(n[1] - p[1]) < 3000) gaps.push(Math.abs(n[2] - p[2])); }
  // Do the two readers' lines rise and fall together?
  const both = (k, size) => best(L.far[k], (t, z) => even(L.near[k], t, z), a, to - 2500, size, steps(-1000, 2000, 40))[0], beats = both('wave', 6000), chest = both('breath', 12000);
  const call = L.call.filter((x) => x[0] >= a && x[0] < to), cpu = L.cpu.filter((x) => x[0] >= a && x[0] < to);
  return { near, far, apart: mean(gaps), pairs: gaps.length, beats, chest, kbps: middle(call.map((x) => x[1])), size: middle(call.map((x) => x[3])), cpu: mean(cpu.map((x) => x[1])) };
}

export function verdict(c) {
  const breath = c.near.follows < .45 ? 'unclear' : c.chest >= .7 && c.far.follows >= c.near.follows * .8 ? 'yes' : c.chest >= .5 || c.far.follows >= .4 ? 'partly' : 'no';
  const share = c.far.sure / (c.near.sure || 1);
  const heart = c.near.sure < .4 ? 'unclear' : share < .3 || !c.pairs ? 'no' : share >= .75 && c.apart <= 4 ? 'yes' : 'partly';
  return { breath, heart };
}

export function report(L) {
  const out = [], sec = (ms) => (ms === undefined ? 'never' : `${(ms / 1000).toFixed(1)}s`), n = (v, d = 0) => (v === undefined ? 'none' : v.toFixed(d));
  const WORD = { yes: 'YES', partly: 'PARTLY', no: 'NO', unclear: 'CAN\'T TELL (the webcam reader wasn\'t steady either)' };
  out.push('STILL HERE CALL TEST', `Ended after ${sec(L.end)}: ${L.why}.`, '');
  out.push('1. TWO READERS AT ONCE');
  out.push(`Webcam reader running after ${sec(L.near.ranAt)}. Call reader running after ${sec(L.far.ranAt)}.`);
  out.push(L.picture ? `Presage handed the webcam picture over at ${L.picture.w}x${L.picture.h}, from ${sec(L.picture.at)}.` : 'Presage never handed the webcam picture over.');
  const errors = (s) => s.errors.map((e) => `${sec(e[0])} ${e.slice(1).join(': ')}`).join(' | ') || 'none';
  out.push(`Webcam reader errors: ${errors(L.near)}`, `Call reader errors: ${errors(L.far)}`);
  if (L.trouble) out.push(`The page said: ${L.trouble}`);
  const at = (id) => L.steps.findIndex((s) => s[1] === id);
  LEVELS.forEach((v, i) => {
    const k = at(v.id); out.push('', `${i + 2}. ${v.name.toUpperCase()} (${v.kbps} kbit/s)`);
    const from = L.steps[k]?.[0], to = L.steps[k + 1]?.[0] ?? L.end; if (k < 0 || to - from < SETTLE + 15000) { out.push(k < 0 ? 'Not reached.' : 'Too short to judge.'); return; }
    const c = compare(L, from, to), w = verdict(c);
    out.push(`Breathing readable: ${WORD[w.breath]}`, `Heartbeat readable: ${WORD[w.heart]}`);
    out.push(`  Breathing, match with the ring (1 is perfect): webcam ${n(c.near.follows, 2)}, call ${n(c.far.follows, 2)}. Breaths a minute (the ring is ${TRUE}): webcam ${n(c.near.breaths, 1)}, call ${n(c.far.breaths, 1)}.`);
    out.push(`  Heart rate: webcam ${n(c.near.pulse)}, call ${n(c.far.pulse)}${c.pairs ? `, ${n(c.apart, 1)} apart on average` : ''}. Marked steady: webcam ${Math.round(c.near.sure * 100)}%, call ${Math.round(c.far.sure * 100)}% of the time.`);
    out.push(`  Both readers together (1 is perfect): breathing lines ${n(c.chest, 2)}, pulse waves ${n(c.beats, 2)}.`);
    out.push(`  Pictures a second: webcam ${n(c.near.fps)}, call ${n(c.far.fps)}. Call video really ran at ${n(c.kbps)} kbit/s, ${n(c.size)} lines high. Laptop ${n(c.cpu)}% busy.`);
  });
  const held = (s) => { const m = {}; s.hints.forEach((h, i) => { m[h[1]] = (m[h[1]] ?? 0) + (s.hints[i + 1]?.[0] ?? L.end) - h[0]; }); return Object.entries(m).filter(([k]) => k !== 'Ok').map(([k, x]) => `${k} (${sec(x)})`).join(', ') || 'none'; };
  out.push('', 'WARNINGS', `Webcam reader: ${held(L.near)}`, `Call reader: ${held(L.far)}`);
  const ran = (s) => (s.ranAt === undefined ? 0 : (L.end - s.ranAt) / 60000), { before, after } = L.credits ?? {};
  out.push('', 'CREDITS', 'Presage\'s kit doesn\'t report credits, so these come from your account page.');
  out.push(before !== undefined && after !== undefined ? `You typed ${before} before and ${after} after: ${+(before - after).toFixed(2)} used.` : 'Before and after weren\'t both filled in.');
  out.push(`Reading time: webcam ${ran(L.near).toFixed(1)} min, call ${ran(L.far).toFixed(1)} min. At about 2 a minute each, that would be about ${Math.round((ran(L.near) + ran(L.far)) * 2)}.`);
  out.push('', 'This squeezes the picture the way a call does. It doesn\'t copy a bad mobile signal that loses pieces, or a phone\'s camera.');
  return out.join('\n') + '\n';
}
