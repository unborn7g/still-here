// Runs on the phone. It plays back readings that arrived and never invents one.
// When readings run out, everything holds still. Nothing here loops, guesses ahead or idles.
import { BREATH_STEP, Decoder, KIND, VOICE_STEP } from './codec.js';
import { LATE } from './tap.js';

const FRESH = { face: 1300, voice: 1500, breath: 2900, pulse: 4500 };      // ms before a layer counts as gone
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

// How long to wait before playing, so that pieces arriving unevenly still come out evenly: as long as the latest of the
// last few seconds. After a dip it shrinks again quickly, and it never grows past MOST. Older words are skipped, as on
// a phone call, because an answer that comes four seconds late makes people talk over each other.
const MOST = 1500;
class Lag {
  ms = 0; recent = [];
  arrived(late, now) {
    this.recent = this.recent.filter((r) => now >= r.now && now - r.now < 3000);
    if (!this.recent.length && late < MOST) this.ms = 0;             // nothing for a while: what it was before says nothing about now
    if (late < MOST) this.recent.push({ late, now });
    this.ms = Math.max(this.ms * .95, ...this.recent.map((r) => r.late));
  }
}

export class Receiver {
  decoder = new Decoder();
  face = new Track(); breath = new Track(); beats = [];
  heard = []; voiceLag = new Lag(); voiceNewest = -Infinity;      // sound waiting for the speaker
  pulseDelay = 0; pulseNewest = -Infinity;
  faceLag = new Lag();
  offset = Infinity;                // phone clock minus caller clock
  low = Infinity; lowFrom = null;
  faceAt = 0; breathAt = 0; pulseAt = 0;                    // when each kind last got here, by this phone's clock
  heardT = null; present = null; steady = false; talking = false; heartHidden = false;
  packets = 0; slow = false; shown = 'waiting'; tap = false; tapId = -1;

  accept(bytes, now) {
    const p = this.decoder.decode(bytes);
    if (!p) return;
    // A tap is not a reading. It changes nothing about what's drawn, or about how long ago they were last heard.
    if (p.kind === 'tap') { if (p.id !== this.tapId && now - p.t - this.offset < LATE) this.tap = true; this.tapId = p.id; return; }
    this.packets++;
    this.offset = Math.min(this.offset, now - p.t);
    // Computers sometimes set their clock right in the middle of a call. If nothing has come close to on time for a while, that's what happened.
    this.low = Math.min(this.low, now - p.t); this.lowFrom ??= now;
    if (now < this.lowFrom || now - this.lowFrom > 12000) { if (this.low - this.offset > 3000) this.offset = this.low; this.low = Infinity; this.lowFrom = now; }
    const senderNow = now - this.offset;
    if (p.kind === KIND.status) {
      this.heartHidden = p.heartHidden;
      if (p.present !== this.present) this.stopEverything();
      this.present = p.present; this.slow = false;
      if (p.present) this.seenT = this.heardT = Math.max(this.heardT ?? 0, p.t);
      this.seenT ??= p.t;
      return;
    }
    if (p.kind === KIND.voice) {     // a voice proves they're on the line, not that they're in the picture
      this.voiceNewest = p.t + p.pieces.length * VOICE_STEP;
      this.voiceLag.arrived(senderNow - p.t + 60, now);
      this.heard.push({ t: p.t, pieces: p.pieces }); if (this.heard.length > 50) this.heard.shift();
      this.heardT = Math.max(this.heardT ?? 0, p.t);
      return;
    }
    if (this.present === false && p.t <= this.awayT) return;
    this.present = true;
    this.seenT = p.t; this.heardT = Math.max(this.heardT ?? 0, p.t);
    if (p.kind === KIND.face) {
      const first = p.t - (p.frames.length - 1) * p.step;
      this.faceLag.arrived(senderNow - (first - p.step) + 40, now); this.face.delay = this.faceLag.ms;
      p.frames.forEach((points, i) => this.face.add(first + i * p.step, points));
      this.talking = p.talking; this.faceAt = now;
    } else if (p.kind === KIND.breath) {
      const first = p.t - (p.values.length - 1) * BREATH_STEP;
      this.breath.arrived(first - BREATH_STEP, senderNow);
      p.values.forEach((v, i) => this.breath.add(first + i * BREATH_STEP, v));
      this.steady = p.steady; this.breathAt = now;
    } else if (p.kind === KIND.pulse) {
      this.heartHidden = p.heartHidden;
      this.pulseDelay = Math.max(this.pulseDelay * 0.9, senderNow - (p.beats[0] ?? p.t) + 60);
      this.pulseAt = now; this.pulseNewest = p.t; this.slow = p.slow;
      this.beats.push(...p.beats);
    }
  }

  stopEverything() {                // the moment we learn they left, buffered movement is thrown away too
    this.awayT = this.seenT ?? this.heardT ?? 0;
    this.face.clear(); this.breath.clear(); this.beats = [];
    this.pulseDelay = 0; this.pulseNewest = -Infinity;
    this.face.newest = this.breath.newest = -Infinity;
    this.steady = false; this.talking = false;
  }

  // Sound that has arrived, with how many ms from now each part should play. The lips wait for it.
  get voiceDelay() { return this.voiceLag.ms; }
  takeVoice(now) { const out = this.heard.map((h) => ({ ...h, wait: h.t + this.voiceDelay - (now - this.offset) })); this.heard = []; return out; }

  takeTap() { const t = this.tap; this.tap = false; return t; }          // true once for every tap that arrived in time

  // What the phone should show right now.
  look(now) {
    const senderNow = now - this.offset;
    const age = (t) => senderNow - t;
    const layers = {
      face: age(this.face.newest) < FRESH.face,
      voice: age(this.voiceNewest) < FRESH.voice,
      breath: age(this.breath.newest) < FRESH.breath,
      pulse: age(this.pulseNewest) < (this.slow ? SLOW_SILENCE : FRESH.pulse),
    };
    this.face.delay = layers.voice ? Math.max(this.faceLag.ms, this.voiceDelay) : this.faceLag.ms;
    let level = 'waiting', held = false;
    if (this.heardT !== null) {
      level = this.present === false ? 'away'
        : age(this.heardT) > (this.slow ? SLOW_SILENCE : SILENCE) ? 'silent'
        : layers.face ? 'face' : layers.breath ? 'breath' : 'pulse';
      // Step down to a smaller picture only when smaller readings really are arriving.
      // If everything went quiet at once, hold the last picture still, and dimmed, until we call it silence.
      const newest = { face: this.face.newest, breath: this.breath.newest }[this.shown];
      const smaller = level === 'pulse' || (level === 'breath' && this.shown === 'face');
      const after = (level === 'pulse' ? this.pulseAt : this.breathAt) - (this.shown === 'face' ? this.faceAt : this.breathAt);
      if (smaller && newest > -Infinity && this.heardT - newest < 900 && after < 700) { level = this.shown; held = true; }
      if (level === 'pulse' && this.slow && age(this.heardT) > 6500) held = true;        // the next heartbeat is overdue
    }
    this.shown = level;
    const lost = level === 'away' || level === 'silent' || level === 'waiting';
    return {
      level, layers, held,
      face: lost || !layers.face ? null : mix(this.face, senderNow),
      breath: lost || !layers.breath || !this.steady ? null : mix(this.breath, senderNow),
      beat: lost ? null : this.beatAge(senderNow),
      heartKnown: !lost && !this.heartHidden && this.beats.length > 0,
      talking: !lost && layers.face && this.talking,
      seenAgo: this.seenT === undefined ? null : Math.max(0, age(this.seenT)),        // the picture, not the voice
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

// The first moments of a call climb from heartbeat to breath to face. Wait for the best one instead of flashing through.
export class Opening {
  since = null; done = false;
  ease(seen, now) {
    if (this.done || seen.level === 'waiting') return seen;
    this.since ??= now;
    if (seen.level === 'face' || seen.level === 'away' || now - this.since > 2600) { this.done = true; return seen; }
    return { ...seen, level: 'waiting', opening: true, face: null, breath: null, beat: null, heartKnown: false };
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
