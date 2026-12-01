// Browser helpers for widgets.

// Run `init` once, when the element first comes near the viewport.
export function onVisible(el: Element, init: () => void) {
  if (!('IntersectionObserver' in window)) return init();
  let started = false;
  const start = () => {
    if (started) return;
    started = true;
    io.disconnect();
    window.removeEventListener('beforeprint', start);
    init();
  };
  const io = new IntersectionObserver(
    (entries) => {
      if (entries.some((e) => e.isIntersecting)) start();
    },
    { rootMargin: '300px' },
  );
  // Printing also needs widgets further down the chapter, before any scroll.
  window.addEventListener('beforeprint', start);
  io.observe(el);
}

export const fmt = (n: number, digits = 0) =>
  n.toLocaleString('pl-PL', { maximumFractionDigits: digits, minimumFractionDigits: digits });

// Simple seeded random numbers so "Losuj ponownie" is reproducible per click count.
export function rand(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Round axis step: 1, 2 or 5 times a power of ten, at least max/n.
export function niceStep(max: number, n = 4) {
  const raw = Math.max(max, 1e-9) / n;
  const p = 10 ** Math.floor(Math.log10(raw));
  const m = raw / p;
  return (m <= 1 ? 1 : m <= 2 ? 2 : m <= 5 ? 5 : 10) * p;
}

export function gauss(r: () => number) {
  const u = Math.max(1e-9, r());
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * r());
}
