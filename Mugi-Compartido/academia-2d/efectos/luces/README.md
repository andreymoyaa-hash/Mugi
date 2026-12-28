# Luces de estación (experimento de efectos)

Prueba de iluminación nocturna sobre el fondo de Asagao con Canvas 2D, sin librerías:
1. Capa de oscuridad aparte, con huecos de luz recortados por degradados radiales.
2. Color de cada luz sumado con el modo `lighter`.
3. Resplandor dibujado a 1/4 de resolución y escalado (más barato que un desenfoque).
4. Viñeta opcional.

Las luces están donde el fondo ya muestra una fuente (lámparas del techo, máquina expendedora, cartel de salida),
más una luz que sigue a Mugi (tocar o arrastrar). Controles: nivel de noche, resplandor, parpadeo, viñeta y
reducir movimiento (también respeta la preferencia del sistema).

**Verificado**: capturas fijas `captura-noche.webp` y `captura-tarde.webp` miradas como imagen; sin errores de script
en la prueba de humo. **No verificado**: cómo se ve en movimiento y cuánto tarda en un teléfono (en el contenedor,
unos 7,5 ms por fotograma con un lienzo de Node, que no es un navegador).

Para el juego: dibujar la oscuridad y las luces una vez por cambio de escena cuando las luces no se mueven, y
actualizar solo la luz de Mugi.
