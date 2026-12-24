// The small pop-up in a call. Drag it to any corner and it settles there; tap it and the two views change places.
import { glass } from './glass.js';
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;

// them, me: the two views. room(): how much space to leave at each side. swapped(on) is called after a tap.
export class Pop {
  corner = 'tr'; swapped = false; x = null; y = null; vx = 0; vy = 0; held = null; moving = false; open = false;
  constructor({ frame, them, me, size, room, onSwap }) {
    Object.assign(this, { frame, them, me, size, room, onSwap }); glass(frame); frame.dataset.rim = 12;
    them.classList.add('view'); me.classList.add('view');
    frame.addEventListener('pointerdown', (e) => { frame.setPointerCapture(e.pointerId); this.held = { x: e.clientX - this.x, y: e.clientY - this.y, sx: e.clientX, sy: e.clientY, far: 0, at: e.timeStamp }; this.vx = this.vy = 0; frame.classList.add('held'); });
    frame.addEventListener('pointermove', (e) => {
      const h = this.held; if (!h) return; h.far = Math.max(h.far, Math.hypot(e.clientX - h.sx, e.clientY - h.sy)); if (h.far < 7) return;
      const x = e.clientX - h.x, y = e.clientY - h.y, dt = Math.max(1, e.timeStamp - h.at); this.vx = this.vx * .6 + (x - this.x) / dt * .4; this.vy = this.vy * .6 + (y - this.y) / dt * .4; h.at = e.timeStamp; this.x = x; this.y = y; this.put();
    });
    const drop = (e) => {
      const h = this.held; if (!h) return; this.held = null; frame.classList.remove('held'); if (h.far < 7) { if (e.type === 'pointerup') this.swap(); return; }
      const { w, h: tall } = this.box(), x = this.x + w / 2 + this.vx * 180, y = this.y + tall / 2 + this.vy * 180;              // it goes where it was thrown
      this.corner = (y < innerHeight / 2 ? 't' : 'b') + (x < innerWidth / 2 ? 'l' : 'r'); this.settle();
    }; frame.addEventListener('pointerup', drop); frame.addEventListener('pointercancel', drop);
    frame.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); return this.swap(); }
      const [v, s] = this.corner, to = { ArrowLeft: `${v}l`, ArrowRight: `${v}r`, ArrowUp: `t${s}`, ArrowDown: `b${s}` }[e.key]; if (to) { e.preventDefault(); this.corner = to; this.settle(); }
    });
    addEventListener('resize', () => this.settle(true));
  }
  box() { const [w, h] = this.size(); return { w, h }; }
  goal() { const { w, h } = this.box(), r = this.room(), [v, s] = this.corner; return [s === 'l' ? r.side : innerWidth - w - r.side - (r.right ?? 0), v === 't' ? r.top : innerHeight - h - r.bottom]; }
  put() { const s = document.documentElement.style; s.setProperty('--px', `${this.x}px`); s.setProperty('--py', `${this.y}px`); }
  show(on) {
    if (on === this.open) return; this.open = on; this.frame.hidden = !on; document.body.classList.toggle('popped', on);
    if (!on) { if (this.swapped) this.swap(); this.them.classList.remove('full'); this.me.classList.remove('small'); return; } this.corner = 'tr'; this.place(); this.settle(true);
  }
  place() { const s = this.swapped; this.them.classList.toggle('full', !s); this.them.classList.toggle('small', s); this.me.classList.toggle('full', s); this.me.classList.toggle('small', !s); }
  swap() {
    const turn = () => { this.swapped = !this.swapped; if (this.open) this.place(); document.body.classList.toggle('swapped', this.swapped); this.settle(true); this.onSwap?.(this.swapped); };
    if (!this.open || calm || !document.startViewTransition) return turn(); document.startViewTransition(turn).finished.catch(() => {});
  }
  settle(now = false) {
    const { w, h } = this.box(), s = document.documentElement.style; s.setProperty('--pw', `${w}px`); s.setProperty('--ph', `${h}px`); document.body.dataset.pop = this.corner; const g = this.goal();
    if (now || calm || this.x === null) { [this.x, this.y] = g; return this.put(); }
    if (this.moving) return; this.moving = true; let was = performance.now();
    const step = (t) => {           // a soft spring
      let ms = Math.min(48, t - was); was = t; const [gx, gy] = this.goal(); for (; ms > 0; ms -= 4) { this.vx += (-.00022 * (this.x - gx) - .021 * this.vx) * 4; this.vy += (-.00022 * (this.y - gy) - .021 * this.vy) * 4; this.x += this.vx * 4; this.y += this.vy * 4; }
      if (this.held) { this.moving = false; return; } this.put(); if (Math.hypot(this.x - gx, this.y - gy) < .4 && Math.hypot(this.vx, this.vy) < .01) { [this.x, this.y] = [gx, gy]; this.put(); this.moving = false; return; } requestAnimationFrame(step);
    }; requestAnimationFrame(step);
  }
}
