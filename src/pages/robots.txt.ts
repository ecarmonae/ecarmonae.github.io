import type { APIContext } from 'astro';
import { absUrl } from '../lib/url';

export function GET({ site }: APIContext) {
  const body = [
    'User-agent: *',
    'Allow: /',
    'Disallow: /buscar/',
    '',
    `Sitemap: ${absUrl('/sitemap-index.xml', site)}`,
    '',
  ].join('\n');
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
