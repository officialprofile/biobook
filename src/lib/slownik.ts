import raw from '../data/slownik.yaml?raw';
import { parse } from 'yaml';

export interface Haslo {
  termin: string;
  ang?: string;
  krotko: string;
  dlugo?: string;
  zobacz?: string[];
}

export const slownik: Record<string, Haslo> = parse(raw) ?? {};

export function haslo(id: string): Haslo {
  const h = slownik[id];
  if (!h) throw new Error(`Brak hasła "${id}" w src/data/slownik.yaml`);
  return h;
}
