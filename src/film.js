// Some networks won't let two people connect directly. Then a smaller video goes through the relay, beside the voice.
export const FILM = 5, FILMED = 6;                 // first byte: a piece of a picture, and "I got that one"
const PIECE = 15000, AHEAD = 7, CODECS = ['vp8', 'avc1.42001f'];

export class FilmOut {
  on = false; seq = 0; waiting = new Map(); sent = 0; kbps = 0; bits = 180; n = 0; since = 0;
  // source(): the video or canvas to film. send(bytes).
  constructor(source, send) { this.source = source; this.send = send; }
  static get able() { return !!(globalThis.VideoEncoder && globalThis.VideoFrame); }
  start(kbps) {
    this.bits = Math.min(260, kbps); if (this.on) return; this.on = true; this.waiting.clear(); this.key = true; this.since = performance.now(); this.sent = 0;
    this.timer = setInterval(() => this.take().catch((err) => { console.warn('film', err); this.stop(); }), 66);
  }
  stop() { this.on = false; clearInterval(this.timer); if (this.encoder && this.encoder.state !== 'closed') this.encoder.close(); this.encoder = null; this.kbps = 0; }
  async ready(w, h) {
    const shape = `${w}x${h}:${Math.round(this.bits / 40)}`; if (this.encoder && shape === this.shape) return true;
    if (!this.codec) for (const codec of CODECS) if (await VideoEncoder.isConfigSupported(this.setup(codec, w, h)).then((r) => r.supported, () => false)) { this.codec = codec; break; }
    if (!this.codec || !this.on) return false;
    if (!this.encoder) this.encoder = new VideoEncoder({ output: (c) => this.out(c), error: (err) => { console.warn('film', err); this.encoder = null; } });
    this.encoder.configure(this.setup(this.codec, w, h)); this.shape = shape; this.key = true; return true;
  }
  setup(codec, width, height) { return { codec, width, height, bitrate: this.bits * 1000, framerate: 15, latencyMode: 'realtime', ...(codec === 'vp8' ? {} : { avc: { format: 'annexb' } }) }; }
  async take() {
    if (this.taking || this.waiting.size > AHEAD) { if (this.waiting.size > AHEAD) this.held = true; return; }        // they're behind: skip pictures, never queue them
    const el = this.source(), W = el?.videoWidth || el?.width, H = el?.videoHeight || el?.height; if (!W || !H || el.readyState < 2) return;
    this.taking = true;
    try {
      const k = 320 / Math.max(W, H), w = Math.round((W * k) / 2) * 2, h = Math.round((H * k) / 2) * 2; if (!await this.ready(w, h) || !this.encoder) return;
      this.canvas ??= document.createElement('canvas'); if (this.canvas.width !== w || this.canvas.height !== h) { this.canvas.width = w; this.canvas.height = h; }
      this.canvas.getContext('2d', { alpha: false }).drawImage(el, 0, 0, w, h);
      const f = new VideoFrame(this.canvas, { timestamp: Math.round(performance.now() * 1000) }); this.encoder.encode(f, { keyFrame: this.key || this.n % 90 === 0 }); this.key = false; this.n++; f.close();
    } finally { this.taking = false; }
  }
  out(chunk) {
    const data = new Uint8Array(chunk.byteLength); chunk.copyTo(data); this.seq = (this.seq + 1) & 65535; this.waiting.set(this.seq, performance.now());
    const parts = Math.ceil(data.length / PIECE);
    for (let i = 0; i < parts; i++) {
      const body = data.subarray(i * PIECE, (i + 1) * PIECE), m = new Uint8Array(6 + body.length); m[0] = FILM; m[1] = (chunk.type === 'key' ? 1 : 0) | (this.codec === 'vp8' ? 0 : 2); m[2] = this.seq >> 8; m[3] = this.seq & 255; m[4] = i; m[5] = parts; m.set(body, 6); this.send(m); this.sent += m.length;
    }
    const now = performance.now(); if (now - this.since > 2000) { this.kbps = (this.sent * 8) / (now - this.since); this.sent = 0; this.since = now; }
  }
  got(b) { const seq = (b[1] << 8) | b[2]; for (const k of this.waiting.keys()) { this.waiting.delete(k); if (k === seq) break; } }
}

export class FilmIn {
  parts = []; seq = -1; want = true;
  constructor(send, show) { this.send = send; this.show = show; }
  take(b) {
    const seq = (b[2] << 8) | b[3], key = !!(b[1] & 1), codec = CODECS[b[1] & 2 ? 1 : 0];
    if (seq !== this.seq) { this.parts = []; this.seq = seq; } this.parts.push(b.subarray(6)); if (this.parts.length < b[5]) return;
    this.send(Uint8Array.of(FILMED, b[2], b[3]));
    if (!globalThis.VideoDecoder || (this.want && !key)) return;       // wait for a whole picture to start from
    if (!this.decoder || this.decoder.state === 'closed' || this.codec !== codec) {
      if (!key) { this.want = true; return; } this.codec = codec;
      this.decoder = new VideoDecoder({ output: (f) => this.draw(f), error: (err) => { console.warn('film', err); this.want = true; this.decoder = null; } }); this.decoder.configure({ codec, optimizeForLatency: true });
    }
    this.want = false; const data = new Uint8Array(this.parts.reduce((n, p) => n + p.length, 0)); let at = 0; for (const p of this.parts) { data.set(p, at); at += p.length; }
    this.decoder.decode(new EncodedVideoChunk({ type: key ? 'key' : 'delta', timestamp: Math.round(performance.now() * 1000), data }));
  }
  draw(f) {
    const w = f.displayWidth, h = f.displayHeight;
    if (!this.canvas) { this.canvas = document.createElement('canvas'); this.canvas.width = w; this.canvas.height = h; this.ctx = this.canvas.getContext('2d', { alpha: false }); this.stream = this.canvas.captureStream(); }
    if (this.canvas.width !== w || this.canvas.height !== h) { this.canvas.width = w; this.canvas.height = h; }
    this.ctx.drawImage(f, 0, 0); f.close(); this.show(this.stream);
  }
  close() { if (this.decoder && this.decoder.state !== 'closed') this.decoder.close(); this.decoder = null; this.want = true; this.stream = this.canvas = null; }
}
