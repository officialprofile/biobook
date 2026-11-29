// Checks every internal link and anchor in dist/.
import fs from 'node:fs';
import path from 'node:path';

const DIST = 'dist';
const BASE = '/biobook/';
const pages = [];
const walk = (d) => {
  for (const f of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, f.name);
    if (f.isDirectory()) walk(p);
    else if (f.name.endsWith('.html')) pages.push(p);
  }
};
walk(DIST);
const ids = new Map();
const idsOf = (file) => {
  if (!ids.has(file)) {
    const html = fs.readFileSync(file, 'utf8');
    ids.set(file, new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1])));
  }
  return ids.get(file);
};
const resolve = (url) => {
  let p = url.slice(BASE.length);
  const file = path.join(DIST, p);
  if (p === '' || p.endsWith('/')) return path.join(file, 'index.html');
  return fs.existsSync(file) ? file : null;
};
const bad = [];
for (const page of pages) {
  const html = fs.readFileSync(page, 'utf8');
  for (const m of html.matchAll(/\s(?:href|src)="([^"]+)"/g)) {
    const u = m[1];
    if (/^(https?:|mailto:|data:)/.test(u)) continue;
    if (u.startsWith('#')) {
      if (u.length > 1 && !idsOf(page).has(decodeURIComponent(u.slice(1)))) bad.push(`${page}: ${u}`);
      continue;
    }
    // relative links resolve against the page's own URL
    const pageUrl = '/' + path.relative(DIST, page).replace(/index\.html$/, '');
    const abs = new URL(u, `http://x${BASE}${pageUrl.slice(1)}`).pathname + (u.includes('#') ? '#' + u.split('#')[1] : '');
    if (!abs.startsWith(BASE)) {
      bad.push(`${page}: ${u} (poza ${BASE})`);
      continue;
    }
    const [p, hash] = abs.split('#');
    const file = resolve(p);
    if (!file || !fs.existsSync(file)) bad.push(`${page}: ${u}`);
    else if (hash && file.endsWith('.html') && !idsOf(file).has(decodeURIComponent(hash))) bad.push(`${page}: ${u} (brak kotwicy)`);
  }
}
if (bad.length) {
  console.error(`links: ${bad.length} błędnych linków\n${bad.join('\n')}`);
  process.exit(1);
}
console.log(`links: ${pages.length} stron, OK`);
