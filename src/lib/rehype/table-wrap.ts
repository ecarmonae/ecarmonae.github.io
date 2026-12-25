/** Envuelve las tablas Markdown en `.table-wrap`: en pantallas estrechas se desplaza la tabla, no la página. */
import type { Root } from 'hast';
import { SKIP, visit } from 'unist-util-visit';

export default function rehypeTableWrap() {
  return (tree: Root) => {
    visit(tree, 'element', (node, index, parent) => {
      if (node.tagName !== 'table' || !parent || index === undefined) return;
      parent.children[index] = {
        type: 'element',
        tagName: 'div',
        properties: { className: ['table-wrap'], tabIndex: 0, role: 'region', ariaLabel: 'Tabla' },
        children: [node],
      };
      return SKIP;
    });
  };
}
