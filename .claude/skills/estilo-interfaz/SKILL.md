---
name: estilo-interfaz
description: Guía de estilo del front-end de este blog Astro (tokens CSS, componentes, accesibilidad, responsive). Úsala antes de crear o modificar componentes, layouts, páginas, estilos o scripts de cliente, y cuando se plantee añadir una librería de interfaz (shadcn, Tailwind, React, Starlight, daisyUI…).
---

# Estilo de la interfaz

Astro estático, CSS propio con variables, sin Tailwind ni framework de cliente. Aspecto de web de documentación: sobrio, esquinas rectas, filetes de 1 px. Esta guía manda sobre cualquier skill de diseño genérica (p. ej. `frontend-design`).

## Qué leer

Lee solo el archivo que vas a cambiar y lo que reutilices de las tablas de abajo. No hace falta abrir `global.css` entero: busca la clase con `grep -n`. El porqué de la estructura está en `docs/DISENO.md`; léelo si vas a añadir, quitar o mover elementos del armazón.

## Orden de decisión

1. ¿Ya está en la cabecera, la barra lateral o el pie? No lo repitas.
2. ¿Lo resuelve una clase o un componente existente? Úsalo.
3. ¿Lo resuelve HTML nativo? `<details>`, `<dialog>`, `popover`, `<select>`, `<input type="date">`, `<datalist>`.
4. Si no, componente `.astro` nuevo en `src/components/ui/`, con `<style>` propio y tokens.
5. ¿Hace falta una dependencia? Lee antes [evaluacion-tecnologias.md](evaluacion-tecnologias.md) y consulta con el usuario.

## Piezas disponibles

| Necesitas | Usa |
|---|---|
| Página | `BaseLayout` (`title`, `description`, `jsonld`; `noindex`, `wide`; slot `aside`) |
| Listado paginado de posts | `ListLayout` (slot `intro`) |
| Título de página | `<header class="page-header"><h1>…</h1><p>…</p></header>` |
| Listado | `<ol class="list">` con `PostCard`, o `<li>` con `list__title`, `list__desc` y `<ul class="meta">`; `list--compact` para filas densas |
| Datos en línea (fecha, partes) | `<ul class="meta"><li>…</li></ul>` |
| Título de sección / enlace «ver más» | `section__title` / `more` |
| Texto secundario / solo para lectores de pantalla | `muted` / `visually-hidden` |
| Campo o desplegable | `class="input"` dentro de su `<label>` |
| Botón con borde | `button` |
| Publicación de Instagram en MDX | `Instagram` (carga con permiso; SOP-04) |
| Filtro pulsable | `<button type="button" class="tag" aria-pressed="false">` |
| Estado (borrador, programado) | `badge` |
| Texto Markdown | `<div class="prose">` |
| Tabla | `DataTable`, o `<table>` dentro de `.table-wrap` |
| Rejilla en MDX | `<div class="grid">` |
| Gráficos | `docs/GRAFICOS.md`; prefiere los de build (0 KB de JS) |

Si repites un mismo marcado o estilo por tercera vez, extráelo a un componente o a `global.css`.

## Tokens

Definidos en `:root` de `src/styles/global.css`. El acento sale de `SITE.accent` (`src/site.config.ts`).

- **Color**: `--bg`, `--bg-soft` (fondo sutil), `--fg`, `--fg-muted`, `--border`, `--accent`, `--accent-soft`, `--tag-bg`, `--tag-fg`, `--mark`. Texto sobre acento: `--bg`.
- **Tamaño de texto**: `--step--1` (interfaz y datos), `--step-0` (cuerpo), `--step-1`, `--step-2`, `--step-3` (h1).
- **Espacio**: `--space-1` a `--space-6` = 0.25, 0.5, 1, 1.5, 2.5 y 4 rem.
- **Fuentes**: `--font-sans`, `--font-display` (títulos), `--font-mono`.
- **Armazón**: `--column`, `--sidebar`, `--aside`, `--header-h`, `--pad`. **Otros**: `--radius` (0), `--tap`.

## Reglas

**CSS**
- Colores siempre con variables. Un color nuevo se define en `:root` y en `[data-theme='dark']`. Excepción: `lib/og.ts`, `site.webmanifest.ts` y `lib/charts/theme.ts`, que no pueden leer CSS; si cambias la paleta, revísalos.
- Espacios entre bloques y tamaños de texto, con tokens. Se admiten `em`/`rem` sueltos solo en el relleno interno de un control y en `.prose`.
- Estilo de un componente: `<style>` con ámbito en su `.astro`. A `global.css` va solo lo que usan dos o más archivos o el HTML generado desde Markdown.
- Clases en español o inglés como las existentes: `bloque`, `bloque__parte`, `bloque--variante`. Estados con atributos ARIA (`[aria-current]`, `[aria-pressed]`), no con clases `is-*`.
- Desde `<style>` con ámbito, un ancestro externo va con `:global([data-theme='dark'])`.
- Sin sombras decorativas, degradados, tarjetas, esquinas redondeadas, mayúsculas forzadas ni animaciones de adorno. El anillo de foco de `.input` es la única sombra.

**Responsive**
- Parte del móvil y amplía con `min-width`: solo 768, 960 y 1280 px.
- Columnas de rejilla con `minmax(0, 1fr)`. Lo ancho se desplaza en su propia caja, nunca la página.
- Controles con `min-height: var(--tap)`, o `max(2.25rem, var(--tap))` si llevan borde o icono.

**Accesibilidad**
- Un `h1` por página, sin saltar niveles. Cada `nav` con `aria-label`; el enlace actual con `aria-current`.
- Botón para acciones, enlace para navegar. Un control que solo tiene icono lleva `aria-label`, y su SVG `aria-hidden="true"`.
- No quites `:focus-visible`. Contraste mínimo: 4.5:1 en texto; 3:1 en bordes de campos y en gráficos, en ambos temas.
- La página debe poder usarse sin JavaScript: lo que dependa de él empieza con `hidden` o tras `html.js`.

**Astro y JavaScript**
- Enlaces internos con `url()` de `src/lib/url.ts`; fechas con `formatDate()`; posts enlazados con `getIndexablePosts()`.
- JS vanilla en el `<script>` del componente; si pasa de unas 30 líneas, a `src/scripts/`. Los datos pasan por atributos `data-*`.
- Lo que pinte colores desde JS debe escuchar el evento `themechange`.
- Iconos: SVG en línea, `viewBox="0 0 24 24"`, `stroke="currentColor"`, `stroke-width="2"`. Sin librería de iconos.

**Textos**
- En español, frase normal («Últimos artículos»), breves y con singular y plural correctos («1 parte», «2 partes»).

## Ejemplo de componente

```astro
---
/** Aviso breve con un enlace. */
import { url } from '../../lib/url';
interface Props { href: string; label: string }
const { href, label } = Astro.props;
---
<p class="aviso"><slot /> <a href={url(href)}>{label}</a></p>
<style>
  .aviso { padding: var(--space-3); border: 1px solid var(--border); color: var(--fg-muted); font-size: var(--step--1); }
  .aviso a { display: inline-flex; align-items: center; min-height: var(--tap); }
</style>
```

## Antes de terminar

1. Ejecuta `sh .claude/skills/estilo-interfaz/revisar.sh` y corrige lo que hayas introducido tú.
2. `npm run check && npm run build && npm test`. Una página o un control nuevos deben quedar cubiertos por la prueba: contenido en `tests/contenido/` y, si es un control, su selector en la comprobación táctil de `tests/plantilla.test.mjs`.
3. Si cambia el armazón, los tokens o una pieza de la tabla, actualiza `docs/DISENO.md` y esta guía.
