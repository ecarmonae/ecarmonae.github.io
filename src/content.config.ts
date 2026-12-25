/**
 * Esquema de contenido. Si un post no cumple el esquema, el build FALLA
 * con un mensaje que indica el archivo y el campo. Ver SOP-01.
 */
import { defineCollection, reference } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { SLUG_RE } from './lib/text';

/** Slugs que chocarían con otras rutas (`default`: /og/default.png) */
const RESERVED = new Set(['default', 'page', 'feed', 'rss', 'index']);

const slugField = z
  .string()
  .regex(SLUG_RE, 'El slug debe ser kebab-case ASCII: minúsculas, números y guiones (sin tildes, ñ ni espacios).')
  .max(80, 'Slug demasiado largo (máx. 80). Usa 3–6 palabras clave.')
  .refine((s) => !RESERVED.has(s) && !/^\d+$/.test(s), 'Slug reservado o solo numérico.');

/** Detecta slugs duplicados entre archivos distintos y aborta. */
const seenSlugs = new Map<string, string>();
function slugId({ entry, data }: { entry: string; data: Record<string, unknown> }): string {
  const slug = String(data.slug ?? '');
  if (!slug) throw new Error(`[posts] Falta el campo obligatorio "slug" en ${entry}`);
  const prev = seenSlugs.get(slug);
  if (prev && prev !== entry) {
    throw new Error(`[posts] Slug duplicado "${slug}" en ${entry} y ${prev}. Cada slug debe ser único.`);
  }
  seenSlugs.set(slug, entry);
  return slug;
}

const posts = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/posts', generateId: slugId }),
  schema: ({ image }) =>
    z
      .object({
        slug: slugField,
        title: z.string().min(5).max(110),
        description: z
          .string()
          .min(50, 'La descripción debe tener al menos 50 caracteres (se usa en buscadores).')
          .max(160, 'La descripción no debe superar 160 caracteres.'),
        pubDate: z.coerce.date(),
        updatedDate: z.coerce.date().optional(),
        tags: z.array(z.string().min(2)).max(8).default([]),
        series: z
          .object({
            id: reference('series'),
            orden: z.number().int().positive(),
          })
          .optional(),
        draft: z.boolean().default(false),
        cover: image().optional(),
        coverAlt: z.string().optional(),
        canonical: z.url().optional(),
        noindex: z.boolean().default(false),
        tipo: z.enum(['post', 'especial']).default('post'),
        /** Archivo .bib en src/content/bibliografia/ (activa las citas [@clave]) */
        bibliography: z.string().optional(),
        /** Muestra índice de contenidos (por defecto si hay ≥ 3 encabezados) */
        toc: z.boolean().optional(),
      })
      .refine((d) => !d.cover || !!d.coverAlt, {
        message: 'Si hay `cover`, `coverAlt` es obligatorio (accesibilidad).',
        path: ['coverAlt'],
      })
      .refine((d) => !d.updatedDate || d.updatedDate >= d.pubDate, {
        message: '`updatedDate` no puede ser anterior a `pubDate`.',
        path: ['updatedDate'],
      }),
});

const series = defineCollection({
  loader: glob({ pattern: '**/*.{yaml,yml}', base: './src/content/series' }),
  schema: z.object({
    titulo: z.string(),
    descripcion: z.string().max(200),
    estado: z.enum(['en-curso', 'completa', 'pausada']).default('en-curso'),
  }),
});

const paginas = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/paginas' }),
  schema: z.object({
    title: z.string(),
    description: z.string().max(160),
    updatedDate: z.coerce.date().optional(),
    noindex: z.boolean().default(false),
  }),
});

export const collections = { posts, series, paginas };
