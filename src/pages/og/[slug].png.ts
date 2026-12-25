/** Imagen Open Graph 1200×630 por post (y /og/default.png), generada en build. */
import type { APIContext } from 'astro';
import { getPublishedPosts } from '../../lib/posts';
import { formatDate } from '../../lib/dates';
import { renderOg } from '../../lib/og';
import { SITE } from '../../site.config';

export async function getStaticPaths() {
  const posts = await getPublishedPosts();
  return [
    { params: { slug: 'default' }, props: { title: SITE.name, subtitle: SITE.description } },
    ...posts.map((p) => ({ params: { slug: p.id }, props: { title: p.data.title, subtitle: formatDate(p.data.pubDate) } })),
  ];
}

export async function GET({ props }: APIContext) {
  const png = await renderOg(props.title as string, props.subtitle as string);
  return new Response(new Uint8Array(png), { headers: { 'Content-Type': 'image/png' } });
}
