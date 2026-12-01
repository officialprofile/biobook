// Masses, isotope patterns and peak shapes for the mass spectrometry imaging
// chapter. Pure functions, used at build time by the figures and in the
// browser by the widget, so both draw the same simulated spectra.
// Atomic masses: AME 2020 (Wang i in. 2021); isotope abundances: IUPAC 2013
// (Meija i in. 2016), representative values.

export type Formula = Record<string, number>;

const ISO: Record<string, [number, number][]> = {
  // [mass, abundance]
  C: [[12, 0.9893], [13.0033548352, 0.0107]],
  H: [[1.00782503207, 0.999885], [2.0141017778, 0.000115]],
  N: [[14.0030740048, 0.99636], [15.0001088982, 0.00364]],
  O: [[15.99491461956, 0.99757], [16.9991317, 0.00038], [17.999161, 0.00205]],
  P: [[30.97376163, 1]],
  Na: [[22.9897692809, 1]],
  K: [[38.96370668, 0.932581], [39.96399848, 0.000117], [40.96182576, 0.067302]],
  Cl: [[34.96885268, 0.7576], [36.96590259, 0.2424]],
};
export const ELECTRON = 0.00054857990946;
export const CH2 = 12 + 2 * 1.00782503207;
const H2 = 2 * 1.00782503207;

export const monoMass = (f: Formula) => Object.entries(f).reduce((s, [el, n]) => s + ISO[el][0][0] * n, 0);

export const add = (a: Formula, b: Formula, sign = 1): Formula => {
  const out: Formula = { ...a };
  for (const [el, n] of Object.entries(b)) out[el] = (out[el] ?? 0) + sign * n;
  return out;
};

// Sum-composition formulas of diacyl glycerophospholipids: PC x:y and PE x:y.
export const pc = (c: number, db: number): Formula => ({ C: c + 8, H: 2 * c - 2 * db + 16, N: 1, O: 8, P: 1 });
export const pe = (c: number, db: number): Formula => ({ C: c + 5, H: 2 * c - 2 * db + 10, N: 1, O: 8, P: 1 });

export type Adduct = 'H' | 'Na' | 'K' | '-H' | 'Cl';
export const ADDUCT_LABEL: Record<Adduct, string> = { H: '[M+H]⁺', Na: '[M+Na]⁺', K: '[M+K]⁺', '-H': '[M−H]⁻', Cl: '[M+Cl]⁻' };

// Formula of the ion and its charge sign.
export function ionFormula(m: Formula, a: Adduct): { f: Formula; z: 1 | -1 } {
  if (a === 'H') return { f: add(m, { H: 1 }), z: 1 };
  if (a === 'Na') return { f: add(m, { Na: 1 }), z: 1 };
  if (a === 'K') return { f: add(m, { K: 1 }), z: 1 };
  if (a === '-H') return { f: add(m, { H: 1 }, -1), z: -1 };
  return { f: add(m, { Cl: 1 }), z: -1 };
}

// m/z of the monoisotopic ion (singly charged): electron mass removed for
// cations, added for anions.
export const ionMz = (m: Formula, a: Adduct) => {
  const { f, z } = ionFormula(m, a);
  return monoMass(f) - z * ELECTRON;
};

export interface Peak {
  mz: number;
  p: number; // relative abundance, monoisotopic = 1
}

// Isotopologue peaks (fine structure kept), up to `maxShift` nominal mass units
// above the monoisotopic peak, pruned below `minP` relative abundance.
export function isotopes(f: Formula, z: 1 | -1 = 1, maxShift = 3, minP = 1e-4): Peak[] {
  let peaks: { m: number; p: number; s: number }[] = [{ m: 0, p: 1, s: 0 }];
  for (const [el, n] of Object.entries(f)) {
    const iso = ISO[el];
    const base = iso[0][0];
    for (let k = 0; k < n; k++) {
      const next = new Map<string, { m: number; p: number; s: number }>();
      for (const q of peaks) {
        iso.forEach(([m, a]) => {
          const s = q.s + Math.round(m - base);
          if (s > maxShift) return;
          const p = q.p * a;
          const mm = q.m + m;
          const key = `${s}:${Math.round(mm * 1e5)}`;
          const old = next.get(key);
          if (old) {
            old.m = (old.m * old.p + mm * p) / (old.p + p);
            old.p += p;
          } else next.set(key, { m: mm, p, s });
        });
      }
      const all = [...next.values()];
      const top = Math.max(...all.map((q) => q.p));
      peaks = all.filter((q) => q.p >= top * minP * 1e-3);
    }
  }
  const mono = peaks.reduce((a, b) => (a.s === 0 && a.p > b.p ? a : b.s === 0 ? b : a));
  return peaks
    .filter((q) => q.p >= mono.p * minP)
    .map((q) => ({ mz: q.m - z * ELECTRON, p: q.p / mono.p }))
    .sort((a, b) => a.mz - b.mz);
}

// Isotope peaks merged per nominal shift (what a low-resolution view shows).
export function isotopeEnvelope(f: Formula, z: 1 | -1 = 1, maxShift = 3): Peak[] {
  const fine = isotopes(f, z, maxShift);
  const mono = fine[0].mz;
  const out: Peak[] = [];
  for (let s = 0; s <= maxShift; s++) {
    const g = fine.filter((q) => Math.round(q.mz - mono) === s);
    const p = g.reduce((t, q) => t + q.p, 0);
    if (p > 0) out.push({ mz: g.reduce((t, q) => t + q.mz * q.p, 0) / p, p });
  }
  return out;
}

// Gaussian peak of full width at half maximum m/R, height 1 at its centre.
export function gaussAt(x: number, mz: number, R: number) {
  const fwhm = mz / R;
  const sd = fwhm / 2.3548;
  const d = (x - mz) / sd;
  return Math.exp(-0.5 * d * d);
}

export const ppm = (measured: number, theoretical: number) => ((measured - theoretical) / theoretical) * 1e6;

// Kendrick mass defect on the CH2 scale: CH2 weighs exactly 14 there, so ions
// that differ only by CH2 units share one value.
export function kmd(mz: number) {
  const km = (mz * 14) / CH2;
  return Math.round(km) - km;
}

export const H2_MASS = H2;
