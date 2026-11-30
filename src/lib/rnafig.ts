// Small drawing helpers shared by the figures of the cell, gene and RNA
// chapters. Each figure collects filled paths in a Pen and renders them in
// order; all shapes come from sketch.ts, so the style matches the book.
import { ink, blob, arrowHead, type Pt } from './sketch';

export interface Shape {
  d: string;
  fill: string;
  op?: number;
}

export class Pen {
  shapes: Shape[] = [];
  private n = 0;
  constructor(private seed: string) {}
  private s(tag = '') {
    this.n += 1;
    return `${this.seed}${tag}${this.n}`;
  }
  // Open pen stroke.
  line(pts: Pt[], fill = 'var(--ink)', size = 2, amp = 0.5, taper = 2) {
    this.shapes.push({ d: ink(pts, { size, seed: this.s('l'), amp, taper }), fill });
  }
  // Flat colour patch, slightly offset.
  fill(pts: Pt[], fill: string, op?: number, amp = 0.8, shift: Pt | null = null) {
    this.shapes.push({ d: blob(pts, { seed: this.s('f'), amp, shift }), fill, op });
  }
  // Closed outline with a fill under it.
  shape(pts: Pt[], fill: string, size = 2, amp = 0.6, op?: number) {
    this.fill(pts, fill, op, amp);
    this.shapes.push({ d: ink(pts, { size, closed: true, seed: this.s('o'), amp, taper: 2 }), fill: 'var(--ink)' });
  }
  outline(pts: Pt[], fill = 'var(--ink)', size = 2, amp = 0.6) {
    this.shapes.push({ d: ink(pts, { size, closed: true, seed: this.s('o'), amp, taper: 2 }), fill });
  }
  arrow(pts: Pt[], fill = 'var(--ink-2)', size = 1.6, head = 8) {
    this.line(pts, fill, size, 0.4, 1.5);
    arrowHead(pts, head).forEach((h) => this.line(h, fill, size * 0.9, 0.1, 1));
  }
}

// Points along a wavy line from a to b (a short RNA strand).
export function wavy(a: Pt, b: Pt, amp = 3, waves = 3, n = 40): Pt[] {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const l = Math.hypot(dx, dy) || 1;
  const nx = -dy / l;
  const ny = dx / l;
  return Array.from({ length: n + 1 }, (_, i) => {
    const t = i / n;
    const o = Math.sin(t * waves * Math.PI * 2) * amp;
    return [a[0] + dx * t + nx * o, a[1] + dy * t + ny * o] as Pt;
  });
}

// Leader line from a label to a target, bending once.
export function leader(from: Pt, to: Pt): Pt[] {
  return [from, [(from[0] * 2 + to[0]) / 3, (from[1] + to[1] * 2) / 3 - 4], to];
}

export const fmtPl = (v: number) => v.toLocaleString('pl-PL');
