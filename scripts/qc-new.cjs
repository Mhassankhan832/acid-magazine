const { firefox } = require('playwright');
const routes = ['/essay/the-fire-last-time','/essay/alive-in-the-skin-of-a-rivers-flow','/essay/supracellular','/essay/unraveling-ttw'];
(async () => {
  const browser = await firefox.launch();
  for (const route of routes) {
    for (const w of [1440, 820, 390]) {
      const page = await browser.newPage({ viewport: { width: w, height: 1000 }, reducedMotion: 'reduce' });
      const errors = [];
      page.on('console', m => { if (m.type() === 'error') errors.push(m.text().slice(0, 100)); });
      page.on('pageerror', e => errors.push(String(e).slice(0, 100)));
      const res = await page.goto('http://127.0.0.1:8080' + route, { waitUntil: 'domcontentloaded', timeout: 60000 });
      await page.waitForTimeout(4000);
      const m = await page.evaluate(() => {
        const imgs = [...document.images];
        const bodyText = document.body.innerText;
        return { overflow: document.documentElement.scrollWidth > document.documentElement.clientWidth,
          broken: imgs.filter(i => i.complete && i.naturalWidth === 0).length,
          hasBasho: /Basho|Akoya|Man.y.sh./.test(bodyText),
          paras: document.querySelectorAll('.m-default-text p, .m-essay-block p').length };
      });
      console.log((!m.overflow && m.broken === 0 && errors.length === 0 && !m.hasBasho ? 'PASS' : 'FAIL'), route, w + 'px', 'status=' + res.status(), JSON.stringify(m), 'errors=' + JSON.stringify(errors));
      if (route === '/essay/the-fire-last-time' && w === 1440) {
        await page.evaluate(() => scrollTo(0, document.body.scrollHeight));
        await page.waitForTimeout(1500);
        await page.screenshot({ path: 'screenshots-final/article-fullpage.png', fullPage: true });
      }
      await page.close();
    }
  }
  await browser.close();
})();
