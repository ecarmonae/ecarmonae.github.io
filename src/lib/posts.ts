import { getCollection, type CollectionEntry } from 'astro:content';
import { slug } from 'github-slugger';
import { sinTildes } from './text';

export type Post = CollectionEntry<'posts'>;
export type Serie = CollectionEntry<'series'>;

/**
 * Posts con página propia:
 *  - en `astro dev`: todos (incluidos borradores y programados, marcados en la UI)
 *  - en build de producción: sin `draft` y con `pubDate` <= ahora (programados ocultos)
 * El workflow de despliegue reconstruye a diario para publicar los programados.
 * Para listados, feeds y navegación usa getIndexablePosts().
 */
export async function getPublishedPosts(): Promise<Post[]> {
  const all = await getCollection('posts', (p) => import.meta.env.DEV || (!p.data.draft && !isScheduled(p)));
  return all.sort((a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf());
}

export function isScheduled(p: Post): boolean {
  return p.data.pubDate.valueOf() > Date.now();
}

/** Posts que se enlazan desde el sitio: los publicados sin `noindex` */
export async function getIndexablePosts(): Promise<Post[]> {
  return (await getPublishedPosts()).filter((p) => !p.data.noindex);
}

/** Normaliza una etiqueta a slug ASCII: "Teoría de Grafos" -> "teoria-de-grafos" */
export const tagSlug = (tag: string) => slug(sinTildes(tag));

export interface TagInfo {
  slug: string;
  label: string;
  posts: Post[];
}

export async function getTags(): Promise<TagInfo[]> {
  const map = new Map<string, TagInfo>();
  for (const p of await getIndexablePosts()) {
    for (const t of p.data.tags) {
      const slug = tagSlug(t);
      const info = map.get(slug) ?? { slug, label: t, posts: [] };
      info.posts.push(p);
      map.set(slug, info);
    }
  }
  return [...map.values()].sort((a, b) => b.posts.length - a.posts.length || a.label.localeCompare(b.label, 'es'));
}

export interface SerieInfo {
  serie: Serie;
  posts: Post[];
}

export const ESTADO_SERIE: Record<Serie['data']['estado'], string> = { 'en-curso': 'en curso', completa: 'completa', pausada: 'pausada' };

/** Series con algún post enlazable, con sus partes en orden; primero la de la última parte más reciente */
export async function getSeries(): Promise<SerieInfo[]> {
  const posts = await getIndexablePosts();
  const lastDate = (s: SerieInfo) => s.posts.at(-1)!.data.pubDate.valueOf();
  return (await getCollection('series'))
    .map((serie) => ({
      serie,
      posts: posts
        .filter((p) => p.data.series?.id.id === serie.id)
        .sort((a, b) => a.data.series!.orden - b.data.series!.orden),
    }))
    .filter((s) => s.posts.length > 0)
    .sort((a, b) => lastDate(b) - lastDate(a));
}

/** Serie en la que aparece el post (ninguna si es `noindex`) */
export async function getSerieForPost(post: Post): Promise<SerieInfo | undefined> {
  return (await getSeries()).find((s) => s.posts.some((p) => p.id === post.id));
}
