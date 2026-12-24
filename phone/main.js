import { dress, glass } from '../src/glass.js';
import { call } from './call.js';
import { replay } from './replay.js';
import { $, size } from './screen.js';

dress(); glass($('answer'), $('again'), $('knob')); $('answer').dataset.rim = 34; $('knob').dataset.rim = 14;
const [, kind, id] = location.pathname.split('/');
try {
  size();
  if (kind === 'c' && id) call(id);
  else {
    let bytes;
    if (kind === 'm' && id) {
      const got = await fetch(`/minute/${id}`);
      if (got.status === 404) throw new Error('This minute was deleted, or the link is incomplete.');
      if (!got.ok) throw new Error('The recording didn\'t load. Check your connection and refresh.');
      bytes = new Uint8Array(await got.arrayBuffer());
    } else if (globalThis.STILL_HERE_FILE) bytes = Uint8Array.from(atob(globalThis.STILL_HERE_FILE), (ch) => ch.charCodeAt(0));
    else bytes = new Uint8Array(await (await fetch('/demo.still')).arrayBuffer());
    await replay(bytes, globalThis.STILL_HERE_FRONT ?? (!kind && !globalThis.STILL_HERE_FILE));
  }
} catch (err) {
  console.error(err);
  $('label').hidden = true; document.querySelector('footer').hidden = true;
  $('big').textContent = 'Can\'t open this'; $('small').textContent = err.message;
}
