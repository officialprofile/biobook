// A simulated piece of tissue for the spatial transcriptomics chapter: cells of
// four types with true boundaries, nuclei placed off-centre inside them (some
// cut away by the section), and a nuclear-expansion segmentation. Units are µm.
// Pure functions, used at build time by the figures and in the browser by the
// SpotResolution widget.
import { Delaunay } from 'd3-delaunay';
import { rng, spline, type Pt } from './sketch';

export const TYPE_FILL = ['var(--terra)', 'var(--sage)', 'var(--denim)', 'var(--mustard)'];
export const TYPE_NAME = ['nabłonek', 'fibroblasty', 'limfocyty', 'makrofagi'];

export interface Tissue {
  w: number;
  h: number;
  outline: Pt[];
  seeds: Pt[];
  types: number[];
  rmax: number[];
  nuclei: (Pt | null)[];
  nucR: number[];
  inside: (p: Pt) => boolean;
  cellAt: (x: number, y: number) => number;
  segAt: (x: number, y: number, expansion: number) => number;
  polygon: (i: number, shrink?: number, n?: number) => Pt[];
}

// Distance from c along unit vector d to the boundary of convex polygon poly.
function rayExit(c: Pt, d: Pt, poly: Pt[]) {
  let best = Infinity;
  for (let i = 0; i < poly.length - 1; i++) {
    const [ax, ay] = poly[i];
    const [bx, by] = poly[i + 1];
    const ex = bx - ax;
    const ey = by - ay;
    const den = d[0] * ey - d[1] * ex;
    if (Math.abs(den) < 1e-9) continue;
    const t = ((ax - c[0]) * ey - (ay - c[1]) * ex) / den;
    const u = ((ax - c[0]) * d[1] - (ay - c[1]) * d[0]) / den;
    if (t > 1e-6 && u >= -1e-6 && u <= 1 + 1e-6) best = Math.min(best, t);
  }
  return best;
}

interface Opts {
  epiBand?: number; // µm of epithelium along the upper border, 0 = none
  immune?: { c: Pt; r: number } | null;
  glands?: { c: Pt; r: number }[]; // rings of epithelium around an empty lumen
  margin?: number; // µm between the field edge and the tissue outline
  lostNuclei?: number; // share of cells whose nucleus is outside the section
}

export function makeTissue(seed: string, w: number, h: number, opts: Opts = {}): Tissue {
  const { epiBand = 22, immune = { c: [w * 0.27, h * 0.66], r: h * 0.24 }, glands = [], margin = 10, lostNuclei = 0.15 } = opts;
  const r = rng(seed);
  const ctrl: Pt[] = Array.from({ length: 14 }, (_, i) => {
    const a = (i / 14) * Math.PI * 2;
    const k = 0.9 + r() * 0.1;
    return [w / 2 + Math.cos(a) * (w / 2 - margin) * k, h / 2 + Math.sin(a) * (h / 2 - margin) * (0.92 + r() * 0.08)];
  });
  const outline = spline(ctrl, true, 10);
  // Scanline test: the outline's crossings of each row are computed once.
  const rows = new Map<number, number[]>();
  const inside = (p: Pt) => {
    const key = Math.round(p[1] * 100);
    let xs = rows.get(key);
    if (!xs) {
      xs = [];
      const y = key / 100;
      for (let i = 0, j = outline.length - 1; i < outline.length; j = i++) {
        const [xi, yi] = outline[i];
        const [xj, yj] = outline[j];
        if (yi > y !== yj > y) xs.push(((xj - xi) * (y - yi)) / (yj - yi) + xi);
      }
      rows.set(key, xs);
    }
    let c = 0;
    for (const x of xs) if (x > p[0]) c++;
    return c % 2 === 1;
  };
  // distance below the upper outline, for the epithelial band
  const topAt = (x: number) => {
    let best = Infinity;
    for (const q of outline) if (q[1] < h / 2 && Math.abs(q[0] - x) < 6) best = Math.min(best, q[1]);
    return best;
  };
  // -1 = lumen of a gland (no cells)
  const zone = (p: Pt): number => {
    if (epiBand > 0 && p[1] - topAt(p[0]) < epiBand) return 0;
    for (const g of glands) {
      const d = Math.hypot(p[0] - g.c[0], p[1] - g.c[1]);
      if (d < g.r - 13) return -1;
      if (d < g.r) return 0;
    }
    if (immune && Math.hypot(p[0] - immune.c[0], p[1] - immune.c[1]) < immune.r) return 2;
    return 1;
  };
  const spacing = [10, 13, 7.2, 13];
  const RMAX = [7, 8.5, 4.4, 9.5];
  const seeds: Pt[] = [];
  const types: number[] = [];
  const cellR: number[] = [];
  for (let k = 0; k < 40000 && seeds.length < 3000; k++) {
    const p: Pt = [r() * w, r() * h];
    if (!inside(p)) continue;
    let t = zone(p);
    if (t < 0) continue;
    if (t === 1) {
      const u = r();
      t = u < 0.2 ? 3 : u < 0.32 ? 2 : 1;
    }
    const sp = spacing[t];
    let ok = true;
    for (let i = seeds.length - 1; i >= 0; i--) {
      const q = seeds[i];
      const dx = q[0] - p[0];
      if (Math.abs(dx) > 16) continue;
      if (Math.hypot(dx, q[1] - p[1]) < Math.max(sp, spacing[types[i]]) * 0.92) {
        ok = false;
        break;
      }
    }
    if (!ok) continue;
    seeds.push(p);
    types.push(t);
    cellR.push(RMAX[t] * (0.85 + r() * 0.3));
  }
  const n = seeds.length;
  const del = Delaunay.from(seeds);
  const vor = del.voronoi([0, 0, w, h]);
  const nuclei: (Pt | null)[] = [];
  const nucR: number[] = [];
  for (let i = 0; i < n; i++) {
    const t = types[i];
    const nr = t === 2 ? cellR[i] * 0.72 : cellR[i] * 0.42;
    nucR.push(nr);
    if (r() < lostNuclei) {
      nuclei.push(null);
      continue;
    }
    const a = r() * Math.PI * 2;
    const off = (cellR[i] - nr) * (t === 2 ? 0.3 : 0.75) * r();
    nuclei.push([seeds[i][0] + Math.cos(a) * off, seeds[i][1] + Math.sin(a) * off]);
  }
  const nucIdx = nuclei.map((q, i) => (q ? i : -1)).filter((i) => i >= 0);
  const nucDel = Delaunay.from(nucIdx.map((i) => nuclei[i] as Pt));
  let hint = 0;
  let nhint = 0;
  const cellAt = (x: number, y: number) => {
    hint = del.find(x, y, hint);
    const s = seeds[hint];
    return Math.hypot(x - s[0], y - s[1]) <= cellR[hint] && inside([x, y]) ? hint : -1;
  };
  const segAt = (x: number, y: number, expansion: number) => {
    nhint = nucDel.find(x, y, nhint);
    const i = nucIdx[nhint];
    const c = nuclei[i] as Pt;
    return Math.hypot(x - c[0], y - c[1]) <= nucR[i] + expansion ? i : -1;
  };
  const polygon = (i: number, shrink = 0.9, k = 18): Pt[] => {
    const poly = vor.cellPolygon(i) as Pt[] | null;
    const c = seeds[i];
    if (!poly) return [];
    return Array.from({ length: k + 1 }, (_, j) => {
      const a = ((j % k) / k) * Math.PI * 2;
      const d: Pt = [Math.cos(a), Math.sin(a)];
      const t = Math.min(rayExit(c, d, poly), cellR[i]) * shrink;
      return [c[0] + d[0] * t, c[1] + d[1] * t] as Pt;
    });
  };
  return { w, h, outline, seeds, types, rmax: cellR, nuclei, nucR, inside, cellAt, segAt, polygon };
}

// Outline of a nucleus expanded by `expansion` µm and cut where the nearest
// nucleus changes (the expansion stops at the neighbouring cell).
export function segPolygon(t: Tissue, i: number, expansion: number, k = 28): Pt[] {
  const c = t.nuclei[i];
  if (!c) return [];
  const R = t.nucR[i] + expansion;
  return Array.from({ length: k + 1 }, (_, j) => {
    const a = ((j % k) / k) * Math.PI * 2;
    let lo = 0;
    let hi = R;
    if (t.segAt(c[0] + Math.cos(a) * R, c[1] + Math.sin(a) * R, expansion) !== i) {
      for (let s = 0; s < 12; s++) {
        const m = (lo + hi) / 2;
        if (t.segAt(c[0] + Math.cos(a) * m, c[1] + Math.sin(a) * m, expansion) === i) lo = m;
        else hi = m;
      }
      hi = lo;
    }
    return [c[0] + Math.cos(a) * hi, c[1] + Math.sin(a) * hi] as Pt;
  });
}
