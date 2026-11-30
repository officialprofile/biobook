// Fails the build when a chapter uses a glossary id that does not exist, or a
// glossary entry lacks its short definition or points to a missing entry.
import { loadGlossaryFiles, scanChapters } from '../../src/lib/terms-scan.mjs';
import { rozdzialPoSlugu } from '../../src/data/spis.mjs';

const { entries: g, duplicates } = loadGlossaryFiles();
const errors = duplicates.map((d) => `słownik: hasło zdefiniowane dwa razy: ${d}`);
for (const [id, h] of Object.entries(g)) {
  if (!h?.termin) errors.push(`słownik: "${id}" nie ma pola termin`);
  if (!h?.krotko) errors.push(`słownik: "${id}" nie ma pola krotko`);
  for (const z of h?.zobacz ?? []) if (!g[z]) errors.push(`słownik: "${id}" → zobacz "${z}" nie istnieje`);
}
const used = new Set();
for (const [slug, ids] of scanChapters()) {
  if (!rozdzialPoSlugu[slug]) errors.push(`rozdział ${slug}.mdx nie ma wpisu w src/data/spis.mjs`);
  for (const id of ids) {
    used.add(id);
    if (!g[id]) errors.push(`${slug}.mdx: <T id="${id}"> nie ma hasła w słowniku`);
  }
}
const unused = Object.keys(g).filter((id) => !used.has(id));
if (unused.length) console.log(`terms: ${unused.length} haseł nieużytych w rozdziałach: ${unused.join(', ')}`);
if (errors.length) {
  console.error(errors.join('\n'));
  process.exit(1);
}
console.log(`terms: ${Object.keys(g).length} haseł, ${used.size} użytych, OK`);
