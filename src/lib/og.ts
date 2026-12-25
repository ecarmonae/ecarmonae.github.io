import fs from 'node:fs';
import path from 'node:path';
import satori from 'satori';
import { Resvg } from '@resvg/resvg-js';
import { SITE, THEME_COLOR } from '../site.config';

const fontDir = path.join(process.cwd(), 'node_modules/@fontsource/noto-sans/files');
const titleDir = path.join(process.cwd(), 'node_modules/@fontsource/source-sans-3/files');
let fonts: { name: string; data: Buffer; weight: 400 | 700; style: 'normal' }[] | undefined;
function loadFonts() {
  fonts ??= [
    { name: 'Noto Sans', data: fs.readFileSync(path.join(fontDir, 'noto-sans-latin-400-normal.woff')), weight: 400, style: 'normal' },
    { name: 'Noto Sans', data: fs.readFileSync(path.join(fontDir, 'noto-sans-latin-700-normal.woff')), weight: 700, style: 'normal' },
    { name: 'Source Sans 3', data: fs.readFileSync(path.join(titleDir, 'source-sans-3-latin-700-normal.woff')), weight: 700, style: 'normal' },
  ];
  return fonts;
}

const h = (type: string, style: Record<string, unknown>, children: unknown) => ({ type, props: { style, children } });

export async function renderOg(title: string, subtitle: string): Promise<Buffer> {
  // Contenedor exterior de tamaño fijo y bloque interior con margen: así el relleno
  // no se suma al alto y la última línea no queda fuera del lienzo de 630 px.
  const tree = h(
    'div',
    { width: '100%', height: '100%', display: 'flex', background: '#ffffff', fontFamily: 'Noto Sans', borderTop: `16px solid ${THEME_COLOR}` },
    [
      h(
        'div',
        { display: 'flex', flexDirection: 'column', justifyContent: 'space-between', flexGrow: 1, margin: '64px 72px' },
        [
          h('div', { fontFamily: 'Source Sans 3', fontSize: 34, color: THEME_COLOR, fontWeight: 700 }, SITE.name),
          h('div', { fontFamily: 'Source Sans 3', fontSize: title.length > 70 ? 60 : 74, fontWeight: 700, color: '#1d2127', lineHeight: 1.1, letterSpacing: '-0.01em' }, title),
          h('div', { fontSize: 28, color: '#5c636e' }, subtitle),
        ],
      ),
    ],
  );
  const svg = await satori(tree as any, { width: 1200, height: 630, fonts: loadFonts() });
  return new Resvg(svg, { fitTo: { mode: 'width', value: 1200 } }).render().asPng();
}
