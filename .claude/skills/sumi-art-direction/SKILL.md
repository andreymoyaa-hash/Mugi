---
name: sumi-art-direction
description: "Reglas de dirección de arte de Sumi (tanuki maestro, puntero y libro) para dibujar, animar o pedir arte nuevo, con la guía de la caminata de 12 fotogramas."
---

# sumi-art-direction

**Propósito.** Reglas de dirección de arte de Sumi (tanuki maestro, puntero y libro) para dibujar, animar o pedir arte nuevo, con la guía de la caminata de 12 fotogramas.

**Cuándo usarla.** Siempre que se cree, se pida o se revise arte de Sumi, en especial su caminata.

## Procedimiento
1. Identidad: tanuki robusto, haori verde, túnica crema, cola corta sin anillos, manchas de ojos separadas.
2. Puntero en la mano **derecha** anatómica (cercana al mirar a la derecha), libro en la izquierda (lejana).
3. Pierna lejana 15–20 % más oscura en perfil.
4. Más pesado que Mugi: baja más en down, zancada más corta, más pasos por segundo.
5. Brazos casi sin balanceo (manos ocupadas): el movimiento pasa a hombros, torso, haori y cola con 1 fotograma de retraso.
6. Usá `academia-2d/animacion/guia-sumi-caminata/GUIA.md` y su hoja de referencia para pedir poses.

## Errores frecuentes
- Copiar 01–06 como 07–12 (misma pata)
- Puntero en la mano izquierda: así está en `sumi-writing.png`, que no coincide (Andy decidió la derecha el 2026-12-26)
- Cola con anillos (es de Mugi)
- Cabeza que crece en la segunda mitad

## Criterios de calidad
- Analizador en ✓ y revisión visual de Andy
- Accesorios en su mano en las 12 poses

## Ejemplo práctico
Laboratorio v02: a 40 px/s Sumi necesita 11,7 fps frente a 8,8 de Mugi para no patinar.

## Herramientas
- guia-sumi-caminata/ (GUIA.md, hoja, poses-sumi-12.json)
- pruebas/mugi-sumi-laboratorio-v02/

## Profundización (investigación del 26 de diciembre)
- Puntero en la mano derecha anatómica: decisión de Andy del 26 de diciembre. `sumi-writing.png` no coincide y no sirve como referencia de manos.
- Pliegues del haori anclados siempre en el mismo punto; no espejar a Sumi para la segunda mitad (es asimétrica).

## Validación
`analizar-carpeta.cjs` sobre las 12 poses + sección 3 del laboratorio.

## Limitaciones conocidas
Las poses reales de Sumi no estaban en el repositorio; la guía usa medidas de una maqueta.

## Fuentes
- academia-2d/evaluaciones/diagnostico-mugi-sumi.md
- public/assets/mugi/characters/sumi-writing.png
- Decisión de Andy (canal mugi, 26 de diciembre)
