const { firefox } = require('playwright');
const routes = [
  ['/essay/benchmarking', 820], ['/essay/benchmarking', 1440], ['/essay/benchmarking', 390],
  ['/essay/the-thread-of-belonging', 820], ['/essay/the-thread-of-belonging', 1440],
  ['/', 1440], ['/', 820],
];
(async () => {
  const browser = await firefox.launch();
  for (const [route, w] of routes) {
    const page = await browser.newPage({ viewport: { width: w, height: 1000 }, reducedMotion: 'reduce' });
    const errors = [];
    page.on('console', m => { if (m.type() === 'error') errors.push('console: ' + m.text().slice(0, 120)); });
    page.on('pageerror', e => errors.push('pageerror: ' + String(e).slice(0, 120)));
    const res = await page.goto('http://127.0.0.1:8080' + route, { waitUntil: 'domcontentloaded', timeout: 60000 });
    await page.waitForTimeout(4000);
    const m = await page.evaluate(() => {
      const imgs = [...document.images];
      const broken = imgs.filter(i => i.complete && i.naturalWidth === 0).length;
      const pending = imgs.filter(i => !i.complete).length;
      let gap = null;
      if (location.pathname === '/') {
        const main = document.querySelector('main') || document.querySelector('[data-barba="container"]');
        const footer = document.querySelector('footer, .c-footer');
        if (main && footer) gap = Math.round(footer.getBoundingClientRect().top - main.getBoundingClientRect().bottom);
      }
      return { overflow: document.documentElement.scrollWidth > document.documentElement.clientWidth,
        broken, imgs: imgs.length, pending, gap };
    });
    console.log((!m.overflow && m.broken === 0 && errors.length === 0 ? 'PASS' : 'FAIL'), route, w + 'px', 'status=' + res.status(), JSON.stringify(m), 'errors=' + JSON.stringify(errors));
    await page.close();
  }
  await browser.close();
})();
