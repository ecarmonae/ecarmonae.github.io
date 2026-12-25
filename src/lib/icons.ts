/**
 * ÚNICA fuente de los iconos del sitio. La imagen original es `src/assets/icono.png`;
 * `npm run iconos` genera los archivos de `public/` a partir de ella.
 *
 * Todas las referencias (cabecera HTML, manifest, RSS, JSON Feed) usan `iconUrl()`,
 * que añade `?v=<hash de la imagen fuente>`. Así, al cambiar el icono, la URL cambia
 * y los navegadores no siguen mostrando el antiguo desde su caché.
 */
import fs from 'node:fs';
import crypto from 'node:crypto';
import { url, absUrl } from './url';

export const ICON_SOURCE = 'src/assets/icono.png';

const version = crypto.createHash('sha1').update(fs.readFileSync(ICON_SOURCE)).digest('hex').slice(0, 8);

/** Archivos generados por scripts/iconos.mjs */
export const ICONS = {
  ico: { file: '/favicon.ico', sizes: '16x16 32x32 48x48' },
  png32: { file: '/favicon-32.png', sizes: '32x32' },
  png192: { file: '/icon-192.png', sizes: '192x192' },
  png512: { file: '/icon-512.png', sizes: '512x512' },
  apple: { file: '/apple-touch-icon.png', sizes: '180x180' },
} as const;

export const iconUrl = (file: string) => url(`${file}?v=${version}`);
export const iconAbsUrl = (file: string, site: URL | string | undefined) => `${absUrl(file, site)}?v=${version}`;
