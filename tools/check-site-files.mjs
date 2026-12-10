// Builds _site/ with tools/build-site.sh and checks:
//  1. no tooling files are published (package.json, package-lock.json, tools/, .github/, README*, lighthouserc*, node_modules/, src/)
//  2. every local file index.html references (href/src: CSS, favicon, images) exists in _site/
import { execFileSync } from 'child_process';
import fs from 'fs';
import path from 'path';

const root = new URL('..', import.meta.url).pathname;
const site = path.join(root, '_site');
execFileSync('bash', [path.join(root, 'tools/build-site.sh')], { stdio: 'inherit' });

const files = [];
(function walk(d) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, e.name);
    if (e.isDirectory()) walk(p); else files.push(path.relative(site, p));
  }
})(site);
files.sort();
console.log('_site contents:');
files.forEach((f) => console.log(`  ${f}`));

let failed = false;
const forbidden = [/^package(-lock)?\.json$/, /^tools(\/|$)/, /^\.github(\/|$)/, /^readme/i, /^lighthouserc.*\.json$/, /^node_modules(\/|$)/, /^src(\/|$)/];
for (const f of files) {
  if (forbidden.some((re) => re.test(f))) { failed = true; console.log(`FAIL published tooling file: ${f}`); }
}
if (!failed) console.log('PASS no tooling files in _site');

const html = fs.readFileSync(path.join(site, 'index.html'), 'utf8').replace(/<!--[\s\S]*?-->/g, '');
const refs = [...html.matchAll(/\s(?:href|src)\s*=\s*["']([^"']+)["']/gi)]
  .map((m) => m[1])
  .filter((u) => !/^(https?:|mailto:|tel:|data:|#|\/\/)/i.test(u))
  .map((u) => u.split(/[?#]/)[0].replace(/^\.?\//, ''));
for (const r of [...new Set(refs)]) {
  const ok = fs.existsSync(path.join(site, r)) && fs.statSync(path.join(site, r)).isFile();
  if (!ok) failed = true;
  console.log(`${ok ? 'PASS' : 'FAIL'} index.html references ${r}${ok ? '' : ': missing from _site'}`);
}
process.exit(failed ? 1 : 0);
