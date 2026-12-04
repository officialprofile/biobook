// Hand-picked examples for explaining masking and pooling, not ESM outputs.
export const MASKED_SEQUENCE = 'MKAGSV';

export const MASKED_DISTRIBUTIONS = [
  [['M', 0.55], ['L', 0.20], ['I', 0.10]],
  [['K', 0.30], ['R', 0.45], ['Q', 0.10]],
  [['A', 0.20], ['G', 0.45], ['V', 0.05]],
  [['G', 0.65], ['A', 0.15], ['S', 0.10]],
  [['S', 0.40], ['T', 0.35], ['A', 0.10]],
  [['V', 0.50], ['I', 0.20], ['L', 0.15]],
] as const;

export function maskedProteinExample(position: number) {
  if (!Number.isInteger(position) || position < 1 || position > MASKED_SEQUENCE.length) {
    throw new RangeError('Pozycja maski musi należeć do przykładowej sekwencji.');
  }
  const named = MASKED_DISTRIBUTIONS[position - 1].map(([label, probability]) => ({ label, probability }));
  const remainder = 1 - named.reduce((sum, item) => sum + item.probability, 0);
  const best = named.reduce((a, b) => a.probability >= b.probability ? a : b);
  return {
    target: MASKED_SEQUENCE[position - 1],
    best: best.label,
    loss: -Math.log(named[0].probability),
    candidates: [...named, { label: 'pozostałe 17', probability: remainder }],
  };
}

export const POOLING_ROWS = [
  { residue: 'M', values: [1, 0, -1, 2] },
  { residue: 'K', values: [0, 2, 1, -1] },
  { residue: 'A', values: [2, 0, 0, 1] },
  { residue: 'G', values: [-1, 2, 0, 2] },
] as const;

export const POOLED_EMBEDDING = POOLING_ROWS[0].values.map((_, column) =>
  POOLING_ROWS.reduce((sum, row) => sum + row.values[column], 0) / POOLING_ROWS.length,
);
