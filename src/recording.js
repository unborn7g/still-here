// A kept minute is one small file: a header, then the same packets the call uses.
// "Made up" is written inside the file, so the page can't show it without the label.
import { BREATH_STEP, Decoder, KIND, VOICE_STEP } from './codec.js';
import { Sender } from './sender.js';

const MAGIC = [83, 72, 49];         // "SH1"
const DOTS = [KIND.empty, 68];      // marks the packet that holds the person's dots. Older pages skip it and use the drawing

// dots: from portrait.js, only if the person said yes. voice: false leaves the voice out and changes nothing else.
export function pack({ name, look, madeUp, madeAt, length, dots = null, voice: wanted = true }, events) {
  let parts = [];
  const sender = new Sender((bytes) => parts.push(bytes)), voice = events.some((e) => e.kind === 'voice');
  sender.useVoice(voice);
  for (const e of events) sender.take(e);
  sender.sendVoice(); const spoken = voice && wanted; if (!wanted) parts = parts.filter((p) => p[0] !== KIND.voice);           // the readings are packed first, then the voice is taken out, so they stay byte for byte the same
  if (dots) { const p = new Uint8Array(2 + dots.length); p.set(DOTS); p.set(dots, 2); parts.unshift(p); }
  const head = new TextEncoder().encode(JSON.stringify({ name, look, madeUp: !!madeUp, madeAt, length, voice: spoken }));
  const size = 5 + head.length + parts.reduce((n, p) => n + 2 + p.length, 0);
  const out = new Uint8Array(size);
  out.set(MAGIC); out[3] = head.length & 255; out[4] = head.length >> 8; out.set(head, 5);
  let at = 5 + head.length;
  for (const p of parts) { out[at] = p.length & 255; out[at + 1] = p.length >> 8; out.set(p, at + 2); at += 2 + p.length; }
  return out;
}

export function unpack(bytes) {
  if (MAGIC.some((m, i) => bytes[i] !== m)) throw new Error('This is not a Still Here recording.');
  const n = bytes[3] | (bytes[4] << 8);
  const head = JSON.parse(new TextDecoder().decode(bytes.subarray(5, 5 + n)));
  const decoder = new Decoder(), events = []; let dots = null;
  let at = 5 + n;
  while (at + 2 <= bytes.length) {
    const size = bytes[at] | (bytes[at + 1] << 8);
    const raw = bytes.subarray(at + 2, at + 2 + size); at += 2 + size;
    if (raw[0] === DOTS[0] && raw[1] === DOTS[1]) { dots = raw.slice(2); continue; }
    const p = decoder.decode(raw);
    if (!p || p.kind === 'tap') continue;
    if (p.kind === KIND.status) events.push({ kind: 'status', t: p.t, present: p.present });
    else if (p.kind === KIND.pulse) p.beats.forEach((t) => events.push({ kind: 'beat', t }));
    else if (p.kind === KIND.breath) p.values.forEach((value, i) =>
      events.push({ kind: 'breath', t: p.t - (p.values.length - 1 - i) * BREATH_STEP, value, steady: p.steady }));
    else if (p.kind === KIND.voice) p.pieces.forEach((piece, i) => events.push({ kind: 'voice', t: p.t + i * VOICE_STEP, piece }));
    else p.frames.forEach((points, i) =>
      events.push({ kind: 'face', t: p.t - (p.frames.length - 1 - i) * p.step, points, talking: p.talking }));
  }
  events.sort((a, b) => a.t - b.t);
  return { ...head, events, dots };
}
