import { readFileSync } from 'node:fs';
const j = JSON.parse(readFileSync('./lh-mobile.json', 'utf8'));

console.log('=== Lighthouse mobile scores ===');
for (const c of ['performance', 'accessibility', 'best-practices', 'seo']) {
  const score = Math.round(j.categories[c].score * 100);
  console.log(`  ${j.categories[c].title.padEnd(20)} ${score}`);
}
console.log('\n=== Core Web Vitals ===');
const a = j.audits;
console.log(`  FCP : ${(a['first-contentful-paint'].numericValue / 1000).toFixed(2)}s`);
console.log(`  LCP : ${(a['largest-contentful-paint'].numericValue / 1000).toFixed(2)}s   target <2.5s`);
console.log(`  TBT : ${Math.round(a['total-blocking-time'].numericValue)}ms`);
console.log(`  CLS : ${a['cumulative-layout-shift'].numericValue.toFixed(3)}            target <0.1`);
console.log(`  SI  : ${(a['speed-index'].numericValue / 1000).toFixed(2)}s`);

console.log('\n=== Accessibility failures ===');
let any = false;
const a11yIds = j.categories.accessibility.auditRefs.map((r) => r.id);
for (const id of a11yIds) {
  const x = j.audits[id];
  if (!x || x.score === null || x.score === 1) continue;
  any = true;
  console.log(`  FAIL: ${id} — ${x.title}`);
  if (x.details?.items?.length) {
    for (const item of x.details.items.slice(0, 3)) {
      if (item.node) console.log(`    - ${item.node.selector}`);
    }
  }
}
if (!any) console.log('  (none)');
