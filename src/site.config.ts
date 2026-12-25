/**
 * Configuración central del sitio: ÚNICA fuente de verdad. Todo lo demás se
 * genera a partir de aquí (SEO, JSON-LD, feeds, manifest, CNAME, humans.txt,
 * security.txt, colores, páginas legales y avisos de copyright de LICENSE).
 * Sustituye los valores marcados con TODO. Ver docs/ARQUITECTURA.md §Configuración.
 *
 * Este archivo lo leen también astro.config.mjs y los scripts de Node: usa solo
 * valores literales (nada de imports).
 */
export const SITE = {
  /** TODO: nombre del sitio */
  name: 'Más Allá',
  /** TODO: lema / descripción por defecto (máx. 160 caracteres) */
  description: 'Blog personal sin afiliación.',
  /**
   * URL pública, sin barra final. De aquí salen las URL canónicas, el sitemap,
   * los feeds y `CNAME` (solo si no es un dominio *.github.io).
   * La variable SITE_URL del entorno (p. ej. la del repositorio en GitHub) la sustituye si existe.
   */
  url: 'https://ecarmonae.github.io',
  /** Ruta base: '/' con dominio propio; '/nombre-repo/' en https://usuario.github.io/nombre-repo/. La sustituye BASE_PATH. */
  basePath: '/',
  /** Idioma y región */
  lang: 'es',
  locale: 'es_ES',
  timezone: 'Europe/Madrid',
  /** Posts por página en los listados */
  pageSize: 10,
  /** Color de acento (enlaces, foco, barra del navegador, manifest, imágenes OG). `dark` se usa en modo oscuro. */
  accent: { light: '#1b365d', dark: '#a9bde0' },
  /** Licencia del contenido */
  license: {
    name: 'CC BY-NC-SA 4.0',
    url: 'https://creativecommons.org/licenses/by-nc-sa/4.0/deed.es',
  },
  /** Año de inicio, para el copyright de LICENSE y LICENSE-CONTENT */
  since: 2026,
} as const;

/** Color del tema del navegador y del manifest (alias del acento claro) */
export const THEME_COLOR = SITE.accent.light;

export const AUTHOR = {
  /** TODO: datos del autor (blog de un solo autor) */
  name: 'Eduardo Carmona',
  url: '/acerca/',
  /** Para humans.txt */
  location: 'España',
  /** Perfiles para schema.org `sameAs` y rel="me" */
  sameAs: [
    // 'https://github.com/ecarmonae',
    // 'https://www.linkedin.com/in/carcared',
  ] as string[],
  jobTitle: 'Estudiante',
  /**
   * Email público de contacto (opcional). Se usa en el RSS, en el aviso legal y en
   * security.txt. Si está vacío, el contacto es la página «Acerca».
   */
  email: 'educargar2@alum.us.es',
};

/** security.txt (RFC 9116): `Expires` se calcula en cada build, a este número de días. */
export const SECURITY = {
  /** Contacto específico para avisos de seguridad; si está vacío se usa AUTHOR.email o «Acerca». */
  contact: '',
  expiresInDays: 300,
  preferredLanguages: 'es, en',
};

export const ANALYTICS = {
  /**
   * Cloudflare Web Analytics. El token se lee de la variable de entorno
   * PUBLIC_CF_BEACON_TOKEN en el build (variable del repo en GitHub).
   */
  cfBeaconToken: import.meta.env?.PUBLIC_CF_BEACON_TOKEN ?? '',
};

/**
 * Enlaces de la barra lateral (las series se añaden debajo automáticamente).
 * Etiquetas y Archivo no están aquí a propósito: se llega a ellos desde los
 * artículos y desde «Artículos», para no repetir accesos a la misma lista.
 */
export const NAV = [
  { href: '/', label: 'Inicio' },
  { href: '/blog/', label: 'Artículos' },
  { href: '/acerca/', label: 'Acerca' },
] as const;
