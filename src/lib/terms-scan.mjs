// Shared by the glossary page and scripts/check/terms.mjs: the glossary
// (merged from src/data/slownik/*.yaml) and which terms each chapter uses.
import fs from 'node:fs';
import path from 'node:path';
import { parse } from 'yaml';

// Returns { entries, duplicates }: entries keyed by id, duplicates as "id (a.yaml, b.yaml)".
export function loadGlossaryFiles(root = process.cwd()) {
  const dir = path.join(root, 'src/data/slownik');
  const entries = {};
  const where = {};
  const duplicates = [];
  for (const f of fs.readdirSync(dir).filter((f) => f.endsWith('.yaml')).sort()) {
    const data = parse(fs.readFileSync(path.join(dir, f), 'utf8')) ?? {};
    for (const [id, h] of Object.entries(data)) {
      if (entries[id]) duplicates.push(`${id} (${where[id]}, ${f})`);
      entries[id] = h;
      where[id] = f;
    }
  }
  return { entries, duplicates, where };
}

export const loadGlossary = (root) => loadGlossaryFiles(root).entries;

export function scanChapters(root = process.cwd()) {
  const dir = path.join(root, 'src/content/rozdzialy');
  const out = new Map();
  for (const f of fs.readdirSync(dir).filter((f) => f.endsWith('.mdx')).sort()) {
    const txt = fs.readFileSync(path.join(dir, f), 'utf8');
    out.set(f.replace(/\.mdx$/, ''), [...txt.matchAll(/<T\s+id="([^"]+)"/g)].map((m) => m[1]));
  }
  return out;
}
