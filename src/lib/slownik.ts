import { parse } from 'yaml';

export interface Haslo {
  termin: string;
  ang?: string;
  krotko: string;
  dlugo?: string;
  zobacz?: string[];
}

// All glossary files are merged; scripts/check/terms.mjs rejects duplicate ids.
const files = import.meta.glob('../data/slownik/*.yaml', { query: '?raw', import: 'default', eager: true }) as Record<string, string>;
export const slownik: Record<string, Haslo> = Object.assign({}, ...Object.values(files).map((raw) => parse(raw) ?? {}));

export function haslo(id: string): Haslo {
  const h = slownik[id];
  if (!h) throw new Error(`Brak hasła "${id}" w src/data/slownik/*.yaml`);
  return h;
}
