/** Manifest web generado desde site.config.ts y lib/icons.ts (nombre, color e iconos en un solo sitio). */
import { SITE, THEME_COLOR } from '../site.config';
import { url } from '../lib/url';
import { ICONS, iconUrl } from '../lib/icons';

export function GET() {
  const manifest = {
    name: SITE.name,
    short_name: SITE.name,
    lang: SITE.lang,
    start_url: url('/'),
    display: 'browser',
    background_color: '#ffffff',
    theme_color: THEME_COLOR,
    icons: [ICONS.png192, ICONS.png512, ICONS.apple].map((i) => ({ src: iconUrl(i.file), type: 'image/png', sizes: i.sizes })),
  };
  return new Response(JSON.stringify(manifest, null, 2), { headers: { 'Content-Type': 'application/manifest+json' } });
}
