// Hand-drawn look for SVG figures, computed at build time.
//
// Every figure describes its shapes as centre lines (points). `ink()` turns a
// centre line into a filled outline of varying width with perfect-freehand,
// after a slow wobble along the normal, so a straight line looks drawn with a
// pen. `blob()` draws a flat colour patch with its own wobble, shifted a few px
// from the outline like a slightly misregistered print. All randomness comes
// from a seed, so a figure is identical on every build.
import { getStroke } from 'perfect-freehand';

export type Pt = [number, number];

// ---------- randomness ----------

export function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function rng(seed: number | string): () => number {
  let a = typeof seed === 'string' ? hash(seed) : seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Smooth 1-D value noise in [-1, 1].
export function noise1d(seed: number | string): (x: number) => number {
  const r = rng(seed);
  const table = Array.from({ length: 256 }, () => r() * 2 - 1);
  return (x: number) => {
    const i = Math.floor(x);
    const f = x - i;
    const u = f * f * (3 - 2 * f);
    const a = table[((i % 256) + 256) % 256];
    const b = table[(((i + 1) % 256) + 256) % 256];
    return a + (b - a) * u;
  };
}

// ---------- geometry helpers ----------

const dist = (a: Pt, b: Pt) => Math.hypot(b[0] - a[0], b[1] - a[1]);

export function resample(pts: Pt[], step = 4): Pt[] {
  if (pts.length < 2) return pts.slice();
  const out: Pt[] = [pts[0]];
  let carry = 0;
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1];
    const b = pts[i];
    const d = dist(a, b);
    let t = step - carry;
    while (t <= d) {
      out.push([a[0] + ((b[0] - a[0]) * t) / d, a[1] + ((b[1] - a[1]) * t) / d]);
      t += step;
    }
    carry = d - (t - step);
  }
  const last = pts[pts.length - 1];
  if (dist(out[out.length - 1], last) > step * 0.3) out.push(last);
  return out;
}

function normals(pts: Pt[]): Pt[] {
  return pts.map((_, i) => {
    const a = pts[Math.max(0, i - 1)];
    const b = pts[Math.min(pts.length - 1, i + 1)];
    const dx = b[0] - a[0];
    const dy = b[1] - a[1];
    const l = Math.hypot(dx, dy) || 1;
    return [-dy / l, dx / l] as Pt;
  });
}

export interface WobbleOpts {
  amp?: number; // px of sideways drift
  wave?: number; // px of path length per noise period
  seed?: number | string;
}

export function wobble(pts: Pt[], { amp = 1.1, wave = 60, seed = 1 }: WobbleOpts = {}): Pt[] {
  const p = resample(pts, 3);
  const n = normals(p);
  const nz = noise1d(seed);
  let s = 0;
  return p.map((q, i) => {
    if (i > 0) s += dist(p[i - 1], q);
    const o = nz(s / wave) * amp;
    return [q[0] + n[i][0] * o, q[1] + n[i][1] * o];
  });
}

// ---------- shapes as centre lines ----------

export function line(a: Pt, b: Pt): Pt[] {
  return [a, b];
}

export function ellipse(cx: number, cy: number, rx: number, ry: number, opts: { from?: number; sweep?: number; n?: number; rot?: number } = {}): Pt[] {
  const { from = 0, sweep = Math.PI * 2, n = Math.max(24, Math.round((rx + ry) * 0.6)), rot = 0 } = opts;
  const c = Math.cos(rot);
  const s = Math.sin(rot);
  return Array.from({ length: n + 1 }, (_, i) => {
    const t = from + (sweep * i) / n;
    const x = Math.cos(t) * rx;
    const y = Math.sin(t) * ry;
    return [cx + x * c - y * s, cy + x * s + y * c] as Pt;
  });
}

export function circle(cx: number, cy: number, r: number, opts: { from?: number; sweep?: number; n?: number } = {}): Pt[] {
  return ellipse(cx, cy, r, r, opts);
}

export function roundRect(x: number, y: number, w: number, h: number, r = 6): Pt[] {
  r = Math.min(r, w / 2, h / 2);
  const pts: Pt[] = [];
  const arc = (cx: number, cy: number, a0: number) => {
    for (let i = 0; i <= 6; i++) {
      const t = a0 + (Math.PI / 2) * (i / 6);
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

export function cubic(p0: Pt, p1: Pt, p2: Pt, p3: Pt, n = 40): Pt[] {
  return Array.from({ length: n + 1 }, (_, i) => {
    const t = i / n;
    const u = 1 - t;
    return [
      u * u * u * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t * t * t * p3[0],
      u * u * u * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t * t * t * p3[1],
    ] as Pt;
  });
}

// Catmull-Rom through points, sampled densely (for curves through control points).
export function spline(pts: Pt[], closed = false, perSeg = 12): Pt[] {
  const P = closed ? [pts[pts.length - 1], ...pts, pts[0], pts[1]] : [pts[0], ...pts, pts[pts.length - 1]];
  const out: Pt[] = [];
  for (let i = 1; i < P.length - 2; i++) {
    const [p0, p1, p2, p3] = [P[i - 1], P[i], P[i + 1], P[i + 2]];
    for (let k = 0; k < perSeg; k++) {
      const t = k / perSeg;
      const t2 = t * t;
      const t3 = t2 * t;
      out.push([
        0.5 * (2 * p1[0] + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3),
        0.5 * (2 * p1[1] + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3),
      ]);
    }
  }
  out.push(closed ? pts[0] : pts[pts.length - 1]);
  return out;
}

// ---------- output ----------

// Compact SVG numbers: one decimal, no leading zero ("-.4"), integers bare.
function num(v: number): string {
  const r = Math.round(v * 10) / 10;
  let t = (Object.is(r, -0) ? 0 : r).toString();
  if (t.startsWith('0.')) t = t.slice(1);
  else if (t.startsWith('-0.')) t = '-' + t.slice(2);
  return t;
}
function nums(vs: number[]): string {
  let out = '';
  vs.forEach((v, i) => {
    const t = num(v);
    out += i === 0 || t.startsWith('-') ? t : ' ' + t;
  });
  return out;
}

// Ramer-Douglas-Peucker: drop points closer than `tol` px to the simplified line.
export function simplify(pts: Pt[], tol = 0.3): Pt[] {
  if (pts.length < 3) return pts.slice();
  // A closed loop (end at or near the start) has no chord to measure against:
  // split it at the point farthest from the start and simplify both halves.
  const span = Math.max(...pts.map((p) => dist(p, pts[0])));
  if (dist(pts[0], pts[pts.length - 1]) < Math.max(1, span * 0.05)) {
    let far = 0;
    pts.forEach((p, i) => {
      if (dist(p, pts[0]) > dist(pts[far], pts[0])) far = i;
    });
    if (far > 0 && far < pts.length - 1) {
      const a = simplifyOpen(pts.slice(0, far + 1), tol);
      const b = simplifyOpen(pts.slice(far), tol);
      return [...a, ...b.slice(1)];
    }
  }
  return simplifyOpen(pts, tol);
}

function simplifyOpen(pts: Pt[], tol: number): Pt[] {
  if (pts.length < 3) return pts.slice();
  const keep = new Uint8Array(pts.length);
  keep[0] = keep[pts.length - 1] = 1;
  const stack: [number, number][] = [[0, pts.length - 1]];
  while (stack.length) {
    const [a, b] = stack.pop()!;
    const [ax, ay] = pts[a];
    const [bx, by] = pts[b];
    const dx = bx - ax;
    const dy = by - ay;
    const len = Math.hypot(dx, dy) || 1;
    let best = -1;
    let bestD = tol;
    for (let i = a + 1; i < b; i++) {
      const d = Math.abs((pts[i][0] - ax) * dy - (pts[i][1] - ay) * dx) / len;
      if (d > bestD) {
        bestD = d;
        best = i;
      }
    }
    if (best >= 0) {
      keep[best] = 1;
      stack.push([a, best], [best, b]);
    }
  }
  return pts.filter((_, i) => keep[i]);
}

// Rounds absolute positions first and writes relative deltas between rounded
// points, so the path is short and rounding never accumulates.
const r10 = (v: number) => Math.round(v * 10) / 10;

// Explicit quadratic segments through midpoints of a closed outline. (The
// shorter `T` chain reflects control points and rounding builds up ripples.)
function outlinePath(stroke: number[][]): string {
  const pts = simplify(stroke.map((p) => [p[0], p[1]] as Pt), 0.25);
  const n = pts.length;
  if (n < 4) return '';
  const mid = (i: number): Pt => [r10((pts[i % n][0] + pts[(i + 1) % n][0]) / 2), r10((pts[i % n][1] + pts[(i + 1) % n][1]) / 2)];
  let cur = mid(0);
  let d = `M${nums(cur)}`;
  for (let i = 1; i <= n; i++) {
    const c: Pt = [r10(pts[i % n][0]), r10(pts[i % n][1])];
    const e = mid(i);
    d += 'q' + nums([c[0] - cur[0], c[1] - cur[1], e[0] - cur[0], e[1] - cur[1]]);
    cur = e;
  }
  return d + 'z';
}

export function smoothPath(ptsIn: Pt[], closed = false): string {
  const pts = simplify(ptsIn, 0.3).map((p) => [r10(p[0]), r10(p[1])] as Pt);
  if (pts.length < 2) return '';
  let cur = pts[0];
  let d = `M${nums(cur)}`;
  for (let i = 1; i < pts.length - 1; i++) {
    const m: Pt = [r10((pts[i][0] + pts[i + 1][0]) / 2), r10((pts[i][1] + pts[i + 1][1]) / 2)];
    d += 'q' + nums([pts[i][0] - cur[0], pts[i][1] - cur[1], m[0] - cur[0], m[1] - cur[1]]);
    cur = m;
  }
  const last = pts[pts.length - 1];
  d += 'l' + nums([last[0] - cur[0], last[1] - cur[1]]);
  return closed ? d + 'z' : d;
}

// Straight polygon, compact (for clip paths and band stripes).
export function polyPath(ptsIn: Pt[], tol = 0.2): string {
  const pts = simplify(ptsIn, tol).map((p) => [r10(p[0]), r10(p[1])] as Pt);
  let cur = pts[0];
  let d = `M${nums(cur)}`;
  for (let i = 1; i < pts.length; i++) {
    d += 'l' + nums([pts[i][0] - cur[0], pts[i][1] - cur[1]]);
    cur = pts[i];
  }
  return d + 'z';
}

export interface InkOpts extends WobbleOpts {
  size?: number; // nominal pen width in px
  vary?: number; // 0..1, how much the width breathes along the line
  taper?: number; // px of taper at each end
  closed?: boolean; // closed shape: overshoot the start a little, as a hand does
}

// A pen stroke along `pts`, returned as SVG path data of a filled outline.
export function ink(pts: Pt[], opts: InkOpts = {}): string {
  const { size = 2.2, vary = 0.35, taper = 6, closed = false, seed = 1 } = opts;
  let p = pts;
  if (closed && pts.length > 2) {
    const r = resample(pts, 3);
    const k = Math.max(2, Math.round(r.length * 0.04));
    p = [...r, ...r.slice(1, k)];
  }
  const w = wobble(p, { ...opts, seed });
  const nz = noise1d(`${seed}:w`);
  const input = w.map((q, i) => [q[0], q[1], 0.5 + nz(i / 18) * vary * 0.5]);
  const stroke = getStroke(input, {
    size,
    thinning: 0.55,
    smoothing: 0.6,
    streamline: 0.3,
    simulatePressure: false,
    start: { taper: closed ? taper * 0.6 : taper, cap: true },
    end: { taper: closed ? taper * 0.6 : taper, cap: true },
    last: true,
  });
  return outlinePath(stroke);
}

export interface BlobOpts {
  seed?: number | string;
  amp?: number;
  shift?: Pt | null; // null = random shift of 1.5-3.5 px
}

// A flat colour patch over a closed shape, a little wobbly and a little shifted.
export function blob(pts: Pt[], { seed = 1, amp = 1.4, shift = null }: BlobOpts = {}): string {
  const r = rng(`${seed}:shift`);
  const [dx, dy] = shift ?? [(r() * 2 - 1) * 2.5 + 1.2, (r() * 2 - 1) * 1.8 + 1.4];
  const w = wobble(pts, { amp, wave: 70, seed: `${seed}:blob` });
  const step = Math.max(1, Math.floor(w.length / 90));
  const thin = w.filter((_, i) => i % step === 0);
  return smoothPath(thin.map((q) => [q[0] + dx, q[1] + dy] as Pt), true);
}

// Short parallel strokes along a line, e.g. base pairs or hatching.
export function ticks(a: Pt, b: Pt, n: number, len: number, seed: number | string = 1): Pt[][] {
  const r = rng(seed);
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const l = Math.hypot(dx, dy) || 1;
  const nx = -dy / l;
  const ny = dx / l;
  return Array.from({ length: n }, (_, i) => {
    const t = (i + 0.5) / n + (r() - 0.5) * 0.15 / n;
    const cx = a[0] + dx * t;
    const cy = a[1] + dy * t;
    const h = (len / 2) * (0.85 + r() * 0.3);
    return [
      [cx - nx * h, cy - ny * h],
      [cx + nx * h, cy + ny * h],
    ] as Pt[];
  });
}

// Arrow head (two short strokes) at the end of a centre line.
export function arrowHead(pts: Pt[], len = 9, spread = 0.5): Pt[][] {
  const b = pts[pts.length - 1];
  let a = pts[pts.length - 2];
  for (let i = pts.length - 2; i >= 0 && dist(pts[i], b) < len; i--) a = pts[i];
  const ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
  const wing = (s: number): Pt[] => [
    [b[0] - Math.cos(ang + s) * len, b[1] - Math.sin(ang + s) * len],
    b,
  ];
  return [wing(spread), wing(-spread)];
}
