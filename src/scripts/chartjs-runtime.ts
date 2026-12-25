/**
 * Hidrata los gráficos Chart.js ([data-chartjs]) al hacerse visibles.
 * Chart.js se descarga solo en páginas que lo usan y solo cuando hace falta.
 */
import { whenVisible, readConfig, cssVar } from './lazy';
import { FONT, PALETTE } from '../lib/charts/theme';

const charts: any[] = [];

async function init(el: HTMLElement) {
  const { default: Chart } = await import('chart.js/auto');
  applyTheme(Chart);
  const cfg = readConfig(el);
  cfg.options ??= {};
  cfg.options.responsive = true;
  cfg.options.maintainAspectRatio = false;
  cfg.data?.datasets?.forEach((d: any, i: number) => {
    const c = PALETTE[i % PALETTE.length];
    const multi = ['pie', 'doughnut', 'polarArea'].includes(cfg.type);
    d.backgroundColor ??= multi ? PALETTE : c + (cfg.type === 'line' || cfg.type === 'radar' ? '33' : 'cc');
    d.borderColor ??= multi ? cssVar('--bg') : c;
  });
  const canvas = el.querySelector('canvas')!;
  charts.push(new Chart(canvas, cfg));
}

function applyTheme(Chart: any) {
  Chart.defaults.font.family = FONT;
  Chart.defaults.color = cssVar('--fg-muted');
  Chart.defaults.borderColor = cssVar('--border');
}

document.addEventListener('themechange', async () => {
  if (!charts.length) return;
  const { default: Chart } = await import('chart.js/auto');
  applyTheme(Chart);
  charts.forEach((c) => {
    c.options.color = Chart.defaults.color;
    Object.values(c.options.scales ?? {}).forEach((s: any) => {
      s.ticks && (s.ticks.color = Chart.defaults.color);
      s.grid && (s.grid.color = Chart.defaults.borderColor);
    });
    c.update();
  });
});

document.querySelectorAll<HTMLElement>('[data-chartjs]').forEach((el) => whenVisible(el, () => init(el)));
