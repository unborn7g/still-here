// The ringing. It's a heartbeat turned into notes: two quick taps, a breath, two more, higher. Made here from plain tones.
// The phone's ring is bright; what the caller hears is the same pattern, low and soft.
export const EVERY = 3200, TAPS = [0, 280, 900, 1180];           // ms: one round, and the four taps in it
const NOTES = { phone: [[587.3, 880], [740, 1108.7], [880, 1318.5], [1174.7, 1760]], caller: [[293.7, 440], [370, 554.4], [293.7, 440], [370, 554.4]] }, LOUD = { phone: .34, caller: .13 };
const BUZZ = [130, 150, 130, 490, 130, 150, 130];

function tap(ctx, out, at, pair, loud) {        // like a drop on a glass: a soft body, a short bright edge, and a small rise in pitch
  pair.forEach((hz, i) => {
    for (const [times, share, fade] of [[1, 1, .62], [2.76, .22, .16]]) {
      const o = ctx.createOscillator(), g = ctx.createGain(), v = loud * share * (i ? .55 : 1); o.frequency.setValueAtTime(hz * times * .97, at); o.frequency.exponentialRampToValueAtTime(hz * times, at + .05);
      g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(v, at + .006); g.gain.exponentialRampToValueAtTime(.0004, at + fade); o.connect(g).connect(out); o.start(at); o.stop(at + fade + .02);
    }
  });
}

export class Ring {
  on = false; heard = 0;
  // kind: 'phone' or 'caller'. onRound(): called as each round starts, so something can move with it.
  constructor(kind, onRound = () => {}) { this.kind = kind; this.onRound = onRound; }
  get ctx() { try { return this.made ??= new (globalThis.AudioContext ?? globalThis.webkitAudioContext)(); } catch { return null; } }
  // Browsers keep a page silent until it's been touched. Call this on any touch, and the ringing joins in.
  wake() { const c = this.ctx; if (c && c.state !== 'running' && c.state !== 'closed') c.resume?.().catch(() => {}); }
  start() { if (this.on) return; this.on = true; this.wake(); this.due = performance.now() + 60; this.round(); }
  round() {
    if (!this.on) return; const late = performance.now() - this.due; if (late > EVERY) this.due += Math.ceil(late / EVERY) * EVERY; const due = this.due, c = this.ctx;
    this.waits = [setTimeout(() => { if (!this.on) return; this.onRound(); if (this.kind === 'phone' && !document.hidden) try { navigator.vibrate?.(BUZZ); } catch { /* not here */ } }, Math.max(0, due - performance.now())),
      setTimeout(() => { this.due = due + EVERY; this.round(); }, Math.max(20, due + EVERY - 250 - performance.now()))];
    if (c?.state === 'running') this.sound(due, 0); else if (c) c.onstatechange = () => { if (this.on && c.state === 'running') { c.onstatechange = null; this.sound(this.due, performance.now() + 30); } };
  }
  sound(due, notBefore) {
    const c = this.ctx; if (!this.out) { this.out = c.createGain(); this.out.connect(c.destination); }
    TAPS.forEach((ms, i) => { const when = due + ms; if (when < Math.max(notBefore, performance.now() - 20)) return; tap(c, this.out, Math.max(c.currentTime, c.currentTime + (when - performance.now()) / 1000), NOTES[this.kind][i], LOUD[this.kind]); this.heard++; });
  }
  // Picked up: the ringing stops, and two soft taps of the same ring answer the finger. It's the first moment a page may make a sound.
  pickup() {
    this.stop(); const c = this.ctx; if (!c) return; const go = () => { const out = c.createGain(); out.connect(c.destination); [0, 1].forEach((i) => { tap(c, out, c.currentTime + .02 + i * .14, NOTES.phone[i * 2], .2); this.heard++; }); setTimeout(() => out.disconnect(), 1600); };
    if (c.state === 'running') go(); else c.resume?.().then(go, () => {});
  }
  stop() {                          // at once, not at the end of the round
    if (!this.on) return; this.on = false; this.waits?.forEach(clearTimeout);
    if (this.out) { const { out } = this, t = this.ctx.currentTime; this.out = null; out.gain.setValueAtTime(1, t); out.gain.linearRampToValueAtTime(0, t + .02); setTimeout(() => out.disconnect(), 80); }
    if (this.kind === 'phone') try { navigator.vibrate?.(0); } catch { /* not here */ }
  }
}
// White rings that spread from a button with the first and third tap, so the ringing can be seen before it can be heard.
export function waves(el) { for (const [pseudoElement, delay] of [['::before', TAPS[0]], ['::after', TAPS[2]]]) el.animate([{ opacity: .85, scale: 1 }, { opacity: 0, scale: 1.8 }], { pseudoElement, duration: 1100, delay, easing: 'cubic-bezier(.2,.6,.4,1)' }); }
// Makes a button breathe in time with the taps.
export function pulse(el) { for (const ms of TAPS) el.animate([{ scale: 1 }, { scale: 1.1, offset: .3, easing: 'ease-out' }, { scale: 1 }], { duration: 270, delay: ms, easing: 'ease-in-out' }); }
