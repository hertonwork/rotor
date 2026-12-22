// Writes dist/: one file per effect, so a project with a bundler can import just the ones it uses, plus everything in one.
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { effects, scripts } from './src/effects.mjs';
import { cssFor, jsFor, note } from './src/generate.mjs';

const dist = new URL('./dist/', import.meta.url);
rmSync(dist, { recursive: true, force: true }); mkdirSync(dist);
const gz = (s) => gzipSync(s, { level: 9 }).length;
const out = (name, s) => writeFileSync(new URL(name, dist), s);
const code = (name, s) => out(name, note + s); // the sizes below leave the note out: a page carries it once, whatever it uses
const names = Object.keys(effects), sizes = {};
for (const n of names) {
  code(`${n}.css`, cssFor([n]));
  if (effects[n].js) code(`${n}.js`, jsFor([n]));
  sizes[n] = { css: cssFor([n], { motionQuery: false }).length, js: jsFor([n]).length };
}
for (const s of ['copy', 'scene']) code(`${s}.js`, scripts[s].js);
const css = cssFor(names), js = jsFor(names, ['copy', 'scene']);
code('rotor.css', css); code('rotor.js', js);
out('sizes.json', JSON.stringify({ effects: sizes, all: { css: css.length, cssGzip: gz(css), js: js.length, jsGzip: gz(js) } }, null, 2));
console.log(`${names.length} effects; everything: css ${css.length} B (${gz(css)} gzipped), js ${js.length} B (${gz(js)} gzipped)`);

// The agent skill travels alone, so it carries the whole generator as one file: import it, or run it.
const src = (f) => readFileSync(new URL(f, import.meta.url), 'utf8').replace(/^#!.*\n/, '').replace(/^import .*\n/gm, '');
writeFileSync(new URL('./skills/rotor/scripts/rotor.mjs', import.meta.url), `#!/usr/bin/env node
// Built from src/ and bin/ by build.mjs in github.com/hertonwork/rotor. Edit those.
import { readFileSync, realpathSync, writeFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { pathToFileURL } from 'node:url';

${src('./src/effects.mjs')}
${src('./src/generate.mjs')}
if (process.argv[1] && import.meta.url === pathToFileURL(realpathSync(process.argv[1])).href) {
${src('./bin/rotor.mjs').trim()}
}
`);
const row = (n) => `| \`${n}\` | ${effects[n].doc} | ${sizes[n].css} | ${effects[n].js ? effects[n].js.join(', ') : ''} |`;
const table = `| class | what it does | CSS bytes | script |\n|---|---|---|---|\n${names.map(row).join('\n')}`;
const usage = names.map((n) => `- \`${n}\`: ${effects[n].doc}\n  \`${effects[n].use}\``).join('\n');
const fill = (f, mark, text) => { const u = new URL(f, import.meta.url), s = readFileSync(u, 'utf8'); writeFileSync(u, s.replace(new RegExp(`(<!-- ${mark} -->)[\\s\\S]*?(<!-- /${mark} -->)`), (_, a, b) => `${a}\n${text}\n${b}`)); };
fill('./README.md', 'effects', table); fill('./skills/rotor/SKILL.md', 'effects', usage);
