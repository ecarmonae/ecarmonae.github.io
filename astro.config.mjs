// @ts-check
import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import { unified } from '@astrojs/markdown-remark';
import sitemap from '@astrojs/sitemap';
import expressiveCode from 'astro-expressive-code';
import pagefind from 'astro-pagefind';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import rehypeCitation from 'rehype-citation';
import rehypeCallouts from 'rehype-callouts';
import remarkChartFences from './src/lib/remark/fences.ts';
import remarkReadingTime from './src/lib/remark/reading-time.ts';
import remarkConfigVars from './src/lib/remark/config-vars.ts';
import rehypeTableWrap from './src/lib/rehype/table-wrap.ts';
import { scanPosts } from './scripts/lib/scan-posts.mjs';
import { SITE } from './src/site.config.ts';
import fs from 'node:fs';

/**
 * URL pública y ruta base: salen de SITE.url y SITE.basePath (src/site.config.ts).
 * Las variables de entorno SITE_URL y BASE_PATH, si existen (p. ej. como variables
 * del repositorio en GitHub), las sustituyen. Ver docs/sops/SOP-07-dominio-cloudflare.md
 */
const SITE_URL = (process.env.SITE_URL || SITE.url).replace(/\/$/, '');
const BASE_PATH = process.env.BASE_PATH || SITE.basePath;

/**
 * Escribe dist/CNAME a partir de SITE_URL, salvo en *.github.io (ahí no hace falta)
 * o si el sitio vive en una subruta (BASE_PATH ≠ '/').
 */
/** @type {import('astro').AstroIntegration} */
const cname = {
  name: 'cname-desde-config',
  hooks: {
    'astro:build:done': ({ dir }) => {
      const host = new URL(SITE_URL).hostname;
      if (host.endsWith('.github.io') || BASE_PATH !== '/' || host === 'example.com') return;
      fs.writeFileSync(new URL('CNAME', dir), host + '\n');
    },
  },
};

const posts = scanPosts();
const noindexPaths = new Set(posts.filter((p) => p.noindex).map((p) => `/blog/${p.slug}/`));
const lastmodByPath = new Map(posts.map((p) => [`/blog/${p.slug}/`, p.lastmod]));
/** Ruta de una URL del sitio sin la ruta base
 * @param {string} u */
const pathOf = (u) => new URL(u).pathname.replace(BASE_PATH.replace(/\/$/, ''), '') || '/';
/** Páginas que no deben aparecer en el sitemap */
const EXCLUDE = ['/buscar/', '/404/'];

export default defineConfig({
  site: SITE_URL,
  base: BASE_PATH,
  trailingSlash: 'always',
  build: { format: 'directory' },
  prefetch: { prefetchAll: false, defaultStrategy: 'hover' },
  integrations: [
    expressiveCode({
      themes: ['github-light', 'github-dark'],
      useDarkModeMediaQuery: true,
      themeCssSelector: (theme) => `[data-theme='${theme.type}']`,
      styleOverrides: {
        codeFontFamily: "'Noto Sans Mono Variable', ui-monospace, monospace",
        uiFontFamily: "'Noto Sans Variable', system-ui, sans-serif",
        borderRadius: '2px',
      },
      defaultProps: { wrap: false },
    }),
    mdx(),
    sitemap({
      filter: (page) => {
        const p = pathOf(page);
        return !noindexPaths.has(p) && !EXCLUDE.some((e) => p.startsWith(e));
      },
      serialize(item) {
        return { ...item, lastmod: lastmodByPath.get(pathOf(item.url)) };
      },
    }),
    pagefind(),
    cname,
  ],
  markdown: {
    // Pipeline remark/rehype (unified). MDX lo hereda.
    processor: unified({
    remarkPlugins: [remarkMath, remarkChartFences, remarkReadingTime, [remarkConfigVars, { base: BASE_PATH }]],
    rehypePlugins: [
      [rehypeKatex, { strict: 'ignore' }],
      [
        rehypeCitation,
        {
          path: './src/content/bibliografia',
          csl: 'apa',
          lang: './csl/locales-es-ES.xml',
          linkCitations: true,
        },
      ],
      [
        rehypeCallouts,
        {
          theme: 'github',
          callouts: {
            note: { title: 'Nota' },
            tip: { title: 'Consejo' },
            important: { title: 'Importante' },
            warning: { title: 'Atención' },
            caution: { title: 'Precaución' },
          },
        },
      ],
      rehypeTableWrap,
    ],
    remarkRehype: {
      footnoteLabel: 'Notas',
      footnoteBackLabel: 'Volver al texto',
    },
    }),
  },
  vite: {
    ssr: {
      // Paquetes con WASM / binarios nativos: no empaquetar
      external: ['@hpcc-js/wasm-graphviz', '@resvg/resvg-js'],
    },
  },
});
