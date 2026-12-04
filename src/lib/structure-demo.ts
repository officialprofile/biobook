// Fictional confidence values and schematic geometry, not model predictions.
export const STRUCTURE_SEGMENTS = [
  { name: 'A', length: 100, plddt: 95 },
  { name: 'Ł', length: 20, plddt: 40 },
  { name: 'B', length: 100, plddt: 95 },
] as const;

export const DEMO_PAE_POSITIONS = [1, 25, 50, 75, 100, 110, 121, 145, 170, 195, 220] as const;
const domain = (position: number) => position <= 100 ? 'A' : position <= 120 ? 'Ł' : 'B';

// Eleven sampled positions: zero on the diagonal, low within each domain,
// high between domains and for the linker. The matrix stays fixed on rotation.
export const DEMO_PAE = DEMO_PAE_POSITIONS.map((a) => DEMO_PAE_POSITIONS.map((b) =>
  a === b ? 0 : domain(a) === domain(b) && domain(a) !== 'Ł' ? 2 : 18,
));

export const DEMO_MEAN_PLDDT = STRUCTURE_SEGMENTS.reduce((sum, segment) => sum + segment.length * segment.plddt, 0)
  / STRUCTURE_SEGMENTS.reduce((sum, segment) => sum + segment.length, 0);

export function domainBState(angle: number) {
  const radians = angle * Math.PI / 180;
  return {
    transform: `translate(160 128) rotate(${angle})`,
    labelX: 160 + 75 * Math.cos(radians),
    labelY: 128 + 75 * Math.sin(radians) + 5,
  };
}
