const { firefox } = require('playwright');
(async () => {
  const browser = await firefox.launch();
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 }, reducedMotion: 'reduce' });
  const errors = [];
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text().slice(0, 100)); });
  page.on('pageerror', e => errors.push('PAGEERROR ' + e.message.slice(0, 100)));
  await page.goto('http://127.0.0.1:8080/essay/the-fire-last-time', { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForTimeout(5000);
  const info = await page.evaluate(() => ({
    title: document.querySelector('.c-essay-titles__title')?.textContent.trim(),
    hero: (() => { const i = document.querySelector('.essay-header__figure img'); return i ? { src: i.currentSrc.slice(-40), nw: i.naturalWidth } : null; })(),
    paras: document.querySelectorAll('.m-default-text p').length,
    standfirst: document.querySelector('.essay-standfirst p')?.textContent.trim().slice(0, 80),
    related: [...document.querySelectorAll('.c-related-story-carousel__slide .t-title a')].map(a => a.textContent.trim()),
    overflow: document.documentElement.scrollWidth > document.documentElement.clientWidth + 1,
    broken: [...document.images].filter(i => i.complete && i.naturalWidth === 0).length,
  }));
  console.log(JSON.stringify(info, null, 1));
  console.log('errors:', JSON.stringify(errors.slice(0, 3)));
  await page.screenshot({ path: '/tmp/new-article-top.png' });
  await browser.close();
})();
