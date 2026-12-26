// One end of the line. Both sides have one: it packs readings together, sends them, and works out from the
// other side's answers how much the network in between can take. No speed test: it watches how long real packets wait.
import { KIND, encodeTap } from './codec.js';
import { Sender } from './sender.js';
import { LATE } from './tap.js';

export const BUNDLE = 1, ACK = 2, THEIRS = 4;     // first byte of every message. THEIRS: a bundle from the phone, on its way to the window
const EXTRA = 80;                                 // bytes the internet adds to every message, about
const FLOOR = 0.31;                               // kbit/s
const PAD = 300;                     // a test: this many extra bytes, of a kind the other side ignores

export class Line {
  kbps = FLOOR; cap = Infinity; joined = false;
  pending = []; flying = []; acked = []; seq = 0; flushedAt = -Infinity;
  base = Infinity; queue = 0; upAt = -Infinity; squeezeAt = -Infinity; failed = new Map(); easy = true; backlogged = false; tried = null; sentBytes = 0; recent = []; slack = 0;
  asking = 0; test = null; askAt = -Infinity; askGap = 700; granted = 0; emptied = false; best = Infinity;

  tap = null; tapCount = Math.floor(Math.random() * 256);         // the "I'm here" on its way, one at a time

  constructor(transmit) {
    this.transmit = transmit;
    this.sender = new Sender((bytes, layer) => this.pending.push({ bytes, layer, at: this.now }),
      (layers) => { this.pending = this.pending.filter((p) => !layers.includes(p.layer)); }, () => this.backlog());
    this.sender.useVoice(true);
    this.now = 0;
  }

  // Video on the same road. For a few seconds after it stops, what's still draining is its fault, not the voice's.
  #video = false; videoAt = -Infinity;
  get sharing() { return this.#video; }
  set sharing(on) { if (this.#video && !on) this.videoAt = this.now; this.#video = !!on; }

  take(e) { this.sender.take(e); }
  backlog() { return this.joined && this.flying.length ? Math.max(this.emptied ? 0 : this.queue, this.now - this.flying[0].at - this.rest - this.slack) : 0; }
  get rest() { return this.base === Infinity ? 600 : this.base; }        // how long a packet takes when nothing is in the way
  get proven() { return this.acked.reduce((s, a) => s + a.size, 0) * .8; }      // bytes this line really carried in 2 s
  get speed() { return Math.min(this.kbps, this.cap); }
  get level() { const s = this.sender; return s.carries('face') ? 'face' : s.carries('voice') ? 'voice' : s.carries('breath') ? 'breath' : s.carries('pulse') ? 'pulse' : 'none'; }

  // "I'm here". False if the last one is still on its way. It rides with a heartbeat when that's all that fits, so it costs almost nothing.
  sayHere() {
    if (!this.joined || this.tap) return false;
    this.tapCount = (this.tapCount + 1) & 255; this.tap = { t: this.now, id: this.tapCount, seq: null }; if (!this.sender.carries('breath')) this.sender.hurry = true; return true;
  }
  tapReady() {                      // may it leave now? Never into a line that's stuck
    const tap = this.tap; if (!tap || tap.seq !== null || !this.joined || (this.flying.length && this.backlog() > 1200)) return false;
    return this.sender.carries('breath') || !this.sender.present || this.now - tap.t > 250;        // on a tiny line, a moment for the heartbeat to come along
  }

  join() {                          // the phone opened the line, or came back to it
    if (this.tap?.seq != null) this.tap = null;          // whether that one arrived can't be known any more, so nothing is said about it
    this.joined = true; this.pace = 450; this.flying = []; this.acked = []; this.pending = [];
    this.test = null; this.asking = 0; this.askGap = 700; this.granted = 0; this.queue = 0; this.base = Infinity; this.failed.clear(); this.easy = true; this.upAt = this.now; this.tried = null;
    this.kbps = this.sender.needs.breath * 1.05;     // start small, climb fast
    this.sender.setNetwork(this.speed); this.sender.again(this.now);
  }
  leave() { this.joined = this.gone = false; this.flying = []; this.queue = 0; }

  ack(seq, held = 0) {
    this.slack = Math.max(held, this.slack * .9);
    const i = this.flying.findIndex((f) => f.seq === seq); if (i < 0) return;
    const silent = this.now - (this.acked.at(-1)?.at ?? this.now);
    if (this.tap && this.tap.seq !== null && this.flying.slice(0, i + 1).some((f) => f.seq === this.tap.seq)) { const quick = this.now - this.tap.t < LATE; this.tap = null; if (quick) this.landed?.(); }
    const got = this.flying.splice(0, i + 1), sent = got.at(-1).at, took = Math.max(0, this.now - sent - held);
    if (silent > 5500 && this.backlogged) this.gone = true;
    this.best = Math.min(this.best + 2, took);        // unlike base, this isn't forgotten when the line comes back: a clogged line must not pass for a fresh one
    // A test came back. If the extra bytes got through with room to spare, don't wait out the timer: climb.
    const test = this.test, own = test && got.find((g) => g.seq === test.seq); if (own) {
      this.test = null; const room = (PAD + EXTRA) * 8 * .6 / Math.max(1, this.now - own.at - held - this.best);          // kbit/s, on the careful side
      if (room > test.need) { for (const n of [...this.failed.keys()]) if (n < room && !this.failed.get(n).sure) { this.failed.delete(n); this.granted = Math.max(n, this.granted); } this.askGap = 700; this.askAt = this.now; this.upAt = -Infinity; this.easy = true; this.pace = 700; }
      else this.askGap = Math.min(12000, this.askGap * 1.5);
      if (!this.gone) { for (const g of got) this.acked.push({ at: this.now, size: g.size }); this.backlogged &&= this.flying.length > 0; this.queue = 0; return; }
    }
    // It was gone, and it's back once a new packet gets through quickly. Old ones trickling in only mean it's slow.
    if (this.gone && took < 1200 && !this.flying.some((f) => this.now - f.at > 1200)) { this.gone = this.backlogged = false; this.join(); this.pace = 1300;       // this time, nothing big goes out before a test says there's room
      for (const n of Object.values(this.sender.needs)) if (n > this.sender.needs.breath) this.failed.set(n, { wait: 6000, until: this.now + 15000 });
      return; }
    this.base = Math.min(this.base + 2, took); this.queue = took - this.base; this.emptied = !this.flying.length;
    for (const g of got) this.acked.push({ at: this.now, size: g.size });
    if (this.queue > 700 && sent > this.squeezeAt) this.squeeze((this.acked.reduce((s, a) => s + (this.now - a.at < 2500 ? a.size : 0), 0) * 8) / 2500);
    this.acked = this.acked.filter((a) => this.now - a.at < 2500);
    if (!this.flying.length) this.backlogged = false;
  }

  squeeze(measured) {               // it's backing up: ask for less, and remember what didn't fit
    if (this.sharing) {             // the video is the big one, so it goes first and the drawing gets a fresh try
      this.sharing = false; this.squeezeAt = this.now; this.upAt = this.now; this.tried = null; this.crowded?.(); return;
    }
    if (this.now - this.videoAt < 3000) return;
    const was = this.kbps, trial = this.tried && this.now - this.upAt < 9000;       // did the last step up cause this?
    this.squeezeAt = this.now; this.easy = false; this.backlogged = true;
    this.kbps = trial ? this.tried.from : Math.max(FLOOR, Math.min(was * .8, measured * .85));
    const least = trial ? this.tried.need : this.kbps; this.tried = null;
    for (const n of Object.values(this.sender.needs)) if (n >= least && n <= was) {
      const wait = Math.min((this.failed.get(n)?.wait ?? 6000) * 2, 90000);
      this.failed.set(n, { wait, until: this.now + wait, sure: trial && this.granted >= n });       // sure: a test said yes and it still didn't fit
    }
  }

  tick(now) {
    this.now = now;
    if (this.joined) {
      const oldest = this.flying[0], stuck = this.backlog();
      if (stuck > (now - this.upAt < 4000 ? 800 : 1500) && (oldest.at > this.squeezeAt || now - this.squeezeAt > 3000)) this.squeeze((this.acked.reduce((s, a) => s + (now - a.at < 2500 ? a.size : 0), 0) * 8) / 2500);
      // After a dip, don't sit out the timer. Once things move again, ask with a small test.
      const least = Math.min(...this.failed.keys(), Infinity), no = this.failed.get(least);
      if (no && now < no.until && !no.sure && !this.test && !this.flying.length && this.queue < 300 && this.acked.length && now - this.squeezeAt > 500 && now > this.askAt + this.askGap && !this.sharing) { this.asking = least; this.askAt = now; return this.flush(); }
      const fine = this.queue < 300 && stuck < 300 && this.acked.length && this.acked.at(-1).at > this.upAt;
      if (fine && now - Math.max(this.upAt, this.squeezeAt) > (this.easy && this.base < 1100 ? this.pace : 2500)) {
        const next = Object.values(this.sender.needs).sort((a, b) => a - b).find((n) => n > this.kbps);
        if (next && now > (this.failed.get(next)?.until ?? 0)) { this.tried = { from: this.kbps, need: next }; this.kbps = next * 1.05; this.upAt = now; }
      }
      this.sender.setNetwork(this.speed);
    } else this.sender.setNetwork(this.cap);
    if (this.tap && this.now - this.tap.t > LATE) this.tap = null;         // it never got away, or never came back: gone, and nobody hears about it
    if (this.tapReady()) return this.flush();
    // With nothing to say, still knock now and then. Without answers it could never learn that the network got better.
    if (this.joined && !this.pending.length && !this.flying.length && now - this.flushedAt > (this.kbps < 1 ? 3000 : 900)) return this.flush();
    const every = this.sender.carries('voice') ? 190 : this.sender.carries('breath') ? 900 : 0;
    if (!this.pending.length || (now - this.flushedAt < every && !this.pending.some((p) => p.layer === 'status'))) return;
    // Never pour into a blocked pipe: whatever we add now would arrive late and be a lie by then.
    const trying = now - this.upAt < 2500 && this.flying.reduce((s, f) => s + f.size, 0) > Math.max(900, this.proven);
    if (this.joined && this.flying.length && (this.backlog() > 1200 || trying)) {
      if (this.pending.some((p) => p.layer === 'face')) this.sender.face.forget();
      const pulses = this.pending.filter((p) => p.layer === 'pulse').slice(-1);
      this.pending = [...this.pending.filter((p) => p.layer === 'status').slice(-1), ...pulses];
      return;
    }
    this.flush();
  }

  flush() {
    this.flushedAt = this.now; this.seq = (this.seq + 1) & 65535;
    const out = [BUNDLE, this.seq >> 8, this.seq & 255];
    for (const { bytes } of this.pending) { if (bytes.length > 127) out.push((bytes.length & 127) | 128, bytes.length >> 7); else out.push(bytes.length); for (const b of bytes) out.push(b); }
    if (this.joined && this.tap && this.tap.seq === null) { const b = encodeTap(this.tap); out.push(b.length, ...b); this.tap.seq = this.seq; }
    if (this.asking) { out.push((PAD & 127) | 128, PAD >> 7, KIND.empty); for (let i = 1; i < PAD; i++) out.push((i * 73) & 255); this.test = { seq: this.seq, need: this.asking }; this.asking = 0; }
    this.pending = [];
    const message = Uint8Array.from(out), size = message.length + EXTRA;
    if (this.joined) { this.flying.push({ seq: this.seq, at: this.now, size }); this.sentBytes += size; this.recent.push({ at: this.now, size }); }
    this.recent = this.recent.filter((r) => this.now - r.at < 4000);
    this.transmit(message);
  }
  get using() { return (this.recent.filter((r) => this.now - r.at < 4000).reduce((s, r) => s + r.size, 0) * 8) / 4000; }
}

export function unbundle(message) {                // back into packets on the phone
  const packets = []; let at = 3;
  while (at < message.length) {
    let n = message[at++]; if (n & 128) n = (n & 127) | (message[at++] << 7);
    if (at + n > message.length) break;
    packets.push(message.subarray(at, at + n)); at += n;
  }
  return { seq: (message[1] << 8) | message[2], packets };
}
// The answer: what arrived, and how long the answer waited here before it left, so waiting isn't mistaken for a slow network.
export const ackFor = (seq, held = 0) => Uint8Array.of(ACK, seq >> 8, seq & 255, Math.min(255, Math.round(held / 8)));
export const readAck = (b) => [(b[1] << 8) | b[2], (b[3] ?? 0) * 8];
