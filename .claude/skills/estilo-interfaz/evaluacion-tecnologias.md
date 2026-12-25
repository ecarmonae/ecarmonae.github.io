# ¿Conviene una librería de interfaz?

Evaluación de diciembre de 2026. **Decisión: no añadir ninguna.** Se mantiene Astro + CSS propio, con esta guía y `revisar.sh`.

## Punto de partida (medido en el repositorio)

| | Tamaño |
|---|---|
| Los 8 componentes de `src/components/ui/` | 268 líneas, 12,5 KB |
| `global.css` | 246 líneas, 11,4 KB |
| CSS principal ya compilado (con los avisos; sin el de los bloques de código) | 22,8 KB (4,8 KB gzip) |
| Controles con JS propio | tema, menú móvil, índice activo y filtros del archivo |

No hay diálogos, desplegables complejos, pestañas, avisos emergentes ni formularios que envíen datos, que es donde una librería ahorra trabajo. El grueso de la interfaz es navegación, listados y prosa.

## Opciones

| Opción | Qué exige | Qué aportaría aquí | Veredicto |
|---|---|---|---|
| **shadcn/ui** | React, Tailwind, `components.json`, alias de rutas, `class-variance-authority`, `lucide-react`, `tw-animate-css` y otro juego de variables CSS. El código se copia al repositorio. React DOM 19 son unos 65 KB gzip en cuanto se hidrata un componente | Botón, campo, insignia y paginación: ya resueltos con pocas líneas | **No** |
| **Starwind UI** | Tailwind. Estilo shadcn con componentes `.astro`, sin React | Lo mismo, sin el coste de React. Es la mejor opción de este grupo si algún día hacen falta muchos controles | No por ahora |
| **Basecoat** | Nada obligatorio: hay CSS precompilado (326 KB; 34 KB gzip) y JS opcional (21 KB gzip). Con Tailwind ≥ 4.3 se puede compilar | Aspecto shadcn en HTML plano, con unas 7 veces más CSS que ahora (gzip) y estilos que habría que anular | **No** |
| **Solo Tailwind** | Migrar los estilos y repetir las clases en cada elemento | El HTML de Markdown, KaTeX, citas y gráficos seguiría necesitando CSS propio: habría dos sistemas | **No** |
| **Starlight** | Adoptar su armazón y su modelo de contenido | Es lo más parecido al diseño actual (barra lateral, índice, búsqueda, tema), pero está pensado para documentación. Habría que rehacer posts, series, etiquetas, archivo y SEO | No; sí sería buena base para una web de documentación nueva |
| **HTML nativo** | Nada | `<dialog>`, `popover`, `<details>` y `<select>` cubren casi cualquier control que pida un blog | **Sí, primera opción** |

## Gasto de tokens

Estimación a partir de tamaños (unos 3,5 caracteres por token); no se ha medido en sesiones reales.

- Para saber qué hay disponible, un agente leía `global.css` y `docs/DISENO.md`: 18 KB, unos 5.200 tokens. `SKILL.md` ocupa 6,5 KB, unos 1.900. Ahorro aproximado: 3.300 tokens por tarea de interfaz.
- `revisar.sh` comprueba las reglas mecánicas sin que el agente relea el código.
- shadcn reduce tokens cuando evita escribir controles complejos. Aquí los aumentaría: habría que migrar lo existente, leer los componentes copiados y sus clases largas, y mantener dos juegos de variables.

## Cuándo volver a evaluarlo

- Se necesitan **tres o más** controles que el HTML nativo no resuelve bien (autocompletado, selección múltiple con búsqueda, menús anidados): prueba Starwind UI.
- El sitio pasa a tener una **aplicación** (cuentas, panel, formularios con estado): shadcn/ui en esa sección, como isla de React, enlazando sus variables a las de `global.css`.
- Un solo control complejo: una librería sin estilos o un Web Component para ese control, cargado solo en su página.

## Fuentes

- shadcn/ui: <https://ui.shadcn.com/docs/installation/astro>, <https://ui.shadcn.com/docs/installation/manual>
- Starwind UI: <https://astro.build/themes/details/starwind-ui/>, <https://starwind.dev/docs/getting-started/installation/>
- Basecoat: <https://basecoatui.com/installation/> (tamaños de la versión 1.5.0)
- Starlight: <https://starlight.astro.build/guides/css-and-tailwind/>
