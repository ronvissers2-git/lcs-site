// Draft guard (ignores HTML comments): index.html must keep <meta name="robots" content="noindex...">.
import fs from 'fs';

// HTML comments are stripped first, so a commented-out tag does not count.
const html = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8').replace(/<!--[\s\S]*?-->/g, '');
const robots = [...html.matchAll(/<meta\b[^>]*\bname\s*=\s*["']robots["'][^>]*>/gi)].map((m) => m[0]);
const ok = robots.some((tag) => {
  const c = tag.match(/\bcontent\s*=\s*["']([^"']*)["']/i);
  return c && c[1].split(',').map((s) => s.trim().toLowerCase()).includes('noindex');
});
if (ok) console.log(`PASS noindex: ${robots.join(' ')}`);
else console.log(`FAIL noindex: index.html has no <meta name="robots" content="noindex..."> (${robots.length ? 'found: ' + robots.join(' ') : 'no robots meta tag'})`);
process.exit(ok ? 0 : 1);
