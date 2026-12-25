// Sound in and sound out. Used by the laptop's page and by the phone.
import { VOICE_STEP } from './codec.js';

const WORKLET = `registerProcessor('listen', class extends AudioWorkletProcessor {
  constructor() { super(); this.buf = new Float32Array(${48 * VOICE_STEP}); this.n = 0; }
  process(inputs) { const x = inputs[0][0]; if (!x) return true;
    for (let i = 0; i < x.length; i++) { this.buf[this.n++] = x[i]; if (this.n === this.buf.length) { this.port.postMessage(this.buf.slice()); this.n = 0; } } return true; } })`;

export const canListen = () => !!(globalThis.isSecureContext && globalThis.AudioWorkletNode && navigator.mediaDevices?.getUserMedia);
export const HEAR = { channelCount: 1, echoCancellation: true, noiseSuppression: true, autoGainControl: true };
// usedtx stays off: with it, Chrome skips silent pieces without saying which, and the voice slowly falls behind the face.
const OPUS = { codec: 'opus', sampleRate: 48000, numberOfChannels: 1, bitrate: 8000, bitrateMode: 'variable', opus: { application: 'voip', signal: 'voice', frameDuration: VOICE_STEP * 1000, complexity: 9, usedtx: false } };

// Turns the microphone into small Opus pieces. onPiece(startTime, bytes) with the time in Date.now() terms.
export class Microphone {
  muted = false; loud = 0; queue = [];
  // spare(): loads an encoder for browsers that don't have one built in, such as older iPhones
  constructor(onPiece, spare = null) { this.onPiece = onPiece; this.spare = spare; }
  async start(stream = null) {
    this.stream = stream ?? await navigator.mediaDevices.getUserMedia({ audio: HEAR });
    this.ctx = new AudioContext({ sampleRate: 48000 });
    const url = URL.createObjectURL(new Blob([WORKLET], { type: 'text/javascript' }));
    await this.ctx.audioWorklet.addModule(url); URL.revokeObjectURL(url);
    const built = globalThis.AudioEncoder && await AudioEncoder.isConfigSupported(OPUS).then((r) => r.supported, () => false);
    if (!built) { if (!this.spare) throw new Error('This browser can\'t send a voice.'); this.own = await this.spare(); }
    else this.encoder = new AudioEncoder({
      output: (chunk) => { const at = this.when(chunk.timestamp); const b = new Uint8Array(chunk.byteLength); chunk.copyTo(b); if (at !== null && at !== undefined && b.length > 3) this.onPiece(at, b); },
      error: (e) => { console.error(e); this.stop(); this.onFail?.(e); },
    });
    this.encoder?.configure(OPUS);
    const node = new AudioWorkletNode(this.ctx, 'listen', { numberOfOutputs: 0 });
    this.ctx.createMediaStreamSource(this.stream).connect(node);
    let stamp = 0, quiet = 99;
    node.port.onmessage = ({ data }) => {
      if (!this.own && this.encoder.state !== 'configured') return;
      let sum = 0; for (const v of data) sum += v * v;
      const rms = Math.sqrt(sum / data.length); this.loud = Math.max(rms, this.loud * .8);
      quiet = rms > .006 ? 0 : quiet + 1;                          // half a second after the last sound, stop sending
      const at = this.muted || quiet > 8 ? null : Date.now() - VOICE_STEP;
      if (this.own) { const b = this.own(data); if (at !== null && b.length > 3) this.onPiece(at, b); return; }
      this.queue.push({ stamp, at });
      const sound = new AudioData({ format: 'f32', sampleRate: 48000, numberOfFrames: data.length, numberOfChannels: 1, timestamp: stamp, data });
      stamp += VOICE_STEP * 1000; this.encoder.encode(sound); sound.close();
    };
  }
  // Which piece of sound is this? Go by its own time, so one lost piece can't shift all the ones after it.
  when(stamp) {
    const q = this.queue; while (q.length > 1 && Math.abs(q[1].stamp - stamp) <= Math.abs(q[0].stamp - stamp)) q.shift();
    return q.shift()?.at;
  }
  stop() { this.stream?.getTracks().forEach((t) => t.stop()); if (this.encoder?.state === 'configured') this.encoder.close(); if (this.ctx?.state !== 'closed') this.ctx?.close(); this.stream = null; }
}

// Plays Opus pieces at the moment they're due. A gap in the sound stays a gap: nothing is filled in.
export class Speaker {
  end = 0; next = null; playing = new Set();
  // out: somewhere else for the sound to go, such as a video being made
  constructor(ctx = null, out = null) {         // make one inside a tap, or phones stay silent
    this.ctx = ctx ?? new (globalThis.AudioContext ?? globalThis.webkitAudioContext)(); this.out = out ?? this.ctx.destination;
    this.route(false);
    this.ctx.resume();
  }
  route(talking) { try { navigator.audioSession.type = talking ? 'play-and-record' : 'playback'; } catch { /* iPhones only */ } }
  async load(Decoder) { const d = new Decoder({ channels: 1, streamCount: 1, coupledStreamCount: 0, channelMappingTable: [0] }); await d.ready; this.decoder = d; return this; }
  // wait: ms from now until this should be heard
  play({ t, pieces, wait }) {
    if (!this.decoder || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime;
    pieces.forEach((piece, i) => {
      const { channelData, samplesDecoded } = this.decoder.decodeFrame(piece); if (!samplesDecoded) return;
      const at = t + i * VOICE_STEP; let when = now + (wait + i * VOICE_STEP) / 1000;
      if (this.next !== null && Math.abs(at - this.next) < 5 && Math.abs(this.end - when) < .25 && this.end > now) when = this.end;    // carry straight on
      else if (this.end > Math.max(now, when) + .02) return;        // catching up after a dip: skip a piece, never play two at once
      else when = Math.max(when, this.end);
      this.next = at + VOICE_STEP;
      if (when < now - .02) { if (when < now - .3) return; when = now; }
      const buffer = this.ctx.createBuffer(1, samplesDecoded, 48000); buffer.copyToChannel(channelData[0].subarray(0, samplesDecoded), 0);
      const src = this.ctx.createBufferSource(); src.buffer = buffer; src.connect(this.out); src.start(when);
      this.playing.add(src); src.onended = () => this.playing.delete(src);
      this.end = when + samplesDecoded / 48000; this.heard = (this.heard ?? 0) + 1;
    });
  }
  hush() { for (const s of this.playing) try { s.stop(); } catch { /* already over */ } this.playing.clear(); this.next = null; this.end = 0; }
}
