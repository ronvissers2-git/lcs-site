// Each nav link must land with its heading fully visible below the sticky header at 390/768/1366px,
// both with smooth scrolling and with prefers-reduced-motion: reduce.
import { withSite, openPage, VIEWPORTS } from './lib.mjs';

let failed = false;
const shots = process.env.SHOTS_DIR;

await withSite(async (browser, url) => {
  for (const vp of VIEWPORTS) {
    for (const reduced of [false, true]) {
      const { ctx, page } = await openPage(browser, url, vp, { reducedMotion: reduced ? 'reduce' : 'no-preference' });
      const hrefs = await page.$$eval('nav[aria-label="Main"] a', (as) => as.map((a) => a.getAttribute('href')));
      for (const href of hrefs) {
        await page.evaluate(() => window.scrollTo(0, 0));
        await page.waitForTimeout(reduced ? 50 : 900);
        await page.click(`nav[aria-label="Main"] a[href="${href}"]`);
        // wait for scroll to settle
        let last = -1;
        for (let i = 0; i < 40; i++) {
          await page.waitForTimeout(100);
          const y = await page.evaluate(() => window.scrollY);
          if (y === last) break;
          last = y;
        }
        const m = await page.evaluate((h) => {
          const target = h.length > 1 ? document.getElementById(h.slice(1)) : null;
          if (!target) return { missing: true };
          const heading = target.matches('h1,h2,h3') ? target : target.querySelector('h2');
          if (!heading) return { missingHeading: true };
          const hd = document.querySelector('.site-header').getBoundingClientRect();
          const t = heading.getBoundingClientRect();
          return { headerBottom: hd.bottom, top: t.top, bottom: t.bottom, vh: innerHeight };
        }, href);
        const label = `${vp.name}px ${reduced ? 'reduced-motion' : 'smooth'} ${href}`;
        if (m.missing || m.missingHeading) {
          failed = true;
          console.log(`FAIL ${label}: ${m.missing ? 'no element with that id' : 'target has no heading'}`);
          continue;
        }
        const ok = m.top >= m.headerBottom - 0.5 && m.bottom <= m.vh;
        if (!ok) failed = true;
        console.log(`${ok ? 'PASS' : 'FAIL'} ${label}: header bottom ${m.headerBottom.toFixed(0)}, heading top ${m.top.toFixed(0)}`);
        if (shots && !reduced && href === '#clusters') await page.screenshot({ path: `${shots}/anchor-${vp.name}-clusters.png` });
      }
      await ctx.close();
    }
  }
});
process.exit(failed ? 1 : 0);
