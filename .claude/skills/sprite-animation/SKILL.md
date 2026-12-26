---
name: sprite-animation
description: "Producir y reproducir animaciones de sprites cuadro a cuadro: timing por fotograma, estados, eventos de golpe y nitidez pixel perfect."
---

# sprite-animation

**Propósito.** Producir y reproducir animaciones de sprites cuadro a cuadro: timing por fotograma, estados, eventos de golpe y nitidez pixel perfect.

**Cuándo usarla.** Al integrar clips (idle, ataques, expresiones) en el juego o al definir cómo se reproducen.

## Procedimiento
1. Definí cada clip con duración por fotograma (no solo fps): sostené más las poses clave.
2. Un origen fijo por clip; alineá clips entre sí por los pies, con un desplazamiento común por clip.
3. Marcá fotogramas de evento (lanzamiento, impacto) en datos, no en código suelto.
4. Ataques: una sola reproducción y vuelta al estado anterior; bucles solo en idle/caminata.
5. Nitidez: `imageSmoothingEnabled = false`, escala entera, posiciones redondeadas a píxel de pantalla.
6. Caja de colisión estable, independiente de cola, efectos y accesorios.

## Errores frecuentes
- Usar el GIF de referencia como sprite
- Disparar un proyectil por fotograma
- Escalas no enteras que mezclan píxeles
- Eventos pendientes tras salir del combate

## Criterios de calidad
- Sin borrosidad a ningún zoom entero
- Un evento por ejecución
- Transiciones solo en fotogramas marcados

## Ejemplo práctico
El pack de Mugi trae `frameDurationsMs` y `releaseEvent.frame` en null: la demo fijó pincelada 6, carga 9 y especial 10 mirando los fotogramas.

## Herramientas
- Animation Studio (fps, velocidad, paso a paso)
- Phaser `anims.create` con `duration` por frame, PixiJS `AnimatedSprite`, Godot `SpriteFrames`

## Código
```js
const clip = { frames, durations: [100,100,120,100], loop: false, events: { 5: 'release' } };
function update(dtMs) { acc += dtMs; while (acc >= clip.durations[i]) { acc -= clip.durations[i]; i++;
  if (clip.events[i]) emit(clip.events[i]); if (i >= clip.frames.length) { i = clip.loop ? 0 : clip.frames.length - 1; if (!clip.loop) done(); } } }
```

## Profundización (investigación del 26 de diciembre)
- Cuphead corre la animación a 24 fps y el juego a 60: el desplazamiento va a 60 y el dibujo a 24 (consultada). Para Mugi: animaciones a 12 fps sobre un bucle de 60 Hz mantienen el aspecto de pixel art y el control inmediato.
- Phaser: `anims.create({ key, frames: [{ key, frame, duration }], frameRate, repeat })`; la duración por fotograma solo se respeta a la velocidad nativa; para cambiar la velocidad sin perderla, usar `sprite.anims.timeScale`. Un bucle infinito nunca emite ANIMATION_COMPLETE; `chain()` encola la siguiente (docs de Phaser, consultada).
- Los ataques de una sola vez deben escucharse con el evento de fin propio del clip (`animationcomplete-<clave>` en Phaser), no con temporizadores sueltos.

## Validación
Paso a paso en el Studio y la prueba de humo del juego (contador de proyectiles = 1).

## Limitaciones conocidas
No cubre animación esquelética (ver character-rigging).

## Fuentes
- mugi-demo/assets-originales/ataques-y-expresiones/LEEME_Claude.md
- docs.phaser.io (Animations)
- pixijs.com/8.x/guides/components/sprite-sheets
- phaser.io/oss/docs/phaser/concepts/animations (consultada)
- Game Developer, «Animating Cuphead» (consultada)
