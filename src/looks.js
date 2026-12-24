// Choosing what your drawing looks like. Used by the laptop and by the phone.
import { Figure, HAIR, SKIN } from './figure.js';
import { faceAt } from '../madeup/movement.js';
export const SAMPLE = faceAt(15000).points;
const NAMES = { none: 'no hair', wrap: 'headwrap', short: 'short hair', long: 'long hair' };

// hair and you are the two rows to fill. change(part of a look) is called on every tap.
export function chooser(hair, you, change) {
  let look = {}, drawn = '';
  const tap = (el, fn) => { el.type = 'button'; el.onclick = fn; };
  for (const h of HAIR) {
    const b = document.createElement('button'), c = document.createElement('canvas'); b.className = 'head'; b.dataset.hair = h; c.width = c.height = 168; b.append(c);
    b.setAttribute('aria-label', NAMES[h] ?? h); tap(b, () => change({ hair: h })); hair.append(b);
  }
  SKIN.forEach((colour, skin) => { const b = document.createElement('button'); b.className = 'tone'; b.style.background = colour; b.dataset.skin = skin; b.setAttribute('aria-label', `skin ${skin + 1} of ${SKIN.length}`); tap(b, () => change({ skin })); you.append(b); });
  const chips = ['glasses', 'beard'].map((k) => { const b = document.createElement('button'); b.className = 'chip'; b.dataset.part = k; b.textContent = k; tap(b, () => change({ [k]: !look[k] })); you.append(b); return b; });
  return (now) => {
    look = now;
    for (const b of hair.children) b.setAttribute('aria-pressed', b.dataset.hair === look.hair);
    for (const b of you.querySelectorAll('.tone')) b.setAttribute('aria-pressed', Number(b.dataset.skin) === look.skin);
    for (const b of chips) b.setAttribute('aria-pressed', !!look[b.dataset.part]);
    const key = JSON.stringify([look.skin, look.glasses, look.beard]); if (key === drawn) return; drawn = key;
    for (const b of hair.children) {
      const f = new Figure({ ...look, hair: b.dataset.hair }), c = b.firstChild.getContext('2d');
      f.update({ level: 'face', face: SAMPLE, breath: null, beat: null, heartKnown: false }, 5000);
      c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, 168, 168); f.floor = [.8, 1.1]; f.seat = () => ({ S: 100, ox: 84, oy: 90 }); f.draw(c, 168, 168);
    }
  };
}
