/** llms.txt — resumen legible por máquinas/LLM (https://llmstxt.org) */
import type { APIContext } from 'astro';
import { getIndexablePosts, getSeries } from '../lib/posts';
import { SITE, AUTHOR } from '../site.config';
import { absUrl, postPath, seriePath } from '../lib/url';

export async function GET({ site }: APIContext) {
  const posts = await getIndexablePosts();
  const series = await getSeries();
  const lines = [
    `# ${SITE.name}`,
    '',
    `> ${SITE.description}`,
    '',
    `Autor: ${AUTHOR.name}. Idioma: español. Licencia del contenido: ${SITE.license.name} (${SITE.license.url}).`,
    '',
    '## Artículos',
    '',
    ...posts.map((p) => `- [${p.data.title}](${absUrl(postPath(p.id), site)}): ${p.data.description}`),
    '',
    ...(series.length ? ['## Series', '', ...series.map((s) => `- [${s.serie.data.titulo}](${absUrl(seriePath(s.serie.id), site)}): ${s.serie.data.descripcion}`), ''] : []),
    '## Opcional',
    '',
    `- [RSS](${absUrl('/rss.xml', site)})`,
    `- [JSON Feed](${absUrl('/feed.json', site)})`,
    `- [Sitemap](${absUrl('/sitemap-index.xml', site)})`,
    '',
  ];
  return new Response(lines.join('\n'), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
