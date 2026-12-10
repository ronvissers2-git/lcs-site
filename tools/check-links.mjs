// Offline link + anchor check: local files and #fragments only (external URLs are skipped).
import { LinkChecker } from 'linkinator';
import { startServer } from './lib.mjs';

const srv = await startServer();
const res = await new LinkChecker().check({
  path: srv.url,
  checkFragments: true,
  linksToSkip: ['^(?!http://127\\.0\\.0\\.1).*'],
});
srv.close();
const bad = res.links.filter((l) => l.state === 'BROKEN');
res.links.filter((l) => l.state !== 'SKIPPED').forEach((l) => console.log(`${l.state} ${l.status} ${l.url}`));
console.log(`${res.links.length} links, ${bad.length} broken`);
process.exit(bad.length ? 1 : 0);
