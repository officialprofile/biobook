// Hand-drawn cell glyphs for the chapters on proteins, differentiation and
// markers: blood cells told apart by the shape of the nucleus, the way they
// look in a blood smear. Pure functions returning filled paths, like shapes.ts.
import { ink, blob, ellipse, spline, rng, type Pt } from './sketch';
import type { Shape } from './shapes';

export type CellKind =
  | 'stem'
  | 'progenitor'
  | 'erythrocyte'
  | 'platelets'
  | 'megakaryocyte'
  | 'neutrophil'
  | 'monocyte'
  | 'dc'
  | 'bcell'
  | 'tcell'
  | 'nk';

// A slightly irregular closed outline around (cx, cy).
export function lumpy(cx: number, cy: number, rx: number, ry: number, seed: string, k = 0.08, n = 9): Pt[] {
  const r = rng(seed);
  const pts: Pt[] = Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2;
    const f = 1 + (r() * 2 - 1) * k;
    return [cx + Math.cos(a) * rx * f, cy + Math.sin(a) * ry * f];
  });
  return spline(pts, true, 8);
}

// Outline from a polar radius function r(angle).
function polar(cx: number, cy: number, rf: (a: number) => number, n = 48): Pt[] {
  return Array.from({ length: n + 1 }, (_, i) => {
    const a = (i / n) * Math.PI * 2;
    const rr = rf(a);
    return [cx + Math.cos(a) * rr, cy + Math.sin(a) * rr] as Pt;
  });
}

function filled(pts: Pt[], fill: string, seed: string, size: number, out: Shape[], line = 'var(--ink)') {
  out.push({ d: blob(pts, { seed: `${seed}f`, amp: 0.5, shift: [1.2, 1.2] }), fill });
  out.push({ d: ink(pts, { size, closed: true, seed: `${seed}i`, amp: 0.4, taper: 2 }), fill: line });
}

export const cellFill: Record<CellKind, string> = {
  stem: 'var(--lav)',
  progenitor: 'var(--oat)',
  erythrocyte: 'var(--terra)',
  platelets: 'var(--plum)',
  megakaryocyte: 'var(--lav)',
  neutrophil: 'var(--rose)',
  monocyte: 'var(--clay)',
  dc: 'var(--mustard)',
  bcell: 'var(--sky)',
  tcell: 'var(--teal)',
  nk: 'var(--sage)',
};

// One cell of the given kind, radius r. `fill` overrides the cytoplasm colour.
export function cellGlyph(kind: CellKind, cx: number, cy: number, r: number, seed: string, fill?: string): Shape[] {
  const out: Shape[] = [];
  const f = fill ?? cellFill[kind];
  const nuc = 'var(--plum)';
  const w = Math.max(1.1, r / 14);
  const rand = rng(`${seed}g`);
  if (kind === 'erythrocyte') {
    filled(lumpy(cx, cy, r, r * 0.92, seed, 0.03), f, seed, w, out);
    out.push({ d: blob(ellipse(cx, cy, r * 0.42, r * 0.38, { n: 24 }), { seed: `${seed}c`, amp: 0.4, shift: [0.6, 0.6] }), fill: 'var(--rose)' });
    return out;
  }
  if (kind === 'platelets') {
    for (let k = 0; k < 3; k++) {
      const a = (k / 3) * Math.PI * 2 + 0.4;
      const px = cx + Math.cos(a) * r * 0.55;
      const py = cy + Math.sin(a) * r * 0.5;
      filled(lumpy(px, py, r * 0.32, r * 0.24, `${seed}p${k}`, 0.2, 7), f, `${seed}p${k}`, w * 0.8, out);
    }
    return out;
  }
  if (kind === 'dc') {
    // cell body with a few long processes
    const arms = 5;
    const rf = (a: number) => {
      let v = r * 0.72;
      for (let k = 0; k < arms; k++) {
        const c = (k / arms) * Math.PI * 2 + 0.3;
        const d = Math.atan2(Math.sin(a - c), Math.cos(a - c));
        v += r * 0.45 * Math.exp(-(d * d) / 0.04);
      }
      return v;
    };
    filled(polar(cx, cy, rf, 80), f, seed, w, out);
    filled(lumpy(cx, cy, r * 0.36, r * 0.3, `${seed}n`, 0.1), nuc, `${seed}n`, w * 0.8, out);
    return out;
  }
  const big = kind === 'megakaryocyte' ? 1 : 0;
  filled(lumpy(cx, cy, r, r * 0.95, seed, 0.06 + big * 0.05), f, seed, w, out);
  if (kind === 'stem' || kind === 'progenitor') {
    filled(lumpy(cx + r * 0.05, cy, r * 0.56, r * 0.52, `${seed}n`, 0.08), nuc, `${seed}n`, w * 0.8, out);
  } else if (kind === 'bcell' || kind === 'tcell' || kind === 'nk') {
    filled(lumpy(cx + r * 0.08, cy + r * 0.04, r * 0.7, r * 0.66, `${seed}n`, 0.06), nuc, `${seed}n`, w * 0.8, out);
    if (kind === 'nk') {
      for (let k = 0; k < 4; k++) {
        const a = -2.4 + k * 0.45;
        const gx = cx + Math.cos(a) * r * 0.82;
        const gy = cy + Math.sin(a) * r * 0.78;
        out.push({ d: blob(ellipse(gx, gy, r * 0.09, r * 0.09, { n: 10 }), { seed: `${seed}g${k}`, amp: 0.2, shift: [0, 0] }), fill: 'var(--terra)' });
      }
    }
  } else if (kind === 'monocyte') {
    // kidney-shaped nucleus: a round blob with a notch
    const rf = (a: number) => {
      const d = Math.atan2(Math.sin(a - 0.4), Math.cos(a - 0.4));
      return r * 0.52 * (1 - 0.42 * Math.exp(-(d * d) / 0.18));
    };
    filled(polar(cx - r * 0.12, cy + r * 0.02, rf), nuc, `${seed}n`, w * 0.8, out);
  } else if (kind === 'neutrophil') {
    // three to four lobes joined by thin strands, granules around
    const lobes: Pt[] = [
      [cx - r * 0.42, cy - r * 0.12],
      [cx - r * 0.06, cy + r * 0.3],
      [cx + r * 0.36, cy - r * 0.05],
      [cx + r * 0.08, cy - r * 0.4],
    ];
    out.push({ d: ink(spline(lobes, false, 8), { size: w * 2.4, seed: `${seed}s`, amp: 0.3, taper: 1 }), fill: nuc });
    lobes.forEach((p, k) => filled(lumpy(p[0], p[1], r * 0.25, r * 0.22, `${seed}l${k}`, 0.1, 7), nuc, `${seed}l${k}`, w * 0.7, out));
    for (let k = 0; k < 9; k++) {
      const a = rand() * Math.PI * 2;
      const rr = r * (0.55 + rand() * 0.3);
      out.push({ d: blob(ellipse(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr, r * 0.05, r * 0.05, { n: 8 }), { seed: `${seed}gr${k}`, amp: 0.1, shift: [0, 0] }), fill: 'var(--ink-3)' });
    }
  } else if (kind === 'megakaryocyte') {
    const pts: Pt[] = [
      [cx - r * 0.4, cy - r * 0.1],
      [cx - r * 0.1, cy - r * 0.45],
      [cx + r * 0.35, cy - r * 0.25],
      [cx + r * 0.3, cy + r * 0.25],
      [cx - r * 0.15, cy + r * 0.35],
    ];
    pts.forEach((p, k) => filled(lumpy(p[0], p[1], r * 0.26, r * 0.22, `${seed}m${k}`, 0.12, 7), nuc, `${seed}m${k}`, w * 0.7, out));
  }
  return out;
}

// Standard normal draws from a uniform generator (Box-Muller), for build-time simulations.
export function gaussR(r: () => number): () => number {
  return () => Math.sqrt(-2 * Math.log(Math.max(1e-9, r()))) * Math.cos(2 * Math.PI * r());
}

// Polish names of the cell types in src/data/pbmc3k_markers.json.
export const typeNames: Record<string, string> = {
  'T CD4': 'limfocyty T CD4',
  'T CD8': 'limfocyty T CD8',
  NK: 'komórki NK',
  B: 'limfocyty B',
  'mono CD14': 'monocyty CD14',
  'mono FCGR3A': 'monocyty CD16',
  DC: 'komórki dendrytyczne',
  'płytki': 'płytki krwi',
};
