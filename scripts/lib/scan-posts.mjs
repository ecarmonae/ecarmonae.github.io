/**
 * Frontmatter de los posts para lo que se ejecuta antes de la capa de contenido:
 * el sitemap (astro.config.mjs) y `npm run nuevo-post`.
 * No sustituye a la validación Zod de src/content.config.ts.
 */
import fs from 'node:fs';
import path from 'node:path';
import { parseFrontmatter } from '@astrojs/markdown-remark';

const POSTS_DIR = 'src/content/posts';

/** Fecha ISO, o `undefined` si falta o no es válida (Zod dará el error con el archivo y el campo) */
function isoDate(value) {
  const d = new Date(value ?? NaN);
  return isNaN(d.valueOf()) ? undefined : d.toISOString();
}

export function scanPosts() {
  if (!fs.existsSync(POSTS_DIR)) return [];
  return fs
    .readdirSync(POSTS_DIR, { recursive: true, encoding: 'utf8' })
    .filter((f) => /\.mdx?$/.test(f))
    .map((f) => {
      const { frontmatter: fm } = parseFrontmatter(fs.readFileSync(path.join(POSTS_DIR, f), 'utf8'));
      return { slug: fm.slug, noindex: fm.noindex === true, lastmod: isoDate(fm.updatedDate ?? fm.pubDate) };
    });
}
