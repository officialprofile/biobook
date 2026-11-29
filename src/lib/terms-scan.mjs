// Shared by the glossary page and scripts/check/terms.mjs: which glossary
// terms each chapter uses, in document order.
import fs from 'node:fs';
import path from 'node:path';
import { parse } from 'yaml';

export function loadGlossary(root = process.cwd()) {
  return parse(fs.readFileSync(path.join(root, 'src/data/slownik.yaml'), 'utf8')) ?? {};
}

export function scanChapters(root = process.cwd()) {
  const dir = path.join(root, 'src/content/rozdzialy');
  const out = new Map();
  for (const f of fs.readdirSync(dir).filter((f) => f.endsWith('.mdx')).sort()) {
    const txt = fs.readFileSync(path.join(dir, f), 'utf8');
    out.set(f.replace(/\.mdx$/, ''), [...txt.matchAll(/<T\s+id="([^"]+)"/g)].map((m) => m[1]));
  }
  return out;
}
