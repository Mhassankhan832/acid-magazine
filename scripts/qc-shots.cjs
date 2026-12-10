const { firefox } = require('playwright');
const SHOT = '/home/hatch/workspace/Websites/magma-lovable-v2/screenshots-final/';

(async () => {
  const browser = await firefox.launch();
  // --- desktop shots ---
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 }, reducedMotion: 'reduce' });
  const errors = [];
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text().slice(0, 100)); });
  page.on('pageerror', e => errors.push('PAGEERROR ' + e.message.slice(0, 100)));
  await page.goto('http://127.0.0.1:8080/', { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForTimeout(5000);
  await page.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 700) { scrollTo(0, y); await new Promise(r => setTimeout(r, 70)); } scrollTo(0, 0); });
  await page.waitForTimeout(1500);
  await page.screenshot({ path: SHOT + 'home-fullpage.png', fullPage: true });
  console.log('home-fullpage done, errors:', JSON.stringify(errors.slice(0, 3)));

  // footer shot (scrolled to bottom)
  await page.evaluate(() => scrollTo(0, document.body.scrollHeight));
  await page.waitForTimeout(1200);
  await page.screenshot({ path: SHOT + 'footer.png' });
  console.log('footer done');

  // Stories panel open (header starts hidden; scroll first so it appears)
  await page.evaluate(() => scrollTo(0, 300));
  await page.waitForTimeout(1200);
  await page.click('[data-toggle-stories]').catch(e => console.log('stories click fail', e.message.slice(0, 80)));
  await page.waitForTimeout(9000); // live search round-trip
  const panel = await page.evaluate(() => {
    const cards = [...document.querySelectorAll('[data-c-story-overview-stories] img')];
    const loaded = cards.filter(i => i.complete && i.naturalWidth > 0).length;
    const broken = cards.filter(i => i.complete && i.naturalWidth === 0).length;
    const pending = cards.filter(i => !i.complete).length;
    const sample = cards.slice(0, 5).map(i => (i.currentSrc || i.src).slice(0, 60));
    return { cards: cards.length, loaded, broken, pending, sample,
      panelOpen: !!document.querySelector('[data-c-story-overview].is-active') };
  });
  console.log('PANEL:', JSON.stringify(panel, null, 1));
  await page.screenshot({ path: SHOT + 'menu-stories-panel.png' });
  console.log('menu-stories-panel done');

  // --- essay fullpage ---
  await page.goto('http://127.0.0.1:8080/essay/the-fire-last-time', { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForTimeout(5000);
  await page.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 700) { scrollTo(0, y); await new Promise(r => setTimeout(r, 70)); } scrollTo(0, 0); });
  await page.waitForTimeout(1200);
  await page.screenshot({ path: SHOT + 'article-fullpage.png', fullPage: true });
  console.log('article-fullpage done');

  // --- engage ---
  await page.goto('http://127.0.0.1:8080/engage', { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForTimeout(5000);
  await page.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 700) { scrollTo(0, y); await new Promise(r => setTimeout(r, 70)); } scrollTo(0, 0); });
  await page.waitForTimeout(1200);
  await page.screenshot({ path: SHOT + 'engage.png', fullPage: false });
  console.log('engage done');
  await page.close();

  // --- mobile hamburger ---
  const mob = await browser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });
  await mob.goto('http://127.0.0.1:8080/', { waitUntil: 'domcontentloaded', timeout: 60000 });
  await mob.waitForTimeout(5000);
  await mob.evaluate(() => scrollTo(0, 300));
  await mob.waitForTimeout(1200);
  // the hamburger icon IS the Stories toggle; click the visible instance
  await mob.locator('button.c-header-hamburger[data-toggle-stories]:visible').first().click({ timeout: 15000 }).catch(e => console.log('hamburger click fail', e.message.slice(0, 80)));
  await mob.waitForTimeout(9000);
  const mobPanel = await mob.evaluate(() => {
    const cards = [...document.querySelectorAll('[data-c-story-overview-stories] img')];
    return { cards: cards.length, loaded: cards.filter(i => i.complete && i.naturalWidth > 0).length,
      broken: cards.filter(i => i.complete && i.naturalWidth === 0).length,
      panelOpen: !!document.querySelector('[data-c-story-overview].is-active') };
  });
  console.log('MOBILE PANEL:', JSON.stringify(mobPanel));
  await mob.screenshot({ path: SHOT + 'menu-hamburger-mobile.png' });
  console.log('menu-hamburger-mobile done');
  await mob.close();
  await browser.close();
})();
