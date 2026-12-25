/**
 * Hidrata grafos interactivos Cytoscape ([data-cytoscape]) al hacerse visibles.
 * Config JSON: { elements, layout?, style? } (formato Cytoscape.js).
 */
import { whenVisible, readConfig, cssVar } from './lazy';
import { FONT, PALETTE } from '../lib/charts/theme';

const instances: any[] = [];

function baseStyle() {
  const fg = cssVar('--fg');
  const muted = cssVar('--fg-muted');
  const accent = cssVar('--accent');
  const bg = cssVar('--bg');
  return [
    { selector: 'node', style: { 'background-color': accent, label: 'data(label)', color: fg, 'font-size': 11, 'font-family': FONT, 'text-valign': 'bottom', 'text-margin-y': 4, 'text-outline-color': bg, 'text-outline-width': 2 } },
    { selector: 'edge', style: { width: 1.5, 'line-color': muted, 'target-arrow-color': muted, 'curve-style': 'bezier', label: 'data(label)', 'font-size': 9, color: muted } },
    { selector: 'edge[?directed]', style: { 'target-arrow-shape': 'triangle' } },
    { selector: ':selected', style: { 'background-color': PALETTE[1], 'line-color': PALETTE[1] } },
  ];
}

async function init(el: HTMLElement) {
  const { default: cytoscape } = await import('cytoscape');
  const cfg = readConfig(el);
  const container = el.querySelector<HTMLElement>('.cy')!;
  const cy = cytoscape({
    container,
    elements: cfg.elements ?? [],
    layout: cfg.layout ?? { name: 'cose', animate: false },
    style: [...baseStyle(), ...(cfg.style ?? [])],
    wheelSensitivity: 0.2,
    userZoomingEnabled: cfg.zoom ?? true,
  });
  instances.push({ cy, extra: cfg.style ?? [] });
}

document.addEventListener('themechange', () => {
  instances.forEach(({ cy, extra }) => cy.style([...baseStyle(), ...extra]));
});

document.querySelectorAll<HTMLElement>('[data-cytoscape]').forEach((el) => whenVisible(el, () => init(el)));
