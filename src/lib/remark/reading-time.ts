/** Añade `minutosLectura` al frontmatter del post (remarkPluginFrontmatter). */
import type { Root } from 'mdast';
import type { Plugin } from 'unified';
import { visit } from 'unist-util-visit';
import getReadingTime from 'reading-time';

const remarkReadingTime: Plugin<[], Root> = () => (tree, file) => {
  // Solo texto de prosa: ignora bloques de código, HTML generado (SVG) y matemáticas
  const parts: string[] = [];
  visit(tree, (node) => {
    if (node.type === 'text' || node.type === 'inlineCode') parts.push((node as any).value);
  });
  const { minutes } = getReadingTime(parts.join(' '), { wordsPerMinute: 220 });
  const astro = ((file.data as any).astro ??= {});
  astro.frontmatter ??= {};
  astro.frontmatter.minutosLectura = Math.max(1, Math.round(minutes));
};

export default remarkReadingTime;
