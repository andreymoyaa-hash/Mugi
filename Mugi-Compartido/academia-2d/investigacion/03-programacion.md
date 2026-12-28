# Programación de videojuegos 2D (P4)

## Bucle de juego
- **Paso fijo** con acumulador e interpolación (Glenn Fiedler, «Fix Your Timestep!», consultada):
  el render produce tiempo y la simulación lo consume en pasos de `dt`; `alpha = acc / dt` para
  interpolar; limitar el tiempo por fotograma (0,25 s) evita la «espiral de la muerte».
- **Escala de tiempo** del mundo separada del tiempo de la interfaz: la demo ya baja el mundo a
  ×0,15 mientras se escribe y deja el lienzo de escritura a velocidad normal.
- Probado esta noche: `experimentos/plataformas/` da el mismo ápice de salto a 30, 60 y 144 Hz.

## Arquitectura
- **Máquina de estados** por personaje con transiciones permitidas solo en fotogramas marcados.
- **Eventos** (pub/sub) para «acierto de escritura», «impacto», «derrota», con id de combate para
  cancelar lo pendiente.
- **ECS**: útil con cientos de entidades; para Mugi (pocas entidades) basta composición simple.
- Arte separado de la lógica (ya es así en la demo).

## Controles de plataformas (Celeste, consultada)
Coyote time, jump buffering, media gravedad en el ápice si se mantiene el botón, corrección de
esquinas y ventanas amplias para el salto en pared (2 px, un cuarto de tile). Implementados los tres
primeros en `experimentos/plataformas/physics.js`.

## Colisiones
- AABB contra tiles resolviendo x y luego y. Subpasos cuando la velocidad supera medio tile por
  paso (evita atravesar paredes).
- Hitbox (lo que golpea) y hurtbox (lo que recibe) separadas de la caja del cuerpo. La caja del
  cuerpo no cambia con la cola, el pincel ni los efectos.

## Compañero, cámara, guardado, entrada
- Compañero por rastro de posiciones (ver skill `companion-ai`), animación avanzada por distancia.
- Cámara con zona muerta y suavizado, posición redondeada al píxel.
- Guardado versionado (ya existe `lib/storage.ts`).
- Teclado, mando (Gamepad API) y táctil con botones ≥ 44 px; accesibilidad: movimiento reducido.

## Fuentes
- gafferongames.com/post/fix_your_timestep (consultada).
- maddymakesgames.com/articles/celeste_and_forgiveness (consultada).
- docs.godotengine.org, «Using AnimationTree» (resultado de búsqueda; referencia).
- phaser.io/docs (Animations; la página redirige a phaser.io/oss/docs) y pixijs.com/8.x/guides.
