// Practice without a camera or a key: a stand-in who doesn't exist and the made-up minute, on repeat. The phone always says it's made up.
import { LENGTH, events } from '../madeup/movement.js';
export function startPretend({ t0, on, rest }) {
  const list = events(LENGTH, rest); let i = 0, lap = Date.now() - t0;
  on.status('Starting');
  const timer = setInterval(() => {
    const now = Date.now() - t0;
    if (now - lap >= LENGTH) { lap += LENGTH; i = 0; }
    while (i < list.length && list[i].t <= now - lap) { on.event({ ...list[i], t: list[i].t + lap }); i++; }
  }, 25);
  setTimeout(() => on.status('Running'), 600);
  return { async stop() { clearInterval(timer); } };
}
