#!/usr/bin/env node
//   rotor page.html            print the CSS and script the page needs
//   rotor page.html --write    put them in the page, or refresh them
//   rotor --pick ro-tilt,ro-bars    the same for a list of effects
//   rotor --list               every effect, what it does and what it weighs
import { readFileSync, writeFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { effects } from '../src/effects.mjs';
import { cssFor, jsFor, forPage, note, write } from '../src/generate.mjs';

const args = process.argv.slice(2);
const gz = (s) => gzipSync(s, { level: 9 }).length;
const file = args.find((a, i) => !a.startsWith('--') && args[i - 1] !== '--pick');
if (args.includes('--list')) {
  for (const [n, e] of Object.entries(effects)) console.log(`${n.padEnd(12)}${String(cssFor([n], { motionQuery: false }).length).padStart(5)} B  ${e.doc}`);
} else if (args.includes('--pick')) {
  const names = (args[args.indexOf('--pick') + 1] || '').split(',').filter(Boolean);
  const js = jsFor(names);
  console.log(note + cssFor(names) + (js ? `\n\n${js}` : ''));
} else if (!file) {
  console.error('usage: rotor page.html [--write] | --pick a,b | --list'); process.exit(2);
} else if (args.includes('--write')) {
  const r = write(readFileSync(file, 'utf8'));
  writeFileSync(file, r.html);
  console.log(`${file}: ${r.names.length} effects, ${r.css.length} B of CSS (${gz(r.css)} gzipped), ${r.js.length} B of script (${gz(r.js)} gzipped)`);
} else {
  const { css, js } = forPage(readFileSync(file, 'utf8'));
  console.log(css + (js ? `\n\n${js}` : ''));
}
