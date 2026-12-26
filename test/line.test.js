import test from 'node:test';
import assert from 'node:assert/strict';
import { Line, ackFor, readAck, unbundle } from '../src/line.js';
import { Receiver } from '../src/receiver.js';
import { KIND, encodeTap } from '../src/codec.js';
import { pack, unpack } from '../src/recording.js';
import { events } from '../madeup/movement.js';

const MADE = events();
const speech = []; for (let t = 1000; t < 60000; t += 60) if (t % 9000 < 6000) speech.push({ kind: 'voice', t, piece: Uint8Array.from({ length: 58 }, (_, i) => (i * 7 + t) & 255) });
const ALL = [...MADE, ...speech].sort((a, b) => a.t - b.t);

// A phone at the end of a real pipe: one direction at `speed(t)` kbit/s, everything in order, like the internet's TCP.
function call(speed, { from = 0, to = 60000, each } = {}) {
  const pipe = [], back = [], phone = new Receiver(); let i = 0, ackAt = -Infinity, owed = null;
  const line = new Line((m) => pipe.push({ m, left: (m.length + 80) * 8 }));
  line.now = 0; line.join();
  for (let now = 0; now < to; now += 10) {
    while (i < ALL.length && ALL[i].t <= now) line.take(ALL[i++]);
    line.tick(now);
    let bits = speed(now) * 10;
    while (pipe.length && bits > 0) {
      const p = pipe[0], used = Math.min(bits, p.left); p.left -= used; bits -= used; if (p.left > 0) break;
      pipe.shift(); const { seq, packets } = unbundle(p.m);
      for (const q of packets) phone.accept(q, now + 150); owed = seq;
    }
    if (owed !== null && now - ackAt > 240) { back.push({ at: now + 300, seq: owed }); owed = null; ackAt = now; }
    while (back.length && back[0].at <= now) line.ack(back.shift().seq);
    if (now >= from) each?.({ now, line, phone, seen: phone.look(now + 150), waiting: pipe.reduce((s, p) => s + p.left, 0) / Math.max(.01, speed(now)) });
  }
  return { line, phone };
}
const share = (speed, from, ok) => { let n = 0, yes = 0; call(speed, { from, each: (x) => { n++; yes += ok(x) ? 1 : 0; } }); return yes / n; };

test('a call finds the right level for the network by itself', () => {
  assert.ok(share(() => 40, 8000, (x) => x.seen.level === 'face' || x.seen.level === 'away' || x.seen.level === 'silent') > .98);
  assert.ok(share(() => 6, 20000, (x) => x.line.level === 'breath') > .7, 'at 6 kbit/s it should mostly settle on breathing');
  assert.ok(share(() => .8, 25000, (x) => x.line.level === 'pulse') > .7, 'at 0.8 kbit/s it should mostly settle on the heartbeat');
});
test('what the phone shows stays close to live, even on a bad network', () => {
  for (const [kbps, limit] of [[40, 400], [12, 2600], [3, 4000]]) {
    const late = []; call(() => kbps, { from: 15000, each: (x) => late.push(x.waiting) });
    late.sort((a, b) => a - b); assert.ok(late[Math.floor(late.length * .95)] < limit, `${kbps} kbit/s: ${late[Math.floor(late.length * .95)]} ms waiting`);
  }
});
test('a call recovers after the network disappears for 10 seconds', () => {
  let level = [], lied = 0;
  call((t) => (t > 20000 && t < 30000 ? 0 : 40), { each: (x) => { if (x.now > 26000 && x.now < 30000 && x.seen.level !== 'silent') lied++; if (x.now > 40000 && x.now < 43000) level.push(x.seen.level); } });
  assert.equal(lied, 0);
  assert.ok(level.every((l) => l === 'face'), `after: ${[...new Set(level)]}`);
});
test('voice arrives whole and in order', () => {
  const heard = []; call(() => 60, { each: (x) => { for (const h of x.phone.takeVoice(x.now + 150)) h.pieces.forEach((p, i) => heard.push([h.t + i * 60, p])); } });
  assert.ok(heard.length > speech.length * .97, `${heard.length} of ${speech.length}`);
  for (const [t, p] of heard) assert.deepEqual([...p], [...speech.find((s) => Math.abs(s.t - t) < 2).piece]);
});
test('a kept minute keeps the voice too', () => {
  const file = pack({ name: 'Tobi', look: {}, madeUp: true, madeAt: '2026-12-23', length: 60000 }, ALL), back = unpack(file);
  assert.equal(back.voice, true); assert.equal(back.madeUp, true);
  const v = back.events.filter((e) => e.kind === 'voice'); assert.equal(v.length, speech.length);
  assert.deepEqual([...v[100].piece], [...speech[100].piece]);
  console.log(`   one minute with voice: ${(file.length / 1024).toFixed(0)} KB`);
});

test('answers that wait before leaving are not mistaken for a slow network', () => {
  const pipe = [], back = []; let owed = null, owedAt = 0, ackAt = 0, i = 0, low = 0, n = 0;
  const line = new Line((m) => pipe.push({ m, at: line.now + 150 })); line.now = 0; line.join();
  for (let now = 0; now < 40000; now += 10) {
    while (i < ALL.length && ALL[i].t <= now) line.take(ALL[i++]);
    line.tick(now);
    while (pipe.length && pipe[0].at <= now) { owed = unbundle(pipe.shift().m).seq; owedAt = now; }
    if (owed !== null && now - ackAt >= 1200) { back.push({ at: now + 150, b: ackFor(owed, now - owedAt) }); owed = null; ackAt = now; }
    while (back.length && back[0].at <= now) line.ack(...readAck(back.shift().b));
    if (now > 12000) { n++; if (line.level !== 'face') low++; }
  }
  assert.ok(low / n < .05, `dropped below the face ${(low / n * 100).toFixed(0)}% of the time on a perfect network`);
});

test('someone with only a microphone still gets heard', () => {
  const pipe = [], back = [], out = new Receiver(); let i = 0, first = null;
  const line = new Line((m) => pipe.push({ m, at: line.now + 120 })); line.now = 0; line.join();
  for (let now = 0; now < 20000; now += 10) {
    while (i < speech.length && speech[i].t <= now) line.take(speech[i++]);
    line.tick(now);
    while (pipe.length && pipe[0].at <= now) { const { seq, packets } = unbundle(pipe.shift().m); for (const p of packets) { out.accept(p, now); first ??= now; } back.push({ at: now + 120, seq }); }
    while (back.length && back[0].at <= now) line.ack(back.shift().seq);
  }
  assert.ok(first !== null && first < 6000, `first heard at ${first}`);
});

test('a sudden drop to a trickle settles on "still here" instead of flickering', () => {
  let silent = 0, n = 0;
  call((t) => t < 15000 ? 900 : 3, { from: 32000, each: ({ seen }) => { n++; if (seen.level === 'silent') silent++; } });
  assert.ok(silent / n < .1, `silent ${(silent / n * 100).toFixed(0)}% of the time`);
});
test('after a dip, the face is back within a few seconds', () => {
  for (const low of [.0001, 1, 3, 6]) for (const long of [5000, 12000]) for (const off of [0, 700, 1500]) {
    const a = 12000 + off, b = a + long; let at = Infinity;
    call((t) => (t > a && t < b ? low : 40), { to: b + 9000, from: b, each: (x) => { if (at === Infinity && x.line.level === 'face' && x.waiting < 300) at = x.now - b; } });
    assert.ok(at < 5500, `${low} kbit/s for ${long / 1000} s: took ${at} ms`);
  }
});
test('asking for more does not drown a line that stays weak', () => {
  for (const kbps of [1, 3, 6]) {
    const late = []; call((t) => (t < 12000 ? 40 : kbps), { from: 22000, each: (x) => late.push(x.waiting) });
    late.sort((a, b) => a - b); assert.ok(late[late.length >> 1] < 1500, `${kbps} kbit/s: ${late[late.length >> 1]} ms waiting`);
  }
});
test('after a dip, the voice is soon close to live again', () => {
  for (const low of [.0001, 1, 3, 6, 12]) {
    let most = 0, after = 0;
    call((t) => (t > 12000 && t < 18000 ? low : 40), { to: 32000, each: (x) => { most = Math.max(most, x.phone.voiceDelay); if (x.now > 24000) after = Math.max(after, x.phone.voiceDelay, x.seen.layers.face ? x.phone.face.delay : 0); } });
    assert.ok(most <= 1500 && after < 600, `${low} kbit/s: up to ${Math.round(most)} ms, later ${Math.round(after)} ms`);
  }
});

// "I'm here"
const tapAt = (speed, at, to = at + 20000) => { let sent = false, got = [], said = [], levels = new Set(), beats = new Set(); const out = call(speed, { to, each: (x) => {
  if (!sent && x.now >= at) { x.line.landed = () => said.push(x.line.now); assert.equal(x.line.sayHere(), true); assert.equal(x.line.sayHere(), false, 'one at a time'); sent = true; }
  if (x.phone.takeTap()) got.push(x.now); if (x.now > at - 6000) levels.add(x.seen.level); if (x.now > at) for (const b of x.phone.beats) beats.add(b); } }); return { ...out, got, said, levels, beats }; };
test('a tap gets through at every level, even when only a heartbeat does', () => {
  for (const [kbps, limit] of [[40, 700], [12, 1500], [3, 3500], [.8, 5000], [.4, 7000]]) {
    const r = tapAt(() => kbps, 32000, 43000); assert.equal(r.got.length, 1, `${kbps} kbit/s: ${r.got}`); assert.ok(r.got[0] - 32000 < limit, `${kbps} kbit/s: ${r.got[0] - 32000} ms`);
    assert.equal(r.said.length, 1); assert.ok(r.said[0] >= r.got[0], 'said before it was true');
  }
});
test('taps cost the heartbeat nothing, over many weak networks', () => {
  const run = (kbps, off) => { let shown = 0, all = 0, sent = 0, got = 0, said = 0; const beats = new Set();
    call(() => kbps, { from: 20000, to: 43000, each: (x) => { x.line.landed = () => said++; if (off !== null && (x.now - off) % 5000 === 0) sent += x.line.sayHere() ? 1 : 0; got += x.phone.takeTap() ? 1 : 0; all++; if (!['silent', 'waiting', 'away'].includes(x.seen.level)) shown++; for (const b of x.phone.beats) beats.add(b); } });
    assert.ok(got <= sent && said <= got); return { shown: shown / all, beats: beats.size, sent, got }; };
  const sum = { a: 0, b: 0, beatsA: 0, beatsB: 0, sent: 0, got: 0 };
  for (const k of [.4, .5, .6, .8, 1, 1.2]) for (const off of [700, 3100]) { const a = run(k, null), b = run(k, off); sum.a += a.shown; sum.b += b.shown; sum.beatsA += a.beats; sum.beatsB += b.beats; sum.sent += b.sent; sum.got += b.got; }
  assert.ok(sum.b > sum.a * .95, `shown ${sum.b} against ${sum.a}`); assert.ok(sum.beatsB >= sum.beatsA * .95, `${sum.beatsB} heartbeats against ${sum.beatsA}`); assert.ok(sum.got > sum.sent * .7, `${sum.got} of ${sum.sent} arrived`);
});
test('a tap that didn\'t arrive shows nothing on either side, then or later', () => {
  const r = tapAt((t) => (t > 29000 && t < 43000 ? 0 : 40), 32000, 60000); assert.deepEqual(r.got, []); assert.deepEqual(r.said, []); assert.equal(r.line.tap, null);
});
test('a tap is never taken for a reading, and an older app skips it', () => {
  const a = new Receiver(), b = new Receiver(), bytes = encodeTap({ t: 5000, id: 7 }); assert.equal(bytes[0], KIND.empty); assert.ok(bytes.length < 7);
  const s = new Line((m) => { for (const q of unbundle(m).packets) { a.accept(q, s.now + 100); b.accept(q, s.now + 100); } }); s.join(); for (const e of ALL) { if (e.t > 6000) break; s.now = e.t; s.take(e); s.tick(e.t); }
  b.accept(bytes, 5900); for (const t of [5950, 6500, 9000, 15000]) { const now = JSON.stringify(a.look(t)); assert.equal(JSON.stringify(b.look(t)), now); } assert.equal(b.takeTap(), true); assert.equal(b.takeTap(), false); b.accept(bytes, 5960); assert.equal(b.takeTap(), false, 'the same tap twice');
  const only = new Receiver(); only.accept(bytes, 5100); const seen = only.look(5200); assert.equal(seen.heartKnown, false); assert.equal(seen.beat, null); assert.equal(seen.level, 'waiting');
});
