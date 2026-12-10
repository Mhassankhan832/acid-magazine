const { firefox } = require('playwright');
(async () => {
  const browser = await firefox.launch();
  const page = await browser.newPage({ viewport: { width: 820, height: 1000 }, reducedMotion: 'reduce' });
  await page.goto('http://127.0.0.1:8080/essay/benchmarking', { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForTimeout(5000);
  const wide = await page.evaluate(() => {
    const vw = document.documentElement.clientWidth;
    const out = [];
    document.querySelectorAll('body *').forEach(el => {
      const r = el.getBoundingClientRect();
      if (r.width > vw + 1 || r.right > vw + 1 || r.left < -1) {
        const cs = getComputedStyle(el);
        if (cs.position === 'fixed') return;
        out.push({ tag: el.tagName, cls: (el.className.baseVal ?? el.className + '').toString().slice(0, 70),
          left: Math.round(r.left), right: Math.round(r.right), w: Math.round(r.width) });
      }
    });
    return { vw, wide: out.slice(0, 12) };
  });
  console.log(JSON.stringify(wide, null, 1));
  await browser.close();
})();
