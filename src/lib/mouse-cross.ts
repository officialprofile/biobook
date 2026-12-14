// Mendelian segregation at one illustrative autosomal locus.
// B and C denote allele origin, not nucleotide identities or dominance.
export type MouseAllele = 'B' | 'C';
export type MouseGenotype = readonly [MouseAllele, MouseAllele];

export const MOUSE_CROSSES = [
  { id: 'f1', label: 'Rodzice → F1', first: ['B', 'B'], second: ['C', 'C'], firstName: 'C57BL/6J', secondName: 'CAST/EiJ' },
  { id: 'f2', label: 'F1 × F1 → F2', first: ['B', 'C'], second: ['B', 'C'], firstName: 'F1', secondName: 'F1' },
  { id: 'back-b', label: 'F1 × C57BL/6J', first: ['B', 'C'], second: ['B', 'B'], firstName: 'F1', secondName: 'C57BL/6J' },
  { id: 'back-c', label: 'F1 × CAST/EiJ', first: ['B', 'C'], second: ['C', 'C'], firstName: 'F1', secondName: 'CAST/EiJ' },
] as const;

export function mouseGametes(genotype: MouseGenotype) {
  return (['B', 'C'] as const)
    .map(allele => ({ allele, probability: genotype.filter(copy => copy === allele).length / 2 }))
    .filter(gamete => gamete.probability > 0);
}

export function mouseCross(first: MouseGenotype, second: MouseGenotype) {
  const rows = mouseGametes(first);
  const columns = mouseGametes(second);
  const totals = { BB: 0, BC: 0, CC: 0 };
  const cells = rows.map(row => columns.map(column => {
    const genotype = [row.allele, column.allele].sort().join('') as keyof typeof totals;
    const probability = row.probability * column.probability;
    totals[genotype] += probability;
    return { genotype, probability };
  }));
  return { rows, columns, cells, totals };
}
