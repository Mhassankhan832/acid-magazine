const { firefox } = require('playwright');
(async () => {
  const browser = await firefox.launch();
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 }, reducedMotion: 'reduce' });
  await page.goto('http://127.0.0.1:8080/essay/the-fire-last-time', { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForTimeout(5000);
  // scroll through once so lazy images load, then back to top
  await page.evaluate(async () => { await new Promise(r => { let y = 0; const t = setInterval(() => { y += 800; scrollTo(0, y); if (y > document.body.scrollHeight) { clearInterval(t); r(); } }, 120); }); });
  await page.waitForTimeout(2000);
  await page.evaluate(() => scrollTo(0, 0));
  await page.waitForTimeout(1500);
  await page.screenshot({ path: 'screenshots-final/article-fullpage.png', fullPage: true });
  const check = await page.evaluate(() => {
    const p = document.querySelectorAll('.m-default-text p')[0];
    return { opacity: getComputedStyle(p).opacity };
  });
  console.log('body opacity after shot:', JSON.stringify(check));
  await browser.close();
})();
