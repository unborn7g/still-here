// The words around the person. Two of them stand either side: "Still" and "Here", or "14" and "seconds ago".
export const ago = (ms) => {
  const s = Math.max(1, Math.round(ms / 1000));
  if (s < 60) return `${s} second${s === 1 ? '' : 's'} ago`;
  const m = Math.floor(s / 60);
  return m < 60 ? `${m} minute${m === 1 ? '' : 's'} ago` : `${Math.floor(m / 60)} h ${m % 60} min ago`;
};
export const HERE = 'Still Here';

// The two halves, or null when the words belong together.
export const halves = (text) => (text === HERE ? text.split(' ') : text.match(/^(.*\d) (\D+ ago)$/)?.slice(1) ?? null);

export function say(el, text) {
  if (el.textContent === text) return;
  const two = halves(text);
  el.classList.toggle('two', !!two);
  if (!two) { el.textContent = text; return; }
  const [a, b] = two.map((t, i) => { const s = document.createElement('span'); s.className = i ? 'b' : t.length > 3 && text !== HERE ? 'a long' : 'a'; s.textContent = t; return s; });
  el.replaceChildren(a, ' ', b);
}
