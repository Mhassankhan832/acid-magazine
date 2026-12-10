const { firefox } = require('playwright');
(async () => {
  const browser = await firefox.launch();
  const page = await browser.newPage({ viewport: { width: 820, height: 1000 }, reducedMotion: 'reduce' });
  await page.goto('http://127.0.0.1:8080/essay/benchmarking', { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForTimeout(5000);
  const info = await page.evaluate(() => {
    const r = (el) => { if (!el) return null; const b = el.getBoundingClientRect(); const cs = getComputedStyle(el); return { left: Math.round(b.left), right: Math.round(b.right), w: Math.round(b.width), overflow: cs.overflow, overflowX: cs.overflowX }; };
    const header = document.querySelector('.essay-header--c');
    const wrapper = document.querySelector('.essay-header--c .essay-header__wrapper');
    const textCol = document.querySelector('.essay-header__text-column');
    const figCol = document.querySelector('.essay-header__figure-column');
    const swiper = document.querySelector('.c-related-story-carousel__swiper');
    const carousel = document.querySelector('.c-related-story-carousel');
    return { docScrollW: document.documentElement.scrollWidth, clientW: document.documentElement.clientWidth,
      header: r(header), wrapper: r(wrapper), textCol: r(textCol), figCol: r(figCol),
      swiper: r(swiper), carousel: r(carousel),
      headerPadding: header ? getComputedStyle(header).paddingLeft + '/' + getComputedStyle(header).paddingRight : null,
      wrapperDisplay: wrapper ? getComputedStyle(wrapper).display : null };
  });
  console.log(JSON.stringify(info, null, 1));
  await browser.close();
})();
