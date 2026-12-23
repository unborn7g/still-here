// Runs on the phone. It plays back readings that arrived and never invents one.
// When readings run out, everything holds still. Nothing here loops, guesses ahead or idles.
import { BREATH_STEP, Decoder, KIND } from './codec.js';

const FRESH = { face: 1300, breath: 2900, pulse: 4500 };      // ms before a layer counts as gone
const SILENCE = 3800, SLOW_SILENCE = 10500;                   // ms before we stop saying they're here

class Track {                       // one kind of reading, played slightly late so it's smooth
  items = []; delay = 0; playT = -Infinity; newest = -Infinity;
  add(t, value) { this.items.push({ t, value }); this.newest = Math.max(this.newest, t); }
  arrived(firstT, senderNow) { this.delay = Math.max(senderNow - firstT + 40, this.delay * 0.985); }
  clear() { this.items = []; this.delay = 0; }
  advance(senderNow) {
    this.playT = Math.max(this.playT, senderNow - this.delay);
    while (this.items.length > 1 && this.items[1].t <= this.playT) this.items.shift();
    return this.playT;
  }
}

export class Receiver {
  decoder = new Decoder();
  face = new Track(); breath = new Track(); beats = [];
  pulseDelay = 0; pulseNewest = -Infinity;
  offset = Infinity;                // phone clock minus caller clock
  heardT = null; present = null; steady = false; talking = false; heartHidden = false;
  packets = 0; slow = false; shown = 'waiting';

  accept(bytes, now) {
    const p = this.decoder.decode(bytes);
    if (!p) return;
    this.packets++;
    this.offset = Math.min(this.offset, now - p.t);
    const senderNow = now - this.offset;
    if (p.kind === KIND.status) {
      this.heartHidden = p.heartHidden;
      if (p.present !== this.present) this.stopEverything();
      this.present = p.present; this.slow = false;
      if (p.present) this.heardT = Math.max(this.heardT ?? 0, p.t);
      return;
    }
    if (this.present === false && p.t <= this.awayT) return;
    this.present = true;
    this.heardT = Math.max(this.heardT ?? 0, p.t);
    if (p.kind === KIND.face) {
      const first = p.t - (p.frames.length - 1) * p.step;
      this.face.arrived(first - p.step, senderNow);
      p.frames.forEach((points, i) => this.face.add(first + i * p.step, points));
      this.talking = p.talking;
    } else if (p.kind === KIND.breath) {
      const first = p.t - (p.values.length - 1) * BREATH_STEP;
      this.breath.arrived(first - BREATH_STEP, senderNow);
      p.values.forEach((v, i) => this.breath.add(first + i * BREATH_STEP, v));
      this.steady = p.steady;
    } else if (p.kind === KIND.pulse) {
      this.heartHidden = p.heartHidden;
      this.pulseDelay = Math.max(this.pulseDelay * 0.9, senderNow - (p.beats[0] ?? p.t) + 60);
      this.pulseNewest = p.t; this.slow = p.slow;
      this.beats.push(...p.beats);
    }
  }

  stopEverything() {                // the moment we learn they left, buffered movement is thrown away too
    this.awayT = this.heardT ?? 0;
    this.face.clear(); this.breath.clear(); this.beats = [];
    this.pulseDelay = 0; this.pulseNewest = -Infinity;
    this.face.newest = this.breath.newest = -Infinity;
    this.steady = false; this.talking = false;
  }

  // What the phone should show right now.
  look(now) {
    const senderNow = now - this.offset;
    const age = (t) => senderNow - t;
    const layers = {
      face: age(this.face.newest) < FRESH.face,
      breath: age(this.breath.newest) < FRESH.breath,
      pulse: age(this.pulseNewest) < (this.slow ? SLOW_SILENCE : FRESH.pulse),
    };
    let level = 'waiting';
    if (this.heardT !== null) {
      level = this.present === false ? 'away'
        : age(this.heardT) > (this.slow ? SLOW_SILENCE : SILENCE) ? 'silent'
        : layers.face ? 'face' : layers.breath ? 'breath' : 'pulse';
      // Step down to a smaller picture only when smaller readings really are arriving.
      // If everything went quiet at once, hold the last picture still until we call it silence.
      const newest = { face: this.face.newest, breath: this.breath.newest }[this.shown];
      const smaller = level === 'pulse' || (level === 'breath' && this.shown === 'face');
      if (smaller && newest > -Infinity && this.heardT - newest < 900) level = this.shown;
    }
    this.shown = level;
    const lost = level === 'away' || level === 'silent' || level === 'waiting';
    return {
      level, layers,
      face: lost || !layers.face ? null : mix(this.face, senderNow),
      breath: lost || !layers.breath || !this.steady ? null : mix(this.breath, senderNow),
      beat: lost ? null : this.beatAge(senderNow),
      heartKnown: !lost && !this.heartHidden && this.beats.length > 0,
      talking: !lost && layers.face && this.talking,
      heardAgo: this.heardT === null ? null : Math.max(0, age(this.heardT)),
    };
  }

  beatAge(senderNow) {              // ms since the last heartbeat that has "happened" on this phone
    const playT = senderNow - this.pulseDelay;
    while (this.beats.length > 1 && this.beats[1] <= playT) this.beats.shift();
    const since = playT - this.beats[0];
    return since >= 0 && since < 2500 ? since : null;
  }
}

function mix(track, senderNow) {
  const t = track.advance(senderNow), [a, b] = track.items;
  if (!a) return null;
  if (!b || t <= a.t) return a.value;
  const k = Math.min(1, (t - a.t) / (b.t - a.t));
  if (typeof a.value === 'number') return a.value + (b.value - a.value) * k;
  return a.value.map((v, i) => v + (b.value[i] - v) * k);
}
