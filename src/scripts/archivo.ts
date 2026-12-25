/** Filtros de /archivo/: combina texto, serie, año, tipo y etiquetas, y refleja el estado en la URL. */
import { normalizar } from '../lib/text';

const form = document.querySelector<HTMLFormElement>('[data-filters]')!;
const items = [...document.querySelectorAll<HTMLLIElement>('.archive li')];
const tagBtns = [...form.querySelectorAll<HTMLButtonElement>('[data-tag]')];
const count = form.querySelector('[data-count]')!;
const empty = document.querySelector<HTMLElement>('[data-empty]')!;
form.hidden = false;

function fromUrl() {
  const p = new URLSearchParams(location.search);
  for (const k of ['q', 'serie', 'anio', 'tipo']) (form.elements.namedItem(k) as HTMLInputElement).value = p.get(k) ?? '';
  const sel = new Set(p.getAll('tag'));
  tagBtns.forEach((b) => b.setAttribute('aria-pressed', String(sel.has(b.dataset.tag!))));
}

function apply(push = true) {
  const fd = new FormData(form);
  const q = normalizar(String(fd.get('q') ?? '').trim());
  const serie = String(fd.get('serie') ?? '');
  const anio = String(fd.get('anio') ?? '');
  const tipo = String(fd.get('tipo') ?? '');
  const sel = tagBtns.filter((b) => b.getAttribute('aria-pressed') === 'true').map((b) => b.dataset.tag!);
  let n = 0;
  for (const li of items) {
    const d = li.dataset;
    const tags = (d.tags ?? '').split(' ');
    const ok =
      (!q || d.text!.includes(q)) &&
      (!serie || d.serie === serie) &&
      (!anio || d.anio === anio) &&
      (!tipo || d.tipo === tipo) &&
      sel.every((t) => tags.includes(t));
    li.hidden = !ok;
    if (ok) n++;
  }
  count.textContent = String(n);
  empty.hidden = n > 0;
  if (push) {
    const p = new URLSearchParams();
    if (q) p.set('q', String(fd.get('q')));
    if (serie) p.set('serie', serie);
    if (anio) p.set('anio', anio);
    if (tipo) p.set('tipo', tipo);
    sel.forEach((t) => p.append('tag', t));
    history.replaceState(null, '', p.size ? `?${p}` : location.pathname);
  }
}

tagBtns.forEach((b) =>
  b.addEventListener('click', () => {
    b.setAttribute('aria-pressed', String(b.getAttribute('aria-pressed') !== 'true'));
    apply();
  }),
);
form.addEventListener('input', () => apply());
form.addEventListener('submit', (e) => e.preventDefault());
form.addEventListener('reset', () => {
  tagBtns.forEach((b) => b.setAttribute('aria-pressed', 'false'));
  setTimeout(() => apply());
});
fromUrl();
apply(false);
