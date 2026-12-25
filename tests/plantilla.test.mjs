/**
 * Prueba de extremo a extremo de la plantilla: `npm test`.
 *
 * Compila una copia del proyecto (en .prueba/) con los posts de tests/contenido/ y una
 * ruta base distinta de «/», y comprueba el HTML generado. Después abre cada página en
 * Chrome sin interfaz y mide, en varios tamaños de pantalla, que nada desborda.
 * Usa el Chrome instalado; para otro navegador Chromium: CHROME_PATH=/ruta npm test
 */
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { after, before, test } from 'node:test';
import { parseHTML } from 'linkedom';
import { chromium } from 'playwright-core';

const ROOT = path.resolve(import.meta.dirname, '..');
const TMP = path.join(ROOT, '.prueba');
const DIST = path.join(TMP, 'dist');
const BASE = '/repo/';
const POST = 'blog/completo/index.html';

/** [ancho, alto]: móviles, móvil apaisado, tabletas, portátil, escritorio y panorámica (y los límites de los @media) */
const SCREENS = [[320, 568], [390, 844], [844, 390], [768, 1024], [959, 800], [960, 800], [1024, 768], [1279, 800], [1280, 800], [1920, 1080], [2560, 1440]];

const read = (file) => fs.readFileSync(path.join(DIST, file), 'utf8');
let pages; // { ruta: document }

before(() => {
  fs.rmSync(TMP, { recursive: true, force: true });
  fs.mkdirSync(TMP);
  for (const f of ['src', 'public', 'scripts', 'astro.config.mjs', 'package.json', 'tsconfig.json', 'LICENSE', 'LICENSE-CONTENT']) {
    fs.cpSync(path.join(ROOT, f), path.join(TMP, f), { recursive: true });
  }
  fs.symlinkSync(path.join(ROOT, 'node_modules'), path.join(TMP, 'node_modules'), 'junction');
  for (const dir of ['posts', 'series']) fs.rmSync(path.join(TMP, 'src/content', dir), { recursive: true });
  fs.cpSync(path.join(ROOT, 'tests/contenido'), path.join(TMP, 'src/content'), { recursive: true });
  // Suficientes posts para que haya paginación
  for (let i = 1; i <= 25; i++) {
    const meta = { slug: `relleno-${i}`, title: `Artículo de relleno ${i}`, description: 'Post generado por la prueba para que los listados tengan varias páginas.', pubDate: '2026-01-01', tags: ['Relleno'] };
    fs.writeFileSync(path.join(TMP, `src/content/posts/relleno-${i}.md`), `---\n${JSON.stringify(meta)}\n---\nTexto.\n`);
  }
  const env = { ...process.env, SITE_URL: 'https://usuario.github.io', BASE_PATH: BASE };
  execFileSync('npm', ['run', 'build'], { cwd: TMP, env, stdio: ['ignore', 'ignore', 'inherit'], shell: process.platform === 'win32' });
  const files = fs.readdirSync(DIST, { recursive: true, encoding: 'utf8' }).filter((f) => f.endsWith('.html') && !f.startsWith('pagefind'));
  pages = Object.fromEntries(files.map((f) => [f.replaceAll(path.sep, '/'), parseHTML(read(f)).document]));
});

after(() => fs.rmSync(TMP, { recursive: true, force: true }));

test('los enlaces y recursos internos existen y llevan la ruta base una sola vez', () => {
  const origin = 'https://usuario.github.io';
  for (const [file, doc] of Object.entries(pages)) {
    assert.ok(!read(file).includes(`${BASE}repo/`), `ruta base duplicada en ${file}`);
    const refs = [...doc.querySelectorAll('[href], [src]')].map((el) => el.getAttribute('href') ?? el.getAttribute('src'));
    const image = doc.querySelector('meta[property="og:image"]').getAttribute('content');
    for (const ref of [...refs, image]) {
      const target = new URL(ref, `${origin}${BASE}${file}`);
      // La 404 no tiene URL propia: su canónica (/404/) no es un archivo
      if (target.origin !== origin || target.pathname === `${BASE}404/`) continue;
      assert.ok(target.pathname.startsWith(BASE), `${file}: ${ref} no lleva la ruta base`);
      const rel = decodeURIComponent(target.pathname.slice(BASE.length));
      assert.ok(fs.existsSync(path.join(DIST, rel.endsWith('/') || !rel ? `${rel}index.html` : rel)), `${file}: no existe ${ref}`);
    }
  }
});

test('el JSON-LD de todas las páginas es válido', () => {
  for (const [file, doc] of Object.entries(pages)) {
    for (const s of doc.querySelectorAll('script[type="application/ld+json"]')) {
      assert.doesNotThrow(() => JSON.parse(s.textContent), file);
      for (const [u] of s.textContent.matchAll(/https:\/\/usuario\.github\.io[^"]*/g)) assert.ok(u.includes(BASE), `${file}: ${u}`);
    }
  }
});

test('un post noindex se publica, pero no se enlaza ni entra en el sitemap', () => {
  assert.ok(pages['blog/post-oculto/index.html']);
  const others = Object.keys(pages).filter((f) => f !== 'blog/post-oculto/index.html');
  for (const f of [...others, 'sitemap-0.xml', 'rss.xml', 'feed.json', 'llms.txt']) assert.ok(!read(f).includes('post-oculto'), f);
  assert.match(read('sitemap-0.xml'), /completo\/<\/loc><lastmod>2026-01-12/);
});

test('el Markdown se transforma por completo', () => {
  const html = read(POST);
  const doc = pages[POST];
  for (const t of doc.querySelectorAll('.prose table')) assert.ok(t.closest('.table-wrap'), 'tabla sin .table-wrap');
  for (const kind of ['vega-lite', 'graphviz', 'plot', 'chartjs', 'cytoscape']) assert.ok(doc.querySelector(`.chart--${kind}`), kind);
  assert.ok(doc.querySelector('.callout') && doc.querySelector('.csl-entry') && doc.querySelector('.footnotes'));
  assert.ok(!read('blog/post-oculto/index.html').includes('{{'), 'marcador sin sustituir');
  // El CSS de KaTeX debe ser de la versión que genera el HTML
  const css = read('vendor/katex/katex.min.css');
  for (const name of ['strut', 'sizing', 'mfrac']) {
    // Según la versión, las clases llevan o no el prefijo «katex-»
    const used = new RegExp(`class="(?:[^"]* )?((?:katex-)?${name})[ "]`).exec(html)?.[1];
    assert.ok(used, `KaTeX ya no usa la clase ${name}: actualiza la prueba`);
    assert.match(css, new RegExp(`\\.${used}[ .,{>]`), `el CSS de KaTeX no define .${used}`);
  }
});

test('Instagram no se carga hasta que el lector lo pide', () => {
  const doc = pages[POST];
  const fig = doc.querySelector('.instagram');
  assert.ok(fig.querySelector('button[data-cargar][hidden]'), 'el botón debe estar oculto sin JavaScript');
  assert.match(fig.textContent, /@usuario_con_un_nombre/);
  const link = fig.querySelector('a[href*="/privacidad/#"]').getAttribute('href');
  assert.ok(pages['privacidad/index.html'].getElementById(link.split('#')[1]), `no existe ${link}`);
  for (const [file, d] of Object.entries(pages)) {
    assert.ok(!d.querySelector('iframe, [src*="instagram.com"], link[href*="instagram.com"]'), `${file} carga contenido de terceros`);
  }
});

test('ninguna página desborda ni tiene controles pequeños en ningún tamaño de pantalla', async (t) => {
  const server = http.createServer((req, res) => {
    const rel = decodeURIComponent(new URL(req.url, 'http://x').pathname).slice(BASE.length);
    const file = path.join(DIST, rel.endsWith('/') || !rel ? `${rel}index.html` : rel);
    if (!fs.existsSync(file)) return res.writeHead(404).end();
    const type = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml' }[path.extname(file)];
    res.writeHead(200, type ? { 'Content-Type': type } : {}).end(fs.readFileSync(file));
  });
  await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
  t.after(() => server.close());
  const { CHROME_PATH } = process.env;
  const browser = await chromium.launch(CHROME_PATH ? { executablePath: CHROME_PATH } : { channel: 'chrome' });
  t.after(() => browser.close());

  const problems = [];
  for (const touch of [true, false]) {
    const page = await (await browser.newContext({ hasTouch: touch, isMobile: touch })).newPage();
    page.on('pageerror', (e) => problems.push(`${page.url()}: ${e.message}`));
    // Los posts de relleno son iguales: basta con uno
    for (const file of Object.keys(pages).filter((f) => !/relleno-(?!1\/)/.test(f))) {
      await page.goto(`http://127.0.0.1:${server.address().port}${BASE}${file.replace(/index\.html$/, '')}`);
      for (const [width, height] of SCREENS) {
        await page.setViewportSize({ width, height });
        const found = await page.evaluate(async ({ width, touch }) => {
          await new Promise((ok) => requestAnimationFrame(() => requestAnimationFrame(ok)));
          const out = [];
          const name = (el) => `<${el.localName} class="${el.getAttribute('class') ?? ''}">`;
          const visible = (el) => el.getClientRects().length > 0;
          const menu = document.querySelector('.site-header__menu');
          const nav = document.querySelector('.sidenav');
          // La navegación siempre está a la vista o a un toque
          if (visible(nav) === visible(menu)) out.push('la barra lateral y el botón «Menú» no se alternan');
          if (visible(menu)) {
            menu.click();
            if (!visible(nav)) out.push('«Menú» no abre la navegación');
          }
          const total = document.documentElement.scrollWidth;
          if (total > width) {
            const wide = [...document.querySelectorAll('body *')].filter((el) => el.getBoundingClientRect().right > width + 1);
            out.push(`mide ${total}px: ${wide.slice(0, 3).map(name).join(' ')}`);
          }
          if (touch) {
            for (const el of document.querySelectorAll('.site-header :is(a, button), .sidenav a, .pagination a, .site-footer li a, .filters :is(button, input, select), .instagram button')) {
              if (visible(el) && el.getBoundingClientRect().height < 43.5) out.push(`${name(el)} mide ${el.getBoundingClientRect().height}px de alto`);
            }
          }
          if (visible(menu)) menu.click();
          return out;
        }, { width, touch });
        problems.push(...found.map((p) => `${file} a ${width}×${height}${touch ? ' (táctil)' : ''}: ${p}`));
      }
      // Los gráficos de cliente se dibujan al llegar a ellos
      for (const el of await page.locator('[data-chartjs], [data-cytoscape]').all()) {
        await el.scrollIntoViewIfNeeded();
        await page.waitForFunction((n) => [...n.querySelectorAll('canvas')].some((c) => c.width > 0 && c.getAttribute('style')), await el.elementHandle(), { timeout: 10_000 });
      }
    }
  }
  assert.deepEqual(problems, []);
});
