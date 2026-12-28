# Informe de ciclo: frames

12 fotogramas (352x352), 12 fps, mirando a la derecha.

| Comprobación | Resultado |
| --- | --- |
| Alternancia de patas | ✗ las dos piernas tienen el mismo color: no se puede saber cuál va adelante |
| Tamaño de la cabeza | ✗ variación leve |
| Enlace último → primero | ✓ enlace suave |
| Contacto con el suelo | ✗ algún fotograma flota o se hunde |
| Pie de apoyo (patinaje) | ✗ el pie de apoyo avanza a saltos (patina) |
| Rebote del cuerpo | ✗ el rebote sube una sola vez por ciclo (cojea) |

Pasos detectados: fotograma 1 pata A, fotograma 8 pata A.
Pie de apoyo: 1.96 px/fotograma → mover el personaje a 23.5 px/s.
Cabeza: desviación máxima 2.6 % (fotograma 2).
Enlace: 1.27 × la mediana de cambio entre fotogramas.

## Correcciones propuestas (no redibujan)

| Fotograma | Archivo | Δy (px) | Escala | Redibujar |
| --- | --- | --- | --- | --- |
| 1 | expression_happy-01.png | 2 | 1 |  |
| 2 | expression_happy-02.png | 3 | 1.0265 |  |
| 3 | expression_happy-03.png | 5 | 1 |  |
| 4 | expression_happy-04.png | 15 | 1 |  |
| 5 | expression_happy-05.png | 12 | 1 |  |
| 6 | expression_happy-06.png | 3 | 1 |  |
| 7 | expression_happy-07.png | 3 | 1 |  |
| 8 | expression_happy-08.png | 3 | 1 |  |
| 9 | expression_happy-09.png | 0 | 1 |  |
| 10 | expression_happy-10.png | 0 | 1 |  |
| 11 | expression_happy-11.png | 0 | 1 |  |
| 12 | expression_happy-12.png | 0 | 1 |  |

Las mediciones encuentran problemas; la aprobación es visual (velocidad real y 0,25×).
