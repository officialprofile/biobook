// Page weight after gzip: HTML + the CSS it links, and JS separately.
// Fonts and the lazily loaded Pagefind UI are not counted.
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

const DIST = 'dist';
const BASE = '/biobook/';
const BUDGET_HTML_CSS = 100 * 1024;
const BUDGET_JS = 60 * 1024;
const gz = (file) => zlib.gzipSync(fs.readFileSync(file), { level: 9 }).length;
const pages = [];
const walk = (d) => {
  for (const f of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, f.name);
    if (f.isDirectory() && f.name !== 'pagefind' && f.name !== 'galeria') walk(p);
    else if (f.name.endsWith('.html')) pages.push(p);
  }
};
walk(DIST);
let fail = false;
const rows = [];
for (const page of pages.sort()) {
  const html = fs.readFileSync(page, 'utf8');
  const asset = (re) => [...html.matchAll(re)].map((m) => path.join(DIST, m[1].slice(BASE.length)));
  const css = asset(/<link rel="stylesheet" href="([^"]+\.css)"/g);
  const js = asset(/<script type="module" src="([^"]+\.js)"/g);
  const inlineJs = [...html.matchAll(/<script type="module">([\s\S]*?)<\/script>/g)].reduce((s, m) => s + zlib.gzipSync(m[1]).length, 0);
  const hc = gz(page) + css.reduce((s, f) => s + gz(f), 0);
  const j = js.reduce((s, f) => s + gz(f), 0) + inlineJs;
  const over = hc > BUDGET_HTML_CSS || j > BUDGET_JS;
  fail ||= over;
  rows.push(`${over ? '!!' : '  '} ${(hc / 1024).toFixed(1).padStart(6)} KB html+css  ${(j / 1024).toFixed(1).padStart(5)} KB js  ${path.relative(DIST, page)}`);
}
console.log('size (gzip):\n' + rows.join('\n'));
if (fail) {
  console.error(`size: strona przekracza budżet (${BUDGET_HTML_CSS / 1024} KB html+css, ${BUDGET_JS / 1024} KB js)`);
  process.exit(1);
}
