import * as Plot from '@observablehq/plot';
import { parseHTML } from 'linkedom';
import { FONT } from './theme';

/** Observable Plot en servidor con un DOM ligero (linkedom) */
export function plotToSvg(options: Plot.PlotOptions): string {
  const { document } = parseHTML('<!doctype html><html><body></body></html>');
  const el = Plot.plot({
    style: { fontFamily: FONT, fontSize: '12px', background: 'transparent' },
    ...options,
    document: document as unknown as Document,
  });
  return el.outerHTML;
}
