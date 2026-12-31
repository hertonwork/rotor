// Builds index.html, the site, from docs/index.template.html. The template leaves {{slots}} open and this file fills them:
//   the rail, the footer, the five drawings and the shared rules   docs/house.mjs, the same file in minim, sscss, rotor, solos and radar
//   the CSS                                                        rotor itself, and sscss (docs/sscss.mjs, copied from hertonwork/sscss)
//   the drawer                                                     docs/parts.mjs, with what each effect does and weighs
//   the live parts                                                 docs/page.js, with rotor's generator in front of it
import { readFileSync, writeFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { cssFor as sheetFor, classesIn } from './sscss.mjs';
import { groups } from './parts.mjs';
import { effects, scripts, shared, reduced } from '../src/effects.mjs';
import { cssFor, jsFor, note, write } from '../src/generate.mjs';
import * as house from './house.mjs';

const read = (f) => readFileSync(new URL(f, import.meta.url), 'utf8');
const gz = (s) => gzipSync(s, { level: 9 }).length;
const n = (x) => x.toLocaleString('en-US');
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const names = Object.keys(effects);

const listed = groups.flatMap(([, list]) => list.map(([k]) => k));
for (const k of names) if (!listed.includes(k)) throw new Error(`docs/parts.mjs has no sample for ${k}`);
const cap = (s) => s[0].toUpperCase() + s.slice(1);
const parts = groups.map(([title, list]) => `<li class="cell name"><h3>${title}</h3></li>\n` + list.map(([k, play, sample]) =>
  `<li class="cell" data-part="${k}"${play && ` data-play="${play}"`}><div class="demo${k === 'ro-glow' ? ' dark' : ''}" inert aria-hidden="true">${sample}</div>${play ? `<button type="button" class="play" aria-label="Play ${k}"></button>` : ''}<label class="take"><input type="checkbox" value="${k}"><code>${k}</code><span>${n(cssFor([k], { motionQuery: false }).length)} B</span></label><p class="what">${esc(cap(effects[k].doc))}.</p></li>`).join('\n')).join('\n');

const slim = (o, keys) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, Object.fromEntries(keys.filter((x) => v[x]).map((x) => [x, v[x]]))]));
/** rotor's generator as the page needs it: the rules and the two functions, without the descriptions. */
export const kit = `const note=${JSON.stringify(note)},reduced=${JSON.stringify(reduced)},effects=${JSON.stringify(slim(effects, ['css', 'needs', 'js']))},scripts=${JSON.stringify(slim(scripts, ['js']))},shared={${Object.entries(shared).map(([k, f]) => `${k}:${f}`).join()}},minify=(css)=>css.replace(/\\s*\\n\\s*/g,"");\n${cssFor}\n${jsFor}\n`;
const lean = (js) => js.replace(/^\s*\/\/.*\n/gm, '').replace(/^\s+/gm, '').replace(/ {2,}\/\/ .*$/gm, '');
const page = lean(kit + read('./page.js')).trim();
if (/<\/script/i.test(page)) throw new Error('the page script contains a closing tag');

// the clock, as large as it needs to be to be held: seconds instead of hours, one turn is a second and a half
const dial = [0, .25, .5, .75, 1, 1.25].map((s, i) => { const a = i * Math.PI / 3; return `<text x="${(100 + 25.5 * Math.sin(a)).toFixed(1)}" y="${(63 - 25.5 * Math.cos(a)).toFixed(1)}">${String(s).replace(/^0\./, '.')}</text>`; }).join('');
const clock = `<svg viewBox="46 14 108 250" class="big"><g class="cast"><path transform="translate(9 9)" d="M54 18h92v96h-10v160H64V114H54z"/></g>
<path fill="var(--red)" d="M54 18h92v96H54zM64 114h72v160H64z"/><path fill="var(--red2)" d="M138 18h8v96h-8zM129 114h7v160h-7zM54 108h92v6H54z"/><path fill="#fff" opacity=".18" d="M54 18h5v90h-5zM64 114h4v160h-4z"/>
<path fill="var(--iron)" d="M76 136h48v146H76z"/><path fill="#8b2110" d="M77 118h46v13H77z"/><path fill="#fff6dc" d="M78 119h44v11H78z"/><text id="now" x="100" y="125">1.50 s</text><g class="pend"><path stroke="var(--brass)" stroke-width="3" d="M100 136v52"/><circle cx="100" cy="194" r="14" fill="var(--brass)"/><circle cx="96" cy="190" r="5" fill="#fff" opacity=".6"/></g>
<g><circle cx="100" cy="63" r="42" fill="var(--iron)"/><circle cx="100" cy="63" r="39" fill="#fff"/><g fill="none" stroke="#0c2b2e" transform="rotate(-90 100 63)"><circle cx="100" cy="63" r="36.2" stroke-width="3" pathLength="30" stroke-dasharray=".12 .88" stroke-dashoffset=".06"/><circle cx="100" cy="63" r="35.2" stroke-width="5" pathLength="6" stroke-dasharray=".045 .955" stroke-dashoffset=".0225"/></g>
${dial}
<g id="hand"><path stroke="#0c2b2e" stroke-width="3" stroke-linecap="round" d="M100 71V34"/><circle cx="100" cy="63" r="4" fill="#0c2b2e"/><circle cx="100" cy="30" r="7" fill="var(--red)" stroke="#fff" stroke-width="2"/></g></g></svg>`;
// the one from the rail, telling the visitor's own time
const swap = (s, a, b) => { if (!s.includes(a)) throw new Error('the clock was redrawn: its hands are not where they were'); return s.replace(a, b); };
const tall = `<svg viewBox="30 0 150 282"><g class="cast" transform="translate(16 12)">${house.shape.clock}</g>${swap(swap(house.art.clock, 'd="M100 63L84 52"', 'class="hh" style="transform:rotate(var(--hh,-55deg))" d="M100 63V44"'), 'd="M100 63l17-20"', 'class="mm" style="transform:rotate(var(--mm,40deg))" d="M100 63V36"')}</svg>`;
const loaf = '<path fill="#623515" d="M20 112q0-42 92-42t92 42q0 30-22 30H42q-22 0-22-30z"/><path fill="#c98a2e" d="M20 106q0-40 92-40t92 40q0 28-22 28H42q-22 0-22-28z"/><path fill="#f0c879" d="M58 86q54-20 108 0-54 26-108 0z"/><path fill="#fff" opacity=".25" d="M34 98q8-18 34-24l2 5q-22 6-30 22z"/>';

const paint = house.palette('rotor'), all = note + cssFor(names) + jsFor(names);
const p = house.build(read('./index.template.html'), {
  house: house.css('rotor'), symbols: house.symbols, wallLight: paint.light.wall, wallDark: paint.dark.wall, N: String(names.length),
  rail: house.rail('rotor', '<a class="ro-line hd m-ib" href="#drawer">Parts</a><a class="ro-line" href="https://github.com/hertonwork/rotor">GitHub</a>'),
  foot: house.foot('rotor', 'Hang the clock back up.'),
  install: house.copy('npx skills add hertonwork/rotor'),
  clock, tall, loaf, parts, allBytes: n(gz(all)), prompt: esc(read('./prompt.txt').trim()), page,
  still: reduced.replace('@media(prefers-reduced-motion:reduce){*,::before,::after{', '.still *,.still ::before,.still ::after{').slice(0, -1),
}, { cssFor: sheetFor, classesIn, rotor: write });
writeFileSync(new URL('../index.html', import.meta.url), p.html);
console.log(`index.html: ${(p.html.length / 1024).toFixed(1)} KB, ${(gz(p.html) / 1024).toFixed(1)} KB gzipped; rotor ${p.effects.length} effects, ${gz(p.motion)} B; sscss ${p.used.length} classes, ${gz(p.sheet)} B; live parts ${gz(page)} B`);
