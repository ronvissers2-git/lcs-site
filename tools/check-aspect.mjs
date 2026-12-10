// Every <img> must render within 2% of its natural aspect ratio at 390/768/1366px.
import { withSite, openPage, VIEWPORTS } from './lib.mjs';

const TOLERANCE = 0.02;
let failed = false;

await withSite(async (browser, url) => {
  for (const vp of VIEWPORTS) {
    const { ctx, page } = await openPage(browser, url, vp);
    const imgs = await page.evaluate(() =>
      [...document.images].map((i) => {
        const r = i.getBoundingClientRect();
        return { src: i.getAttribute('src'), w: r.width, h: r.height, nw: i.naturalWidth, nh: i.naturalHeight };
      }),
    );
    for (const i of imgs) {
      const natural = i.nw / i.nh;
      const rendered = i.w / i.h;
      const diff = Math.abs(rendered - natural) / natural;
      const ok = diff <= TOLERANCE;
      if (!ok) failed = true;
      console.log(`${ok ? 'PASS' : 'FAIL'} ${vp.name}px ${i.src}: rendered ${i.w.toFixed(0)}x${i.h.toFixed(0)} (${rendered.toFixed(3)}) vs natural ${i.nw}x${i.nh} (${natural.toFixed(3)}), off by ${(diff * 100).toFixed(1)}%`);
    }
    await ctx.close();
  }
});
process.exit(failed ? 1 : 0);
