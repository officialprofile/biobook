// Drawing helpers for the figures of part VII (tissues, cell cycle, mouse and
// human): a collector that turns hand-drawn shapes and labels into one SVG
// string, so figures with many small parts stay short. Strokes and fills come
// from sketch.ts like everywhere else.
import { ink, blob, arrowHead, ellipse, spline, cubic, rng, type Pt } from './sketch';

export type Run = string | { t: string; i?: boolean; b?: boolean };

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const r1 = (v: number) => Math.round(v * 10) / 10;

export class Pen {
  parts: string[] = [];
  private n = 0;
  constructor(private seed: string) {}
  private s() {
    this.n += 1;
    return `${this.seed}${this.n}`;
  }
  raw(s: string) {
    this.parts.push(s);
  }
  path(d: string, fill: string, op?: number) {
    this.parts.push(`<path d="${d}" fill="${fill}"${op !== undefined && op < 1 ? ` opacity="${op}"` : ''}/>`);
  }
  // pen stroke along a centre line
  line(pts: Pt[], size = 1.6, fill = 'var(--ink)', amp = 0.5, taper = 2) {
    this.path(ink(pts, { size, seed: this.s(), amp, taper }), fill);
  }
  // flat fill only
  fill(pts: Pt[], fill: string, op?: number, shift: Pt | null = null, amp = 0.6) {
    this.path(blob(pts, { seed: this.s(), amp, shift }), fill, op);
  }
  // filled closed shape with an ink outline
  shape(pts: Pt[], fill: string, size = 1.6, line = 'var(--ink)', amp = 0.5, op?: number) {
    this.path(blob(pts, { seed: this.s(), amp: amp + 0.2, shift: [1.2, 1.2] }), fill, op);
    this.path(ink(pts, { size, closed: true, seed: this.s(), amp, taper: 2 }), line);
  }
  arrow(pts: Pt[], size = 1.5, fill = 'var(--ink-2)', head = 8) {
    this.line(pts, size, fill, 0.4, 2);
    arrowHead(pts, head).forEach((h) => this.line(h, size * 0.95, fill, 0.1, 1));
  }
  // text from runs; {t, i: true} is italic (gene names), {t, b: true} semibold
  text(x: number, y: number, runs: Run | Run[], cls = 'lbl-s', anchor: 'start' | 'middle' | 'end' = 'start', extra = '') {
    const rs = Array.isArray(runs) ? runs : [runs];
    const body = rs
      .map((r) => (typeof r === 'string' ? esc(r) : `<tspan${r.i ? ' font-style="italic"' : ''}${r.b ? ' font-weight="600"' : ''}>${esc(r.t)}</tspan>`))
      .join('');
    this.parts.push(`<text class="${cls}" x="${r1(x)}" y="${r1(y)}"${anchor !== 'start' ? ` text-anchor="${anchor}"` : ''}${extra ? ' ' + extra : ''}>${body}</text>`);
  }
  out() {
    return this.parts.join('');
  }
}

// Labels in a column with thin leader lines to the parts they name:
// the cell or layer name in semibold, its marker genes in italics.
export interface Callout {
  y: number;
  name: string;
  genes?: string;
  to?: Pt;
}
export function callouts(p: Pen, items: Callout[], x: number, size = 13) {
  for (const it of items) {
    const runs: Run[] = [{ t: it.name, b: true }];
    if (it.genes) runs.push('  ', { t: it.genes, i: true });
    p.text(x, it.y, runs, 'lbl', 'start', `font-size="${size}"`);
    if (!it.to) continue;
    const a: Pt = [x - 5, it.y - size * 0.35];
    const b = it.to;
    const dx = Math.max(12, (a[0] - b[0]) * 0.35);
    p.line(cubic(a, [a[0] - dx, a[1]], [b[0] + dx, b[1]], b, 24), 1, 'var(--ink-3)', 0.3, 1);
    p.fill(ellipse(b[0], b[1], 2, 2, { n: 8 }), 'var(--ink-2)', undefined, [0, 0], 0.1);
  }
}

// A slightly irregular closed outline around (cx, cy).
export function lump(cx: number, cy: number, rx: number, ry: number, seed: string, k = 0.08, n = 9, rot = 0): Pt[] {
  const r = rng(seed);
  const c = Math.cos(rot);
  const s = Math.sin(rot);
  const pts: Pt[] = Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2;
    const f = 1 + (r() * 2 - 1) * k;
    const x = Math.cos(a) * rx * f;
    const y = Math.sin(a) * ry * f;
    return [cx + x * c - y * s, cy + x * s + y * c];
  });
  return spline(pts, true, 8);
}

export function oval(cx: number, cy: number, rx: number, ry: number, rot = 0): Pt[] {
  return ellipse(cx, cy, rx, ry, { rot, n: Math.max(18, Math.round((rx + ry) * 0.7)) });
}

// Cell with processes: a body of radius r and `arms` tapering branches.
export function starCell(cx: number, cy: number, r: number, arms: number, len: number, seed: string, wiggle = 0.25): Pt[][] {
  const rand = rng(seed);
  const out: Pt[][] = [];
  for (let k = 0; k < arms; k++) {
    const a = (k / arms) * Math.PI * 2 + rand() * 0.6;
    const l = len * (0.7 + rand() * 0.5);
    const pts: Pt[] = [];
    for (let j = 0; j <= 4; j++) {
      const t = j / 4;
      const aa = a + Math.sin(t * 3 + k) * wiggle;
      pts.push([cx + Math.cos(aa) * (r * 0.8 + l * t), cy + Math.sin(aa) * (r * 0.8 + l * t)]);
    }
    out.push(spline(pts, false, 6));
  }
  return out;
}
