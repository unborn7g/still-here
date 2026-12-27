import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';

const code = fs.readFileSync(new URL('../app/window.js', import.meta.url), 'utf8');

test('the lighter mode starts only after the picture of them exists, so a slow laptop never opens half a page', () => {
  const them = code.indexOf('const them = '), light = code.indexOf('onLight(');
  assert.ok(them > 0 && light > them);
});
