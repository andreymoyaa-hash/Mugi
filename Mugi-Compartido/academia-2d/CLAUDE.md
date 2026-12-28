# academia-2d · instrucciones para sesiones de Claude

Conocimiento y herramientas de animación y desarrollo 2D para **Mugi Aprende Japonés**. Escribí en
español (voseo) para Andy. No modifiques la app principal (`app/`, `components/`, `lib/`) desde acá.

## Empezar sin gastar contexto
1. `PROGRESO.md` (qué hay) → `PENDIENTES.md` (qué falta y qué arte se necesita) → `INDICE-SKILLS.md`.
2. Abrí solo la skill que corresponda en `/.claude/skills/<nombre>/SKILL.md`.
3. No cargues PNG como texto; para mirar una imagen, reducila primero (`convert x.png -resize 50% y.png`).

## Herramientas (todas sin servicios de pago)
- `herramientas/animation-studio/index.html`: visor, onion skin, comparación A/B, análisis, informes.
  Núcleo reutilizable: `js/analysis.js` (análisis de ciclos) y `js/rig.js` (maniquí con IK).
- `herramientas/cli/analizar-carpeta.cjs <carpeta> [--fps 12] [--corregir salida]`: informe y copias corregidas.
- `herramientas/cli/render-y-analizar.mjs`: casos de prueba del maniquí (correctos y con defectos).
- `herramientas/cli/guia-poses.cjs <sumi|mugi> <salida>`: hoja de referencia y tabla de poses.
- `herramientas/cli/smoke-ui.cjs <pagina.html> <salida> <acciones.json>`: prueba de una página sin navegador.
- `herramientas/test/analisis.test.cjs`: pruebas del analizador. `herramientas/regenerar.sh`: regenera todo.
- Dependencias: Node 22 y `@napi-rs/canvas` (más `jsdom` para las pruebas de humo), instaladas fuera del repo.
  En el contenedor de Claude: `NODE_PATH=/opt/node-tools/node_modules` trae `@napi-rs/canvas`.

## Reglas aprendidas (no repetir errores)
- La silueta no distingue piernas intercambiadas de «misma pata»: usar color de pierna y la
  comparación de la segunda mitad con la primera.
- En chibi los pies se superponen: franja de 3 % del alto, separación por luminancia.
- Velocidad sin patinaje = retroceso del pie apoyado por fotograma × fps. Dos personajes a la misma
  velocidad con zancadas distintas necesitan cadencias distintas (o fase por distancia).
- Mirando a la derecha, la mano derecha es la cercana. Sumi: puntero cercano, libro lejano. Mugi
  (zurdo): pincel en la mano lejana.
- Separar siempre lo verificado por cálculo de lo visto; jsdom no es un navegador real.
- Las maquetas del rig no son arte final. No presentarlas como ilustraciones.

## Commits
Hacer commit y push después de cada etapa en `claude/academia-2d-nocturna` (o la rama que se indique).
Actualizar `PROGRESO.md` y `REANUDAR.md` al cerrar cada etapa.
