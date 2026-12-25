// Everyone gets the full picture: every dot, and glass that bends light. This watches how smoothly the screen really moves,
// and only when a device is stuck for a few seconds does it switch that one device to fewer dots and simpler glass.
// It remembers for a day, so the same phone doesn't freeze again at the start of the next call.
const KEY = 'still-here-light', DAY = 86_400_000, told = new Set();
export let light = false;
export function lighten() { if (light) return; light = true; try { localStorage.setItem(KEY, Date.now()); } catch { /* private browsing */ } for (const fn of told) fn(); }
export const onLight = (fn) => { told.add(fn); if (light) fn(); };

// Feed it the time of every screen refresh. It says true when the device is really struggling:
// under 15 a second for two stretches in a row, or almost frozen for one. One slow moment, such as a camera starting, doesn't count.
export class Judge {
  from = null; count = 0; bad = 0;
  reset() { this.from = null; this.bad = 0; }
  frame(t) {
    if (this.from === null) { this.from = t; this.count = 0; return false; }
    this.count++; const ms = t - this.from; if (ms < 1600) return false;
    const rate = this.count * 1000 / ms; this.from = t; this.count = 0; this.bad = rate < 15 ? this.bad + 1 : 0;
    return this.bad >= 2 || (rate < 4 && ms > 2000);
  }
}
if (globalThis.document && globalThis.requestAnimationFrame) {
  try { const at = Number(localStorage.getItem(KEY)); if (at && Date.now() - at < DAY) light = true; } catch { /* private browsing */ }
  const judge = new Judge(), look = (t) => { if (light) return; if (document.hidden) judge.reset(); else if (performance.now() > 1200 && judge.frame(t)) return lighten(); requestAnimationFrame(look); };
  document.addEventListener('visibilitychange', () => judge.reset()); requestAnimationFrame(look);
}
