// The site, index.html, without a browser: it is one file, its numbers are the real ones, its colors can be read, and the
// code people copy from it is the code the command writes. npm test builds first. test/browser.mjs uses the page.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { effects, scripts } from '../src/effects.mjs';
import { cssFor, forPage, jsFor, note } from '../src/generate.mjs';
import { kit } from '../docs/build-page.mjs';
import { palette, projects, ratio } from '../docs/house.mjs';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8'), names = Object.keys(effects);
const gz = (s) => gzipSync(s, { level: 9 }).length, n = (x) => x.toLocaleString('en-US');
const words = html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<!--[\s\S]*?-->/g, ' ').replace(/<[^>]+>/g, ' ').replace(/&#39;/g, "'").replace(/\s+/g, ' ');

test('site: one file, nothing to fetch, every slot filled', () => {
  assert.doesNotMatch(html, /<script[^>]+src=|<link[^>]+stylesheet|@import|@font-face|url\(["']?https?:|\{\{\w+\}\}/);
  assert.ok(gz(html) < 22_000, `${gz(html)} B gzipped`);
  assert.equal(html.match(/<style data-rotor>([^<]*)<\/style>/)[1], forPage(html).css, 'its motion is what the command writes');
});
test('site: the drawer holds every effect once, with what it does and what it weighs', () => {
  assert.ok(words.includes(`rotor is ${names.length} small animations`));
  for (const k of names) {
    assert.equal(html.split(`value="${k}"`).length, 2, k);
    const cell = html.match(new RegExp(`data-part="${k}"[\\s\\S]*?</p></li>`))[0], doc = effects[k].doc[0].toUpperCase() + effects[k].doc.slice(1);
    assert.ok(cell.includes(`<span>${n(cssFor([k], { motionQuery: false }).length)} B</span>`) && cell.includes(`${doc}.</p>`), k);
  }
  assert.ok(words.includes(`${n(gz(note + cssFor(names) + jsFor(names)))} bytes of CSS and script after gzip`));
});
test('site: the code people copy is the code the command writes', () => {
  const page = new Function(`${kit};return { cssFor, jsFor, note }`)();
  assert.equal(page.note, note); assert.ok(html.includes('const note='));
  for (const list of [...names.map((k) => [k]), names, ['ro-pop', 'ro-line']]) { assert.equal(page.cssFor(list), cssFor(list)); assert.equal(page.jsFor(list), jsFor(list)); }
});
test('site: the switch that stops the page uses the rule for reduced motion', () => {
  const rule = html.match(/\.still \*,\.still ::before,\.still ::after(\{[^}]*\})/)[1];
  assert.ok(cssFor(['ro-pop']).includes(`@media(prefers-reduced-motion:reduce){*,::before,::after${rule}}`));
});
test('site: text can be read by day and by night, and the rail leads to the other three', () => {
  for (const [when, c] of Object.entries(palette('rotor')))
    for (const [ink, on] of [['key', 'wall'], ['ink', 'bg'], ['ink', 'sf'], ['mut', 'bg'], ['mut', 'sf']]) assert.ok(ratio(c[ink], c[on]) >= 4.5, `${when}: ${ink} on ${on} is ${ratio(c[ink], c[on]).toFixed(2)}`);
  for (const p of projects) if (p.name !== 'rotor') assert.ok(html.includes(`href="${p.url}"`), p.name);
});
test('an effect in a part of the page the browser has not laid out yet still waits its turn', () => {
  assert.match(scripts.see.js, /b\.top>0\|\|!b\.height/);
});
