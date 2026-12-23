// A pretend weak network. Packets really do queue up and trickle through at the chosen speed.
import { OVERHEAD } from './sender.js';

export class Link {
  kbps = Infinity; queue = []; flying = []; bytes = 0; last = null; recent = [];
  constructor(deliver, latency = 180) { this.deliver = deliver; this.latency = latency; }
  setNetwork(kbps) { this.kbps = kbps; }
  send = (bytes, layer) => {
    const packet = { bytes, layer, left: (bytes.length + OVERHEAD) * 8 };
    if (layer === 'status') this.queue.unshift(packet); else this.queue.push(packet);
  };
  drop = (layers) => { this.queue = this.queue.filter((p) => !layers.includes(p.layer)); };
  tick(now) {
    let bits = this.kbps === Infinity ? Infinity : (now - (this.last ?? now)) * this.kbps;   // kbit/s = bits per ms
    this.last = now;
    while (this.queue.length && bits > 0) {
      const p = this.queue[0], used = Math.min(p.left, bits);
      p.left -= used; bits -= used;
      if (p.left > 0) break;
      this.queue.shift();
      this.bytes += p.bytes.length + OVERHEAD;
      this.recent.push({ now, size: p.bytes.length + OVERHEAD });
      this.flying.push({ at: now + this.latency, bytes: p.bytes });
    }
    this.recent = this.recent.filter((r) => now - r.now < 4000);
    while (this.flying.length && this.flying[0].at <= now) this.deliver(this.flying.shift().bytes, now);
  }
  backlog = () => this.queue.reduce((s, p) => s + p.left, 0) / Math.max(this.kbps, 0.001);   // ms still waiting
  get rate() { return (this.recent.reduce((s, r) => s + r.size, 0) * 8) / 4000; }           // kbit/s really used
}
