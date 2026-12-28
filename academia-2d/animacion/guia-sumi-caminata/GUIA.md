# Guía de dibujo: caminata de Sumi en 12 fotogramas

> **Estado 28 dic**: las 12 poses v01 de Andy (rama `respaldo/asagao-karakasa`) tienen bien la cabeza, el suelo, el
> enlace, el rebote y la identidad (puntero en la derecha, libro en la izquierda). Lo que falta es el segundo paso:
> 01 y 09 tienen la misma pierna adelante y no hay contacto con la pierna lejana adelante. Pedido: dibujar el ciclo
> con la tabla de 12 poses de abajo, tomando la pose 01 de v01 como primer contacto y la 07 con la pierna lejana
> adelante, 15–20 % más oscura. Detalle: `../../evaluaciones/sumi-real-12-v01/LEEME.md`.

Para que una persona, ChatGPT o Gemini dibujen (o redibujen) las poses. La hoja
`hoja-referencia-sumi-12.png` muestra la maqueta de cada pose con el esqueleto: es una **referencia de
posición**, no de estilo. El estilo y el diseño salen del arte aprobado de Sumi.

## Identidad que no cambia

- Tanuki robusto, ~2 cabezas de alto. Cabeza ≈ 0,56 del alto total de ancho.
- Haori verde abierto, túnica crema debajo. Cola corta, gruesa, **sin anillos**.
- **Puntero en la mano derecha anatómica, libro en la izquierda** (decisión de Andy, 2026-12-26).
  Ojo: la ilustración `sumi-writing.png` de la app lo tiene en la izquierda y **no coincide**; no la
  uses como referencia de manos. Mirando a la derecha, la derecha
  es la mano cercana: el puntero queda delante del cuerpo y el libro detrás, tapado en parte.
- Antifaz con manchas separadas en los ojos (no un antifaz continuo como Mugi).

## Reglas técnicas para los 12 PNG

1. Mismo lienzo para los 12 (por ejemplo 352 × 352), fondo transparente, sin recortar por pose.
2. Línea de suelo fija: la suela del pie apoyado toca siempre la misma fila de píxeles.
3. Mirando a la derecha. Caminata en el sitio: la cadera queda siempre en la misma x.
4. Pierna lejana (izquierda) **15–20 % más oscura** que la cercana, en las 12 poses.
5. La cabeza no cambia de tamaño ni de forma. Solo sube y baja con el cuerpo.
6. Nombres `01.png` … `12.png`.

## Las 12 poses

Valores en % del alto total, medidos en la maqueta (x positiva = hacia delante, desde la cadera).
«Sube» es cuánto se separa el pie del suelo.

| # | Pose | Cadera | Pie cercano (derecho) | Pie lejano (izquierdo) | Cuerpo, cola y accesorios |
| --- | --- | --- | --- | --- | --- |
| 01 | Contact, pie **cercano** adelante | media | x +9,5, talón apoyado, punta arriba | x −6, apoyado, talón empezando a subir | Brazos casi quietos; puntero adelantado 1 px |
| 02 | Down | **la más baja** (1,2 por debajo de 01) | x +7, pie plano, rodilla doblada | x −8, sobre la punta | Cuerpo aplastado 2 % en vertical; cola sigue subiendo |
| 03 | Down → passing | media | x +4,5, apoyado | x −9, se despega (sube 1) | Haori con 1 fotograma de retraso hacia atrás |
| 04 | Passing | alta | x +2, recto bajo la cadera | x −4,5, pasa por delante levantado (sube 3) | Rodillas se cruzan; el lejano va **detrás** |
| 05 | Up | **la más alta** (3,8 por encima de 01) | x −1, empuja con la punta | x +2, en el aire (sube 3) | Cabeza en el punto más alto, 1 fotograma después que la cadera |
| 06 | Up → contact | alta | x −3, apoyado | x +7, bajando (sube 2) | Libro y puntero vuelven con retraso |
| 07 | Contact, pie **lejano** adelante | media | x −6, talón subiendo | x +9,5, talón apoyado | Igual que 01 con las piernas intercambiadas |
| 08 | Down | la más baja | x −8, sobre la punta | x +7, plano | Igual que 02 intercambiado |
| 09 | Down → passing | media | x −9, se despega | x +4,5, apoyado | |
| 10 | Passing | alta | x −4,5, pasa por delante | x +2, recto | El cercano pasa **por delante** del lejano |
| 11 | Up | la más alta | x +2, en el aire | x −1, empuja con la punta | |
| 12 | Up → contact | alta | x +7, bajando | x −3, apoyado | **No es una copia de 01**: es el paso previo |

Comprobación rápida: en 01 el pie de adelante es el **claro** (cercano); en 07 el de adelante es el
**oscuro** (lejano). Si en 07 el de adelante es claro, Sumi da dos pasos con la misma pata.

Datos completos por fotograma: `poses-sumi-12.json`. Para Mugi: `poses-mugi-12.json`.

## Pedido para ChatGPT o Gemini (plantilla)

Adjuntar: el arte aprobado de Sumi (diseño y estilo; si es `sumi-writing.png`, avisar que sus manos
están invertidas), `hoja-referencia-sumi-12.png` (posición) y,
si existe, la pose aprobada de caminata (`sumi_pose_caminata_v05`).

> Dibujá a Sumi, el tanuki de la imagen de diseño adjunta, en la pose **{número y nombre}** de una
> caminata de 12 fotogramas vista de perfil, mirando a la derecha. Usá la hoja de referencia adjunta
> solo para la posición de piernas, cadera y cabeza; el diseño, los colores y el estilo deben ser
> exactamente los de la imagen de diseño, salvo las manos: en la imagen de diseño el puntero está en la
> mano izquierda y eso está mal; en esta pose va en la mano derecha. Conservá: haori verde, túnica crema, cola corta sin anillos,
> puntero en la mano derecha (la cercana, delante del cuerpo), libro en la mano izquierda (la lejana,
> detrás). La pierna izquierda (lejana) es un 15–20 % más oscura que la derecha. Pie {cercano/lejano}
> adelante. Lienzo {ancho} × {alto} px, fondo transparente, el mismo encuadre que las otras poses: la
> suela del pie apoyado toca la fila {y} y la cadera está en la columna {x}. No cambies el tamaño de la
> cabeza ni agregues efectos, sombras de suelo, desenfoque ni fondo.

Pedir una pose por mensaje, siempre adjuntando las mismas referencias, y revisar cada resultado
con `analizar-carpeta.cjs` antes de pedir la siguiente.

## Criterios de aceptación

- `analizar-carpeta.cjs`: alternancia ✓, cabeza ≤ 2 %, enlace entre 0,3 y 2, contacto ✓.
- En el laboratorio v02, sección 3: a 1× no se nota ningún tirón en 12 → 01; a 0,25× el pie apoyado
  no se mueve respecto del suelo (modo de avance por fotograma).
- Revisión de Andy a velocidad real. Las métricas no reemplazan esa mirada.
