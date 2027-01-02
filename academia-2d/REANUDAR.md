# Cómo retomar este trabajo

## Sonido (desde el 2 ene 2027, tarde)
1. `git fetch origin && git checkout claude/musica-sonido-japones`
2. Leer `investigacion/20-musica-y-sonido-japones.md` y `sonido/LEEME.md`.
3. Lo que espera a Andy: escuchar los bocetos, elegir camino para la música final (componer con Claude gratis,
   ElevenLabs Starter o pistas de OpenTracks) y aprobar el ánimo de cada lugar.

## Desde el 2 ene 2027
1. `git fetch origin && git checkout claude/osaka-animacion-nocturna`
2. Leer `investigacion/15` a `18`, `narrativa/osaka/LEEME.md` y `prompts/README.md`.
3. Lo que espera a Andy: elegir el orden de caminata en el laboratorio v03, aprobar los 10 lugares y jefes de Osaka,
   y generar en Gemini la segunda mitad de las caminatas (`prompts/gemini/04`).
4. Cuando lleguen hojas nuevas a Drive (`12_Pruebas/entregas/`): recortarlas con `herramientas/py/cortar-hoja.py`,
   sumarlas a `pruebas/laboratorio-v03/js/datos.js` y correr `prueba/harness.cjs`.

## Antes (26 dic 2026)

1. `git fetch origin && git checkout claude/academia-2d-nocturna`
2. Leer `academia-2d/CLAUDE.md`, luego `PROGRESO.md` y `PENDIENTES.md`.
3. Primera tarea abierta: analizar los archivos reales en cuanto estén en el repositorio.
4. Después, seguir `MAPA-DE-ESTUDIO.md` en orden (un tema por sesión) y cuidar la cuota con `USO-DE-CUOTAS.md`.
5. Fondos: los prompts para ChatGPT y Gemini están en `prompts-fondos/README.md`; lo que dibujen se prepara con `prompts-fondos/herramientas/preparar-fondo.py`.
6. Si sigue ChatGPT o Gemini: `relevo/README.md` y `relevo/prompts/00-retomar.md`.

## Si llegaron las poses de Sumi y la caminata v14
```bash
# dependencias fuera del repositorio (una vez)
mkdir -p ~/deps && cd ~/deps && npm install @napi-rs/canvas jsdom@24
export NODE_PATH=~/deps/node_modules
cd <repo>/academia-2d/herramientas
node cli/analizar-carpeta.cjs ../../pruebas/mugi-sumi-laboratorio-v02/entrada/sumi --informe ../evaluaciones/sumi-real --corregir ../evaluaciones/sumi-real/corregidas
node cli/analizar-carpeta.cjs ../../pruebas/mugi-sumi-laboratorio-v02/entrada/mugi --informe ../evaluaciones/mugi-v14
```
Luego completar la tabla de hipótesis de `evaluaciones/diagnostico-mugi-sumi.md` con los resultados.

## Para comprobar que nada se rompió
```bash
node --test test/analisis.test.cjs          # 15 pruebas del analizador
node ../experimentos/plataformas/prueba.cjs # física a 30/60/144 Hz
node ../experimentos/repaso-fsrs/prueba.cjs  # repaso espaciado (7 comprobaciones)
./regenerar.sh                              # regenera evaluaciones, guía y capturas
python3 ../skills/generar_skills.py         # desde la raíz: regenera las 34 skills
```

## Mapa de estudio (resumen; detalle en MAPA-DE-ESTUDIO.md)
1. Caminata con el arte real · 2. Prueba con jugadores de Asagao · 3. Calibrar el reconocedor con trazos reales ·
4. Repaso espaciado FSRS · 5. Sonido original · 6. Accesibilidad · 7. Luces estilo HD-2D · 8. Animación facial ·
9. Rendimiento en teléfonos · 10. Historia completa · 11. Katakana y kanji · 12. Publicación (cuando Andy decida).
