// Synthetic cosine similarities for a worked InfoNCE example, not model output.
export const CONTRASTIVE_CANDIDATES = [
  { label: 'para pozytywna', similarity: 0.7 },
  { label: 'para negatywna A', similarity: 0.65 },
  { label: 'para negatywna B', similarity: 0.2 },
  { label: 'para negatywna C', similarity: -0.1 },
] as const;

export function contrastiveDistribution(
  similarities: readonly number[],
  temperature: number,
  positiveIndex = 0,
) {
  if (!Number.isFinite(temperature) || temperature <= 0) {
    throw new RangeError('Temperatura musi być dodatnia i skończona.');
  }
  if (!similarities.length || similarities.some((value) => !Number.isFinite(value))) {
    throw new RangeError('Podobieństwa muszą tworzyć niepustą listę skończonych liczb.');
  }
  if (!Number.isInteger(positiveIndex) || positiveIndex < 0 || positiveIndex >= similarities.length) {
    throw new RangeError('Indeks pary pozytywnej wykracza poza listę.');
  }
  // Subtract the maximum before exponentiation. The normalizer and log loss
  // remain stable even when individual exp(similarity / temperature) overflow.
  const max = Math.max(...similarities);
  const shifted = similarities.map((value) => (value - max) / temperature);
  const weights = shifted.map((value) => Math.exp(value));
  const sum = weights.reduce((total, value) => total + value, 0);
  return {
    probabilities: weights.map((value) => value / sum),
    loss: Math.log(sum) - shifted[positiveIndex],
  };
}
