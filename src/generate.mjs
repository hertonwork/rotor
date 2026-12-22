// The generator: read a page, return exactly the CSS and script its effects need.
import { effects, scripts, shared, reduced } from './effects.mjs';

/** Goes first in whatever rotor writes, once per page, so people who read a page's source can find where it came from. */
export const note = '/*! rotor herton.work */';

const minify = (css) => css.replace(/\s*\n\s*/g, '');

/** Every ro-* effect named in a class or data-class attribute of the page. */
export function effectsIn(html) {
  const found = new Set();
  for (const [tag] of html.replace(/<!--[\s\S]*?-->|<(script|style)\b[\s\S]*?<\/\1>/gi, '').matchAll(/<[a-z][^>]*>/gi))
    for (const [, v] of tag.matchAll(/(?<![\w-])(?:data-)?class="([^"]*)"/g))
      for (const word of v.split(/\s+/)) { const n = word.split(':')[0]; if (effects[n]) found.add(n); }
  return Object.keys(effects).filter((n) => found.has(n));
}

/** CSS for a list of effect names. */
export function cssFor(names, { motionQuery = true } = {}) {
  const unknown = names.filter((n) => !effects[n]);
  if (unknown.length) throw new Error(`no such effect: ${unknown.join(', ')}`);
  if (!names.length) return '';
  const need = {};
  for (const n of names) for (const s of effects[n].needs || []) (need[s] ||= []).push(n);
  return minify(Object.entries(need).map(([s, users]) => shared[s](users)).join('') + names.map((n) => effects[n].css).join('') + (motionQuery ? reduced : ''));
}

/** Script for a list of effect names. `extra` adds pieces that belong to no class: copy, scene. */
export function jsFor(names, extra = []) {
  const parts = new Set([...names.flatMap((n) => effects[n].js || []), ...extra]);
  const q = names.filter((n) => effects[n].js?.includes('see'))// things with data-at belong to a scene, which times them itself
    .map((n) => `.${n}:not([data-at])`).join();
  return [...parts].map((p) => scripts[p].js.replace('%Q', q)).join(';');
}

/** Both blocks for a page, worked out from its markup. */
export function forPage(html) {
  const names = effectsIn(html);
  const extra = [];
  if (/\sdata-copy[\s=>]/.test(html)) extra.push('copy');
  if (/\sdata-scene\b/.test(html)) extra.push('scene');
  const css = cssFor(names), js = jsFor(names, extra);
  return { names, extra, css: css || js ? note + css : '', js };
}

/** Put the two blocks into the page, or refresh them. */
export function write(html) {
  const { names, extra, css, js } = forPage(html);
  const clean = html.replace(/<style data-rotor>[^<]*<\/style>\n?/, '').replace(/<script data-rotor>[\s\S]*?<\/script>\n?/, '');
  const out = clean.replace(/<\/head>/i, () => `<style data-rotor>${css}</style>\n</head>`);
  const at = out.lastIndexOf('</body>');
  if (at < 0 || out === clean) throw new Error('the page needs </head> and </body>');
  return { names, extra, css, js, html: js ? `${out.slice(0, at)}<script data-rotor>${js}</script>\n${out.slice(at)}` : out };
}
