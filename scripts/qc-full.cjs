const { firefox } = require('playwright');

const ROUTES = [
  '/', '/engage', '/print',
  '/essay/a-circling-story', '/essay/benchmarking', '/essay/five-hundred-words',
  '/essay/in-defense-of-generations', '/essay/new-life-for-the-ezo-spruce',
  '/essay/protecting-bahsahwahbee', '/essay/seeds-and-our-coevolved-psyches',
  '/essay/serotiny-seeds-and-seasons-of-delay', '/essay/the-thread-of-belonging',
  '/essay/thirty-two-words-for-field', '/essay/the-fire-last-time',
  '/essay/alive-in-the-skin-of-a-rivers-flow', '/essay/supracellular',
  '/essay/unraveling-ttw', '/op_ed/language-is-a-fluid',
];
const VIEWPORTS = [[1440, 1000], [820, 1000], [390, 844]];
const SHOT_DIR = '/home/hatch/workspace/Websites/magma-lovable-v2/screenshots-final/';

(async () => {
  const browser = await firefox.launch();
  let fails = 0;
  for (const path of ROUTES) {
    for (const [w, h] of VIEWPORTS) {
      const page = await browser.newPage({ viewport: { width: w, height: h }, reducedMotion: 'reduce' });
      const errors = [];
      page.on('console', m => { if (m.type() === 'error') errors.push(m.text().slice(0, 100)); });
      page.on('pageerror', e => errors.push('PAGEERROR ' + e.message.slice(0, 100)));
      let status = 'noresp';
      try {
        const resp = await page.goto('http://127.0.0.1:8080' + path, { waitUntil: 'domcontentloaded', timeout: 60000 });
        status = resp ? resp.status() : 'noresp';
      } catch (e) { errors.push('GOTO ' + e.message.slice(0, 80)); }
      await page.waitForTimeout(4000);
      await page.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 700) { scrollTo(0, y); await new Promise(r => setTimeout(r, 70)); } scrollTo(0, 0); });
      await page.waitForTimeout(1200);
      const info = await page.evaluate(() => ({
        overflow: document.documentElement.scrollWidth > document.documentElement.clientWidth + 1,
        broken: [...document.images].filter(i => i.complete && i.naturalWidth === 0).length,
        imgs: document.images.length,
        pending: [...document.images].filter(i => !i.complete).length,
      }));
      const ok = status === 200 && !info.overflow && info.broken === 0 && errors.length === 0;
      if (!ok) fails++;
      console.log(`${ok ? 'PASS' : 'FAIL'} ${path} ${w}px status=${status} ${JSON.stringify(info)} errors=${JSON.stringify(errors.slice(0, 2))}`);
      await page.close();
    }
  }
  console.log('ROUTE FAILURES:', fails);
  await browser.close();
})();
