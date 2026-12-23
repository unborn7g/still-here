import test from 'node:test';
import assert from 'node:assert/strict';
import { Link } from '../src/link.js';
import { Receiver } from '../src/receiver.js';
import { Sender } from '../src/sender.js';
import { events } from '../madeup/movement.js';

const MADE = events();
// Plays the made-up minute over a network that changes at `when`, and reports what the phone shows after that.
function drop(when, before, after, secs) {
  const phone = new Receiver(), link = new Link((b, now) => phone.accept(b, now)), sender = new Sender(link.send, link.drop, link.backlog), out = []; let i = 0;
  for (let now = 0; now < when + secs * 1000; now += 16) {
    const k = now < when ? before : after; sender.setNetwork(k); link.setNetwork(k);
    while (i < MADE.length && MADE[i].t <= now) sender.take(MADE[i++]);
    link.tick(now); const s = phone.look(now); if (now >= when) out.push({ at: now - when, level: s.level, held: s.held });
  }
  return out;
}

test('when the network drops, a face is never left on screen as if it were live', () => {
  for (const when of [13500, 14200, 15100, 16000]) for (const after of [0, .15, .3, 1]) {
    const seen = drop(when, 30, after, 5), bright = seen.filter((s) => s.level === 'face' && !s.held).at(-1)?.at ?? 0;
    assert.ok(bright < 1700, `${after} kbit/s at ${when}: still bright after ${bright} ms`);
  }
});
test('the heartbeat takes over soon after a drop', () => {
  for (const when of [13500, 14200, 15100, 16000]) {
    const at = drop(when, 30, .3, 8).find((s) => s.level === 'pulse')?.at;
    assert.ok(at < 3500, `took ${at} ms from ${when}`);
  }
});
test('a steady weak network does not flicker between shown and held', () => {
  for (const kbps of [.3, 1, 8, 30]) {
    const seen = drop(12000, kbps, kbps, 14), held = seen.filter((s) => s.held).length / seen.length;
    assert.ok(held < .03, `${kbps} kbit/s: held ${(held * 100).toFixed(0)}%`);
  }
});
test('a clock set right in the middle of a call does not leave the picture stuck', () => {
  let clock = 0; const phone = new Receiver(), sender = new Sender((b) => link.send(b), (l) => link.drop(l), () => link.backlog()), link = new Link((b, now) => phone.accept(b, now + clock));
  let i = 0, stuck = 0, end; sender.setNetwork(30); link.setNetwork(30);
  for (let now = 0; now < 50000; now += 16) {
    if (now > 14000) clock = 60000;                     // the phone's clock leaps a minute ahead
    while (i < MADE.length && MADE[i].t <= now) sender.take(MADE[i++]);
    link.tick(now); const s = phone.look(now + clock); if (now > 14500 && s.level === 'silent') stuck = now; if (now > 45000 && now < 45100) end = s;
  }
  assert.ok(stuck < 40000, `still stuck at ${stuck} ms`); assert.notEqual(end.level, 'silent');
});
test('the clock check never makes a late reading look fresh', () => {
  for (const kbps of [.3, 1, 3]) {
    const phone = new Receiver(), link = new Link((b, now) => phone.accept(b, now)), sender = new Sender(link.send, link.drop, link.backlog); let i = 0;
    sender.setNetwork(kbps); link.setNetwork(kbps);
    for (let now = 0; now < 50000; now += 16) {
      while (i < MADE.length && MADE[i].t <= now) sender.take(MADE[i++]);
      link.tick(now); const s = phone.look(now);
      if (s.heardAgo !== null) assert.ok(now - phone.heardT - s.heardAgo < 3000, `${kbps} kbit/s hides ${now - phone.heardT - s.heardAgo} ms`);
    }
  }
});
