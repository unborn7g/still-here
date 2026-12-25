import test from 'node:test';
import assert from 'node:assert/strict';
import { reveal } from '../app/relay.js';

const NAME = '0a1b2c3d-1111-4222-8333-444455556666.local';
test('on the same Wi-Fi, a hidden address is put back so the two sides can find each other', () => {
  const line = JSON.stringify({ type: 'rtc', candidate: { candidate: `candidate:1 1 udp 2113937151 ${NAME} 50123 typ host` } });
  assert.equal(JSON.parse(reveal(line, '::ffff:192.168.43.20')).candidate.candidate, 'candidate:1 1 udp 2113937151 192.168.43.20 50123 typ host');
});
test('other messages pass through untouched', () => {
  for (const m of ['pong', JSON.stringify({ type: 'hello', name: 'My printer.local' })]) assert.equal(reveal(m, '192.168.43.20'), m);
});
