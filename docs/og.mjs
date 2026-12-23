// Renders docs/og.png (1200 x 630), the picture a link to the page shows. Needs Playwright with a Chromium:
//   npm i --no-save playwright && npx playwright install chromium && node docs/og.mjs
// It is committed, so the build needs no browser. Run it again when the first screen changes.
import { chromium } from 'playwright';

const at = (f) => new URL(`../${f}`, import.meta.url);
const browser = await chromium.launch(), page = await browser.newPage({ viewport: { width: 1200, height: 630 }, colorScheme: 'light' });
await page.goto(at('index.html').href);
await page.addStyleTag({ content: '.hall,.head>div,.times,.times~div{display:none!important}.head{display:block!important;padding:26px 0 26px!important}h1{font-size:122px!important}.shopfloor{grid-template-columns:360px 1fr!important}.shop{padding:26px 32px!important}' });
await page.waitForTimeout(2600); await page.evaluate(() => { stop(); show(690); });
await page.waitForTimeout(200);
await page.screenshot({ path: at('docs/og.png').pathname });
await browser.close(); console.log('docs/og.png');
