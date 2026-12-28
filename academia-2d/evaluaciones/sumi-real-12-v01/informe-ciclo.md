# Informe de ciclo: poses

12 fotogramas (384x384), 12.5 fps, mirando a la derecha.

| Comprobación | Resultado |
| --- | --- |
| Alternancia de patas | ✗ la misma pata adelanta dos veces seguidas |
| Tamaño de la cabeza | ✓ estable |
| Enlace último → primero | ✓ enlace suave |
| Contacto con el suelo | ✓ pies en el suelo |
| Pie de apoyo (patinaje) | – no se puede medir: los pies se superponen en casi todos los fotogramas |
| Rebote del cuerpo | ✓ dos subidas por ciclo |

Pasos detectados: fotograma 1 pata A, fotograma 9 pata A.
Cabeza: desviación máxima 0.5 % (fotograma 5).
Enlace: 0.70 × la mediana de cambio entre fotogramas.

## Correcciones propuestas (no redibujan)

| Fotograma | Archivo | Δy (px) | Escala | Redibujar |
| --- | --- | --- | --- | --- |
| 1 | sumi_walk_01.png | 0 | 1 |  |
| 2 | sumi_walk_02.png | 0 | 1 |  |
| 3 | sumi_walk_03.png | 0 | 1 |  |
| 4 | sumi_walk_04.png | 0 | 1 |  |
| 5 | sumi_walk_05.png | 1 | 1 |  |
| 6 | sumi_walk_06.png | 0 | 1 |  |
| 7 | sumi_walk_07.png | 0 | 1 |  |
| 8 | sumi_walk_08.png | 1 | 1 |  |
| 9 | sumi_walk_09.png | 0 | 1 |  |
| 10 | sumi_walk_10.png | 0 | 1 |  |
| 11 | sumi_walk_11.png | 1 | 1 |  |
| 12 | sumi_walk_12.png | 0 | 1 |  |

Las mediciones encuentran problemas; la aprobación es visual (velocidad real y 0,25×).
