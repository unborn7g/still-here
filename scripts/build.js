// Puts the phone page together in dist/. One small page, because it has to open on a weak network too.
// To make a page from a real kept minute instead: node scripts/build.js minute.still page.html
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import zlib from 'node:zlib';
import { build } from 'esbuild';
import { pack } from '../src/recording.js';
import { events, LENGTH } from '../madeup/movement.js';

const root = new URL('..', import.meta.url), at = (p) => new URL(p, root);
const [kept, out] = process.argv.slice(2);
if (!kept) { fs.rmSync(at('dist'), { recursive: true, force: true }); fs.mkdirSync(at('dist'), { recursive: true }); }

const file = kept ? fs.readFileSync(kept) : pack({ name: 'Tobi', look: { hair: 'curls' }, madeUp: true, madeAt: '2026-12-23', length: LENGTH }, events());
const js = (await build({ entryPoints: [fileURLToPath(at('phone/main.js'))], bundle: true, minify: true, format: 'esm', write: false, target: 'es2022' })).outputFiles[0].text;
const font = (n) => `data:font/woff2;base64,${fs.readFileSync(at(`phone/fonts/${n}.woff2`)).toString('base64')}`;
const page = fs.readFileSync(at('phone/index.html'), 'utf8')
  .replace('url(fonts/display.woff2)', () => `url(${font('display')})`)
  .replace('url(fonts/text.woff2)', () => `url(${font('text')})`)
  .replace('<script type="module" src="main.js"></script>', () =>
    `<script>globalThis.STILL_HERE_FILE="${Buffer.from(file).toString('base64')}"</script>\n<script type="module">${js.replaceAll('</script', '<\\/script')}</script>`);
fs.writeFileSync(kept ? out : at('dist/index.html'), page);
console.log(`${out ?? 'dist/index.html'}: ${(page.length / 1024).toFixed(0)} KB, ${(zlib.gzipSync(page).length / 1024).toFixed(0)} KB over the network. The minute itself is ${(file.length / 1024).toFixed(0)} KB.`);
