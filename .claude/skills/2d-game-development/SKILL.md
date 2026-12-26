---
name: 2d-game-development
description: "Punto de entrada para desarrollar juegos 2D en este proyecto: arquitectura, game loop, estados, elección de tecnología y qué skill usar para cada tarea."
---

# 2d-game-development

**Propósito.** Punto de entrada para desarrollar juegos 2D en este proyecto: arquitectura, game loop, estados, elección de tecnología y qué skill usar para cada tarea.

**Cuándo usarla.** Al empezar cualquier tarea de juego 2D en Mugi Aprende Japonés, o cuando no está claro qué skill aplica.

## Procedimiento
1. Leé `academia-2d/CLAUDE.md` y `INDICE-SKILLS.md`.
2. Respetá la tecnología actual: la app es Next.js; la demo de juego es Canvas 2D + JS sin motor. No migrar sin autorización.
3. Loop con paso fijo (1/60 s) y render interpolado; tiempo de mundo escalable (cámara lenta) separado del tiempo de UI.
4. Máquina de estados por entidad (idle, caminar, saltar, atacar, herido) con transiciones explícitas.
5. Arte separado del código (funciones de dibujo o atlas con JSON).
6. Probá sin navegador con `smoke-ui.cjs` y con capturas; marcá lo que no se pudo ver en un navegador real.

## Errores frecuentes
- Física dependiente de los fps
- Lógica mezclada con dibujo
- Migrar a un motor «porque es mejor» sin pedido

## Criterios de calidad
- Mismo resultado a 30, 60 y 144 Hz
- Estados con transiciones documentadas

## Ejemplo práctico
La demo de la estación Asagao usa lienzo lógico 960 × 540, escala de tiempo 0,15 al escribir y Canvas 2D.

## Herramientas
- academia-2d/motores/comparacion.md
- academia-2d/experimentos/

## Código
```js
let acc = 0, prev = performance.now(); const DT = 1/60;
function frame(now) { acc += Math.min(0.25, (now - prev) / 1000); prev = now;
  while (acc >= DT) { update(DT * timeScale); acc -= DT; } render(acc / DT); requestAnimationFrame(frame); }
```

## Profundización (investigación del 26 de diciembre)
- Animación a 12–24 fps sobre un bucle de 60 Hz (patrón de Cuphead) separa la estética del control.
- El sistema no debe estorbar el viaje (director de Octopath): menos menús entre el jugador y la siguiente escena.

## Validación
Experimento `experimentos/plataformas/` con física idéntica a distintos fps (prueba en Node).

## Limitaciones conocidas
Comparé motores por documentación, no con prototipos de cada uno.

## Fuentes
- Glenn Fiedler, «Fix Your Timestep!» (gafferongames.com)
- Godot, Phaser y PixiJS docs
- Game Developer, «Animating Cuphead» (consultada)
- Unreal Engine, Octopath (consultada)
