---
name: game-debugging
description: "Depurar juegos 2D: panel de desarrollo, paso a paso, cámara lenta, cajas visibles, registro de eventos y pruebas sin navegador."
---

# game-debugging

**Propósito.** Depurar juegos 2D: panel de desarrollo, paso a paso, cámara lenta, cajas visibles, registro de eventos y pruebas sin navegador.

**Cuándo usarla.** Cuando algo falla y no es evidente, o para preparar herramientas de revisión.

## Procedimiento
1. Panel de desarrollo (F2) con estado actual, cajas de colisión y fotograma.
2. Avance fotograma a fotograma y velocidad 0,25×.
3. Registro de eventos de combate con id de combate.
4. Pruebas de humo sin navegador con jsdom + canvas (`smoke-ui.cjs`).
5. Reproducir con semilla fija cuando hay azar.

## Errores frecuentes
- Depurar con console.log por fotograma
- Afirmar que se probó en navegador cuando fue en jsdom

## Criterios de calidad
- El error se reproduce con pasos escritos
- La prueba queda guardada

## Ejemplo práctico
`smoke-ui.cjs` encontró en minutos que `window.eval` sin `runScripts` no expone variables globales.

## Herramientas
- academia-2d/herramientas/cli/smoke-ui.cjs
- mugi-demo/demo/js/devpanel.js

## Código
```js
NODE_PATH=<node_modules con jsdom y @napi-rs/canvas> node smoke-ui.cjs pagina.html salida acciones.json
```

## Profundización (investigación del 26 de diciembre)
- Para errores de animación, registrá el nombre del clip y el fotograma junto a cada evento; un evento de fin que nunca llega suele ser un bucle infinito (en Phaser, un clip con repeat −1 no emite ANIMATION_COMPLETE).

## Validación
La prueba de humo devuelve «Sin errores de script».

## Limitaciones conocidas
jsdom no prueba CSS, tacto ni rendimiento.

## Fuentes
- jsdom docs
- phaser.io/oss/docs/phaser/concepts/animations (consultada)
