// Colour lookups for figures. Values are CSS variables from styles/tokens.css,
// so light and dark themes switch without touching the SVG.
export const ntText: Record<string, string> = {
  A: 'var(--nt-a)', C: 'var(--nt-c)', G: 'var(--nt-g)', T: 'var(--nt-t)', U: 'var(--nt-t)', N: 'var(--ink-3)',
};
export const ntFill: Record<string, string> = {
  A: 'var(--nt-a-f)', C: 'var(--nt-c-f)', G: 'var(--nt-g-f)', T: 'var(--nt-t-f)', U: 'var(--nt-t-f)', N: 'var(--slate)',
};
// Giemsa staining of chromosome bands: gneg light, gpos100 dark, centromere (acen) red-ish.
export const stainFill: Record<string, string> = {
  gneg: 'var(--band-gneg)', gpos25: 'var(--band-gpos25)', gpos50: 'var(--band-gpos50)', gpos75: 'var(--band-gpos75)',
  gpos100: 'var(--band-gpos100)', acen: 'var(--band-acen)', gvar: 'var(--band-gvar)', stalk: 'var(--band-gvar)',
};
