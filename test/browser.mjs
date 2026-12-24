// Opens the built site in a browser and uses it the way a visitor does.  npm run test:browser
// Needs playwright: npm i --no-save playwright && npx playwright install chromium. Run `npm run build` first.
// BROWSER=firefox or BROWSER=webkit, Safari's engine, runs the same checks there.
import * as playwright from 'playwright';
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { cssFor, jsFor, note } from '../src/generate.mjs';

const html = await readFile(new URL('../index.html', import.meta.url), 'utf8');
const skipped = '<!doctype html><meta charset="utf-8"><title>t</title><style>section{content-visibility:auto;contain-intrinsic-size:auto 400px;margin-top:2600px}' + cssFor(['ro-show']) + '</style><section><p class="ro-show">late</p></section><script>' + jsFor(['ro-show']) + '</script>';
const srv = createServer((req, res) => {
  const body = { '/': html, '/skipped': skipped }[req.url]; if (!body) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'content-type': 'text/html', 'content-security-policy': "default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; img-src data:" }); res.end(body);
}).listen(0);
const url = `http://localhost:${srv.address().port}/`;

let failed = 0, n = 0;
const check = (name, ok, extra = '') => { n++; console.log(`${ok ? 'ok' : 'FAIL'} ${n} - ${name}${extra ? ` (${extra})` : ''}`); if (!ok) failed++; };
const browser = await playwright[process.env.BROWSER || 'chromium'].launch();
const open = async (options, at = url) => {
  const page = await browser.newPage(options), errors = [];
  page.on('pageerror', (e) => errors.push(e.message)); page.on('console', (m) => m.type() === 'error' && errors.push(m.text())); page.on('request', (r) => { if (r.url() !== at) errors.push(`request: ${r.url()}`); });
  await page.goto(at); return { page, errors };
};
const now = async (page) => parseFloat(await page.textContent('#now'));
// what is on the move: stopped parts keep animations of a hundredth of a millisecond, and Firefox and Safari list the ones that wait off screen
const moving = (p) => p.evaluate(() => document.getAnimations().filter((a) => a.playState === 'running' && !(a.effect.getComputedTiming().duration <= 1)).length);
const lift = (page) => page.evaluate(() => [...document.querySelectorAll('.s-h span')].map((e) => new DOMMatrix(getComputedStyle(e).transform).f));
try {
  for (const [name, width, colorScheme] of [['desktop', 1280, 'light'], ['phone', 390, 'light'], ['dark', 1280, 'dark']]) {
    const { page, errors } = await open({ viewport: { width, height: 900 }, colorScheme });
    await page.evaluate(async () => { for (let y = 0; y < document.documentElement.scrollHeight; y += 400) { scrollTo({ top: y, behavior: 'instant' }); await new Promise((r) => setTimeout(r, 40)); } });
    const [sw, cw] = await page.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.clientWidth]);
    check(`${name}: nothing sticks out sideways`, sw <= cw, `${sw} > ${cw}`);
    const wall = await page.evaluate(() => getComputedStyle(document.querySelector('.hall')).backgroundColor);
    check(`${name}: the wall has its color`, wall === (colorScheme === 'dark' ? 'rgb(61, 31, 28)' : 'rgb(245, 171, 144)'), wall);
    check(`${name}: no errors, no requests beyond the page, strict CSP`, errors.length === 0, errors.join('; '));
    await page.close();
  }

  const { page, errors } = await open({ viewport: { width: 1280, height: 900 } });
  await page.evaluate(() => document.getElementById('clock').scrollIntoView({ behavior: 'instant' })); await page.waitForTimeout(3200);
  check('clock: the page plays once by itself and ends finished', (await now(page)) === 1.5 && (await lift(page)).every((y) => y === 0));
  const f = await page.locator('#face').boundingBox(), at = (d) => [f.x + f.width / 2 + f.width * .4 * Math.sin(d * Math.PI / 180), f.y + f.height / 2 - f.width * .4 * Math.cos(d * Math.PI / 180)];
  await page.mouse.move(...at(1)); await page.mouse.down(); for (let d = 1; d <= 72; d += 5) await page.mouse.move(...at(d));
  const early = await lift(page), t = await now(page);
  check('clock: a turn of the hand is a second and a half, and the words are on their way', Math.abs(t - .3) < .03 && early[0] > 0 && early[3] > early[0], `${t} s, ${early.map((y) => y.toFixed(0)).join(' ')}`);
  for (let d = 72; d <= 300; d += 6) await page.mouse.move(...at(d));
  check('clock: further round they have arrived', (await lift(page)).every((y) => Math.abs(y) < .5));
  for (let d = 300; d >= 20; d -= 6) await page.mouse.move(...at(d));
  check('clock: and it turns back', (await now(page)) < .15 && (await lift(page))[3] > 20);
  for (let d = 20; d <= 420; d += 6) await page.mouse.move(...at(d)); await page.mouse.up();
  check('clock: past twelve it stops at the end', (await now(page)) === 1.5);
  await page.focus('#time'); for (let i = 0; i < 10; i++) await page.keyboard.press('ArrowLeft');
  check('clock: the arrow keys move it, and it says the time', (await now(page)) === 1.4 && (await page.getAttribute('#time', 'aria-valuetext')) === '1.40 seconds');
  check('timetable: seven rows, read from the animations', await page.evaluate(() => [...document.querySelectorAll('#rows li')].map((li) => li.querySelector('code').textContent + li.querySelectorAll('i').length).join()) === 'ro-words4,ro-type1,ro-cascade3,ro-draw3,ro-pop1,ro-fill1,ro-bars7');

  await page.check('input[value="ro-pop"]'); await page.check('input[value="ro-line"]'); await page.waitForTimeout(200);
  const names = ['ro-pop', 'ro-line'];
  check('drawer: the code is what the command writes', (await page.textContent('#code')) === `<style>${note}${cssFor(names)}</style>\n<script>${jsFor(names)}</script>`);
  check('drawer: and it is weighed', /^2 parts: \d{3} bytes after gzip, script included\.$/.test(await page.textContent('#tally')), await page.textContent('#tally'));
  await page.click('#every'); await page.waitForTimeout(200); check('drawer: take them all', /^21 parts/.test(await page.textContent('#tally')));
  await page.click('#none'); await page.waitForTimeout(500); check('drawer: put them back', !(await page.locator('#code').isVisible()) && !(await page.locator('#bench').isVisible()));
  await page.click('.play[aria-label="Play ro-swap"]'); check('drawer: touching a part plays it', await page.evaluate(() => document.querySelector('[data-part="ro-swap"] .ro-swap').classList.contains('ro-on')));

  await page.focus('#time'); await page.keyboard.press('Home');   // the hand left at the start, with the words still on their way
  check('clock: back at the start, the words are not there yet', (await now(page)) === 0 && (await lift(page))[3] > 20);
  await page.click('#stop'); await page.waitForTimeout(1200);   // what was already on its way arrives
  check('stopped: nothing moves and nothing is missing', (await moving(page)) === 0 && await page.evaluate(() => [...document.querySelectorAll('.s-h span')].every((e) => getComputedStyle(e).transform === 'none' || new DOMMatrix(getComputedStyle(e).transform).isIdentity)) && /nothing is missing/.test(await page.textContent('#missing')));
  await page.click('#stop'); await page.click('#play'); await page.waitForTimeout(500);
  check('stopped: and it starts again', (await now(page)) > 0 && (await now(page)) < 1.5);
  check('no errors after all of that', errors.length === 0, errors.join('; '));
  await page.close();

  const calm = await open({ viewport: { width: 1280, height: 900 }, reducedMotion: 'reduce' }); await calm.page.waitForTimeout(500);
  check('reduced motion: finished from the start', (await now(calm.page)) === 1.5 && (await moving(calm.page)) === 0);
  await calm.page.close();

  const late = await open({ viewport: { width: 1000, height: 700 } }, `${url}skipped`); await late.page.waitForTimeout(200);
  const waiting = await late.page.evaluate(() => document.querySelector('.ro-show').classList.contains('ro-w'));
  await late.page.evaluate(() => scrollTo({ top: 2500, behavior: 'instant' })); await late.page.waitForTimeout(1300);
  check('an effect in a skipped part of the page waits, then plays', waiting && await late.page.evaluate(() => !document.querySelector('.ro-show').classList.contains('ro-w') && getComputedStyle(document.querySelector('.ro-show')).opacity === '1'));
} finally { await browser.close(); srv.close(); }
console.log(`\n${n - failed}/${n} passed`);
process.exit(failed ? 1 : 0);
