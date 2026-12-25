/**
 * HTML común de los gráficos: <figure> accesible, SVG adaptable y marcado de los
 * gráficos de cliente. Lo usan los componentes MDX (src/components/charts/) y los
 * bloques de código (src/lib/remark/fences.ts). Ver docs/GRAFICOS.md.
 */
import { escapeHtml, jsonForScript } from '../text';

export interface FigureText {
  caption?: string;
  alt?: string;
}

/** Ancho mínimo en móvil: por debajo, el gráfico se desplaza en vez de volverse ilegible */
const MIN_WIDTH = 440;

/** Quita width/height fijos para que el SVG escale con su contenedor */
export function makeResponsive(svg: string): string {
  return svg.replace(/<svg([^>]*)>/, (_m, attrs: string) => {
    const size = /\swidth="([\d.]+)(pt|px)?"/.exec(attrs);
    const cleaned = attrs.replace(/\s(width|height)="[^"]*"/g, '');
    const w = size && Math.ceil(parseFloat(size[1]) * (size[2] === 'pt' ? 4 / 3 : 1));
    const style = w ? ` style="max-width:${w}px;min-width:${Math.min(w, MIN_WIDTH)}px"` : '';
    return `<svg${cleaned}${style} preserveAspectRatio="xMidYMid meet">`;
  });
}

const ariaLabel = ({ alt, caption }: FigureText, fallback: string) => `role="img" aria-label="${escapeHtml(alt ?? caption ?? fallback)}"`;

const wrap = (kind: string, body: string, caption?: string) =>
  `<figure class="chart chart--${kind}">${body}${caption ? `<figcaption>${escapeHtml(caption)}</figcaption>` : ''}</figure>`;

/** Gráfico ya renderizado (SVG) */
export function figure(svg: string, { kind, ...text }: FigureText & { kind: string }): string {
  return wrap(kind, `<div class="chart__body" ${ariaLabel(text, `Gráfico (${kind})`)}>${svg}</div>`, text.caption);
}

const CLIENT = {
  chartjs: { height: 320, target: (label: string) => `<canvas ${label}></canvas>` },
  cytoscape: { height: 420, target: (label: string) => `<div class="cy" ${label}></div>` },
};

/** Gráfico que se hidrata en el navegador (src/scripts/) */
export function clientChart(kind: keyof typeof CLIENT, config: unknown, { height = CLIENT[kind].height, ...text }: FigureText & { height?: number }): string {
  return wrap(
    kind,
    `<div class="chart__body chart__client" data-${kind} style="height:${height}px">` +
      CLIENT[kind].target(ariaLabel(text, `Gráfico interactivo (${kind})`)) +
      `<script type="application/json">${jsonForScript(config)}</script>` +
      `<noscript><p class="chart__noscript">Este gráfico interactivo necesita JavaScript.</p></noscript></div>`,
    text.caption,
  );
}
