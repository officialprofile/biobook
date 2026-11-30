// UMAP and Leiden clusters of PBMC 3k (src/data/pbmc3k_umap.json, made by
// scripts/data/pbmc3k_umap.py). Shared by the static UMAP figure (build time)
// and the resolution widget (browser).
import data from '../data/pbmc3k_umap.json';

const B36 = '0123456789abcdefghijklmnopqrstuvwxyz';

// Colours of the clusters at resolution 1, close to the cell colours in komorki.ts.
export const baseFill = [
  'var(--teal)', // T CD4
  'var(--moss)', // T CD4
  'var(--clay)', // monocytes CD14
  'var(--sky)', // B
  'var(--denim)', // T CD8
  'var(--sage)', // NK
  'var(--accent)', // monocytes CD16
  'var(--mustard)', // DC
  'var(--plum)', // platelets
];

export const n = data.xy.length / 2;
export const resolutions = data.resolutions;

export function labels(res: number): number[] {
  const s = data.clusters[String(res) as keyof typeof data.clusters] ?? data.clusters[res.toFixed(1) as keyof typeof data.clusters];
  return Array.from(s, (ch) => B36.indexOf(ch));
}

// Points scaled into a box of `size` px with origin (x0, y0); y grows downwards.
export function points(x0: number, y0: number, size: number): [number, number][] {
  const out: [number, number][] = [];
  for (let i = 0; i < n; i++) out.push([x0 + (data.xy[2 * i] / 1000) * size, y0 + (1 - data.xy[2 * i + 1] / 1000) * size]);
  return out;
}

// Colours for the clusters of one resolution: each cluster takes the colour of
// the resolution-1 cluster it overlaps most; when several share it, the larger
// keeps the plain colour and the others get darker or lighter shades.
export function fills(res: number): string[] {
  const lab = labels(res);
  const ref = labels(1);
  const k = Math.max(...lab) + 1;
  const best: number[] = [];
  const size: number[] = [];
  for (let c = 0; c < k; c++) {
    const counts = new Array(baseFill.length).fill(0);
    lab.forEach((l, i) => {
      if (l === c) counts[ref[i]]++;
    });
    best.push(counts.indexOf(Math.max(...counts)));
    size.push(counts.reduce((a, b) => a + b, 0));
  }
  const shades = ['', 'color-mix(in oklab, X 62%, var(--ink))', 'color-mix(in oklab, X 55%, var(--paper))', 'color-mix(in oklab, X 40%, var(--ink))', 'color-mix(in oklab, X 35%, var(--paper))'];
  const out = new Array(k).fill('');
  for (let b = 0; b < baseFill.length; b++) {
    const mine = best.map((v, c) => [v, c]).filter(([v]) => v === b).map(([, c]) => c).sort((a, c) => size[c] - size[a]);
    mine.forEach((c, j) => (out[c] = j === 0 ? baseFill[b] : shades[Math.min(j, shades.length - 1)].replace('X', baseFill[b])));
  }
  return out;
}

// Path data drawing each point as a dot (use with stroke-linecap="round").
export function dotPath(pts: [number, number][]): string {
  return pts.map(([x, y]) => `M${Math.round(x * 2) / 2} ${Math.round(y * 2) / 2}h0`).join('');
}

// Median position of each cluster, for its number.
export function centres(pts: [number, number][], lab: number[]): [number, number][] {
  const k = Math.max(...lab) + 1;
  const med = (v: number[]) => {
    const s = v.slice().sort((a, b) => a - b);
    return s[Math.floor(s.length / 2)];
  };
  return Array.from({ length: k }, (_, c) => {
    const xs: number[] = [];
    const ys: number[] = [];
    lab.forEach((l, i) => {
      if (l === c) {
        xs.push(pts[i][0]);
        ys.push(pts[i][1]);
      }
    });
    return [med(xs), med(ys)];
  });
}

export const namesRes1 = data.names_res1;
export const pcaVariance = data.pca_variance_ratio;
