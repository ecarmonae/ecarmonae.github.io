/**
 * Copia KaTeX (CSS + fuentes) a public/vendor/katex para cargarlo solo en páginas con matemáticas.
 * Usa la copia de KaTeX de la que depende rehype-katex: el CSS y el HTML deben ser de la misma versión.
 */
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.resolve('rehype-katex'));
const src = path.dirname(require.resolve('katex/dist/katex.min.css'));
const dst = 'public/vendor/katex';

fs.rmSync(dst, { recursive: true, force: true });
fs.cpSync(`${src}/fonts`, `${dst}/fonts`, { recursive: true, filter: (f) => !/\.(woff|ttf)$/.test(f) });
// Solo woff2: eliminamos referencias a woff/ttf para no generar 404
const css = fs.readFileSync(`${src}/katex.min.css`, 'utf8').replace(/,url\([^)]*\.(woff|ttf)\) format\("(woff|truetype)"\)/g, '');
fs.writeFileSync(`${dst}/katex.min.css`, css);
