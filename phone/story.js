// The front page as a call. You're the one on the weak network: they talk, your network drops by itself, then it comes back.
// Only the network is moved. What the person does comes from the kept minute, whoever is in it, so this never names or times anyone.
// kbit/s, and for how long. Heartbeats travel in bundles 4 seconds apart, so that step is the longest.
export const DROP = [[30, 6200], [4, 4600], [.6, 9800]], EASE = 700;       // EASE: how long each drop takes, so the number is seen falling
export const backAt = DROP.reduce((s, [, ms]) => s + ms, 0), BACK = 3400;          // when the network comes back, and how long "There you are" stays once their face really is there again
export const NEED = backAt + 6000;                      // whatever happens, it's over by then: under 27 seconds

// How weak the network is, this long into the call.
export function networkAt(ms) {
  let at = 0;
  for (let i = 0; i < DROP.length; i++) { const [k, long] = DROP[i], was = DROP[i - 1]?.[0]; if (ms < at + long) return was && ms < at + EASE ? was * (k / was) ** ((ms - at) / EASE) : k; at += long; }
  return DROP[0][0];
}

// The part of the minute that tells it best: talking at first, then sitting still enough to see them breathe, then heartbeats, then their face again.
export function bestMoment(events, length) {
  const [a, b, c] = DROP.map(([, ms]) => ms), last = length - NEED; if (last < 0) return null;
  const share = (list, from, to, every) => Math.min(1, list.filter((t) => t >= from && t < to).length * every / (to - from)), of = (kind, ok = () => true) => events.filter((e) => e.kind === kind && ok(e)).map((e) => e.t);
  const voices = of('voice'), talk = voices.length ? voices : of('face', (e) => e.talking), faces = of('face'), breaths = of('breath', (e) => e.steady), beats = of('beat'), away = of('status', (e) => !e.present), every = voices.length ? 60 : 75;
  let best = 0, top = -1;
  for (let t = Math.min(600, last); t <= last; t += 200) {
    const score = 3 * share(talk, t, t + a, every) + 2 * share(faces, t, t + a, 90) + 2 * share(breaths, t + a, t + a + b, 135) + 3 * share(beats, t + a + b - 2000, t + a + b + c, 1100) + share(faces, t + backAt, t + NEED, 90) - (away.some((x) => x > t - 1000 && x < t + NEED) ? 6 : 0);
    if (score > top + .02) { top = score; best = t; }
  }
  return best;
}
