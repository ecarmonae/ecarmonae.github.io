/**
 * Plugin remark: convierte bloques de código especiales en gráficos.
 *
 *   ```vega-lite caption="..." alt="..."      -> SVG en build
 *   ```dot engine=neato caption="..."         -> SVG en build (Graphviz)
 *   ```chartjs height=320 caption="..."       -> Chart.js en cliente (lazy)
 *   ```cytoscape height=420 caption="..."     -> Cytoscape en cliente (lazy)
 *
 * También marca en el frontmatter (remarkPluginFrontmatter) qué recursos
 * necesita la página: `usesMath`, `usesChartjs`, `usesCytoscape`.
 * Así el layout carga KaTeX/Chart.js/Cytoscape SOLO donde hacen falta.
 */
import type { Root, Code } from 'mdast';
import type { Plugin } from 'unified';
import { visit } from 'unist-util-visit';
import { clientChart, figure } from '../charts/figure';
import { dotToSvg, type Engine } from '../charts/graphviz';
import { vegaLiteToSvg } from '../charts/vega';

const KINDS = new Set(['vega-lite', 'vegalite', 'dot', 'graphviz', 'chartjs', 'cytoscape']);

export function parseMeta(meta: string | null | undefined): Record<string, string> {
  const out: Record<string, string> = {};
  if (!meta) return out;
  const re = /([\w-]+)=(?:"([^"]*)"|'([^']*)'|(\S+))/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(meta))) out[m[1]] = m[2] ?? m[3] ?? m[4] ?? '';
  return out;
}

function parseJson(code: Code, file: { path?: string }): unknown {
  try {
    return JSON.parse(code.value);
  } catch (e) {
    const line = code.position?.start.line ?? '?';
    throw new Error(`JSON inválido en bloque \`${code.lang}\` (${file.path ?? ''}:${line}): ${(e as Error).message}`);
  }
}

const remarkChartFences: Plugin<[], Root> = () => async (tree, file) => {
  const jobs: Promise<void>[] = [];
  const flags = { usesMath: false, usesChartjs: false, usesCytoscape: false };

  visit(tree, (node, index, parent) => {
    if (node.type === 'math' || node.type === 'inlineMath') flags.usesMath = true;
    if (node.type !== 'code' || !parent || index === undefined) return;
    const code = node as Code;
    const lang = (code.lang ?? '').toLowerCase();
    if (!KINDS.has(lang)) return;
    const meta = parseMeta(code.meta);
    const opts = { caption: meta.caption, alt: meta.alt, height: meta.height ? Number(meta.height) : undefined };

    const replace = (html: string) => {
      parent.children.splice(index, 1, { type: 'html', value: html } as any);
    };

    if (lang === 'chartjs') {
      flags.usesChartjs = true;
      replace(clientChart('chartjs', parseJson(code, file), opts));
    } else if (lang === 'cytoscape') {
      flags.usesCytoscape = true;
      replace(clientChart('cytoscape', parseJson(code, file), opts));
    } else {
      // Render asíncrono: reservamos el nodo y lo rellenamos después
      const placeholder: any = { type: 'html', value: '' };
      parent.children.splice(index, 1, placeholder);
      jobs.push(
        (async () => {
          if (lang === 'dot' || lang === 'graphviz') {
            const svg = await dotToSvg(code.value, meta.engine as Engine | undefined);
            placeholder.value = figure(svg, { ...opts, kind: 'graphviz' });
          } else {
            const svg = await vegaLiteToSvg(parseJson(code, file) as any);
            placeholder.value = figure(svg, { ...opts, kind: 'vega-lite' });
          }
        })(),
      );
    }
  });

  await Promise.all(jobs);

  const astro = ((file.data as any).astro ??= {});
  astro.frontmatter ??= {};
  Object.assign(astro.frontmatter, flags);
};

export default remarkChartFences;
