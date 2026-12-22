// Synthetic fluorescence in arbitrary units. The transitions below describe
// only these traces. They are not acceptance limits for measured samples.
export const QPCR = {
  cycles: 40,
  baseline: 5,
  initialThreshold: 25,
  plateau: 95,
  lag: 3,
} as const;

// Above background the signal doubles until it reaches 40 units. Thereafter
// only 40% of the remaining gap to the asymptote is covered at each step.
function signal(cycle: number): number {
  if (cycle <= 21) return QPCR.baseline + 20 * 2 ** (cycle - 20);
  return QPCR.plateau - (QPCR.plateau - 45) * 0.6 ** (cycle - 21);
}

export const QPCR_A = Array.from({ length: QPCR.cycles + 1 }, (_, n) => signal(n));
export const QPCR_B = Array.from({ length: QPCR.cycles + 1 }, (_, n) => signal(n - QPCR.lag));

// Interpolate the same straight segments that join consecutive measurements in the plot.
function crossing(samples: number[], threshold: number) {
  const i = samples.findIndex(value => value >= threshold);
  if (i <= 0) return null;
  return i - 1 + (threshold - samples[i - 1]) / (samples[i] - samples[i - 1]);
}

export function qpcrReading(threshold: number) {
  const a = crossing(QPCR_A, threshold);
  const b = crossing(QPCR_B, threshold);
  if (threshold <= QPCR.baseline) {
    return { phase: 'background', a: null, b: null, status: 'Próg na poziomie tła.' };
  }
  if (a === null || b === null) {
    return { phase: 'absent', a: null, b: null, status: 'Krzywe nie osiągają progu.' };
  }
  if (threshold > QPCR_A[21]) {
    return { phase: 'late', a: null, b: null, status: 'Próg na odcinku spowolnienia wzrostu.' };
  }
  return { phase: 'rise', a, b, status: 'Próg w fazie wzrostu wykładniczego.' };
}

export const QPCR_PLOT = { left: 40, right: 422, top: 38, bottom: 258 };
export const cycleX = (n: number) => QPCR_PLOT.left + (QPCR_PLOT.right - QPCR_PLOT.left) * n / QPCR.cycles;
export const signalY = (value: number) => QPCR_PLOT.bottom - (QPCR_PLOT.bottom - QPCR_PLOT.top) * value / 100;
export const cqLabel = (value: number | null) => value === null
  ? 'brak'
  : value.toLocaleString('pl-PL', { minimumFractionDigits: 1, maximumFractionDigits: 2 });
