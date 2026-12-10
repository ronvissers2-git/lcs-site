// Static anchor check: every href="#target" in index.html must match an id="target" in the same file.
// (linkinator 6.1.2 ignores checkFragments, so it cannot catch broken in-page links.)
import fs from 'fs';

const html = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const lineOf = (i) => html.slice(0, i).split('\n').length;
const ids = new Set([...html.matchAll(/\sid\s*=\s*["']([^"']+)["']/g)].map((m) => m[1]));
const refs = [...html.matchAll(/\shref\s*=\s*["']#([^"']*)["']/g)];

let bad = 0;
for (const m of refs) {
  const target = m[1];
  const ok = target !== '' && ids.has(target);
  if (!ok) bad++;
  console.log(`${ok ? 'PASS' : 'FAIL'} index.html:${lineOf(m.index)} href="#${target}"${ok ? '' : ': no element with that id'}`);
}
console.log(`${refs.length} in-page links, ${bad} broken`);
process.exit(bad ? 1 : 0);
