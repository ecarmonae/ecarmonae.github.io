import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { getIndexablePosts } from '../lib/posts';
import { SITE, AUTHOR } from '../site.config';
import { url, absUrl, postPath } from '../lib/url';
import { ICONS, iconAbsUrl } from '../lib/icons';

export async function GET(context: APIContext) {
  const posts = await getIndexablePosts();
  return rss({
    title: SITE.name,
    description: SITE.description,
    site: new URL(url('/'), context.site),
    trailingSlash: true,
    items: posts.slice(0, 50).map((p) => ({
      title: p.data.title,
      description: p.data.description,
      pubDate: p.data.pubDate,
      link: url(postPath(p.id)),
      categories: p.data.tags,
      author: AUTHOR.email ? `${AUTHOR.email} (${AUTHOR.name})` : undefined,
    })),
    customData:
      `<language>es-ES</language><copyright>${SITE.license.name}</copyright>` +
      `<image><url>${iconAbsUrl(ICONS.png512.file, context.site)}</url><title>${SITE.name}</title><link>${absUrl('/', context.site)}</link></image>`,
  });
}
