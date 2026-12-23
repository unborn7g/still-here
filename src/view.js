// One person on the screen: their drawing, their real video laid over it, and a few words.
// It sizes itself to whatever box it's in, so the same code fills a laptop screen or a small corner.
import { Figure } from './figure.js';
import { lineUp } from './video.js';

export class View {
  lit = ''; figure = new Figure();
  constructor(root, video = root.querySelector('.real video')) { this.root = root; this.video = video; this.canvas = root.querySelector('canvas'); this.words = root.querySelector('.words'); }
  look(look) { this.figure.look = { ...this.figure.look, ...look }; }
  fresh(look = this.figure.look) { this.figure = new Figure(look); }

  // seen: what the receiver says is true. real: real video is showing. say: { over, big, small }
  // outline: there's no face to show, so draw a still shape of them and nothing that moves
  draw(seen, ms, { real = false, say = null, sharp = 2, outline = false } = {}) {
    const c = this.canvas, d = Math.min(sharp, devicePixelRatio || 1), w = c.clientWidth, h = c.clientHeight; if (!w || !h) return;
    if (c.width !== Math.round(w * d) || c.height !== Math.round(h * d)) { c.width = Math.round(w * d); c.height = Math.round(h * d); }
    const x = c.getContext('2d'), blank = !real && (outline || (!this.figure.home && ['waiting', 'away', 'silent'].includes(seen.level))); x.setTransform(d, 0, 0, d, 0, 0);
    if (blank) { this.shape ??= new Figure(); this.shape.look = this.figure.look; this.shape.pose(false); } else { this.figure.video = real; this.figure.update(seen, ms); }
    const f = blank ? this.shape : this.figure; f.draw(x, w, h);
    const v = this.video; if (v?.videoWidth) lineUp(v, v.videoWidth / v.videoHeight, f, { x: 0, y: 0, w, h }, { w, h });
    const { sky, shirt, text } = f.scene();
    if (this.lit !== sky + shirt) { this.lit = sky + shirt; const s = this.root.style; s.setProperty('--sky', sky); s.setProperty('--shirt', shirt); s.setProperty('--text', text); }
    this.root.classList.toggle('video', real);
    if (this.words) {
      const on = !real && !!(say?.big || say?.small); this.words.classList.toggle('on', on);
      if (on) for (const k of ['over', 'big', 'small']) { const el = this.words.querySelector(`.${k}`); if (el.textContent !== (say[k] ?? '')) el.textContent = say[k] ?? ''; }
    }
  }
}

export const ago = (ms) => {
  const s = Math.max(1, Math.round(ms / 1000));
  if (s < 60) return `${s} second${s === 1 ? '' : 's'} ago`;
  const m = Math.floor(s / 60);
  return m < 60 ? `${m} minute${m === 1 ? '' : 's'} ago` : `${Math.floor(m / 60)} h ${m % 60} min ago`;
};
