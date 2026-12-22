// Illustrative traces only. Agilent High Sensitivity DNA marker sizes are real.
// The sample peaks, fluorescence, time and analysis windows are invented.
export const LIBRARY_PROFILES = [
  { id: 'broad', label: 'Biblioteka po fragmentacji' },
  { id: 'short', label: 'Dodatkowy krótki pik' },
  { id: 'long', label: 'Druga populacja po prawej' },
  { id: 'atac', label: 'Biblioteka ATAC-seq' },
  { id: 'missing', label: 'Brak górnego markera' },
] as const;

export type LibraryProfileId = typeof LIBRARY_PROFILES[number]['id'];
export const DNA_MARKERS = [35, 10_380] as const;
export const TRACE_AXES = { left: 42, right: 458, top: 48, bottom: 224 } as const;
const { left, right, top, bottom } = TRACE_AXES;
const span = Math.log(18_000 / 22);
const position = (bp: number) => Math.log(bp / 22) / span;
const toX = (t: number) => left + (right - left) * t;
export const sizeX = (bp: number) => toX(position(bp));
export const signalY = (value: number) => bottom - (bottom - top) * value / 100;

// Each synthetic peak is Gaussian on the displayed log-length axis.
type Peak = readonly [centre: number, height: number, logWidth: number];
const broad: Peak = [430, 62, 0.335];
const peaks: Record<Exclude<LibraryProfileId, 'missing'>, Peak[]> = {
  broad: [broad],
  short: [broad, [130, 86, 0.065]],
  long: [broad, [1110, 47, 0.2]],
  atac: [[185, 71, 0.125], [360, 56, 0.11], [550, 37, 0.09], [741, 23, 0.075]],
};
const gaussian = (z: number) => Math.exp(-0.5 * z * z);
const baseline = 1.5;

function sampleSignal(bp: number, components: Peak[]) {
  return components.reduce((sum, [centre, height, width]) =>
    sum + height * gaussian(Math.log(bp / centre) / width), baseline);
}

function localMaxima(components: Peak[]) {
  // Only the sample contributes to the peak list, never the sizing markers.
  const result: number[] = [];
  let prev = sampleSignal(49, components);
  let here = sampleSignal(50, components);
  for (let bp = 50; bp <= 7000; bp++) {
    const next = sampleSignal(bp + 1, components);
    if (here > prev && here > next) result.push(bp);
    prev = here;
    here = next;
  }
  return result;
}

export function libraryTrace(id: LibraryProfileId, wide = false) {
  const calibrated = id !== 'missing';
  const components = calibrated ? peaks[id] : [];
  const window: [number, number] | null = !calibrated ? null
    : wide ? [100, 1500] : id === 'atac' ? [145, 900] : [200, 800];
  const samplePeaks = calibrated ? localMaxima(components) : [];
  const inWindow = window ? samplePeaks.filter(bp => bp >= window[0] && bp <= window[1]) : [];
  const maximum = inWindow.reduce<number | null>((best, bp) =>
    best === null || sampleSignal(bp, components) > sampleSignal(best, components) ? bp : best, null);
  const coordinate = maximum === null ? null : {
    x: sizeX(maximum), y: signalY(sampleSignal(maximum, components)),
  };
  const lower = position(DNA_MARKERS[0]);
  const upper = position(DNA_MARKERS[1]);
  const signal = (t: number) => {
    const lowerPeak = 88 * gaussian((t - lower) / 0.008);
    if (!calibrated) {
      // The uncalibrated example lives on an arbitrary migration-time axis.
      return baseline + lowerPeak + 62 * gaussian((t - 0.43) / 0.05);
    }
    return lowerPeak + 80 * gaussian((t - upper) / 0.009)
      + sampleSignal(22 * Math.exp(t * span), components);
  };
  const times = Array.from({ length: 361 }, (_, i) => i / 360);
  // Include the exact apices so dots and outlines refer to the same trace.
  times.push(lower, ...samplePeaks.map(position));
  if (calibrated) times.push(upper);
  const line = times.sort((a, b) => a - b).map((t, i) =>
    `${i ? 'L' : 'M'}${toX(t).toFixed(2)},${signalY(signal(t)).toFixed(2)}`).join(' ');
  const area = `${line} L${right},${bottom} L${left},${bottom} Z`;
  const rangeLabel = window ? `${window[0]}–${window[1]} pz` : 'brak skali długości';
  const peakLabel = samplePeaks.length ? `${samplePeaks.join(', ')} pz` : 'brak skali długości';
  const maximumLabel = maximum === null ? 'brak odczytu' : `${maximum} pz`;
  const description = calibrated
    ? `Modelowy elektroferogram. Markery 35 i 10 380 pz. Piki próbki przy ${peakLabel}. Najwyższy sygnał w przedziale ${rangeLabel} przypada na ${maximumLabel}.`
    : 'Modelowy przebieg względem czasu migracji. Widoczne są dolny marker i szeroki sygnał próbki. Brak górnego markera uniemożliwia wiarygodny odczyt długości.';
  return { calibrated, line, area, window, samplePeaks, maximum, coordinate, rangeLabel, peakLabel, maximumLabel, description };
}
