const { firefox } = require('playwright');
(async () => {
  const browser = await firefox.launch();
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });
  await page.goto('http://127.0.0.1:8080/', { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForTimeout(5000);
  const info = await page.evaluate(() => {
    const out = [];
    document.querySelectorAll('.c-header-hamburger, .c-header-bar, [data-show-on-scroll]').forEach(el => {
      const r = el.getBoundingClientRect(); const cs = getComputedStyle(el);
      out.push({ cls: el.className.toString().slice(0, 40), tag: el.tagName, vis: cs.visibility, disp: cs.display,
        opacity: cs.opacity, x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) });
    });
    return { scrollY: scrollY, els: out };
  });
  console.log('BEFORE SCROLL', JSON.stringify(info, null, 1));
  await page.evaluate(() => scrollTo(0, 300));
  await page.waitForTimeout(1500);
  const info2 = await page.evaluate(() => {
    const el = document.querySelector('.c-header-hamburger');
    const r = el.getBoundingClientRect(); const cs = getComputedStyle(el);
    const bar = document.querySelector('.c-header-bar');
    const bcs = bar ? getComputedStyle(bar) : null;
    return { vis: cs.visibility, disp: cs.display, x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height),
      barVis: bcs && bcs.visibility, barY: bar ? Math.round(bar.getBoundingClientRect().y) : null, scrollY };
  });
  console.log('AFTER SCROLL', JSON.stringify(info2));
  // try clicking via evaluate (dispatch)
  const clicked = await page.evaluate(() => {
    const el = document.querySelector('.c-header-hamburger');
    if (!el) return 'no element';
    el.click();
    return 'clicked';
  });
  console.log('dispatch click:', clicked);
  await page.waitForTimeout(2000);
  const state = await page.evaluate(() => {
    const panel = document.querySelector('.c-mobile-menu, .c-menu, [data-menu], .c-header-mobile-menu');
    return { bodyClass: document.body.className, menuOpen: !!document.querySelector('.is-menu-open, .menu-open, [data-menu-open]'),
      panelVisible: panel ? getComputedStyle(panel).visibility : 'no panel el' };
  });
  console.log('STATE', JSON.stringify(state));
  await page.screenshot({ path: 'screenshots-final/menu-hamburger-mobile.png' });
  await browser.close();
})();
