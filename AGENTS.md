# Notas para agentes

Blog Astro 7 en español. Antes de cambiar nada, lee `docs/ARQUITECTURA.md`. Para tareas de contenido, sigue `docs/sops/`. El estado actual, lo pendiente y las decisiones están en `docs/ESTADO.md`: léelo al empezar y actualízalo al terminar.

- Servidor de desarrollo: `astro dev --background` (`astro dev stop|status|logs`).
- Valida siempre con `npm run check && npm run build`.
- Si tocas componentes, estilos, `src/lib/` o dependencias, ejecuta además `npm test` (añade a `tests/contenido/` lo que cubra el cambio).
- Interfaz (componentes, layouts, estilos, JS de cliente): sigue `.claude/skills/estilo-interfaz/SKILL.md`. No añadas librerías de interfaz sin leer su evaluación.
- Enlaces internos en componentes: usa `url()` de `src/lib/url.ts` (respeta `BASE_PATH`).
- El pipeline Markdown usa `unified()` (`@astrojs/markdown-remark`), no Sätteri.
- No cambies el `slug` de un post publicado (ver SOP-02).
- Documentación de Astro: https://docs.astro.build
