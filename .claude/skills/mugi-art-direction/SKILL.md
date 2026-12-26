---
name: mugi-art-direction
description: "Reglas de dirección de arte de Mugi (mapache zurdo, diseño v14) para dibujar, animar o pedir arte nuevo."
---

# mugi-art-direction

**Propósito.** Reglas de dirección de arte de Mugi (mapache zurdo, diseño v14) para dibujar, animar o pedir arte nuevo.

**Cuándo usarla.** Siempre que se cree, se pida o se revise arte de Mugi.

## Procedimiento
1. Identidad: mapache gris, antifaz oscuro continuo, cola con anillos, sudadera lavanda con capucha, mochila azul, pincel japonés.
2. **Zurdo**: el pincel va en la mano izquierda anatómica. Mirando a la derecha, es la mano lejana.
3. Conservá el diseño v14 de la caminata; no lo redibujes sin pedido.
4. Proporción: ~2 cabezas; ancho de cabeza ≈ 0,56 del alto (pixel art 352 px).
5. En el juego: 0,44 px lógicos por px del clip de referencia; nitidez pixel perfect.
6. Al integrar clips nuevos, calibrar escala y pies contra `expression_focus` (ver calibrar-sprites.py).

## Errores frecuentes
- Pincel en la mano derecha
- Antifaz partido como el de Sumi
- Cabeza que varía entre clips

## Criterios de calidad
- Pincel en la izquierda en todas las poses
- Cabeza ±2 % entre clips tras calibrar

## Ejemplo práctico
Clip `expression_focus` fotograma 1: referencia neutral de pose y escala.

## Herramientas
- Animation Studio
- mugi-demo/pruebas/calibrar-sprites.py

## Profundización (investigación del 26 de diciembre)
- Vara de calidad: Mugi debe cumplir los criterios de `academia-2d/investigacion/07-vara-de-calidad.md` (consistencia ±1 %, poses clave legibles sin intermedios, estado de la tinta visible en el pincel).

## Validación
Superposición con `expression_focus-01` y analizador.

## Limitaciones conocidas
La caminata v14 no estaba en el repositorio esta noche; sus medidas quedan pendientes.

## Fuentes
- mugi-demo/assets-originales/ataques-y-expresiones/LEEME_Claude.md
- docs/design/DIRECCION_VISUAL.md
