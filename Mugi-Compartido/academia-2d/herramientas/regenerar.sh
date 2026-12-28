#!/usr/bin/env bash
# Regenera evaluaciones, guía de poses y capturas. Necesita Node 22 y @napi-rs/canvas (y jsdom para las pruebas de humo).
# Uso: NODE_PATH=<node_modules con @napi-rs/canvas y jsdom> ./regenerar.sh
set -euo pipefail
cd "$(dirname "$0")"
R=$(cd ../.. && pwd)
node cli/render-y-analizar.mjs ../evaluaciones/maniqui
node cli/guia-poses.cjs sumi ../animacion/guia-sumi-caminata >/dev/null
node cli/guia-poses.cjs mugi ../animacion/guia-sumi-caminata >/dev/null
node cli/smoke-ui.cjs animation-studio/index.html /tmp/academia-smoke-studio cli/acciones-studio.json
(cd "$R/pruebas/mugi-sumi-laboratorio-v02" && node "$R/academia-2d/herramientas/cli/smoke-ui.cjs" index.html /tmp/academia-smoke-lab "$R/academia-2d/herramientas/cli/acciones-lab.json")
for f in /tmp/academia-smoke-studio/*.png; do convert "$f" -define webp:lossless=true "../evaluaciones/capturas-studio/$(basename "$f" .png).webp"; done
for f in /tmp/academia-smoke-lab/*.png; do convert "$f" -define webp:lossless=true "$R/pruebas/mugi-sumi-laboratorio-v02/capturas/$(basename "$f" .png).webp"; done
echo "Listo."
