/** JSON Feed 1.1 — https://www.jsonfeed.org/version/1.1/ */
import type { APIContext } from 'astro';
import { getIndexablePosts } from '../lib/posts';
import { SITE, AUTHOR } from '../site.config';
import { absUrl, postPath } from '../lib/url';
import { ICONS, iconAbsUrl } from '../lib/icons';

export async function GET({ site }: APIContext) {
  const posts = await getIndexablePosts();
  const feed = {
    version: 'https://jsonfeed.org/version/1.1',
    title: SITE.name,
    description: SITE.description,
    home_page_url: absUrl('/', site),
    feed_url: absUrl('/feed.json', site),
    language: SITE.lang,
    icon: iconAbsUrl(ICONS.png512.file, site),
    favicon: iconAbsUrl(ICONS.png32.file, site),
    authors: [{ name: AUTHOR.name, url: absUrl(AUTHOR.url, site) }],
    items: posts.slice(0, 50).map((p) => ({
      id: absUrl(postPath(p.id), site),
      url: absUrl(postPath(p.id), site),
      title: p.data.title,
      summary: p.data.description,
      content_text: p.data.description,
      date_published: p.data.pubDate.toISOString(),
      date_modified: (p.data.updatedDate ?? p.data.pubDate).toISOString(),
      tags: p.data.tags,
      image: absUrl(`/og/${p.id}.png`, site),
    })),
  };
  return new Response(JSON.stringify(feed, null, 2), { headers: { 'Content-Type': 'application/feed+json; charset=utf-8' } });
}
