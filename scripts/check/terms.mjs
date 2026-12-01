// Fails the build when a content page uses a glossary id that does not exist, or a
// glossary entry lacks its short definition or points to a missing entry.
import { loadGlossaryFiles, scanContent } from '../../src/lib/terms-scan.mjs';
import { rozdzialPoSlugu, dodatekPoSlugu } from '../../src/data/spis.mjs';

const { entries: g, duplicates } = loadGlossaryFiles();
const errors = duplicates.map((d) => `słownik: hasło zdefiniowane dwa razy: ${d}`);
for (const [id, h] of Object.entries(g)) {
  if (!h?.termin) errors.push(`słownik: "${id}" nie ma pola termin`);
  if (!h?.krotko) errors.push(`słownik: "${id}" nie ma pola krotko`);
  for (const z of h?.zobacz ?? []) if (!g[z]) errors.push(`słownik: "${id}" → zobacz "${z}" nie istnieje`);
}
const used = new Set();
for (const [slug, ids] of scanContent()) {
  if (!rozdzialPoSlugu[slug] && !dodatekPoSlugu[slug]) errors.push(`strona ${slug}.mdx nie ma wpisu w src/data/spis.mjs`);
  if (slug === 'slownik') errors.push('slownik.mdx koliduje z generowaną stroną słownika');
  for (const id of ids) {
    used.add(id);
    if (!g[id]) errors.push(`${slug}.mdx: <T id="${id}"> nie ma hasła w słowniku`);
  }
}
const unused = Object.keys(g).filter((id) => !used.has(id));
if (unused.length) console.log(`terms: ${unused.length} haseł nieużytych w treści: ${unused.join(', ')}`);
if (errors.length) {
  console.error(errors.join('\n'));
  process.exit(1);
}
console.log(`terms: ${Object.keys(g).length} haseł, ${used.size} użytych, OK`);
