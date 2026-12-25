/** humans.txt generado desde site.config.ts */
import { SITE, AUTHOR } from '../site.config';

export function GET() {
  const body = `/* EQUIPO */
Autor: ${AUTHOR.name}
Ubicación: ${AUTHOR.location}

/* SITIO */
Nombre: ${SITE.name}
Idioma: Español
Licencia del contenido: ${SITE.license.name}
Estándares: HTML5, CSS3, schema.org (JSON-LD), microformats2, RSS 2.0, JSON Feed 1.1
Componentes: Astro, Noto Sans, Source Sans 3, KaTeX, Vega-Lite, Observable Plot, Graphviz, Chart.js, Cytoscape.js, Pagefind
`;
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
