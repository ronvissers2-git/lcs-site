// WCAG AA colour-contrast check with axe-core at 390/768/1366px. Prints every ratio axe measured.
import AxeBuilder from '@axe-core/playwright';
import { withSite, openPage, VIEWPORTS } from './lib.mjs';

let failed = false;
await withSite(async (browser, url) => {
  for (const vp of VIEWPORTS) {
    const { ctx, page } = await openPage(browser, url, vp);
    const res = await new AxeBuilder({ page }).withRules(['color-contrast']).analyze();
    const rows = [];
    for (const [status, list] of [['FAIL', res.violations], ['pass', res.passes]]) {
      for (const rule of list) {
        for (const n of rule.nodes) {
          const d = n.any[0]?.data || {};
          rows.push(`${status} ${vp.name}px ratio ${d.contrastRatio} (need ${d.expectedContrastRatio}) fg ${d.fgColor} bg ${d.bgColor} :: ${n.target.join(' ')}`);
        }
      }
    }
    if (process.env.VERBOSE || res.violations.length) rows.forEach((r) => console.log(r));
    console.log(`${res.violations.length ? 'FAIL' : 'PASS'} ${vp.name}px: ${res.violations.reduce((a, r) => a + r.nodes.length, 0)} failing, ${res.passes.reduce((a, r) => a + r.nodes.length, 0)} passing, ${res.incomplete.reduce((a, r) => a + r.nodes.length, 0)} needs-review`);
    if (res.violations.length) failed = true;
    await ctx.close();
  }
});
process.exit(failed ? 1 : 0);
