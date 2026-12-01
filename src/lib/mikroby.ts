// Drawing helpers for the chapters on microbes, contamination and the atlas of
// traps: a rod-shaped bacterium, a coiled circular chromosome, lab vessels and
// the small category icons of the trap cards. Pure functions returning points
// or filled paths, so figures stay identical on every build.
import { Pen } from './biblio';
import { rng, ellipse, circle, roundRect, type Pt } from './sketch';
import type { Shape } from './shapes';

// Outline of a rod with round ends (a bacillus), centred at (cx, cy).
export function capsule(cx: number, cy: number, len: number, w: number, rot = 0, n = 14): Pt[] {
  const r = w / 2;
  const h = Math.max(0, len / 2 - r);
  const pts: Pt[] = [];
  for (let i = 0; i <= n; i++) {
    const a = -Math.PI / 2 + (Math.PI * i) / n;
    pts.push([h + Math.cos(a) * r, Math.sin(a) * r]);
  }
  for (let i = 0; i <= n; i++) {
    const a = Math.PI / 2 + (Math.PI * i) / n;
    pts.push([-h + Math.cos(a) * r, Math.sin(a) * r]);
  }
  pts.push(pts[0]);
  const c = Math.cos(rot);
  const s = Math.sin(rot);
  return pts.map(([x, y]) => [cx + x * c - y * s, cy + x * s + y * c] as Pt);
}

// A closed curve that loops many times around itself: a circular chromosome
// folded inside the nucleoid. Integer frequencies keep the curve closed.
export function coil(cx: number, cy: number, rx: number, ry: number, n = 420): Pt[] {
  return Array.from({ length: n + 1 }, (_, i) => {
    const t = (i / n) * Math.PI * 2;
    return [cx + rx * (0.62 * Math.cos(t) + 0.38 * Math.cos(9 * t + 0.6)), cy + ry * (0.62 * Math.sin(2 * t + 0.4) * 0.9 + 0.38 * Math.sin(7 * t))] as Pt;
  });
}

// Short wavy strand from a to b (RNA).
export function wave(a: Pt, b: Pt, amp = 2.5, period = 10): Pt[] {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const l = Math.hypot(dx, dy) || 1;
  const nx = -dy / l;
  const ny = dx / l;
  const n = Math.max(8, Math.round(l / 3));
  return Array.from({ length: n + 1 }, (_, i) => {
    const t = i / n;
    const o = Math.sin((t * l * Math.PI * 2) / period) * amp;
    return [a[0] + dx * t + nx * o, a[1] + dy * t + ny * o] as Pt;
  });
}

// A tiny RNA squiggle at (x, y) pointing at angle a.
export function rnaBit(p: Pen, x: number, y: number, a: number, fill: string, len = 14, size = 1.6) {
  const b: Pt = [x + Math.cos(a) * len, y + Math.sin(a) * len];
  p.line(wave([x, y], b, 1.8, 7), fill, size, { amp: 0.1, taper: 1.2 });
}

// ---------- lab vessels (outlines, top-left corner at x, y; s = scale) ----------

// Culture flask lying on its side: body with a slanted neck and a cap.
export function flaskBody(x: number, y: number, s = 1): Pt[] {
  const P = (u: number, v: number): Pt => [x + u * s, y + v * s];
  return [P(0, 6), P(46, 6), P(56, 0), P(66, 0), P(66, 18), P(56, 18), P(46, 30), P(0, 30), P(0, 6)];
}

// Microcentrifuge tube: conical bottom, lid hinge on the left.
export function tubeBody(x: number, y: number, s = 1): Pt[] {
  const P = (u: number, v: number): Pt => [x + u * s, y + v * s];
  return [P(0, 8), P(22, 8), P(22, 34), P(13, 52), P(9, 52), P(0, 34), P(0, 8)];
}

// ---------- trap-card icons (40 x 40 box) ----------

export type TrapIcon = 'biblioteka' | 'sekwenator' | 'mapowanie' | 'komorki' | 'przestrzen' | 'chromatyna' | 'probka' | 'analiza';

export function trapIcon(kind: TrapIcon): Shape[] {
  const p = new Pen(`ti-${kind}`);
  const ink = 'var(--ink)';
  if (kind === 'biblioteka') {
    // a library molecule: adapters on both ends of a short insert
    p.box(3, 15, 9, 10, 'var(--c-ad1)', 2, 1.2);
    p.box(12, 15, 16, 10, 'var(--c-cdna)', 2, 1.2);
    p.box(28, 15, 9, 10, 'var(--c-ad2)', 2, 1.2);
  } else if (kind === 'sekwenator') {
    // a flow cell with lanes
    const body = roundRect(6, 4, 28, 32, 4);
    p.fill(body, 'var(--slate)', { amp: 0.4 });
    p.outline(body, 1.3);
    for (const x of [13, 20, 27]) p.line([[x, 9], [x, 31]], 'var(--denim)', 2.2, { amp: 0.2, taper: 0.5 });
  } else if (kind === 'mapowanie') {
    // a read placed on a genome line
    p.line([[3, 28], [37, 28]], ink, 1.8, { amp: 0.3, taper: 0.5 });
    for (const x of [7, 15, 23, 31]) p.line([[x, 25], [x, 31]], 'var(--ink-3)', 1.1, { amp: 0.1, taper: 0.3 });
    p.box(10, 11, 18, 7, 'var(--mustard)', 2, 1.2);
    p.arrow([[19, 19], [19, 25]], 'var(--ink-2)', 1.2, 4);
  } else if (kind === 'komorki') {
    // a droplet with a cell inside
    p.fill(circle(20, 20, 16), 'var(--sky)', { amp: 0.4, op: 0.6 });
    p.outline(circle(20, 20, 16), 1.3, 'var(--ink-2)');
    p.fill(circle(22, 22, 7.5), 'var(--teal)', { amp: 0.3 });
    p.outline(circle(22, 22, 7.5), 1.2);
    p.fill(circle(12, 13, 3.5), 'var(--mustard)', { amp: 0.2 });
  } else if (kind === 'przestrzen') {
    // a grid of spots over a tissue patch
    p.fill(ellipse(20, 21, 16, 12, { n: 30 }), 'var(--he-eosin)', { amp: 0.6 });
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) {
      const cx = 10 + j * 10 + (i % 2) * 5;
      const cy = 11 + i * 9;
      p.outline(circle(cx, cy, 3.2), 1, 'var(--ink-2)');
    }
  } else if (kind === 'chromatyna') {
    // DNA wrapped around two nucleosomes with an open gap between them
    p.line([[2, 26], [10, 24], [18, 26], [24, 16], [30, 25], [38, 23]], 'var(--denim)', 2, { amp: 0.3, taper: 0.5 });
    p.fill(ellipse(10, 24, 5.5, 4, { n: 14 }), 'var(--clay)', { amp: 0.3 });
    p.outline(ellipse(10, 24, 5.5, 4, { n: 14 }), 1.1);
    p.fill(ellipse(31, 24, 5.5, 4, { n: 14 }), 'var(--clay)', { amp: 0.3 });
    p.outline(ellipse(31, 24, 5.5, 4, { n: 14 }), 1.1);
    p.line([[21, 6], [24, 13]], 'var(--accent)', 1.8, { amp: 0.1, taper: 0.5 });
  } else if (kind === 'probka') {
    // a labelled tube
    const t = tubeBody(10, -6, 0.82);
    p.fill(t, 'var(--oat)', { amp: 0.3 });
    p.outline(t, 1.3);
    p.box(10.5, 4, 18, 8, 'var(--rose)', 1.5, 1);
  } else {
    // analysis: three clusters of dots
    const groups: [number, number, string][] = [[12, 14, 'var(--denim)'], [28, 12, 'var(--terra)'], [20, 29, 'var(--moss)']];
    const r = rng(`ti-${kind}-dots`);
    for (const [gx, gy, col] of groups) {
      for (let k = 0; k < 6; k++) {
        const q: Pt = [gx + (r() - 0.5) * 10, gy + (r() - 0.5) * 9];
        p.fill(circle(q[0], q[1], 1.7, { n: 8 }), col, { amp: 0.1, shift: [0, 0] });
      }
    }
  }
  return p.out;
}
