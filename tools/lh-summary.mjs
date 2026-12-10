// Prints Lighthouse category scores (and failing audits) from .lighthouseci/<mobile|desktop>/*.report.json
import fs from 'fs';
for (const f of ['mobile', 'desktop']) {
  const d = `.lighthouseci/${f}`;
  const file = fs.existsSync(d) && fs.readdirSync(d).find((x) => /\.report\.json$/.test(x));
  if (!file) { console.log(f, 'no report'); continue; }
  const r = JSON.parse(fs.readFileSync(`${d}/${file}`));
  console.log(f, Object.entries(r.categories).map(([k, v]) => `${k} ${Math.round(v.score * 100)}`).join(' | '));
  for (const c of ['accessibility', 'best-practices'])
    for (const ref of r.categories[c].auditRefs) {
      const a = r.audits[ref.id];
      if (ref.weight > 0 && a.score !== null && a.score < 1) console.log(`   ${c}: ${a.id} (${a.score})`);
    }
}
