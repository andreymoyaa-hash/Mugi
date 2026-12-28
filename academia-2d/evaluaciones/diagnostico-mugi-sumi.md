# Diagnóstico: por qué Mugi camina mejor que Sumi (P1)

Fecha: 2026-12-26. Rama `claude/academia-2d-nocturna`.

## Qué pude revisar y qué no

| Material | ¿Disponible? | Cómo lo revisé |
| --- | --- | --- |
| Caminata de Mugi v14 (`pruebas/demo-animaciones-v14/`) | **No** | — |
| 12 poses de Sumi (`sumi_caminata_12_v01`) y capas (`sumi_capas_v04`) | **No** | — |
| Clips pixel art de Mugi (7 ataques y expresiones, 352 × 352) | Sí | Analizador (cálculo) + fotograma 1 mirado como imagen |
| Ilustraciones de la app (`sumi-writing.png`, `mugi-welcome.png`) | Sí | Mediciones de proporción (cálculo) + vista de la imagen |

Por eso este diagnóstico tiene dos partes: **hallazgos verificados** en el arte que sí existe e
**hipótesis** sobre Sumi, cada una con la prueba exacta que la confirma o la descarta en cuanto
estén los PNG. No acepto ni rechazo el diagnóstico previo (07–12 sin alternancia) sin ver las poses.

## Hallazgos verificados

1. **Proporciones (cálculo).** Mugi y Sumi miden ~2 cabezas. El ancho de la cabeza es ~0,56 del
   alto total en ambos. Las patas ocupan solo el 10–14 % inferior. Con patas tan cortas, en perfil
   los pies **se superponen en la mayoría de los fotogramas**: la lectura de la caminata depende de
   la separación en los contactos y del contraste de color entre pierna cercana y lejana.
2. **La cabeza «respira» en los clips generados de Mugi (cálculo).** En `expression_focus` (idle),
   el ancho de la cabeza varía entre 172 y 180 px (±2,7 %) sin que la pose lo pida; en
   `expression_happy`, ±2,6 %. En un idle pasa por respiración; **en una caminata, más de 2 % se lee
   como cabeza que cambia de tamaño.** Es el síntoma esperable en poses generadas por IA una por una.
3. **Los pies no están siempre en la misma fila (cálculo).** En `expression_focus` el borde inferior
   cambia 2 px entre fotogramas (337 → 338). En `expression_happy` hay un salto de 15 px que sí es
   intencional (brinco). Para la caminata de Sumi, cualquier ajuste manual de altura por fotograma
   debe medirse contra la suela, no a ojo.
4. **El puntero de la ilustración de la app está en la mano izquierda de Sumi (visual).** En
   `sumi-writing.png` (vista frontal) Sumi sostiene el puntero con la mano que queda a la derecha del
   espectador, es decir, su mano **izquierda** anatómica, y la pizarra con la derecha. La identidad
   pedida dice «puntero en mano derecha anatómica, libro en la izquierda». **Decisión de Andy
   (2026-12-26): mano derecha.** `sumi-writing.png` queda marcada como ilustración que no coincide.
5. **Mirando a la derecha, la mano derecha es la cercana.** Para un personaje de perfil hacia la
   derecha, su lado derecho queda hacia la cámara. Entonces: Sumi lleva el puntero en la mano
   **cercana** y el libro en la **lejana** (parcialmente tapado). Mugi, zurdo, lleva el pincel en la
   mano **lejana**. Un accesorio que «cambia de mano» suele ser una pose dibujada pensando en el otro
   lado.

## Hipótesis sobre Sumi (ordenadas por probabilidad) y cómo verificarlas

| # | Hipótesis | Prueba | Arreglo |
| --- | --- | --- | --- |
| 1 | 07–12 repiten la pierna adelantada de 01–06 | `alternation`: «la segunda mitad repite la primera» o signo de color que no se invierte entre los contactos 01 y 07 | Redibujar 07–12 con la otra pierna adelante. **No se arregla moviendo fotogramas** ni espejando (los accesorios cambiarían de mano). |
| 2 | Las dos piernas tienen el mismo color, así que no se sabe cuál va adelante | `alternation`: «las dos piernas tienen el mismo color» | Pierna lejana 15–20 % más oscura (valor) en todas las poses. |
| 3 | La túnica tapa las rodillas y el paso no se lee | Onion skin: la silueta inferior casi no cambia | Zancada mayor que el largo del pie en los contactos; que la túnica se abra un poco en contact. |
| 4 | Con las dos manos ocupadas no hay balanceo de brazos y parece marioneta | `bob` plano o una sola onda | Contrarrotación de hombros; libro y puntero con 1 fotograma de retraso. |
| 5 | Ajustes de altura a mano rompen el apoyo | `groundContact` con desfases | `proposeFixes` (Δy por fotograma, sin redibujar). |
| 6 | La cabeza cambia de tamaño entre poses | `headScale` > 2 % | Escala uniforme por fotograma si la deriva es ≤ 6 %; si es mayor, redibujar. |
| 7 | El 12 es una copia del 01 o salta | `loopSeam` < 0,3 (copia) o > 2 (salto) | El 12 debe ser el intermedio antes del contacto 01, nunca su copia. |
| 8 | El ritmo no corresponde a la distancia | En el modo «Error: misma cadencia» del laboratorio, el pie de Sumi se aleja hasta ~12 px de su huella | Sumi a más fps que Mugi (11,7 frente a 8,8 a 40 px/s en la maqueta), o avanzar la fase por distancia. |

## Por qué Mugi probablemente funciona mejor (a confirmar con v14)

- Piernas más largas en proporción y un cuerpo más estrecho: los pies se separan en los contactos.
- Contraste de color entre pierna cercana y lejana (gris claro y gris oscuro).
- Una sola mano ocupada: el brazo libre balancea y marca la oposición con la pierna.
- Cola con anillos: el movimiento secundario de la cola se lee mejor.

## Cómo cerrar el diagnóstico con los archivos reales (15 minutos)

1. Copiar los PNG a `pruebas/mugi-sumi-laboratorio-v02/entrada/{mugi,sumi}/`.
2. `node academia-2d/herramientas/cli/analizar-carpeta.cjs <carpeta> --informe <carpeta>` para cada uno.
3. Abrir `pruebas/mugi-sumi-laboratorio-v02/index.html`, sección 3, cargar los PNG y mirar a 1× y 0,25×.
4. Probar órdenes alternativos en el campo «Orden de Sumi» (por ejemplo, si 07–12 son buenas poses
   pero con la pierna equivocada, no hay orden que lo arregle: va a redibujo).
5. Redibujar solo lo que el informe marque como «redibujar», con `academia-2d/animacion/guia-sumi-caminata/GUIA.md`.

## Con el arte real (28 dic)
Las 12 poses v01 de Sumi repiten la misma pierna adelante en los dos contactos (01 y 09) y parecen tener tres apoyos en 12 cuadros. Detalle en `sumi-real-12-v01/LEEME.md`.
