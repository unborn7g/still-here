// Turns what Presage reports into the few things the call uses: here or not, face, breath, heartbeat.
// It is deliberately hard to convince. If it can't tell, it says nothing.

const UNSURE = 700;                 // ms without a living face before we go quiet and let the picture hold still
const GONE = 3000;                  // ms without a living face before we say nobody is there
const PROOF = 12;                   // moving frames in a row-ish before a new face is believed
const STILL = 1e-5;                 // a living face is never this still from frame to frame
const JUMP = 0.12;                  // a face can't cross this much of the picture in one frame

// Presage can lock on to a poster, a shelf or a shadow once the chair is empty. Those faces don't move at all,
// so a face counts only while it keeps making the tiny movements every living face makes.
export class Presence {
  last = null; alive = 0; where = null; seenAt = -Infinity; present = false;

  face(t, points) {
    const old = this.last; this.last = { t, points };
    if (!old || t - old.t > 400) { this.alive = 0; return false; }
    let most = 0, x = 0, y = 0, cx = 0, cy = 0;
    for (let i = 0; i < points.length; i++) {
      const d = points[i] - old.points[i];
      most = Math.max(most, Math.abs(d));
      if (i % 2) { y += d; cy += points[i]; } else { x += d; cx += points[i]; }
    }
    const n = points.length / 2, at = [cx / n, cy / n];
    if (Math.hypot(x, y) / n > JUMP) { this.alive = 0; return false; }   // a different face
    // A slow camera hands over the same picture twice or so. That says nothing either way, but a frozen one keeps doing it.
    this.repeats = most === 0 ? (this.repeats ?? 0) + 1 : 0;
    if (!this.repeats || this.repeats > 3) this.alive = most > STILL ? Math.min(PROOF * 2, this.alive + 1) : Math.max(0, this.alive - 2);
    // Same place, moments later: that's them again, so it takes less to be sure.
    const same = t - this.seenAt < 5000 && Math.hypot(at[0] - this.where[0], at[1] - this.where[1]) < .15;
    if (this.alive < (same ? 4 : PROOF)) return false;
    this.seenAt = t; this.where = at; this.present = true;
    return true;
  }
  check(t) { if (this.present && t - this.seenAt > GONE) { this.present = false; this.alive = 0; } return this.present; }
}

// Presage's chest line wanders and leaps when you move. This keeps the slow in-and-out and drops the rest.
export class Breath {
  constructor() { this.reset(); }
  reset() { this.t = null; this.y = null; this.held = 0; this.low = [0, 0]; this.slow = null; this.size = 0; this.calmFrom = null; this.badAt = -Infinity; this.since = null; }

  disturb(t) { this.badAt = Math.max(this.badAt, t); }

  add(t, raw) {
    if (this.t === null || t - this.t > 700 || t <= this.t) { const bad = this.badAt; this.reset(); this.badAt = bad; this.t = this.since = t; this.y = raw; this.slow = 0; return null; }
    const dt = (t - this.t) / 1000, step = raw - this.y; this.t = t; this.y = raw;
    if (Math.abs(step) / dt > 45) this.disturb(t);                                  // shifting in the chair, not breathing
    this.held += Math.max(-20 * dt, Math.min(20 * dt, step));
    this.slow += (this.held - this.slow) * (1 - Math.exp(-dt / 2.2));               // where the line has wandered to
    const k = 1 - Math.exp(-dt / .16);
    this.low[0] += (this.held - this.slow - this.low[0]) * k; this.low[1] += (this.low[0] - this.low[1]) * k;
    const v = this.low[1];
    this.size += (v * v - this.size) * (1 - Math.exp(-dt / 5));
    const rms = Math.sqrt(this.size);
    const steady = t - this.since > 5000 && t - this.badAt > 2500 && rms > .45 && rms < 6;
    return { value: Math.max(0, Math.min(1, .5 + v / (Math.max(rms, .8) * 3.2))), steady };
  }
}

// Finds each heartbeat in Presage's pulse wave. Only trusted while Presage also reports a steady pulse rate.
export class Beats {
  rate = null; rateAt = -Infinity; wave = []; raw = []; last = -Infinity;
  pulse(t, rate, stable) { if (stable) { this.rate = rate; this.rateAt = t; } }
  known(t) { return this.rate !== null && t - this.rateAt < 8000; }
  add(t, v) {
    const w = this.wave, raw = this.raw;
    if (raw.length && t <= raw.at(-1)[0]) return null;
    if (raw.length && t - raw.at(-1)[0] > 500) w.length = raw.length = 0;
    raw.push([t, v]); if (raw.length > 3) raw.shift();
    if (raw.length < 3) return null;
    w.push([raw[1][0], (raw[0][1] + raw[1][1] + raw[2][1]) / 3]); while (w.at(-1)[0] - w[0][0] > 3000) w.shift();
    if (!this.known(t) || w.length < 40) return null;
    const gap = 60000 / this.rate, look = gap * .2, end = w.at(-1)[0];
    const i = w.findIndex((p) => p[0] >= end - look); if (i < 1) return null;
    const [pt, pv] = w[i];
    if (pt - this.last < gap * .7) return null;
    let dip = pv, top = -Infinity, floor = Infinity;
    for (const [at, x] of w) {
      if (Math.abs(at - pt) <= look && x > pv) return null;             // not the highest point around here
      if (at < pt && pt - at < gap) dip = Math.min(dip, x);
      top = Math.max(top, x); floor = Math.min(floor, x);
    }
    if (pv - dip < (top - floor) * .15) return null;                    // too small a rise to call a heartbeat
    this.last = pt; return pt;
  }
}

// One place where Presage's batches go in and the call's events come out.
export class Readings {
  presence = new Presence(); breath = new Breath(); beats = new Beats(); breathAt = -Infinity; said = null; talking = false;
  constructor(emit) { this.emit = emit; }

  now = -Infinity;
  say(t) {
    this.now = Math.max(this.now, t);
    const here = this.presence.check(t);
    if (here !== this.said) { this.said = here; if (!here) { this.breath.reset(); this.beats.wave = []; this.beats.raw = []; } this.emit({ kind: 'status', t, present: here }); }
    return here;
  }
  face(t, points) {
    const real = this.presence.face(t, points);
    if (this.say(t) && real) this.emit({ kind: 'face', t, points, talking: this.talking });
  }
  chest(t, raw) {
    const b = this.breath.add(t, raw), here = this.say(t);
    if (!here || !b || !this.sure(t) || t - this.breathAt < 120) return;
    this.breathAt = t; this.emit({ kind: 'breath', t, value: b.value, steady: b.steady });
  }
  wave(t, v) { const beat = this.beats.add(t, v); if (beat !== null && this.presence.present && this.sure(t)) this.emit({ kind: 'beat', t: beat }); }
  pulse(t, rate, stable) { this.beats.pulse(t, rate, stable); }
  sure(t) { return Math.max(t, this.now) - this.presence.seenAt < UNSURE; }        // the pulse wave arrives late, so use the latest time we know
  hint(t, name) { if (name === 'ExcessiveMotion' || name === 'ChestNotVisible') this.breath.disturb(t); this.warning = name; this.say(t); }
}
