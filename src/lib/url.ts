/**
 * Construye rutas internas respetando `base` (BASE_PATH). Úsalo SIEMPRE para
 * enlaces internos, así el sitio funciona igual en dominio propio (/) o en
 * https://usuario.github.io/repo/.
 */
const BASE = import.meta.env.BASE_URL.replace(/\/$/, '');

export function url(path = '/'): string {
  if (/^(https?:)?\/\//.test(path) || path.startsWith('#') || path.startsWith('mailto:')) return path;
  const p = path.startsWith('/') ? path : `/${path}`;
  return `${BASE}${p}`;
}

/** Inversa de url(): quita la ruta base a una ruta que ya la lleva (Astro.url, paginate()…) */
export const stripBase = (path: string) => (path.startsWith(`${BASE}/`) ? path.slice(BASE.length) : path);

/** URL absoluta (canonical, Open Graph, JSON-LD, feeds) */
export function absUrl(path: string, site: URL | string | undefined): string {
  return new URL(url(path), site).href;
}

export const postPath = (slug: string) => `/blog/${slug}/`;
export const tagPath = (slug: string) => `/etiquetas/${slug}/`;
export const seriePath = (id: string) => `/series/${id}/`;
