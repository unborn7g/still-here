// The phone's face tracker. It's about 6 MB to fetch, so it steps aside whenever the call itself needs the network.
const FILES = { loader: 'loader.js', model: 'face.task', wasm: 'face.wasm' };

// Fetches the files while the phone is still ringing and the network has nothing else to do. The browser keeps them for a week.
export async function warm(signal) {
  if (navigator.connection?.saveData) return false;
  try { for (const file of ['worker.js', ...Object.values(FILES)]) await (await fetch(`/face/${file}`, { signal, priority: 'low' })).arrayBuffer(); return true; } catch { return false; /* it's fetched during the call instead */ }
}

export class Tracker {
  state = 'off'; got = {}; every = 66; took = 60; rate = 10; times = []; stopped = true;
  // video: the phone's own camera. onFace(time, points or null).
  constructor(video, onFace, onState = () => {}) { this.video = video; this.onFace = onFace; this.onState = onState; }
  turn(state) { if (this.state !== state) { this.state = state; this.onState(state); } }

  async load() {
    if (this.state !== 'off' || !globalThis.Worker || !globalThis.OffscreenCanvas || !globalThis.createImageBitmap) return;
    this.turn('loading'); const stop = this.fetching = new AbortController();
    try {
      for (const [name, file] of Object.entries(FILES)) this.got[name] ??= await (await fetch(`/face/${file}`, { signal: stop.signal, priority: 'low' }).then((r) => { if (!r.ok) throw new Error(`${file} ${r.status}`); return r; })).arrayBuffer();
    } catch (err) { this.turn('off'); if (err.name !== 'AbortError') { console.warn('tracker', err); this.sorry = (this.sorry ?? 0) + 1; } return; }
    const blob = (b, type) => URL.createObjectURL(new Blob([b], { type }));
    this.worker = new Worker('/face/worker.js', { type: 'module' });
    this.worker.onerror = (e) => { console.warn('tracker', e.message); this.turn('failed'); };
    this.worker.onmessage = ({ data: m }) => {
      if (m.failed) { console.warn('tracker', m.failed); this.busy = false; if (++this.bad > 5 || this.state !== 'ready') this.turn('failed'); return; }
      if (m.ready) { this.got = {}; this.turn('ready'); return this.next(0); }
      const now = performance.now(); this.busy = false; this.bad = 0; this.took = this.took * .9 + (now - this.sentAt) * .1;
      this.times.push(now); if (this.times.length > 12) this.times.shift();
      if (this.times.length > 5) this.rate = ((this.times.length - 1) * 1000) / (now - this.times[0]);
      if (!this.stopped) this.onFace(m.at, m.points);
      this.next(Math.max(4, this.every - (now - this.sentAt)));
    };
    this.worker.postMessage({ start: true, loader: blob(this.got.loader, 'text/javascript'), wasm: blob(this.got.wasm, 'application/wasm'), model: new Uint8Array(this.got.model) });
  }
  pause() { if (this.state === 'loading') this.fetching?.abort(); }      // finished files are kept, so the next try is shorter
  bad = 0; stamp = 0; seen = -1;

  start() { this.stopped = false; this.times = []; this.next(0); }
  stop() { this.stopped = true; }
  next(wait) { clearTimeout(this.timer); if (this.state === 'ready' && !this.stopped) this.timer = setTimeout(() => this.take(), wait); }
  async take() {
    const v = this.video; if (this.busy || this.stopped) return;
    if (v.readyState < 2 || !v.videoWidth || v.currentTime === this.seen) return this.next(30);     // only ever a new picture
    this.seen = v.currentTime; this.busy = true; this.sentAt = performance.now(); const at = Date.now();
    try {
      const k = Math.min(1, 480 / Math.max(v.videoWidth, v.videoHeight));
      const image = await createImageBitmap(v, { resizeWidth: Math.round(v.videoWidth * k), resizeHeight: Math.round(v.videoHeight * k) }).catch(() => createImageBitmap(v));
      this.stamp = Math.max(this.stamp + 1, Math.round(this.sentAt)); this.worker.postMessage({ image, at, stamp: this.stamp }, [image]);
    } catch { this.busy = false; this.next(200); }
  }
}
