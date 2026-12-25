// Builds everything into dist/:
//   site/                              what phones load
//   still-here.cjs                     the laptop app, in one file
//   demo.html                          the made-up minute as a single page
// To make a single page from a kept minute: node scripts/build.js minute.still page.html
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import zlib from 'node:zlib';
import { build } from 'esbuild';
import { unpackPhoto } from '../src/photo.js';
import { pack } from '../src/recording.js';
import { events, LENGTH } from '../madeup/movement.js';

const root = new URL('..', import.meta.url), at = (p) => fileURLToPath(new URL(p, root));
const [kept, out] = process.argv.slice(2);
const web = async (entry) => (await build({ entryPoints: [at(entry)], bundle: true, minify: true, format: 'esm', write: false, target: 'es2022', external: ['node:module'], logLevel: 'warning' })).outputFiles[0].text.replaceAll('</script', '<\\/script');
const font = (n) => `data:font/woff2;base64,${fs.readFileSync(at(`phone/fonts/${n}.woff2`)).toString('base64')}`;
// With no script given, the page loads its own file instead.
const page = (file, script, before = '') => fs.readFileSync(at(file), 'utf8')
  .replace('url(fonts/display.woff2)', () => `url(${font('display')})`).replace('url(fonts/text.woff2)', () => `url(${font('text')})`)
  .replace(/<script type="module" src="[^"]+"><\/script>/, (as) => script === undefined ? as : `${before}<script type="module">${script}</script>`);
const holding = (file) => `<script>globalThis.STILL_HERE_FILE="${Buffer.from(file).toString('base64')}"</script>\n`;
const kb = (x) => `${(x.length / 1024).toFixed(0)} KB (${(zlib.gzipSync(x).length / 1024).toFixed(0)} KB squeezed)`;

const phone = await web('phone/main.js');
if (kept) { const html = page('phone/index.html', phone, holding(fs.readFileSync(kept))); fs.writeFileSync(out, html); console.log(`${out}: ${kb(html)}`); }
else {
  fs.rmSync(at('dist'), { recursive: true, force: true }); fs.mkdirSync(at('dist/site'), { recursive: true });
  // The front page plays phone/demo.still if there is one (npm run demo puts it there). Until then, a made-up minute.
  // Its photo is of a stand-in who doesn't exist: a 3D head made with MakeHuman and Blender.
  const photo = new Uint8Array(fs.readFileSync(at('madeup/stand-in.photo'))), own = at('phone/demo.still'), demo = fs.existsSync(own) ? fs.readFileSync(own) : Buffer.from(pack({ name: 'Tobi', look: { hair: 'short', skin: 1, beard: true }, madeUp: true, madeAt: '2026-12-23', length: LENGTH, photo }, events(LENGTH, unpackPhoto(photo).rest)));
  const made = {
    'index.html': page('phone/index.html', phone), 'sound.js': await web('src/sound.js'), 'demo.still': demo,
  };
  // Only the hosted page can use the phone's camera, so only it carries the face tracker and the spare voice encoder.
  const kit = 'node_modules/@mediapipe/tasks-vision/wasm/vision_wasm_module_internal', hostedOnly = {
    'spare.js': await web('src/spare.js'), 'face/worker.js': await web('phone/face/worker.js'), 'face/face.task': fs.readFileSync(at('phone/face/face.task')), 'face/cutout.tflite': fs.readFileSync(at('phone/face/cutout.tflite')),
    'face/loader.js': fs.readFileSync(at(`${kit}.js`)), 'face/face.wasm': fs.readFileSync(at(`${kit}.wasm`)), 'card.png': fs.readFileSync(at('phone/card.png')),
  };
  fs.mkdirSync(at('dist/site/face')); for (const [name, body] of Object.entries(hostedOnly)) { fs.writeFileSync(at(`dist/site/${name}`), body); console.log(`dist/site/${name}: ${kb(Buffer.from(body))}`); }
  for (const [name, body] of Object.entries(made)) { fs.writeFileSync(at(`dist/site/${name}`), body); console.log(`dist/site/${name}: ${kb(Buffer.from(body))}`); }
  fs.writeFileSync(at('dist/demo.html'), page('phone/index.html', phone, holding(demo)));
  // The laptop cuts your one picture out of its background itself, so it carries the same tools, squeezed.
  const face = Object.fromEntries(Object.entries(hostedOnly).filter(([n]) => n.startsWith('face/')));
  const type = { task: 'application/octet-stream', tflite: 'application/octet-stream', wasm: 'application/wasm', html: 'text/html; charset=utf-8', js: 'text/javascript; charset=utf-8', still: 'application/octet-stream' };
  const tight = (b) => zlib.brotliCompressSync(b, { params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 9, [zlib.constants.BROTLI_PARAM_LGWIN]: 24 } });
  const put = (o, packed = false) => `{${Object.entries(o).map(([n, b]) => `${JSON.stringify(n)}:{type:${JSON.stringify(type[n.split('.').pop()])},${packed ? 'packed:true,' : ''}body:Buffer.from(${JSON.stringify((packed ? tight(Buffer.from(b)) : Buffer.from(b)).toString('base64'))},'base64')}`).join(',')}}`;
  const pages = `export default {standIn:Buffer.from('${Buffer.from(photo).toString('base64')}','base64'),phone:${put({ 'index.html': made['index.html'], 'sound.js': made['sound.js'], 'demo.still': demo })},caller:{...${put({ 'index.html': page('app/window.html'), 'window.js': await web('app/window.js') })},...${put(face, true)}}}`;
  await build({ entryPoints: [at('app/main.js')], bundle: true, platform: 'node', format: 'cjs', target: 'node22', outfile: at('dist/still-here.cjs'), external: ['@smartspectra/*', 'bufferutil', 'utf-8-validate'], logLevel: 'warning',
    plugins: [{ name: 'pages', setup: (b) => { b.onResolve({ filter: /^pages$/ }, () => ({ path: 'pages', namespace: 'pages' })); b.onLoad({ filter: /.*/, namespace: 'pages' }, () => ({ contents: pages, loader: 'js' })); } }] });
  console.log(`dist/still-here.cjs: ${kb(fs.readFileSync(at('dist/still-here.cjs')))}`);
}
