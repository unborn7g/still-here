// One person on the screen: their drawing, their real video laid over it, and a few words.
// It sizes itself to whatever box it's in, so the same code fills a laptop screen or a small corner.
import { Figure } from './figure.js';
import { light } from './pace.js';
import { lineUp } from './video.js';
import { say as write } from './words.js';

const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;

export class View {
  lit = ''; figure = new Figure();
  constructor(root, video = root.querySelector('.real video')) { this.root = root; this.video = video; this.canvas = root.querySelector('canvas'); this.words = root.querySelector('.words'); }
  look(look) { this.figure.look = { ...this.figure.look, ...look }; }
  fresh(look = this.figure.look) { this.figure = new Figure(look); }

  // seen: what the receiver says is true. real: real video is showing. say: { over, big, small }
  // outline: there's no face to show, so draw a still shape of them and nothing that moves
  draw(seen, ms, { real = false, say = null, sharp = 2, outline = false } = {}) {
    const c = this.canvas, d = Math.min(light ? 1 : sharp, devicePixelRatio || 1), w = c.clientWidth, h = c.clientHeight; if (!w || !h) return;
    if (c.width !== Math.round(w * d) || c.height !== Math.round(h * d)) { c.width = Math.round(w * d); c.height = Math.round(h * d); this.figure.drawn = ''; if (this.shape) this.shape.drawn = ''; }
    const x = c.getContext('2d'), blank = !real && (outline || (!this.figure.home && ['waiting', 'away', 'silent'].includes(seen.level))); x.setTransform(d, 0, 0, d, 0, 0);
    if (blank) { this.shape ??= new Figure(); this.shape.look = this.figure.look; this.shape.pose(false); } else { this.figure.video = real; this.figure.update(seen, ms); }
    const f = blank ? this.shape : this.figure; if (this.was !== f) { this.was = f; f.drawn = ''; }
    if (this.seat) f.seat = this.seat; if (this.floor) f.floor = this.floor; f.calm = calm; f.quiet = true; f.draw(x, w, h);
    const v = this.video; if (v?.videoWidth) lineUp(v, v.videoWidth / v.videoHeight, f, { x: 0, y: 0, w, h }, { w, h });
    const { sky } = f.scene(); if (this.lit !== sky) { this.lit = sky; this.root.style.setProperty('--sky', sky); }
    this.root.classList.toggle('video', real);
    if (this.words) {
      const on = !real && !!(say?.big || say?.small); this.words.classList.toggle('on', on); this.words.classList.toggle('since', !!say?.over);
      if (on) for (const k of ['over', 'big', 'small']) write(this.words.querySelector(`.${k}`), say[k] ?? '');
    }
  }
}
