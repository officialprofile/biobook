// Analytic one-dimensional Gaussian example, not inference from a trained VAE.
export const VAE_PLOT = { width: 480, height: 286, x0: 44, x1: 462, y0: 31, y1: 238, limit: 7, peak: 1.5 } as const;

export function normalDensity(z: number, mean = 0, sigma = 1): number {
  return Math.exp(-0.5 * ((z - mean) / sigma) ** 2) / (sigma * Math.sqrt(2 * Math.PI));
}

// D_KL(N(mean, sigma²) || N(0, 1)), using natural logarithms.
export function normalKl(mean: number, sigma: number): number {
  return 0.5 * (mean ** 2 + sigma ** 2 - 1 - Math.log(sigma ** 2));
}

export function normalCurve(mean: number, sigma: number) {
  const p = VAE_PLOT;
  const points: [number, number][] = Array.from({ length: 201 }, (_, i) => {
    const z = -p.limit + (2 * p.limit * i) / 200;
    return [p.x0 + ((p.x1 - p.x0) * i) / 200, p.y1 - (normalDensity(z, mean, sigma) / p.peak) * (p.y1 - p.y0)];
  });
  const line = points.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(2)},${y.toFixed(2)}`).join(' ');
  return { points, line, area: `${line} L${p.x1},${p.y1} L${p.x0},${p.y1} Z` };
}
