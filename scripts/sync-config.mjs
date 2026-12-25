/**
 * Lleva a los archivos que no pueden leer la configuración en tiempo de build los
 * datos de src/site.config.ts. Hoy: la línea de copyright de LICENSE y LICENSE-CONTENT.
 * Se ejecuta solo antes de `npm run dev` y `npm run build`; también con `npm run sync-config`.
 * Necesita Node ≥ 22.18 (lee el .ts con la eliminación de tipos nativa).
 */
import fs from 'node:fs';
import { SITE, AUTHOR } from '../src/site.config.ts';

const year = new Date().getFullYear();
const years = SITE.since && SITE.since < year ? `${SITE.since}-${year}` : String(year);
const line = `Copyright (c) ${years} ${AUTHOR.name}`;

for (const file of ['LICENSE', 'LICENSE-CONTENT']) {
  const before = fs.readFileSync(file, 'utf8');
  const after = before.replace(/^Copyright \(c\) .*$/m, line);
  if (after !== before) {
    fs.writeFileSync(file, after);
    console.log(`${file}: ${line}`);
  }
}
