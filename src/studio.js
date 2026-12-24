// Turns one camera picture into the small still picture: background gone, cropped to head and shoulders, about 15 KB.
import { packPhoto } from './photo.js';
import { COUNT, PICKED, RANGE } from './points.js';

const TALL = 440;                   // pixels, at most

// How far the face found in this picture is from the readings of that moment, in face heights. Far means it's another moment.
export function apart(mesh, rest) {
  const o = RANGE.outline[0], tall = Math.hypot(rest[o * 2] - rest[(o + 9) * 2], rest[o * 2 + 1] - rest[(o + 9) * 2 + 1]) || 1; let s = 0;
  for (let i = 0; i < COUNT; i++) s += Math.hypot(mesh[PICKED[i] * 2] - rest[i * 2], mesh[PICKED[i] * 2 + 1] - rest[i * 2 + 1]);
  return s / COUNT / tall;
}

export async function develop(picture, W, H, { mesh, mask, mw, mh }, rest) {
  const xs = [], ys = []; for (let i = 0; i < 468; i++) { xs.push(mesh[i * 2]); ys.push(mesh[i * 2 + 1]); }
  const top = Math.min(...ys), low = Math.max(...ys), tall = low - top, mid = (Math.min(...xs) + Math.max(...xs)) / 2, wide = W / H;
  const y0 = Math.max(0, top - tall * .85), y1 = Math.min(1, low + tall * 1.7), x0 = Math.max(0, mid - tall * 1.75), x1 = Math.min(wide, mid + tall * 1.75), span = y1 - y0;
  const h = Math.min(TALL, Math.round(span * H)), w = Math.round((h * (x1 - x0)) / span), make = (a, b) => Object.assign(document.createElement('canvas'), { width: a, height: b });
  const small = make(mw, mh), m = small.getContext('2d'), d = m.createImageData(mw, mh);
  for (let i = 0; i < mask.length; i++) d.data[i * 4 + 3] = 255 * Math.max(0, Math.min(1, (mask[i] - .35) / .4)); m.putImageData(d, 0, 0);
  const from = (sw, sh) => [(x0 / wide) * sw, y0 * sh, ((x1 - x0) / wide) * sw, span * sh, 0, 0, w, h];
  const shape = make(w, h), s = shape.getContext('2d'); s.imageSmoothingQuality = 'high'; s.drawImage(small, ...from(mw, mh));
  const person = make(w, h), p = person.getContext('2d'); p.imageSmoothingQuality = 'high'; p.drawImage(shape, 0, 0); p.globalCompositeOperation = 'source-in'; p.drawImage(picture, ...from(W, H));
  const save = (c, type, q) => new Promise((ok) => { c.toBlob(ok, type, q); });
  let type = 1, blob = await save(person, 'image/webp', .72);
  if (blob?.type !== 'image/webp') {        // iPhones can't make WebP: colour on top, the cut-out in grey below
    type = 2; const both = make(w, h * 2), b = both.getContext('2d'); b.fillStyle = '#777'; b.fillRect(0, 0, w, h); b.drawImage(person, 0, 0); b.fillStyle = '#000'; b.fillRect(0, h, w, h);
    const white = make(w, h), q = white.getContext('2d'); q.drawImage(shape, 0, 0); q.globalCompositeOperation = 'source-in'; q.fillStyle = '#fff'; q.fillRect(0, 0, w, h); b.drawImage(white, 0, h);
    blob = await save(both, 'image/jpeg', .68);
  }
  const image = new Uint8Array(await blob.arrayBuffer()), moved = Float32Array.from(mesh, (v, i) => (i % 2 ? v - y0 : v - x0) / span);
  return packPhoto({ type, w, h, mesh: moved, rest, image });
}
