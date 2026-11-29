// Sequence helpers shared by figures (build time) and widgets (browser).
const PAIR: Record<string, string> = { A: 'T', T: 'A', C: 'G', G: 'C', U: 'A', N: 'N' };

export const complement = (s: string) => [...s.toUpperCase()].map((c) => PAIR[c] ?? 'N').join('');
export const reverse = (s: string) => [...s].reverse().join('');
export const revcomp = (s: string) => reverse(complement(s));

// Standard genetic code, one-letter amino acids, '*' = stop.
const BASES = 'TCAG';
const AA = 'FFLLSSSSYY**CC*WLLLLPPPPHHQQRRRRIIIMTTTTNNKKSSRRVVVVAAAADDEEGGGG';
export function codon(c: string): string {
  const s = c.toUpperCase().replace(/U/g, 'T');
  if (s.length !== 3 || /[^ACGT]/.test(s)) return '?';
  return AA[BASES.indexOf(s[0]) * 16 + BASES.indexOf(s[1]) * 4 + BASES.indexOf(s[2])];
}
