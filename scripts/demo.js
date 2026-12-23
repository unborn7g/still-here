// Puts a kept minute on the front page.
//   npm run demo -- <the minute's link, or its file>
//   npm run demo -- made-up        goes back to the made-up one
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { unpack } from '../src/recording.js';

const to = fileURLToPath(new URL('../phone/demo.still', import.meta.url)), from = process.argv[2];
if (!from) { console.log('Which minute? Add its link or file: npm run demo -- <link or file>'); process.exit(1); }
if (from === 'made-up') { fs.rmSync(to, { force: true }); console.log('The front page is back to the made-up minute. Run npm run build.'); process.exit(0); }
let bytes;
if (/^https?:/.test(from)) {
  const got = await fetch(from.replace('/m/', '/minute/'));
  if (!got.ok) { console.log(`That link didn't open (${got.status}). Was the minute deleted?`); process.exit(1); }
  bytes = new Uint8Array(await got.arrayBuffer());
} else bytes = new Uint8Array(fs.readFileSync(from));
const r = unpack(bytes), count = (kind) => r.events.filter((e) => e.kind === kind).length;      // stops here if it isn't a recording
fs.writeFileSync(to, bytes);
console.log(`The front page will play ${r.name}, ${Math.round(r.length / 1000)} seconds, ${r.madeAt}. ${r.madeUp ? 'MADE UP' : 'Real readings'}: ${count('face')} faces, ${count('breath')} breath readings, ${count('beat')} heartbeats, ${r.voice ? 'with' : 'no'} voice.
Everyone who opens the page will ${r.voice ? 'see and hear' : 'see'} it. Run npm run build.`);
