/** Graphviz (DOT) → SVG en build. */
import { Graphviz } from '@hpcc-js/wasm-graphviz';
import { makeResponsive } from './figure';
import { FONT } from './theme';

export type Engine = 'dot' | 'neato' | 'fdp' | 'circo' | 'twopi';

let gvPromise: ReturnType<typeof Graphviz.load> | undefined;

export async function dotToSvg(dot: string, engine: Engine = 'dot'): Promise<string> {
  gvPromise ??= Graphviz.load();
  const gv = await gvPromise;
  // Helvetica: Graphviz conoce sus métricas y su ancho es parecido al de Noto Sans,
  // así el texto no se sale de los nodos. Los atributos del autor tienen prioridad.
  const defaults = 'graph [fontname="Helvetica"]; node [fontname="Helvetica", margin="0.14,0.06"]; edge [fontname="Helvetica"];';
  const src = dot.replace(/\{/, `{ ${defaults} `);
  let svg = gv.layout(src, 'svg', engine);
  svg = svg
    .replace(/<\?xml[^>]*\?>/, '')
    .replace(/<!DOCTYPE[^>]*>/, '')
    .replace(/<!--[\s\S]*?-->/g, '')
    // Colores por defecto -> heredan el color del texto (modo oscuro)
    .replace(/(stroke|fill)="black"/g, '$1="currentColor"')
    .replace(/<polygon fill="white" stroke="none"/, '<polygon fill="transparent" stroke="none"')
    .replace(/font-family="(Times,serif|Helvetica,sans-Serif)"/g, `font-family="${FONT.replace(/'/g, '')}"`);
  return makeResponsive(svg.trim());
}
