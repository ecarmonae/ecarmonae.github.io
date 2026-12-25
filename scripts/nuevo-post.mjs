#!/usr/bin/env node
/**
 * Crea un post nuevo con frontmatter válido.
 *   npm run nuevo-post -- "Título del artículo"
 *   npm run nuevo-post -- "Título" --mdx --slug=mi-slug --serie=mi-serie --orden=4
 * El post se crea como borrador (draft: true). Ver docs/sops/SOP-01-crear-post.md
 */
import fs from 'node:fs';
import path from 'node:path';
import { SLUG_RE, normalizar } from '../src/lib/text.ts';
import { scanPosts } from './lib/scan-posts.mjs';

const args = process.argv.slice(2);
const flags = Object.fromEntries(args.filter((a) => a.startsWith('--')).map((a) => { const [k, v] = a.slice(2).split('='); return [k, v ?? true]; }));
const title = args.filter((a) => !a.startsWith('--')).join(' ').trim();
if (!title) {
  console.error('Uso: npm run nuevo-post -- "Título del artículo" [--mdx] [--slug=...] [--serie=id --orden=N]');
  process.exit(1);
}
const STOP = new Set(['el', 'la', 'los', 'las', 'un', 'una', 'unos', 'unas', 'de', 'del', 'y', 'o', 'a', 'en', 'con', 'por', 'para', 'que', 'como', 'al', 'lo', 'se', 'su', 'sus', 'tu', 'tus', 'mi', 'mis']);
const auto = normalizar(title)
  .replace(/[^a-z0-9\s-]/g, ' ')
  .split(/\s+/).filter((w) => w && !STOP.has(w)).slice(0, 6).join('-');
const slug = typeof flags.slug === 'string' ? flags.slug : auto;
if (!SLUG_RE.test(slug)) { console.error(`Slug inválido: ${slug}`); process.exit(1); }

const ext = flags.mdx ? 'mdx' : 'md';
const dir = flags.serie ? path.join('src/content/posts', String(flags.serie)) : 'src/content/posts';
fs.mkdirSync(dir, { recursive: true });
const file = path.join(dir, `${slug}.${ext}`);
if (fs.existsSync(file)) { console.error(`Ya existe: ${file}`); process.exit(1); }
if (scanPosts().some((p) => p.slug === slug)) { console.error(`El slug "${slug}" ya está en uso. Usa --slug=otro-slug`); process.exit(1); }

const now = new Date();
const date = new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
const serie = flags.serie ? `series:\n  id: ${flags.serie}\n  orden: ${flags.orden ?? 1}\n` : '';
fs.writeFileSync(
  file,
  `---
slug: ${slug}
title: ${JSON.stringify(title)}
description: "TODO: resumen de 50–160 caracteres con las palabras clave principales."
pubDate: ${date}
tags: []
${serie}draft: true
---

Escribe aquí la introducción.

## Primera sección
`,
);
console.log(`Creado ${file}\nURL: /blog/${slug}/\nRecuerda: completar description y tags, y quitar draft: true para publicar.`);
