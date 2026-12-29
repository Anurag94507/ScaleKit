#!/usr/bin/env node
/** Print main-thread bootup cost by script and the failing accessibility audits. */
import fs from 'node:fs';

const r = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const items = r.audits['bootup-time']?.details?.items || [];
console.log('Bootup:');
for (const item of items.slice(0, 10)) {
  console.log(`${Math.round(item.total)}ms total / ${Math.round(item.scripting)}ms script ${item.url.split('/').slice(-2).join('/')}`);
}
console.log('\nAccessibility failures:');
for (const [id, audit] of Object.entries(r.audits)) {
  if (audit.score !== null && audit.score < 1 && r.categories.accessibility.auditRefs.some((ref) => ref.id === id)) {
    console.log(`${id}: ${audit.title}`);
    const nodes = audit.details?.items || [];
    for (const node of nodes.slice(0, 3)) console.log('  ', node.node?.selector, '-', node.node?.explanation?.slice(0, 160));
  }
}
