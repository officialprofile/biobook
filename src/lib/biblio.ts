// Drawing helpers for the library-preparation figures (enzymes, PCR, library
// constructs). A Pen collects filled paths; seeds are numbered in drawing
// order, so a figure is identical on every build.
import { ink, blob, roundRect, arrowHead, type Pt, type InkOpts } from './sketch';

export interface Shape {
  d: string;
  fill: string;
  op?: number;
}

export class Pen {
  out: Shape[] = [];
  private n = 0;
  constructor(private tag: string) {}

  seed() {
    return `${this.tag}${this.n++}`;
  }

  line(pts: Pt[], fill = 'var(--ink)', size = 2, o: InkOpts = {}) {
    this.out.push({ d: ink(pts, { amp: 0.5, taper: 2, ...o, size, seed: this.seed() }), fill });
  }

  // Several short strokes merged into one path (rungs, hatching).
  strokes(list: Pt[][], fill = 'var(--ink-3)', size = 1) {
    const d = list.map((pts) => ink(pts, { size, amp: 0.15, taper: 0.5, vary: 0.1, seed: this.seed() })).join('');
    this.out.push({ d, fill });
  }

  arrow(pts: Pt[], fill = 'var(--ink-2)', size = 1.6, head = 7) {
    this.line(pts, fill, size, { amp: 0.4 });
    this.strokes(arrowHead(pts, head), fill, size * 0.9);
  }

  fill(pts: Pt[], fill: string, o: { amp?: number; shift?: Pt | null; op?: number } = {}) {
    this.out.push({ d: blob(pts, { seed: this.seed(), amp: o.amp ?? 0.6, shift: o.shift ?? null }), fill, op: o.op });
  }

  outline(pts: Pt[], size = 1.4, fill = 'var(--ink)') {
    this.line(pts, fill, size, { closed: true, amp: 0.3, taper: 1 });
  }

  box(x: number, y: number, w: number, h: number, fill: string, r = 3, size = 1.4) {
    const pts = roundRect(x, y, w, h, r);
    this.fill(pts, fill, { amp: 0.4 });
    this.outline(pts, size);
  }

  // Double-stranded DNA: two strands with faint base-pair rungs.
  ds(x0: number, x1: number, y: number, top = 'var(--denim)', bottom = top, gap = 7, size = 2.3) {
    const rungs: Pt[][] = [];
    for (let x = x0 + 4; x < x1 - 2; x += 6) rungs.push([[x, y - gap / 2 + 1.5], [x, y + gap / 2 - 1.5]]);
    if (rungs.length) this.strokes(rungs, 'var(--ink-3)', 1.1);
    this.line([[x0, y - gap / 2], [x1, y - gap / 2]], top, size, { amp: 0.4, taper: 1 });
    this.line([[x0, y + gap / 2], [x1, y + gap / 2]], bottom, size, { amp: 0.4, taper: 1 });
  }

  // Single strand; RNA gets a gentle wave so it reads differently from DNA.
  ss(x0: number, x1: number, y: number, fill = 'var(--denim)', wave = 0, size = 2.3) {
    const pts: Pt[] = [];
    for (let x = x0; x <= x1 + 0.1; x += 3) pts.push([x, y + (wave ? Math.sin((x - x0) / 5) * wave : 0)]);
    this.line(pts, fill, size, { amp: 0.3, taper: 1 });
  }
}

export { roundRect };
export type { Pt };
