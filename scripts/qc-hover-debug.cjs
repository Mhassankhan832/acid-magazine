const { firefox } = require('playwright');
(async () => {
  const browser = await firefox.launch();
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 }, reducedMotion: 'reduce' });
  await page.goto('http://127.0.0.1:8080/', { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForTimeout(5000);
  const out = await page.evaluate(async () => {
    const groups = [...document.querySelectorAll('[data-m-selected-stories-group]')];
    const before = groups.map(g => {
      const m = g.querySelector('[data-group-meta].is-active');
      return m ? m.dataset.groupMeta + ':' + m.textContent.trim().slice(0, 30) : 'none';
    });
    const card3 = document.querySelector('[data-selected-story-card="3"]');
    const groupOfCard3 = card3.closest('[data-m-selected-stories-group]');
    const gi = groups.indexOf(groupOfCard3);
    card3.dispatchEvent(new MouseEvent('mouseenter', { bubbles: false }));
    await new Promise(r => setTimeout(r, 200));
    const after = groups.map(g => {
      const m = g.querySelector('[data-group-meta].is-active');
      return m ? m.dataset.groupMeta + ':' + m.textContent.trim().slice(0, 30) : 'none';
    });
    const activeCards = [...document.querySelectorAll('.c-selected-story-card.is-active')].map(c => c.dataset.selectedStoryCard);
    return { before, hoveredGroupIndex: gi, cardIndexInGroup: [...groupOfCard3.querySelectorAll('[data-selected-story-card]')].indexOf(card3), after, activeCards };
  });
  console.log(JSON.stringify(out, null, 1));
  await browser.close();
})();
