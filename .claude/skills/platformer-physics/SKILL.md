---
name: platformer-physics
description: "Física de plataformas que se siente bien: gravedad, salto variable, coyote time, jump buffering, colisiones AABB por ejes y plataformas móviles."
---

# platformer-physics

**Propósito.** Física de plataformas que se siente bien: gravedad, salto variable, coyote time, jump buffering, colisiones AABB por ejes y plataformas móviles.

**Cuándo usarla.** Al programar el movimiento de Mugi (o cualquier personaje) en escenas de exploración.

## Procedimiento
1. Paso fijo de 1/60 s.
2. Colisión AABB resolviendo primero x y luego y, contra tiles.
3. Salto: velocidad inicial; si se suelta el botón, cortar la subida (salto variable).
4. Coyote time ~0,1 s después de dejar el borde; jump buffer ~0,1 s antes de aterrizar.
5. Gravedad mayor al caer que al subir; media gravedad cerca del ápice si se mantiene el botón.
6. Plataformas móviles: el personaje hereda su desplazamiento mientras está encima.

## Errores frecuentes
- Atravesar paredes a alta velocidad (usar subpasos)
- Salto que depende de los fps
- Sin tolerancias: el juego se siente injusto

## Criterios de calidad
- Misma altura de salto a cualquier fps
- Saltar justo después del borde funciona

## Ejemplo práctico
Celeste usa coyote time, jump buffering, media gravedad en el ápice y corrección de esquinas (Maddy Thorson, «Celeste & Forgiveness»).

## Herramientas
- academia-2d/experimentos/plataformas/

## Código
```js
if (onGround) coyote = 0.10; else coyote -= dt;  if (jumpPressed) buffer = 0.10; else buffer -= dt;
if (buffer > 0 && coyote > 0) { vy = -JUMP; buffer = coyote = 0; }
if (!jumpHeld && vy < 0) vy *= 0.5;  vy += (vy > 0 ? G_FALL : G_UP) * dt;
```

## Profundización (investigación del 26 de diciembre)
- Celeste además corrige esquinas al chocar con la cabeza, «sube» al jugador a un borde si el dash lo roza y da una ventana de 2 px (un cuarto de tile) para el salto en pared (consultada). Son candidatos para la exploración de Mugi.

## Validación
`node experimentos/plataformas/prueba.cjs` (altura de salto a 30/60/144 Hz y coyote).

## Limitaciones conocidas
No hay pendientes ni colisión continua contra objetos rotados.

## Fuentes
- maddymakesgames.com/articles/celeste_and_forgiveness
- gafferongames.com/post/fix_your_timestep
