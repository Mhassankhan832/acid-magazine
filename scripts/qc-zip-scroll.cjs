const { firefox } = require('playwright');
(async () => {
  const browser = await firefox.launch();
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 }, reducedMotion: 'reduce' });
  await page.goto('http://127.0.0.1:8080/', { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForTimeout(5000);
  await page.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 600) { scrollTo(0, y); await new Promise(r => setTimeout(r, 120)); } scrollTo(0,0); });
  await page.waitForTimeout(2000);
  const zip = await page.evaluate(() => {
    const files = ['AA_Convo_THUMB_portrait.jpg','Antelope_still_WR-2048x1152.jpg','BWTF_thumb.jpg','EM-Vol-7-Film-Home-11-web.jpg','Fire_Last_TIme_THUMB_portrait.jpg','SL_Series_Portrait_Thumb.jpg','SaK_Home_THUMB-1956x2200.jpg','TTW_Thumb_Portrait.jpg','Yuvan_Seed_Thumb_WR.jpg'];
    return files.map(f => {
      const imgs = [...document.images].filter(i => (i.currentSrc || i.src).includes(f));
      return { f, count: imgs.length, rendered: imgs.filter(i => i.complete && i.naturalWidth > 0).length };
    });
  });
  console.log(JSON.stringify(zip, null, 1));
  // hover card 3 (river) and check meta switches
  const hover = await page.evaluate(async () => {
    const card = document.querySelector('[data-selected-story-card="3"]');
    if (!card) return 'no card 3';
    card.scrollIntoView({ block: 'center' });
    await new Promise(r => setTimeout(r, 500));
    card.dispatchEvent(new MouseEvent('mouseenter', { bubbles: true }));
    await new Promise(r => setTimeout(r, 300));
    const meta = document.querySelector('[data-group-meta].is-active');
    return meta ? meta.textContent.trim().slice(0, 60) : 'no active meta';
  });
  console.log('hover card3 -> active meta:', hover);
  await browser.close();
})();
