/**
 * Sustituye marcadores de configuración en el Markdown y añade la ruta base a los
 * enlaces internos absolutos.
 *
 *   {{autor}}         → AUTHOR.name
 *   {{sitio}}         → SITE.name
 *   {{contacto}}      → AUTHOR.email (como enlace mailto) o la página «Acerca»
 *   {{licencia}}      → SITE.license.name
 *   {{licencia.url}}  → SITE.license.url
 *
 * Sirve en texto, enlaces y títulos de enlaces. Así las páginas legales y
 * «Acerca» heredan los datos de site.config.ts.
 * Los enlaces que empiezan por «/» (p. ej. `[Acerca](/acerca/)`) reciben BASE_PATH,
 * para que funcionen también en https://usuario.github.io/repo/.
 */
import { visit } from 'unist-util-visit';
import { SITE, AUTHOR } from '../../site.config';

const CONTACTO = /\{\{\s*contacto\s*\}\}/;

interface Options { base?: string }

export default function remarkConfigVars({ base = '/' }: Options = {}) {
  const prefix = base.replace(/\/$/, '');
  const vars: Record<string, string> = {
    autor: AUTHOR.name,
    sitio: SITE.name,
    licencia: SITE.license.name,
    'licencia.url': SITE.license.url,
  };
  const sub = (s: string) => s.replace(/\{\{\s*([\w.]+)\s*\}\}/g, (m, k) => vars[k] ?? m);

  return (tree: any) => {
    visit(tree, (node: any, index, parent: any) => {
      // {{contacto}} se convierte en un enlace
      if (node.type === 'text' && parent && typeof index === 'number' && CONTACTO.test(node.value)) {
        const link = AUTHOR.email
          ? { type: 'link', url: `mailto:${AUTHOR.email}`, children: [{ type: 'text', value: AUTHOR.email }] }
          : { type: 'link', url: `${prefix}${AUTHOR.url}`, children: [{ type: 'text', value: 'página «Acerca»' }] };
        const parts = node.value.split(CONTACTO);
        const nodes = parts.flatMap((t: string, i: number) => [
          ...(t ? [{ type: 'text', value: sub(t) }] : []),
          ...(i < parts.length - 1 ? [structuredClone(link)] : []),
        ]);
        parent.children.splice(index, 1, ...nodes);
        return index + nodes.length;
      }
      if (node.type === 'text') {
        node.value = sub(node.value);
      } else if (node.type === 'link' || node.type === 'definition' || node.type === 'image') {
        node.url = sub(node.url);
        if (node.title) node.title = sub(node.title);
        if (prefix && node.url.startsWith('/') && !node.url.startsWith('//') && !node.url.startsWith(prefix + '/')) {
          node.url = prefix + node.url;
        }
      }
    });
  };
}
