# Informe de ciclo: frames

12 fotogramas (384x384), 12.5 fps, mirando a la derecha.

| Comprobación | Resultado |
| --- | --- |
| Alternancia de patas | ✗ las dos piernas tienen el mismo color: no se puede saber cuál va adelante |
| Tamaño de la cabeza | ✗ la cabeza cambia de tamaño |
| Enlace último → primero | ✓ enlace suave |
| Contacto con el suelo | ✗ algún fotograma flota o se hunde |
| Pie de apoyo (patinaje) | ✓ apoyo algo irregular |
| Rebote del cuerpo | ✗ el rebote sube una sola vez por ciclo (cojea) |

Pasos detectados: fotograma 1 pata A, fotograma 9 pata B.
Pie de apoyo: 4.19 px/fotograma → mover el personaje a 52.4 px/s.
Cabeza: desviación máxima 5.8 % (fotograma 4).
Enlace: 0.47 × la mediana de cambio entre fotogramas.

## Correcciones propuestas (no redibujan)

| Fotograma | Archivo | Δy (px) | Escala | Redibujar |
| --- | --- | --- | --- | --- |
| 1 | walk-01.png | 0 | 1 |  |
| 2 | walk-02.png | 3 | 1 |  |
| 3 | walk-03.png | 3 | 0.9789 |  |
| 4 | walk-04.png | 4 | 0.9453 |  |
| 5 | walk-05.png | 0 | 0.9514 |  |
| 6 | walk-06.png | 1 | 1 |  |
| 7 | walk-07.png | 4 | 1.0256 |  |
| 8 | walk-08.png | 1 | 1 |  |
| 9 | walk-09.png | 1 | 1 |  |
| 10 | walk-10.png | 1 | 1.0244 |  |
| 11 | walk-11.png | 2 | 1.0209 |  |
| 12 | walk-12.png | 1 | 1 |  |

Las mediciones encuentran problemas; la aprobación es visual (velocidad real y 0,25×).
