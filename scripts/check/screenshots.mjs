// Screenshots of built pages: desktop 1280 and phone 390, light and dark.
// Usage: node scripts/check/screenshots.mjs [path ...]   (default: all pages)
// Needs `npm run build` first; serves dist/ itself.
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { chromium } from 'playwright';

const DIST = path.resolve('dist');
const OUT = path.resolve('shots');
const BASE = '/biobook/';
const types = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.json': 'application/json' };
const server = http.createServer((req, res) => {
  let p = decodeURIComponent(req.url.split('?')[0]);
  if (!p.startsWith(BASE)) return res.writeHead(404).end();
  p = path.join(DIST, p.slice(BASE.length));
  if (p.endsWith('/') || (fs.existsSync(p) && fs.statSync(p).isDirectory())) p = path.join(p, 'index.html');
  if (!fs.existsSync(p)) return res.writeHead(404).end();
  res.writeHead(200, { 'content-type': types[path.extname(p)] ?? 'application/octet-stream' });
  fs.createReadStream(p).pipe(res);
});
await new Promise((r) => server.listen(0, r));
const port = server.address().port;

let targets = process.argv.slice(2);
if (!targets.length) {
  targets = fs.readdirSync(DIST, { withFileTypes: true })
    .filter((d) => d.isDirectory() && fs.existsSync(path.join(DIST, d.name, 'index.html')) && d.name !== 'pagefind' && d.name !== '_astro')
    .map((d) => d.name);
  targets.unshift('');
}
fs.mkdirSync(OUT, { recursive: true });
const browser = await chromium.launch();
const errors = [];
for (const [w, h, tag] of [[1440, 900, 'desk'], [390, 844, 'phone']]) {
  for (const scheme of ['light', 'dark']) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, colorScheme: scheme, deviceScaleFactor: tag === 'phone' ? 2 : 1 });
    const page = await ctx.newPage();
    page.on('pageerror', (e) => errors.push(`${page.url()}: ${e.message}`));
    page.on('console', (m) => m.type() === 'error' && errors.push(`${page.url()}: ${m.text()}`));
    for (const t of targets) {
      await page.goto(`http://localhost:${port}${BASE}${t ? t + '/' : ''}`, { waitUntil: 'networkidle' });
      await page.evaluate(() => document.fonts.ready);
      // widgets start when scrolled into view, so walk down the page first
      await page.evaluate(async () => {
        for (let y = 0; y < document.body.scrollHeight; y += 600) {
          window.scrollTo(0, y);
          await new Promise((r) => setTimeout(r, 40));
        }
        window.scrollTo(0, 0);
      });
      await page.waitForTimeout(200);
      const name = `${t || 'index'}-${tag}-${scheme}.png`;
      await page.screenshot({ path: path.join(OUT, name), fullPage: true });
      console.log(path.join(OUT, name));
    }
    await ctx.close();
  }
}
await browser.close();
server.close();
if (errors.length) {
  console.error('błędy w konsoli:\n' + errors.join('\n'));
  process.exit(1);
}
