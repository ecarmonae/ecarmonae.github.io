/** Vega-Lite → SVG en build. */
import path from 'node:path';
import * as vega from 'vega';
import { compile, type TopLevelSpec } from 'vega-lite';
import { makeResponsive } from './figure';
import { FONT, MUTED, PALETTE } from './theme';

/** Configuración Vega-Lite neutra, legible en claro y oscuro */
const VEGA_CONFIG = {
  background: null,
  font: FONT,
  view: { stroke: null },
  axis: {
    labelColor: MUTED,
    titleColor: MUTED,
    domainColor: MUTED,
    tickColor: MUTED,
    gridColor: MUTED,
    gridOpacity: 0.25,
    labelFontSize: 12,
    titleFontSize: 12,
    titleFontWeight: 600,
  },
  legend: { labelColor: MUTED, titleColor: MUTED, labelFontSize: 12 },
  title: { color: MUTED, fontSize: 14, fontWeight: 600 },
  header: { labelColor: MUTED, titleColor: MUTED },
  mark: { color: PALETTE[0] },
  range: {
    category: PALETTE,
  },
};

/** Formatos de número y fecha en español */
vega.formatLocale({ decimal: ',', thousands: '.', grouping: [3], currency: ['', ' €'] });
vega.timeFormatLocale({
  dateTime: '%A, %e de %B de %Y, %X',
  date: '%d/%m/%Y',
  time: '%H:%M:%S',
  periods: ['AM', 'PM'],
  days: ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'],
  shortDays: ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'],
  months: ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'],
  shortMonths: ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'],
});

/** Las rutas `data.url` relativas se resuelven contra `public/` */
const vegaLoader = vega.loader({
  mode: 'file',
  baseURL: path.join(process.cwd(), 'public') + path.sep,
});

export async function vegaLiteToSvg(spec: TopLevelSpec | Record<string, unknown>): Promise<string> {
  const s = spec as Record<string, any>;
  const merged: Record<string, any> = {
    width: 'container',
    ...s,
    config: { ...VEGA_CONFIG, ...(s.config ?? {}) },
  };
  // `container` no existe en build: ancho por defecto razonable
  if (merged.width === 'container') merged.width = 560;
  const vgSpec = compile(merged as TopLevelSpec).spec;
  const view = new vega.View(vega.parse(vgSpec), { renderer: 'none', loader: vegaLoader });
  try {
    const svg = await view.toSVG();
    return makeResponsive(svg);
  } finally {
    view.finalize();
  }
}
