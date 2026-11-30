// Helpers for the figures of the single-cell chromatin, multiome, epigenome and
// extra-layer chapters: compact dot clouds, simulated signal tracks and small
// glyphs (antibody, Y-shaped). Pure functions, computed at build time.
import { ink, blob, roundRect, type Pt } from './sketch';
import type { Shape } from './rnafig';

const r1 = (v: number) => Math.round(v * 10) / 10;

// Many dots as one path of zero-length segments; draw it with
// stroke-linecap="round" and stroke-width = dot diameter.
export function dotPath(pts: Pt[]): string {
  return pts.map((p) => `M${r1(p[0])} ${r1(p[1])}h0`).join('');
}

// Signal along a track: sum of Gaussian bumps plus smooth noise, sampled at n points.
export interface Bump {
  at: number; // position (any unit)
  h: number; // height
  w: number; // standard deviation, same unit as `at`
}
export function signal(n: number, from: number, to: number, bumps: Bump[], noise: (x: number) => number): number[] {
  return Array.from({ length: n }, (_, i) => {
    const x = from + ((to - from) * i) / (n - 1);
    let v = noise(x);
    for (const b of bumps) v += b.h * Math.exp(-((x - b.at) ** 2) / (2 * b.w * b.w));
    return Math.max(0, v);
  });
}

// Filled signal track between y0 (baseline) and the values, plus its outline.
export function track(xs: number[], vals: number[], y0: number, scale: number, fill: string, seed: string): Shape[] {
  const top: Pt[] = vals.map((v, i) => [xs[i], y0 - v * scale]);
  const area: Pt[] = [[xs[0], y0], ...top, [xs[xs.length - 1], y0], [xs[0], y0]];
  return [
    { d: blob(area, { seed: `${seed}a`, amp: 0.2, shift: [0, 0] }), fill },
    { d: ink(top, { size: 1.3, seed: `${seed}l`, amp: 0.15, taper: 1, vary: 0.15 }), fill: 'var(--ink-2)' },
  ];
}

// A small antibody as a Y with arms pointing down (tip = binding end).
export function antibody(cx: number, tipY: number, s: number, seed: string, fill = 'var(--denim)'): { shapes: Shape[]; stem: Pt } {
  const fork: Pt = [cx, tipY - 16 * s];
  const stem: Pt = [cx, tipY - 34 * s];
  const out: Shape[] = [];
  for (const [k, dx] of [[0, -1], [1, 1]] as const) {
    out.push({ d: ink([stem, fork, [cx + dx * 12 * s, tipY]], { size: 4.2 * s, seed: `${seed}h${k}`, amp: 0.2, taper: 1, vary: 0.1 }), fill });
    out.push({ d: ink([[cx + dx * 6 * s, fork[1] - 1 * s], [cx + dx * 15 * s, tipY - 2 * s]], { size: 3.2 * s, seed: `${seed}l${k}`, amp: 0.2, taper: 1, vary: 0.1 }), fill: 'var(--sky)' });
  }
  return { shapes: out, stem };
}

// A labelled colour chip for legends.
export function chip(x: number, y: number, fill: string, seed: string): Shape {
  return { d: blob(roundRect(x, y - 9, 14, 11, 3), { seed, amp: 0.3, shift: [0, 0] }), fill };
}

// Pearson correlation.
export function pearson(a: number[], b: number[]): number {
  const n = a.length;
  const ma = a.reduce((s, v) => s + v, 0) / n;
  const mb = b.reduce((s, v) => s + v, 0) / n;
  let sab = 0;
  let saa = 0;
  let sbb = 0;
  for (let i = 0; i < n; i++) {
    sab += (a[i] - ma) * (b[i] - mb);
    saa += (a[i] - ma) ** 2;
    sbb += (b[i] - mb) ** 2;
  }
  return saa && sbb ? sab / Math.sqrt(saa * sbb) : 0;
}
