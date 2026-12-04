// Worked examples only. No fitted model or biological measurements.
export function vectorAtAngle(degrees: number) {
  const radians = degrees * Math.PI / 180;
  const cosine = Math.cos(radians);
  const sine = Math.sin(radians);
  return { cosine, sine, distance: Math.sqrt(Math.max(0, 2 - 2 * cosine)) };
}

export const SYNTHETIC_SCORES = [
  { score: 0.1, positive: 0, negative: 950 },
  { score: 0.3, positive: 0, negative: 15 },
  { score: 0.4, positive: 5, negative: 0 },
  { score: 0.6, positive: 0, negative: 10 },
  { score: 0.7, positive: 10, negative: 0 },
  { score: 0.8, positive: 0, negative: 5 },
  { score: 0.9, positive: 5, negative: 0 },
] as const;

export function decisionAtThreshold(threshold: number) {
  let tp = 0, fp = 0, tn = 0, fn = 0;
  for (const group of SYNTHETIC_SCORES) {
    if (group.score >= threshold) {
      tp += group.positive;
      fp += group.negative;
    } else {
      fn += group.positive;
      tn += group.negative;
    }
  }
  return {
    tp, fp, tn, fn,
    precision: tp + fp ? tp / (tp + fp) : null,
    recall: tp / (tp + fn),
    accuracy: (tp + tn) / (tp + fp + tn + fn),
  };
}

// Each bin has 100 fictional predictions with the stated class confidence.
export const CALIBRATION_BINS = [
  { confidence: 0.6, calibratedCorrect: 60, overconfidentCorrect: 40 },
  { confidence: 0.7, calibratedCorrect: 70, overconfidentCorrect: 45 },
  { confidence: 0.8, calibratedCorrect: 80, overconfidentCorrect: 50 },
  { confidence: 0.9, calibratedCorrect: 90, overconfidentCorrect: 55 },
] as const;
