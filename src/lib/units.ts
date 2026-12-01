// Approximate dsDNA molar mass used by Illumina library-conversion guides.
// It applies to the whole library molecule (insert plus adapters).
export const DS_DNA_BP_MOLAR_MASS = 660; // g mol⁻¹ per base pair
export const AVOGADRO = 6.02214076e23; // mol⁻¹, exact SI definition

export function libraryMolarity(massNgPerUl: number, lengthBp: number): number {
  return massNgPerUl * 1e6 / (DS_DNA_BP_MOLAR_MASS * lengthBp); // nM
}

export function moleculesInVolume(molarityNm: number, volumeUl: number): number {
  return molarityNm * 1e-9 * volumeUl * 1e-6 * AVOGADRO;
}
