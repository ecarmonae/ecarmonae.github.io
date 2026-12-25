/** Utilidades de texto sin dependencias: las comparten el build, el navegador y los scripts de Node. */

/** kebab-case ASCII: minúsculas, números y guiones. Sin tildes ni ñ. */
export const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export const sinTildes = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '');

/** Texto comparable en búsquedas: sin tildes ni mayúsculas */
export const normalizar = (s: string) => sinTildes(s).toLowerCase();

export const escapeHtml = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** JSON para incrustar en <script>: un «</script>» en los datos no cierra la etiqueta */
export const jsonForScript = (data: unknown) => JSON.stringify(data).replace(/</g, '\\u003c');

const escapeRegExp = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** «Serie (II): Título» → «Título»: el nombre de la serie ya está en el grupo. */
export const partTitle = (title: string, serie: string) =>
  title.replace(new RegExp(`^${escapeRegExp(serie)}\\s*(\\([^)]*\\))?\\s*:\\s*`, 'i'), '').replace(/^./, (c) => c.toUpperCase());
