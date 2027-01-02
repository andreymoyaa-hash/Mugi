# Laboratorio v03 · caminata, emociones e interfaz (2 ene 2027)

Página para abrir en el navegador: `index.html` (necesita servirse por http por las imágenes;
en Claude está como artefacto «Mugi · Laboratorio v03»).

## Qué usa
- `assets/mugi_walk_sinpincel.webp`: 12_Pruebas › entregas › Gemini-Continuidad-v07 › Revision09 › 05 (8 cuadros).
- `assets/sumi_walk_nueva.webp`: 12_Pruebas › entregas › Nueva Caminata › 07-P1 y 07-P3 (P2 es igual a P1), recortadas
  con `academia-2d/herramientas/py/cortar-hoja.py` y con la escala de P3 igualada a P1.
- `assets/mugi_reacciones.webp`, `mugi_victoria.webp`, `sumi_cartel.webp`: hojas 01, 05 y Sumi 01 de Asagao-v12-Gemini.
- `assets/mugi_walk_v14.webp`, `mugi_idle_v14.webp`, `sumi_walk_v01.webp`: del repo (rama de respaldo, solo lectura).
- `assets/osaka/`: capas de la propuesta A de la estación de Osaka (art-development).

## Pruebas sin navegador
```
NODE_PATH=/opt/node-tools/node_modules node prueba/harness.cjs . capturas prueba/acc.json
```
Renderiza 11 escenas con @napi-rs/canvas. Verifica que todo carga y se dibuja; no reemplaza mirar la
animación en un navegador real (no lo tuve esta noche).

## Lo que mide y lo que no
- Verificado por cálculo: los cuadros 5–8 de Mugi sin pincel repiten 1–4; Sumi nueva tiene un solo paso.
- El cambio de tono de piernas es un parche visual, no arte final.
- La escritura de き solo mira cantidad de trazos y dirección de los tres primeros.
