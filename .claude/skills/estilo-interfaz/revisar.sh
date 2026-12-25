#!/bin/sh
# Busca infracciones mecánicas de la guía de estilo. Solo necesita sh y grep.
# Sale con 1 si encuentra alguna.
cd "$(dirname "$0")/../../.." || exit 2
fallos=0
informe() { # título, resultados
  [ -z "$2" ] && return
  fallos=1
  printf '\n%s\n%s\n' "$1" "$2"
}
UI="src/components src/layouts src/pages"

informe 'Color literal (usa una variable de global.css):' \
  "$(grep -rnE '(#[0-9a-fA-F]{3,8}|(rgb|hsl|oklch)a?\([^)]*\)) *[;,)}]' $UI --include=*.astro)"
informe 'Punto de corte no admitido (solo min-width: 768, 960 o 1280px):' \
  "$(grep -rnE '@media[^{]*(width)' src --include=*.astro --include=*.css | grep -vE '\(min-width: (768|960|1280)px\)')"
informe 'Esquina redondeada (usa var(--radius)):' \
  "$(grep -rnE 'radius: *[0-9.]*[1-9]' src --include=*.astro --include=*.css | grep -vE 'focus-visible|border-radius: 2px')"
informe 'Sombra, degradado o mayúsculas forzadas:' \
  "$(grep -rnE '(box|text)-shadow:|gradient\(|text-transform: *uppercase' src --include=*.astro --include=*.css | grep -v '\.input:focus')"
informe 'Enlace interno sin url():' \
  "$(grep -rnE "(href|src)=[\"'{\`]+/" src --include=*.astro)"

[ $fallos = 0 ] && echo 'Sin infracciones.'
exit $fallos
