---
name: game-ui-design
description: "Interfaz de juego educativo: HUD mínimo, lienzo de escritura grande, textos en español con japonés legible y controles táctiles."
---

# game-ui-design

**Propósito.** Interfaz de juego educativo: HUD mínimo, lienzo de escritura grande, textos en español con japonés legible y controles táctiles.

**Cuándo usarla.** Al diseñar HUD, menús, lienzo de escritura y botones.

## Procedimiento
1. HUD mínimo: corazones, energía de tinta y kana objetivo.
2. Japonés con Noto Sans JP; furigana cuando haga falta; tamaño ≥ 24 px para kana.
3. Lienzo de escritura ≥ 280 px en móvil, con zona de rechazo de palma.
4. Botones táctiles ≥ 44 px; teclado y control como alternativas.
5. Contraste AA; modo de movimiento reducido.

## Errores frecuentes
- Kana pequeños
- Botones táctiles diminutos
- Información crítica solo por color

## Criterios de calidad
- Usable con una mano en 390 px de ancho
- Contraste ≥ 4,5:1

## Ejemplo práctico
Capturas de la app en 390 px (`capturas/escribir-390.png`).

## Herramientas
- docs/design/tokens.css

## Profundización (investigación del 26 de diciembre)
- Nivel básico de Game Accessibility Guidelines: alto contraste, tamaño de letra legible por defecto, no transmitir información solo con color ni solo con sonido, controles táctiles grandes y separados, controles reasignables, volúmenes separados, subtítulos claros, texto al ritmo del jugador y ajustes que se recuerden (consultada).

## Validación
Capturas a 390 y 1440 px.

## Limitaciones conocidas
No probé en un teléfono real.

## Fuentes
- WCAG 2.2
- docs/design/DIRECCION_VISUAL.md
- gameaccessibilityguidelines.com/basic (consultada)
