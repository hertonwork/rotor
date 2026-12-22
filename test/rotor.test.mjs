import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { effects, scripts } from '../src/effects.mjs';
import { cssFor, effectsIn, forPage, jsFor, note, write } from '../src/generate.mjs';

const page = (body) => `<!DOCTYPE html><html><head><title>t</title></head><body>${body}</body></html>`;

test('a page gets the effects it names and no others', () => {
  const { names, css } = forPage(page('<h1 class="t7 ro-words"><span>a</span></h1><b class="ro-spin"></b>'));
  assert.deepEqual(names, ['ro-words', 'ro-spin']);
  assert.ok(!css.includes('ro-tilt') && !css.includes('ro-bars'));
});
test('effects toggled by data-class count; comments, styles and plain text do not', () => {
  assert.deepEqual(effectsIn(page('<i data-class="ro-spin:busy"></i>')), ['ro-spin']);
  assert.deepEqual(effectsIn(page('<!-- <i class="ro-flip"> --><style>.ro-flip{}</style><p>class ro-flip</p>')), []);
});
test('no script unless an effect needs one', () => {
  assert.equal(forPage(page('<div class="ro-tilt"></div>')).js, '');
  assert.match(forPage(page('<div class="ro-show"></div>')).js, /querySelectorAll\("\.ro-show:not/);
});
test('every effect builds alone, respects reduced motion and has balanced braces', () => {
  for (const n of Object.keys(effects)) {
    const css = cssFor([n]);
    assert.ok(css.includes('prefers-reduced-motion'), n);
    assert.equal(css.split('{').length, css.split('}').length, n);
  }
});
test('waiting states apply on screen only, so print is complete', () => {
  for (const [n, e] of Object.entries(effects)) if (e.css.includes('.ro-w')) assert.ok(e.css.indexOf('@media screen') < e.css.indexOf('.ro-w'), n);
});
test('waiting is set at once: only the arrival is animated, so an early arrival or a replay shows all of it', () => {
  for (const [n, e] of Object.entries(effects)) for (const [, rules] of e.css.matchAll(/\.ro-w(?!\w)[^{]*\{([^}]*)\}/g)) assert.match(rules, /transition:none/, n);
});
test('effects that answer the pointer answer ro-on too, so the card around one can switch it on', () => {
  for (const [n, e] of Object.entries(effects)) if (e.css.includes(':hover')) assert.ok(e.css.includes('.ro-on'), n);
});
test('a swing that ends does not start the first one again', () => {
  const names = [...effects['ro-swing'].css.matchAll(/animation-name:([^}]*)/g)].map((m) => m[1].split(',')[0]);
  assert.deepEqual(names, ['ro-swing']);
  assert.ok(!effects['ro-swing'].css.includes('.ro-swing:hover'), 'the still parent takes the pointer, not the part that moves away from it');
});
test('every script parses and holds no closing tag', () => {
  const js = jsFor(Object.keys(effects), ['copy', 'scene']);
  new Function(js);
  for (const s of Object.values(scripts)) assert.ok(!s.js.includes('</script'));
});
test('copy buttons bring their script, with the text inline or taken from the page', () => {
  for (const a of ['data-copy="x"', 'data-copy data-from="#p"']) assert.match(forPage(page(`<button ${a}>Copy</button>`)).js, /clipboard/);
});
test('write is repeatable', () => {
  const once = write(page('<ul class="ro-cascade"><li>a</li></ul>')).html;
  assert.equal(write(once).html, once);
});
test('a page says once where its motion came from, and a page without any says nothing', () => {
  const count = (html) => html.split(note).length - 1, twice = (html) => write(write(html).html).html;
  assert.equal(count(twice(page('<ul class="ro-cascade"><li>a</li></ul><b class="ro-spin"></b>'))), 1);
  assert.equal(count(twice(page('<button data-copy="x">Copy</button>'))), 1, 'a script with no effect of its own');
  assert.equal(count(twice(page('<p>plain</p>'))), 0);
});
test('an unknown effect is an error', () => assert.throws(() => cssFor(['ro-nope']), /no such effect/));
test('dist has a file per effect', () => {
  const files = readdirSync(new URL('../dist/', import.meta.url));
  for (const n of Object.keys(effects)) assert.ok(files.includes(`${n}.css`), n);
  for (const f of files.filter((f) => /\.(css|js)$/.test(f))) assert.ok(readFileSync(new URL(`../dist/${f}`, import.meta.url), 'utf8').startsWith(note), `${f} says where it came from`);
});
