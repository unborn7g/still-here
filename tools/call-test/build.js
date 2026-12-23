// Makes one file to drop into Presage's electron-quickstart folder.
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';
const at = (p) => fileURLToPath(new URL(p, import.meta.url));
const js = (await build({ entryPoints: [at('page.js')], bundle: true, format: 'esm', write: false, target: 'es2022', minify: true })).outputFiles[0].text;
const html = fs.readFileSync(at('page.html'), 'utf8').replace('/*SCRIPT*/', () => js.replaceAll('</script', '<\\/script'));
await build({ entryPoints: [at('main.js')], bundle: true, platform: 'node', format: 'cjs', target: 'node22', outfile: at('../../dist/call-test.js'), external: ['@smartspectra/*', 'bufferutil', 'utf-8-validate'], logLevel: 'warning',
  plugins: [{ name: 'page', setup: (b) => b.onLoad({ filter: /page\.html$/ }, () => ({ contents: html, loader: 'text' })) }] });
console.log('dist/call-test.js');
