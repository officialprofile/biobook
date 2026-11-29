// Reusable biological glyphs as lists of filled paths. Pure functions, so
// figures (build time) and widgets (browser) draw the same shapes.
import { ink, blob, ellipse, rng, type Pt } from './sketch';

export interface Shape {
  d: string;
  fill: string;
  op?: number;
}

// Small nucleosome: a squat histone disk with DNA passing around its front.
export function nucleosomeGlyph(cx: number, cy: number, s = 1, seed: string | number = 'nuc'): Shape[] {
  const rx = 13 * s;
  const ry = 5.5 * s;
  const h = 9 * s;
  const top = cy - h / 2;
  const bot = cy + h / 2;
  const body: Pt[] = [
    ...ellipse(cx, bot, rx, ry, { from: 0, sweep: Math.PI, n: 18 }),
    [cx - rx, top],
    ...ellipse(cx, top, rx, ry, { from: Math.PI, sweep: Math.PI, n: 18 }),
    [cx + rx, bot],
  ];
  const out: Shape[] = [
    { d: blob(body, { seed: `${seed}b`, amp: 0.4, shift: [0.8, 0.8] }), fill: 'var(--clay)' },
    { d: blob(ellipse(cx, top, rx, ry, { n: 28 }), { seed: `${seed}t`, amp: 0.3, shift: [0.8, 0.6] }), fill: 'var(--rose)' },
    { d: ink(ellipse(cx, top, rx, ry, { n: 28 }), { size: 1.2 * s, closed: true, seed: `${seed}e`, amp: 0.2, taper: 1 }), fill: 'var(--ink)' },
    { d: ink([[cx - rx, top], [cx - rx, bot]], { size: 1.2 * s, seed: `${seed}l`, amp: 0.1, taper: 0 }), fill: 'var(--ink)' },
    { d: ink([[cx + rx, top], [cx + rx, bot]], { size: 1.2 * s, seed: `${seed}r`, amp: 0.1, taper: 0 }), fill: 'var(--ink)' },
    { d: ink(ellipse(cx, bot, rx, ry, { from: 0, sweep: Math.PI, n: 18 }), { size: 1.2 * s, seed: `${seed}u`, amp: 0.2, taper: 1 }), fill: 'var(--ink)' },
  ];
  // two turns of DNA across the front of the disk
  for (const k of [0, 1]) {
    const y0 = top + (k + 0.6) * (h / 2.4);
    const pts = ellipse(cx, y0, rx + 1.8 * s, ry + 1.2 * s, { from: -0.15, sweep: Math.PI + 0.3, n: 20 });
    out.push({ d: ink(pts, { size: 2.6 * s, seed: `${seed}w${k}`, amp: 0.25, taper: 1.5 }), fill: 'var(--denim)' });
  }
  return out;
}

// A transcription factor or other DNA-binding protein: a lumpy blob.
export function proteinBlob(cx: number, cy: number, r: number, seed: string | number, fill = 'var(--sage)'): Shape[] {
  const rand = rng(`${seed}p`);
  const pts: Pt[] = Array.from({ length: 9 }, (_, i) => {
    const a = (i / 9) * Math.PI * 2;
    const rr = r * (0.8 + rand() * 0.35);
    return [cx + Math.cos(a) * rr, cy + Math.sin(a) * rr * 0.85];
  });
  pts.push(pts[0]);
  return [
    { d: blob(pts, { seed: `${seed}f`, amp: 0.8 }), fill },
    { d: ink(pts, { size: 1.6, closed: true, seed: `${seed}i`, amp: 0.6, taper: 2 }), fill: 'var(--ink)' },
  ];
}

// Tn5 insertion mark: a small wedge pointing at the cut.
export function cutMark(x: number, y: number, seed: string | number, fill = 'var(--accent)'): Shape[] {
  const tri: Pt[] = [[x - 4.5, y - 11], [x + 4.5, y - 11], [x, y - 2], [x - 4.5, y - 11]];
  return [
    { d: blob(tri, { seed: `${seed}c`, amp: 0.3, shift: [0.5, 0.5] }), fill },
    { d: ink(tri, { size: 1.1, closed: true, seed: `${seed}ci`, amp: 0.2, taper: 0.5 }), fill: 'var(--ink)' },
  ];
}
