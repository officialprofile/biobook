// Extra blood-cell glyphs for the chapters on blood, marrow and the immune
// system: eosinophil, basophil, reticulocyte, erythroblast and the stages of
// granulopoiesis. Same conventions as komorki.ts: pure functions returning
// filled paths, flat fill shifted from an ink outline.
import { ink, blob, ellipse, spline, rng, type Pt } from './sketch';
import { lumpy } from './komorki';
import type { Shape } from './shapes';

const NUC = 'var(--plum)';

function filled(pts: Pt[], fill: string, seed: string, size: number, out: Shape[], op?: number) {
  out.push({ d: blob(pts, { seed: `${seed}f`, amp: 0.5, shift: [1.2, 1.2] }), fill, op });
  out.push({ d: ink(pts, { size, closed: true, seed: `${seed}i`, amp: 0.4, taper: 2 }), fill: 'var(--ink)', op });
}

// Round dots scattered inside a disc, avoiding nothing; for granules.
function granules(cx: number, cy: number, r: number, n: number, gr: number, fill: string, seed: string, out: Shape[], rMin = 0.15, rMax = 0.85) {
  const rand = rng(`${seed}gr`);
  for (let k = 0; k < n; k++) {
    const a = rand() * Math.PI * 2;
    const rr = r * (rMin + Math.sqrt(rand()) * (rMax - rMin));
    const g = gr * (0.8 + rand() * 0.4);
    out.push({ d: blob(ellipse(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr, g, g, { n: 8 }), { seed: `${seed}g${k}`, amp: 0.15, shift: [0, 0] }), fill });
  }
}

// Nucleus made of lobes joined by a thin strand.
function lobed(lobes: Pt[], r: number, seed: string, w: number, out: Shape[], lobeR = 0.25) {
  out.push({ d: ink(spline(lobes, false, 8), { size: w * 2.2, seed: `${seed}s`, amp: 0.3, taper: 1 }), fill: NUC });
  lobes.forEach((p, k) => filled(lumpy(p[0], p[1], r * lobeR, r * lobeR * 0.88, `${seed}l${k}`, 0.1, 7), NUC, `${seed}l${k}`, w * 0.7, out));
}

export function eosinophil(cx: number, cy: number, r: number, seed: string): Shape[] {
  const out: Shape[] = [];
  const w = Math.max(1.1, r / 14);
  filled(lumpy(cx, cy, r, r * 0.95, seed, 0.06), 'var(--rose)', seed, w, out);
  granules(cx, cy, r, 26, r * 0.075, 'var(--terra)', seed, out, 0.2, 0.88);
  lobed([[cx - r * 0.36, cy - r * 0.05], [cx + r * 0.34, cy + r * 0.05]], r, seed, w, out, 0.3);
  return out;
}

export function basophil(cx: number, cy: number, r: number, seed: string): Shape[] {
  const out: Shape[] = [];
  const w = Math.max(1.1, r / 14);
  filled(lumpy(cx, cy, r, r * 0.95, seed, 0.06), 'var(--lav)', seed, w, out);
  lobed([[cx - r * 0.25, cy + r * 0.1], [cx + r * 0.28, cy - r * 0.08]], r, seed, w, out, 0.3);
  granules(cx, cy, r, 22, r * 0.1, 'var(--ink-2)', `${seed}b`, out, 0.05, 0.85);
  return out;
}

// Reticulocyte: a red cell a little larger than a mature one, with a faint
// network of leftover RNA (as seen after supravital staining).
export function reticulocyte(cx: number, cy: number, r: number, seed: string): Shape[] {
  const out: Shape[] = [];
  const w = Math.max(1.1, r / 14);
  filled(lumpy(cx, cy, r, r * 0.92, seed, 0.03), 'var(--terra)', seed, w, out);
  out.push({ d: blob(ellipse(cx, cy, r * 0.4, r * 0.36, { n: 24 }), { seed: `${seed}c`, amp: 0.4, shift: [0.6, 0.6] }), fill: 'var(--rose)' });
  const rand = rng(`${seed}net`);
  for (let k = 0; k < 4; k++) {
    const a = rand() * Math.PI * 2;
    const pts: Pt[] = Array.from({ length: 4 }, (_, i) => {
      const t = a + i * 0.7 + rand() * 0.3;
      const rr = r * (0.25 + rand() * 0.45);
      return [cx + Math.cos(t) * rr, cy + Math.sin(t) * rr];
    });
    out.push({ d: ink(spline(pts, false, 6), { size: w * 0.8, seed: `${seed}n${k}`, amp: 0.3, taper: 1 }), fill: 'var(--plum)' });
  }
  return out;
}

export function erythroblast(cx: number, cy: number, r: number, seed: string): Shape[] {
  const out: Shape[] = [];
  const w = Math.max(1.1, r / 14);
  filled(lumpy(cx, cy, r, r * 0.95, seed, 0.05), 'var(--terra)', seed, w, out);
  filled(lumpy(cx + r * 0.04, cy, r * 0.5, r * 0.48, `${seed}n`, 0.05), NUC, `${seed}n`, w * 0.8, out);
  return out;
}

export type GranStage = 'myeloblast' | 'promyelocyte' | 'myelocyte' | 'metamyelocyte' | 'band' | 'segmented';

// Stages of neutrophil maturation: the nucleus changes shape, granules appear.
// Azurophil granules dark (plum/ink), specific granules light (mustard).
export function granStage(stage: GranStage, cx: number, cy: number, r: number, seed: string): Shape[] {
  const out: Shape[] = [];
  const w = Math.max(1.1, r / 14);
  const body = stage === 'myeloblast' ? 'var(--sky)' : stage === 'promyelocyte' ? 'var(--lav)' : 'var(--rose)';
  filled(lumpy(cx, cy, r, r * 0.95, seed, 0.06), body, seed, w, out);
  const azu = 'var(--ink-2)';
  const spec = 'var(--mustard)';
  if (stage === 'myeloblast') {
    filled(lumpy(cx, cy, r * 0.7, r * 0.66, `${seed}n`, 0.05), NUC, `${seed}n`, w * 0.8, out);
    for (const [dx, dy] of [[-0.2, -0.15], [0.22, 0.12]]) {
      out.push({ d: blob(ellipse(cx + dx * r, cy + dy * r, r * 0.11, r * 0.1, { n: 10 }), { seed: `${seed}o${dx}`, amp: 0.2, shift: [0, 0] }), fill: 'var(--lav)' });
    }
  } else if (stage === 'promyelocyte') {
    filled(lumpy(cx - r * 0.05, cy, r * 0.58, r * 0.55, `${seed}n`, 0.05), NUC, `${seed}n`, w * 0.8, out);
    granules(cx, cy, r, 34, r * 0.065, azu, seed, out, 0.1, 0.9);
  } else if (stage === 'myelocyte') {
    filled(lumpy(cx - r * 0.3, cy + r * 0.05, r * 0.48, r * 0.46, `${seed}n`, 0.05), NUC, `${seed}n`, w * 0.8, out);
    granules(cx + r * 0.3, cy, r * 0.62, 20, r * 0.045, spec, `${seed}s`, out, 0.0, 0.95);
    granules(cx + r * 0.3, cy, r * 0.62, 6, r * 0.055, azu, `${seed}a`, out, 0.0, 0.95);
  } else {
    // kidney, band and segmented nuclei as centre lines drawn with a thick pen
    let pts: Pt[];
    if (stage === 'metamyelocyte') {
      const rf = (a: number) => {
        const d = Math.atan2(Math.sin(a - 0.2), Math.cos(a - 0.2));
        return r * 0.46 * (1 - 0.38 * Math.exp(-(d * d) / 0.2));
      };
      pts = Array.from({ length: 49 }, (_, i) => {
        const a = (i / 48) * Math.PI * 2;
        return [cx - r * 0.12 + Math.cos(a) * rf(a), cy + Math.sin(a) * rf(a)] as Pt;
      });
      filled(pts, NUC, `${seed}n`, w * 0.8, out);
    } else if (stage === 'band') {
      const arc = ellipse(cx, cy + r * 0.05, r * 0.42, r * 0.4, { from: Math.PI * 0.85, sweep: Math.PI * 1.3, n: 20 });
      out.push({ d: ink(arc, { size: r * 0.3, seed: `${seed}b`, amp: 0.4, taper: r * 0.05, vary: 0.15 }), fill: NUC });
    } else {
      lobed([[cx - r * 0.42, cy - r * 0.1], [cx - r * 0.05, cy + r * 0.32], [cx + r * 0.36, cy - r * 0.02], [cx + r * 0.06, cy - r * 0.4]], r, seed, w, out, 0.22);
    }
    const nSpec = stage === 'metamyelocyte' ? 22 : 18;
    granules(cx, cy, r, nSpec, r * 0.04, spec, `${seed}s`, out, 0.55, 0.9);
    granules(cx, cy, r, 5, r * 0.05, azu, `${seed}a`, out, 0.55, 0.9);
  }
  return out;
}
