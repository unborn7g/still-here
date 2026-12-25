// The slider as a speed meter. Its limits are the ones a call uses when there's a voice on it, read from the same place the call reads them.
import { WITH_VOICE } from '../src/sender.js';
import { LEAST, MOST } from '../src/video.js';

// from: the slowest speed, in kbit/s, that carries it. x: where it starts on the slider.
export const ZONES = [
  { name: 'nothing', from: 0, x: 0 }, { name: 'pulse', from: WITH_VOICE.pulse, x: .17 }, { name: 'breath', from: WITH_VOICE.breath, x: .37 },
  { name: 'face', from: WITH_VOICE.face, x: .57 }, { name: 'video', from: LEAST, x: .79 },
];
export const zoneAt = (kbps) => ZONES.findLastIndex((z) => kbps >= z.from);
const end = (i) => ZONES[i + 1] ?? { from: MOST, x: 1 }, DEAD = .04;           // the last bit on the left is no signal at all

export function speedAt(x) {
  if (x <= DEAD) return 0; if (x >= 1) return MOST; const i = ZONES.findLastIndex((z) => x >= z.x), a = ZONES[i], b = end(i);
  if (!i) return b.from * .99 * (x - DEAD) / (b.x - DEAD); return a.from * (b.from / a.from) ** ((x - a.x) / (b.x - a.x));
}
export function placeOf(kbps) {
  const i = zoneAt(kbps), a = ZONES[i], b = end(i); if (!i) return kbps ? DEAD + (b.x - DEAD) * kbps / (b.from * .99) : 0;
  return a.x + (b.x - a.x) * Math.log(kbps / a.from) / Math.log(b.from / a.from);
}
// The number to show. Rounding never carries it over into the next range.
export function speedText(kbps) {
  const unit = kbps < 9.95 ? 10 : 1; let n = Math.round(kbps * unit) / unit; if (zoneAt(n) > zoneAt(kbps)) n = (Math.round(kbps * unit) - 1) / unit; return String(n);
}
export const rangeText = (i) => (i === 0 ? `below ${ZONES[1].from}` : i === ZONES.length - 1 ? `${ZONES[i].from} and up` : `${ZONES[i].from} to ${ZONES[i + 1].from}`);
