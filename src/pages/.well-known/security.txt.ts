/**
 * security.txt (RFC 9116) generado desde site.config.ts.
 * `Expires` se recalcula en cada build (SECURITY.expiresInDays); como el sitio se
 * reconstruye a diario, nunca caduca mientras el despliegue siga activo.
 */
import type { APIContext } from 'astro';
import { AUTHOR, SECURITY } from '../../site.config';
import { absUrl } from '../../lib/url';

export function GET({ site }: APIContext) {
  const contact = SECURITY.contact || (AUTHOR.email ? `mailto:${AUTHOR.email}` : absUrl(AUTHOR.url, site));
  const expires = new Date(Date.now() + SECURITY.expiresInDays * 86_400_000);
  expires.setUTCHours(0, 0, 0, 0);
  const body = [
    `Contact: ${contact}`,
    `Expires: ${expires.toISOString()}`,
    `Preferred-Languages: ${SECURITY.preferredLanguages}`,
    `Canonical: ${absUrl('/.well-known/security.txt', site)}`,
    '',
  ].join('\n');
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
