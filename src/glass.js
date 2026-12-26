// Clear glass. The colour behind shows through, and light bends where the glass curves down at its edge.
// Chrome and Edge can really bend what's behind an element. Other browsers, and phones that can't keep up, get the same
// clear shape with the light on its rim and no bending.
import { light, onLight } from './pace.js';

const SVG = 'http://www.w3.org/2000/svg', bends = !!globalThis.chrome && CSS.supports('backdrop-filter', 'url(#a)'), known = new Map();
let defs = null, count = 0;

// Which way light goes at each point of a rounded slab. Red says how far sideways, green how far up or down.
function map(w, h, r, rim) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'), im = x.createImageData(w, h), d = im.data;
  for (let j = 0, i = 0; j < h; j++) for (let l = 0; l < w; l++, i += 4) {
    const px = l + .5, py = j + .5, cx = Math.max(r, Math.min(w - r, px)), cy = Math.max(r, Math.min(h - r, py)), dx = px - cx, dy = py - cy, far = Math.hypot(dx, dy);
    let nx = 0, ny = 0, deep;                        // the way out to the nearest edge, and how far it is
    if (far > .01 && (dx || dy)) { nx = dx / far; ny = dy / far; deep = r - far; } else deep = r;
    let bend = 0; if (deep < rim) { const t = Math.max(0, 1 - deep / rim); bend = 1 - Math.sqrt(Math.max(0, 1 - t * t)); }       // a round shoulder: flat in the middle, steep at the edge
    d[i] = 128 - nx * bend * 127; d[i + 1] = 128 - ny * bend * 127; d[i + 2] = 128; d[i + 3] = 255;
  }
  x.putImageData(im, 0, 0); return c.toDataURL();
}
const el = (name, set, ...kids) => { const e = document.createElementNS(SVG, name); for (const k in set) e.setAttribute(k, set[k]); e.append(...kids); return e; };

function lens(w, h, r, rim, power, split) {
  const key = [w, h, r, rim, power].join(); if (known.has(key)) return known.get(key);
  if (!defs) { defs = el('svg', { width: 0, height: 0, 'aria-hidden': 'true', style: 'position:absolute' }); document.body.append(defs); }
  const id = `lens${++count}`, push = (scale, result) => el('feDisplacementMap', { in: 'soft', in2: 'map', scale, xChannelSelector: 'R', yChannelSelector: 'G', result }), only = (from, row, result) => el('feColorMatrix', { in: from, type: 'matrix', values: [0, 1, 2].map((q) => (q === row ? [0, 1, 2].map((z) => (z === q ? 1 : 0)).join(' ') : '0 0 0') + ' 0 0').join(' ') + ' 0 0 0 1 0', result });
  const f = el('filter', { id, x: 0, y: 0, width: w, height: h, filterUnits: 'userSpaceOnUse', primitiveUnits: 'userSpaceOnUse', 'color-interpolation-filters': 'sRGB' },
    el('feImage', { href: map(w, h, r, rim), x: 0, y: 0, width: w, height: h, result: 'map', preserveAspectRatio: 'none' }), el('feGaussianBlur', { in: 'SourceGraphic', stdDeviation: .6, result: 'soft' }));
  if (split) f.append(push(power * 1.12, 'a'), only('a', 0, 'r'), push(power, 'b'), only('b', 1, 'g'), push(power * .88, 'c'), only('c', 2, 'q'), el('feBlend', { in: 'r', in2: 'g', mode: 'screen', result: 'rg' }), el('feBlend', { in: 'rg', in2: 'q', mode: 'screen', result: 'all' }));       // colours bend by different amounts, as in real glass
  else f.append(push(power, 'all'));
  f.append(el('feColorMatrix', { in: 'all', type: 'saturate', values: 1.25 })); defs.append(f); known.set(key, id); return id;
}

const all = new Set();
function fit(e) {
  if (!bends || light) return e.style.removeProperty('--lens');
  const w = e.offsetWidth, h = e.offsetHeight; if (w < 8 || h < 8 || w > 1200) return;
  const r = Math.min(w / 2, h / 2, parseFloat(getComputedStyle(e).borderTopLeftRadius) || 0), rim = Number(e.dataset.rim) || Math.min(26, h * .42);
  e.style.setProperty('--lens', `url(#${lens(w, h, Math.round(r), rim, Number(e.dataset.bend) || Math.round(rim * 2.6), innerWidth > 800)})`);
}
const watch = globalThis.ResizeObserver && new ResizeObserver((list) => { for (const { target } of list) fit(target); });

// Makes an element glass. It gives a little when pressed and springs back.
export function glass(...list) {
  for (const e of list) { if (!e || all.has(e)) continue; all.add(e); e.classList.add('glass'); watch?.observe(e); if (e.matches('button,[data-press]')) press(e); }
}
export function press(e) {
  const on = (ev) => { const b = e.getBoundingClientRect(); e.style.setProperty('--tx', `${((ev.clientX - b.left) / b.width - .5) * 5}px`); e.style.setProperty('--ty', `${((ev.clientY - b.top) / b.height - .5) * 5}px`); e.classList.add('down'); }, off = () => e.classList.remove('down');
  e.addEventListener('pointerdown', on); for (const n of ['pointerup', 'pointercancel', 'pointerleave']) e.addEventListener(n, off);
}

// A row of icons on one piece of glass. A drop of brighter glass runs to whichever one is under your finger.
export function bar(e) {
  glass(e); const drop = document.createElement('i'); drop.className = 'drop'; e.prepend(drop);
  const to = (b) => { drop.style.width = `${b.offsetWidth}px`; drop.style.translate = `${b.offsetLeft}px 0`; drop.classList.add('on'); }, off = () => drop.classList.remove('on', 'down');
  e.addEventListener('pointerover', (ev) => { const b = ev.target.closest('button'); if (b && ev.pointerType === 'mouse') to(b); }); e.addEventListener('pointerdown', (ev) => { const b = ev.target.closest('button'); if (b) { to(b); drop.classList.add('down'); } });
  e.addEventListener('pointerup', (ev) => { drop.classList.remove('down'); if (ev.pointerType !== 'mouse') setTimeout(off, 260); }); e.addEventListener('pointerleave', off); e.addEventListener('pointercancel', off);
}

// A device that can't keep up gets clear glass without the bending. See pace.js.
if (globalThis.document) onLight(() => { document.documentElement.classList.add('plain'); for (const e of all) fit(e); });

const SPRING = 'linear(0,.009,.035 2.1%,.141,.281 6.7%,.723 12.9%,.938 16.7%,1.017,1.077,1.121,1.149 24.3%,1.159,1.163,1.161,1.154 29.9%,1.129 32.8%,1.051 39.6%,1.017 43.1%,.991,.977 51%,.974 53.8%,.975 57.1%,.997 69.8%,1.003 76.9%,1.004 83.8%,1)';
export const CSS_TEXT = `
:root{--spring:${SPRING}}
.glass{position:relative;background:linear-gradient(160deg,#ffffff2e,#ffffff0d 45%,#ffffff1a),var(--tint,#0b103038);-webkit-backdrop-filter:var(--lens,saturate(1.3) brightness(1.08));backdrop-filter:var(--lens,saturate(1.3) brightness(1.08));
box-shadow:inset 0 0 0 .5px #ffffff40,inset 1.5px 1.5px 1px -1px #ffffffd9,inset -1.5px -1.5px 1px -1px #ffffff8c,inset 0 8px 14px -10px #ffffff80,inset 0 -8px 14px -10px #ffffff40,0 10px 30px -12px #060a2099;transition:transform .7s var(--spring),background-color .25s}
.plain .glass{--tint:#0b103073;-webkit-backdrop-filter:none;backdrop-filter:none;box-shadow:inset 0 0 0 1px #ffffff59,inset 0 1px 0 #ffffff66}
.glass.down{transform:translate(var(--tx,0),var(--ty,0)) scale(1.07);transition:transform .16s ease-out}
.drop{position:absolute;left:0;top:6px;bottom:6px;border-radius:99px;background:#ffffff26;box-shadow:inset 1px 1px 1px -.5px #ffffffb3,inset -1px -1px 1px -.5px #ffffff66;opacity:0;transition:translate .5s var(--spring),width .4s var(--spring),scale .5s var(--spring),opacity .25s;pointer-events:none}
.drop.on{opacity:1}.drop.down{scale:1.12 1.18;transition-duration:.18s,.18s,.12s,.1s}
/* the call: three icons, one rounded bar */
.callbar{position:fixed;left:50%;bottom:calc(22px + env(safe-area-inset-bottom));translate:-50% 0;z-index:6;display:flex;align-items:center;gap:2px;padding:6px;border-radius:99px;height:72px}
.callbar button{position:relative;width:76px;height:60px;border-radius:99px;display:grid;place-items:center;color:#fff;border:0;background:none;padding:0;cursor:pointer}
.callbar svg{width:27px;height:27px;fill:none;stroke:currentColor;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round;filter:drop-shadow(0 0 5px #0b103080)}
.callbar .slash{opacity:0}.callbar [aria-pressed=true]{background:#0b1030;margin:0}.callbar [aria-pressed=true] .slash{opacity:1}
.callbar .hang{background:#fff;color:#0b1030;width:88px;margin-left:6px;transition:transform .7s var(--spring)}.callbar .hang svg{filter:none;fill:currentColor;stroke:none;width:40px;height:40px}.callbar .hang:active{transform:scale(1.07);transition-duration:.12s}
.callbar button:focus-visible{outline:3px solid #fff;outline-offset:-3px;border-radius:99px}.callbar .hang:focus-visible{outline-offset:3px}
.callbar .tap{width:auto;padding:0 16px;font:inherit;font-size:16px;font-weight:600;white-space:nowrap;text-shadow:0 0 8px #0b103099}
.callbar .tap::after{content:"";position:absolute;right:6px;top:7px;width:17px;height:17px;border-radius:50%;background:#fff url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%230b1030' stroke-width='4' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M6 12.500l4 4 8-9'/%3E%3C/svg%3E") center/13px no-repeat;opacity:0;scale:.6;transition:opacity .2s,scale .4s var(--spring)}.callbar .tap.landed::after{opacity:1;scale:1}
@media (max-width:420px){.callbar button{width:62px}.callbar .hang{width:80px;margin-left:4px}.callbar .tap{padding:0 13px}}
/* "I'm here", arriving: white light from the edges, once. Nothing orange, nothing round, nothing in the middle */
#felt{position:fixed;inset:0;z-index:6;pointer-events:none}#felt i{position:absolute;inset:0;opacity:0;box-shadow:inset 0 0 90px 26px #e3eaffe0,inset 0 0 22px 5px #fff}
#felt p{position:absolute;left:50%;translate:-50% 0;bottom:calc(112px + env(safe-area-inset-bottom));margin:0;width:max-content;max-width:88vw;opacity:0;padding:9px 18px;border-radius:99px;background:#fff;color:#0b1030;font-size:17px;font-weight:600;line-height:1.25;text-align:center}
.felt #small{visibility:hidden}
.callbar [hidden]{display:none}
.small-round{width:44px;height:44px;border-radius:50%;display:grid;place-items:center;flex:none;color:#fff;border:0;padding:0;cursor:pointer}.small-round svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round}
/* the pop-up: a glass frame, with the smaller of the two views lying in it */
#pop{position:fixed;left:0;top:0;width:var(--pw);height:var(--ph);translate:var(--px) var(--py);z-index:3;border-radius:26px;touch-action:none;cursor:grab;border:0;padding:0}
#pop.held{cursor:grabbing}#pop[hidden]{display:none}#pop:focus-visible{outline:3px solid #fff;outline-offset:2px}
.view.small{position:fixed!important;inset:auto!important;left:6px!important;top:6px!important;width:calc(var(--pw) - 12px)!important;height:calc(var(--ph) - 12px)!important;translate:var(--px) var(--py);z-index:4;border-radius:20px;overflow:hidden;pointer-events:none;background:var(--sky)}
.view.full{position:fixed;inset:0;z-index:0;overflow:hidden;background:var(--sky)}
#popword{position:fixed;left:6px;top:0;width:calc(var(--pw) - 12px);translate:var(--px) calc(var(--py) + var(--ph) - 6px - 100%);z-index:5;pointer-events:none;border-radius:0 0 20px 20px;padding:20px 8px 9px;font-size:13px;line-height:1.2;text-align:center;color:#fff;background:linear-gradient(transparent,#0b1030e0 48%);margin:0}#popword:empty,body:not(.popped) #popword{display:none}
.popped .view.small,.popped #popword{scale:1}
@media (prefers-reduced-motion:reduce){.glass,.glass.down,.drop,.callbar .hang{transition:none}.glass.down,.callbar .hang:active{transform:none}}
@media (prefers-reduced-transparency:reduce){.glass{--tint:#0b1030e6;-webkit-backdrop-filter:none;backdrop-filter:none}}
`;
export const dress = () => { if (document.getElementById('glasscss')) return; const s = document.createElement('style'); s.id = 'glasscss'; s.textContent = CSS_TEXT; document.head.append(s); };
