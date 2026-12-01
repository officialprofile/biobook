// Drawing helpers for the figures of the sample-preparation and histology
// chapters: a collector of SVG elements as strings (compact output for figures
// with hundreds of cells), stylised H&E cells and nuclei, and boxes with text.
// Hand-drawn strokes and fills come from sketch.ts like everywhere else.
import { Delaunay } from 'd3-delaunay';
import { ink, blob, ellipse, spline, rng, arrowHead, smoothPath, type Pt } from './sketch';

const f1 = (v: number) => {
  const r = Math.round(v * 10) / 10;
  return (Object.is(r, -0) ? 0 : r).toString();
};

export function polyD(pts: Pt[]): string {
  return 'M' + pts.map(([x, y]) => `${f1(x)} ${f1(y)}`).join('L') + 'Z';
}

export class Svg {
  parts: string[] = [];
  private n = 0;
  constructor(private seed: string) {}
  s(tag = '') {
    this.n += 1;
    return `${this.seed}${tag}${this.n}`;
  }
  raw(s: string) {
    this.parts.push(s);
  }
  path(d: string, fill: string, op?: number) {
    this.parts.push(`<path d="${d}" fill="${fill}"${op !== undefined && op < 1 ? ` opacity="${op}"` : ''}/>`);
  }
  // Plain ellipse, for the many small nuclei of a tissue field.
  ell(cx: number, cy: number, rx: number, ry: number, fill: string, rot = 0, op?: number) {
    const t = rot ? ` transform="rotate(${Math.round(rot)} ${f1(cx)} ${f1(cy)})"` : '';
    this.parts.push(`<ellipse cx="${f1(cx)}" cy="${f1(cy)}" rx="${f1(rx)}" ry="${f1(ry)}" fill="${fill}"${t}${op !== undefined && op < 1 ? ` opacity="${op}"` : ''}/>`);
  }
  poly(pts: Pt[], fill: string, op?: number) {
    this.path(polyD(pts), fill, op);
  }
  line(pts: Pt[], fill = 'var(--ink)', size = 2, amp = 0.5, taper = 2) {
    this.path(ink(pts, { size, seed: this.s('l'), amp, taper }), fill);
  }
  // Plain round-capped stroke along a smooth line: much shorter output than ink(),
  // for the many fibres of a tissue texture.
  stroke(pts: Pt[], color: string, width: number, op?: number) {
    this.parts.push(`<path d="${smoothPath(pts)}" fill="none" stroke="${color}" stroke-width="${f1(width)}" stroke-linecap="round"${op !== undefined && op < 1 ? ` opacity="${op}"` : ''}/>`);
  }
  fill(pts: Pt[], fill: string, op?: number, amp = 0.8, shift: Pt | null = null) {
    this.path(blob(pts, { seed: this.s('f'), amp, shift }), fill, op);
  }
  shape(pts: Pt[], fill: string, size = 2, amp = 0.6, op?: number, line = 'var(--ink)') {
    this.fill(pts, fill, op, amp);
    this.path(ink(pts, { size, closed: true, seed: this.s('o'), amp, taper: 2 }), line);
  }
  outline(pts: Pt[], fill = 'var(--ink)', size = 2, amp = 0.6) {
    this.path(ink(pts, { size, closed: true, seed: this.s('o'), amp, taper: 2 }), fill);
  }
  arrow(pts: Pt[], fill = 'var(--ink-2)', size = 1.6, head = 8) {
    this.line(pts, fill, size, 0.4, 1.5);
    arrowHead(pts, head).forEach((h) => this.line(h, fill, size * 0.9, 0.1, 1));
  }
  text(x: number, y: number, t: string, cls = 'lbl-s', anchor = 'middle', fill?: string) {
    const esc = t.replace(/&/g, '&amp;').replace(/</g, '&lt;');
    this.parts.push(`<text class="${cls}" x="${f1(x)}" y="${f1(y)}" text-anchor="${anchor}"${fill ? ` fill="${fill}"` : ''}>${esc}</text>`);
  }
  html() {
    return this.parts.join('');
  }
}

// A slightly irregular closed outline around (cx, cy).
export function lumpy(cx: number, cy: number, rx: number, ry: number, seed: string, k = 0.08, n = 9, rot = 0): Pt[] {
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
  return spline(pts, true, 6);
}

// Voronoi cells around seed points, clipped to a rectangle and shrunk towards
// their centres, so neighbouring cells keep a thin gap like in a section.
export function cellPolys(pts: Pt[], box: [number, number, number, number], shrink = 0.88): (Pt[] | null)[] {
  const vor = Delaunay.from(pts).voronoi(box);
  return pts.map((c, i) => {
    const poly = vor.cellPolygon(i);
    if (!poly) return null;
    return poly.slice(0, -1).map(([x, y]) => [c[0] + (x - c[0]) * shrink, c[1] + (y - c[1]) * shrink] as Pt);
  });
}

// Poisson-disc-like scatter of points inside a predicate, deterministic.
export function scatter(n: number, box: [number, number, number, number], minDist: number, seed: string, inside: (p: Pt) => boolean = () => true, tries = 4000): Pt[] {
  const r = rng(seed);
  const out: Pt[] = [];
  const [x0, y0, x1, y1] = box;
  for (let k = 0; k < tries && out.length < n; k++) {
    const p: Pt = [x0 + r() * (x1 - x0), y0 + r() * (y1 - y0)];
    if (!inside(p)) continue;
    if (out.some((q) => Math.abs(q[0] - p[0]) < minDist && Math.hypot(q[0] - p[0], q[1] - p[1]) < minDist)) continue;
    out.push(p);
  }
  return out;
}

export function pointInPoly(p: Pt, poly: Pt[]): boolean {
  let c = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i];
    const [xj, yj] = poly[j];
    if (yi > p[1] !== yj > p[1] && p[0] < ((xj - xi) * (p[1] - yi)) / (yj - yi) + xi) c = !c;
  }
  return c;
}

// A box with up to three centred lines of text, drawn by hand.
export function textBox(g: Svg, x: number, y: number, w: number, h: number, lines: string[], fill = 'var(--paper-deep)', bold = 0) {
  g.shape(roundBox(x, y, w, h), fill, 1.6, 0.5);
  const lh = 15;
  const top = y + h / 2 - ((lines.length - 1) * lh) / 2 + 4;
  lines.forEach((t, i) => g.text(x + w / 2, top + i * lh, t, i < bold ? 'lbl-b' : 'lbl', 'middle'));
}

export function roundBox(x: number, y: number, w: number, h: number, r = 8): Pt[] {
  const pts: Pt[] = [];
  const arc = (cx: number, cy: number, a0: number) => {
    for (let i = 0; i <= 5; i++) {
      const t = a0 + (Math.PI / 2) * (i / 5);
      pts.push([cx + Math.cos(t) * r, cy + Math.sin(t) * r]);
    }
  };
  arc(x + w - r, y + r, -Math.PI / 2);
  arc(x + w - r, y + h - r, 0);
  arc(x + r, y + h - r, Math.PI / 2);
  arc(x + r, y + r, Math.PI);
  pts.push(pts[0]);
  return pts;
}

export { ellipse, spline, rng, ink, blob };
export type { Pt };
