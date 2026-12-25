# Blog (Astro + GitHub Pages)

Blog estático en español construido con [Astro](https://astro.build). Se publica en GitHub Pages mediante GitHub Actions. Cloudflare (dominio y analítica) es opcional y no se usa por ahora.

- **Diseño**: estructura de web de documentación (cabecera mínima, barra lateral con la navegación y las series, índice a la derecha), sin elementos repetidos. Noto Sans para el texto y Source Sans 3 para los títulos, autoalojadas; acento azul marino, esquinas rectas, modo claro/oscuro. Ver [docs/DISENO.md](docs/DISENO.md).
- **Contenido**: Markdown/MDX con etiquetas, series, filtros, búsqueda, código, matemáticas (KaTeX), gráficos y grafos (Vega-Lite, Observable Plot, Graphviz, Chart.js, Cytoscape), citas APA, notas al pie y avisos.
- **SEO y máquinas**: canonical, Open Graph, Twitter cards, JSON-LD schema.org, microformatos h-entry, sitemap, robots.txt, RSS, JSON Feed, llms.txt, humans.txt y security.txt.
- **Publicación**: PR con revisión → merge en `main` → despliegue automático; reconstrucción diaria para posts programados.

## Requisitos

- Node.js **22 LTS** (ver `.nvmrc`). Con nvm: `nvm install && nvm use`.
- Git. El CLI de GitHub (`gh`) es opcional.

## Comandos

| Comando | Qué hace |
|---|---|
| `npm install` | Instala dependencias |
| `npm run dev` | Servidor local en http://localhost:4321 (muestra borradores y programados) |
| `npx astro dev --background` | Igual, en segundo plano (`npx astro dev status\|stop\|logs`) |
| `npm run build` | Genera el sitio en `dist/`, con el índice de búsqueda |
| `npm run preview` | Sirve `dist/` para revisarlo como en producción |
| `npm run check` | Valida tipos y el frontmatter de todos los posts |
| `npm test` | Compila posts de prueba (`tests/contenido/`) y comprueba enlaces, SEO, gráficos y que nada desborda de 320 a 2560 px. Necesita Chrome, u otro Chromium con `CHROME_PATH` |
| `npm run nuevo-post -- "Título"` | Crea un post borrador con frontmatter válido |
| `npm run iconos` | Regenera el favicon y los iconos (ICO y PNG) a partir de `src/assets/icono.png` |

## Documentación

| Documento | Contenido |
|---|---|
| [docs/ARQUITECTURA.md](docs/ARQUITECTURA.md) | Estructura, esquema de contenido, rutas, SEO y configuración |
| [docs/DISENO.md](docs/DISENO.md) | Armazón de la interfaz, qué se quitó y reglas para no repetir elementos |
| [docs/GRAFICOS.md](docs/GRAFICOS.md) | Todas las opciones de gráficos y grafos, con ejemplos |
| [docs/ESTADO.md](docs/ESTADO.md) | Estado actual, tareas pendientes y decisiones |
| [docs/sops/](docs/sops/) | Procedimientos operativos (crear, editar, publicar, revertir, dominio…) |
| [docs/plantillas/](docs/plantillas/) | Plantillas de post y de serie |

## Plantilla en blanco

Este repositorio no trae contenido: `src/content/posts/`, `src/content/series/` y `src/data/` están vacíos (solo con `.gitkeep`) y `src/content/bibliografia/referencias.bib` no tiene entradas. El primer post se crea con `npm run nuevo-post -- "Título"` (SOP-01); los ejemplos de cada funcionalidad (gráficos, KaTeX, citas, avisos, código) están en `docs/GRAFICOS.md` y `docs/plantillas/`.

Al compilar sin posts, Astro avisa de que las colecciones `posts` y `series` están vacías: es normal.

## Primera puesta en marcha

1. Completa los `TODO` de `src/site.config.ts` (nombre, descripción, URL, autor, contacto). Todo el sitio lo hereda: ver la tabla de `docs/ARQUITECTURA.md` §Configuración. Revisa además el texto de `src/content/paginas/` (presentación y textos legales).
2. Crea el repositorio en GitHub y súbelo (SOP-05).
3. Configura GitHub Pages, las variables del repositorio y la protección de `main` (SOP-05).
4. Opcional: dominio en Cloudflare (SOP-07) y analítica (SOP-10). Si los activas, actualiza antes la política de privacidad.
5. Da de alta el sitio en los buscadores (SOP-09).

## Licencia

- Código: [MIT](LICENSE).
- Contenido (`src/content/`): [CC BY-NC-SA 4.0](LICENSE-CONTENT).
