/** Ejecuta `fn` cuando el elemento se acerca al viewport (carga diferida). */
export function whenVisible(el: Element, fn: () => void) {
  if (!('IntersectionObserver' in window)) return fn();
  const io = new IntersectionObserver(
    (entries) => {
      if (entries.some((e) => e.isIntersecting)) {
        io.disconnect();
        fn();
      }
    },
    { rootMargin: '200px' },
  );
  io.observe(el);
}

export function readConfig<T = any>(el: Element): T {
  const s = el.querySelector('script[type="application/json"]');
  return JSON.parse(s?.textContent ?? '{}');
}

export function cssVar(name: string): string {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
}
