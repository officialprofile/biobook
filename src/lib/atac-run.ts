// Agilent run heja_pelm_120815. Raw channels, no smoothing or subtraction.
export type Region = {
  name: string; lower: number; upper: number; page: number;
  area: number; percent: number; mean: number; cv: number; mass: number; molar: number;
};
type Anchor = { time: number; bp: number };
type Run = ReturnType<typeof readRun>;
type Point = { time: number; aligned: number; signal: number };
export const modes = ['Czas migracji', 'Po wyrównaniu', 'Zbliżenie 150–250 pz', 'Drabinka DNA'] as const;
export const frame = { left: 42, right: 488, top: 16, bottom: 225 };
export const numberPL = (n: number, precision = 0) =>
  n.toLocaleString('pl-PL', { minimumFractionDigits: precision, maximumFractionDigits: precision });

export function readRegions(csv: string): Region[] {
  return csv.trim().split(/\r?\n/).slice(1).map(row => {
    const [name, ...values] = row.split(',');
    const [lower, upper, page, from, to, area, percent, mean, cv, mass, molar] = values.map(Number);
    if (from !== 200 || to !== 1000 || upper <= lower || !molar) throw Error('Region ' + name);
    return { name, lower, upper, page, area, percent, mean, cv, mass, molar };
  });
}

export function readRun(csv: string, regions: Region[]) {
  const [header, ...lines] = csv.trim().split(/\r?\n/);
  const names = ['ladder', ...regions.map(r => r.name)];
  if (header !== ['time_s', 'ladder_bp', ...names].join(',') || lines.length !== 3000)
    throw Error('Niekompletny plik pomiaru');
  const ladder: Anchor[] = [];
  const signals = names.map(() => [] as number[]);
  lines.forEach((line, i) => {
    const [time, bp, ...values] = line.split(',').map(Number);
    if (time !== i / 20 || values.length !== names.length || !values.every(Number.isFinite))
      throw Error('Wiersz ' + (i + 2));
    if (bp) ladder.push({ time, bp });
    values.forEach((v, j) => signals[j].push(v));
  });
  if (ladder.length !== 15 || ladder[0].bp !== 35 || ladder[14].bp !== 10380)
    throw Error('Niekompletna drabinka');
  return { regions, signals, ladder };
}

// Each interval on the ladder has its own slope. Never extrapolate beyond the markers.
function between(points: Anchor[], key: keyof Anchor, value: number) {
  const i = points.findIndex(p => p[key] >= value);
  if (i < 0 || value < points[0][key]) throw RangeError('Poza markerami');
  const a = points[Math.max(1, i) - 1], b = points[Math.max(1, i)];
  const other = key === 'time' ? 'bp' : 'time';
  return a[other] + (b[other] - a[other]) * (value - a[key]) / (b[key] - a[key]);
}

function alignedTime(run: Run, r: Region, t: number) {
  const start = run.ladder[0].time, end = run.ladder[14].time;
  return start + (t - r.lower) / (r.upper - r.lower) * (end - start);
}

export function sampleTrace(run: Run, index: number) {
  const region = run.regions[index];
  const points: Point[] = [];
  const start = between(run.ladder, 'bp', 150);
  const end = between(run.ladder, 'bp', 250);
  let peak: Point | undefined;
  // 35–125 s of the original 0–149.95 s acquisition, with all measured points.
  for (let i = 700; i <= 2500; i++) {
    const time = i / 20, aligned = alignedTime(run, region, time);
    const point = { time, aligned, signal: run.signals[index + 1][i] };
    points.push(point);
    if (aligned >= start && aligned <= end && (!peak || point.signal > peak.signal)) peak = point;
  }
  if (!peak) throw Error('Brak pasma 150–250 pz');
  return { region, points, peak, size: between(run.ladder, 'time', peak.aligned) };
}

export function tracePlot(run: Run, a: number, b: number, mode: number) {
  const { left, right, top, bottom } = frame;
  const ladder = mode === 3, zoom = mode === 2, calibrated = mode === 1 || zoom;
  const bpTime = (bp: number) => between(run.ladder, 'bp', bp);
  const ticks = zoom ? [150, 175, 200, 225, 250] : calibrated
    ? [35, 100, 200, 300, 400, 600, 1000, 10380] : [35, 50, 65, 80, 95, 110, 125];
  const position = (tick: number) => calibrated ? bpTime(tick) : tick;
  const start = position(ticks[0]), end = position(ticks[ticks.length - 1]);
  const x = (t: number) => left + (t - start) / (end - start) * (right - left);
  const y = (v: number) => bottom - (v - 100) / 300 * (bottom - top);
  const samples = [sampleTrace(run, a), sampleTrace(run, b)];
  const coord = (p: Point) => calibrated ? p.aligned : p.time;
  const visible = (p: Point) => coord(p) >= start && coord(p) <= end;
  const series = ladder ? [samples[0].points.map((p, i) => ({...p, signal: run.signals[0][700+i]}))]
    : samples.map(s => s.points.filter(visible));
  const paths = series.map(trace => trace.map(p => x(coord(p)).toFixed(2) + ',' + y(p.signal).toFixed(2)).join(' '));
  const markers = ladder ? run.ladder.map(({time}) => ({ x: x(time), y: y(run.signals[0][Math.round(time * 20)]) }))
    : samples.map(s => ({ x: x(coord(s.peak)), y: y(s.peak.signal) }));
  return {
    samples, paths, markers, ladder,
    ticks: ticks.map(tick => ({ x: x(position(tick)), label: numberPL(tick) })),
    region: calibrated ? { x: x(bpTime(200)), width: x(bpTime(zoom ? 250 : 1000)) - x(bpTime(200)) } : null,
    xlabel: calibrated ? 'długość [pz] według drabinki' : 'czas od początku pomiaru w dołku [s]',
    description: ladder ? 'Drabinka DNA. Zaznaczono 15 wzorców od 35 do 10 380 pz.'
      : modes[mode] + '. Maksima w paśmie 150–250 pz. ' +
        samples.map(s => s.region.name + ' ' + numberPL(s.peak.time, 2) + ' s, około ' + numberPL(s.size) + ' pz').join('. '),
  };
}
