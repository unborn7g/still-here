// "I'm here": one person taps, and the other person's screen gives one soft glow. It's white and it comes from the edges, once.
// A heartbeat is orange, round and in the middle, and it comes in pairs, so the two can't be mistaken for each other.
export const LATE = 9000;            // ms. A tap that took longer than this is old news: nobody is shown it, and nobody is told it arrived

// layer: the glow, lying over everything. It takes no taps.
export function felt(layer, text, calm) {
  layer.querySelector('p').textContent = text; layer.getAnimations({ subtree: true }).forEach((a) => a.cancel());
  const [light, words] = layer.children, page = layer.ownerDocument.body.classList; page.add('felt'); clearTimeout(layer.wait); layer.wait = setTimeout(() => page.remove('felt'), 3000);       // the caption makes room for it
  light.animate(calm ? [{ opacity: .7 }, { opacity: .7 }] : [{ opacity: 0 }, { opacity: 1, offset: .3, easing: 'ease-in-out' }, { opacity: 0 }], { duration: calm ? 1500 : 2000, easing: 'ease-out' });
  words.animate(calm ? [{ opacity: 1 }, { opacity: 1 }] : [{ opacity: 0 }, { opacity: 1, offset: .1 }, { opacity: 1, offset: .85 }, { opacity: 0 }], { duration: 3000 });
  if (!globalThis.document?.hidden) try { navigator.vibrate?.(60); } catch { /* not here */ }       // one short buzz. The ring has its own pattern
}
// It got there, so the button may say so. If it never did, nothing is said.
export function landed(button) { button.classList.add('landed'); clearTimeout(button.wait); button.wait = setTimeout(() => button.classList.remove('landed'), 1800); }
