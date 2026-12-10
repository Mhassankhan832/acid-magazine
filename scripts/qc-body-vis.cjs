const { firefox } = require('playwright');
(async () => {
  const browser = await firefox.launch();
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 }, reducedMotion: 'reduce' });
  await page.goto('http://127.0.0.1:8080/essay/the-fire-last-time', { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForTimeout(5000);
  const vis = await page.evaluate(() => {
    const ps = [...document.querySelectorAll('.m-default-text p')];
    const first = ps[0];
    const cs = first ? getComputedStyle(first) : null;
    const content = document.querySelector('.essay-content');
    return { paras: ps.length, firstOpacity: cs && cs.opacity, firstVis: cs && cs.visibility,
      contentCls: content ? content.className : null,
      headerCls: document.querySelector('.essay-header') ? document.querySelector('.essay-header').className : null,
      firstRect: first ? JSON.stringify(first.getBoundingClientRect()) : null };
  });
  console.log('AT LOAD', JSON.stringify(vis, null, 1));
  // scroll to body and screenshot the body region (normal viewport shot, not fullPage)
  await page.evaluate(() => { const p = document.querySelectorAll('.m-default-text p')[0]; p.scrollIntoView({ block: 'center' }); });
  await page.waitForTimeout(1500);
  await page.screenshot({ path: '/tmp/body-check.png' });
  const vis2 = await page.evaluate(() => {
    const p = document.querySelectorAll('.m-default-text p')[0];
    const cs = getComputedStyle(p);
    return { opacity: cs.opacity, visibility: cs.visibility };
  });
  console.log('AFTER SCROLL', JSON.stringify(vis2));
  await browser.close();
})();
