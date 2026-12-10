const { firefox } = require('playwright');
const NODE_BIN = '/home/hatch/workspace/dev-workspace/tools/code-server/lib/node';
(async () => {
  const browser = await firefox.launch();
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 }, reducedMotion: 'reduce' });
  const errors = [];
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text().slice(0, 120)); });
  page.on('pageerror', e => errors.push('PAGEERROR ' + e.message.slice(0, 120)));
  await page.goto('http://127.0.0.1:8080/', { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForTimeout(6000);
  const info = await page.evaluate(() => {
    const out = {};
    // footer gap
    const main = document.querySelector('main');
    const last = main.lastElementChild;
    out.lastModuleMarginBottom = getComputedStyle(last).marginBottom;
    out.mainBottom = Math.round(main.getBoundingClientRect().bottom + window.scrollY);
    out.footerTop = Math.round(document.querySelector('footer.c-footer').getBoundingClientRect().top + window.scrollY);
    out.gap = out.footerTop - out.mainBottom;
    // 9 ZIP images visibility
    const zip = ['AA_Convo_THUMB_portrait.jpg','Antelope_still_WR-2048x1152.jpg','BWTF_thumb.jpg','EM-Vol-7-Film-Home-11-web.jpg','Fire_Last_TIme_THUMB_portrait.jpg','SL_Series_Portrait_Thumb.jpg','SaK_Home_THUMB-1956x2200.jpg','TTW_Thumb_Portrait.jpg','Yuvan_Seed_Thumb_WR.jpg'];
    out.zip = zip.map(f => {
      const img = [...document.images].find(i => (i.currentSrc || i.src).includes(f));
      return { f, found: !!img, rendered: img ? (img.complete && img.naturalWidth > 0) : false, nw: img ? img.naturalWidth : 0 };
    });
    // group JS
    const group = document.querySelector('[data-m-selected-stories-group]');
    out.groupActive = group ? group.classList.contains('group-has-active') : null;
    out.activeMeta = document.querySelector('[data-group-meta].is-active')?.textContent.trim().slice(0, 40) || null;
    out.cards = document.querySelectorAll('[data-selected-story-card]').length;
    // scroll behaviour: sections visible?
    out.hiddenSections = [...document.querySelectorAll('main section')].filter(s => {
      const cs = getComputedStyle(s); return cs.visibility === 'hidden' || parseFloat(cs.opacity) === 0;
    }).length;
    return out;
  });
  console.log(JSON.stringify(info, null, 1));
  console.log('errors:', JSON.stringify(errors.slice(0, 5)));
  await browser.close();
})();
