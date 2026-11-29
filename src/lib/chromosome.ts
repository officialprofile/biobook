// Geometry of a hand-drawn chromosome ideogram from UCSC cytobands (hg38).
// Built vertically (p-arm on top); `horizontal` turns it so p is on the left.
import cyto from '../data/cytobands_hg38.json';
import { rng, polyPath as compactPoly, type Pt } from './sketch';
import { stainFill } from './palette';

export interface Band {
  start: number;
  end: number;
  name: string;
  stain: string;
}
export interface Chrom {
  name: string;
  length: number;
  bands: Band[];
}

export const chromosomes: Chrom[] = cyto.chromosomes.map((c) => ({
  name: c.name,
  length: c.length,
  bands: c.bands.map(([start, end, name, stain]) => ({ start, end, name, stain }) as Band),
}));

export const chrom = (name: string) => {
  const c = chromosomes.find((x) => x.name === name);
  if (!c) throw new Error(`Nie ma chromosomu ${name}`);
  return c;
};

export function centromere(c: Chrom): number {
  const acen = c.bands.filter((b) => b.stain === 'acen');
  if (!acen.length) return c.length / 2;
  return (Math.min(...acen.map((b) => b.start)) + Math.max(...acen.map((b) => b.end))) / 2;
}

export interface IdeogramOpts {
  scale: number; // px per Mb
  width: number; // px
  x?: number; // left edge (vertical) / top edge (horizontal)
  y?: number; // top (vertical) / left (horizontal)
  horizontal?: boolean;
  seed?: string;
  tint?: string; // colour of the light (gneg) bands, e.g. to mark the maternal copy
}

export function ideogram(c: Chrom, o: IdeogramOpts) {
  const { scale, width: w, x = 0, y = 0, horizontal = false, seed = `chr${c.name}`, tint } = o;
  const L = c.length * scale;
  const yc = centromere(c) * scale;
  const r = w / 2;
  const hw = (t: number) => {
    let h = r;
    if (t < r) h = Math.sqrt(Math.max(0, r * r - (r - t) ** 2));
    if (t > L - r) h = Math.sqrt(Math.max(0, r * r - (t - (L - r)) ** 2));
    return h * (1 - 0.5 * Math.exp(-(((t - yc) / (w * 0.55)) ** 2)));
  };
  const N = Math.max(30, Math.round(L / 5));
  const left: Pt[] = [];
  const right: Pt[] = [];
  for (let i = 0; i <= N; i++) {
    const t = (L * i) / N;
    left.push([r - hw(t), t]);
    right.push([r + hw(t), t]);
  }
  const outline: Pt[] = [...left, ...right.reverse(), left[0]];
  const rand = rng(seed);
  const bands = c.bands.map((b) => {
    const t0 = b.start * scale;
    const t1 = b.end * scale;
    const j = () => (rand() - 0.5) * Math.min(1.6, (t1 - t0) * 0.3);
    return {
      band: b,
      pts: [[-2, t0 + j()], [w + 2, t0 + j()], [w + 2, t1 + j()], [-2, t1 + j()]] as Pt[],
      fill: tint && b.stain === 'gneg' ? tint : (stainFill[b.stain] ?? 'var(--paper)'),
    };
  });
  const map = (p: Pt): Pt => (horizontal ? [y + p[1], x + p[0]] : [x + p[0], y + p[1]]);
  return {
    outline: outline.map(map),
    bands: bands.map((b) => ({ ...b, pts: b.pts.map(map) })),
    length: L,
    cen: yc,
    // position along the chromosome (Mb) -> point on the axis
    at: (mb: number, side = 0): Pt => map([r + side, mb * scale]),
  };
}

export const polyPath = (pts: Pt[]) => compactPoly(pts);
