---
name: sprite-sheet-production
description: "Armar, cortar y documentar hojas de sprites (atlas) con su JSON, sin márgenes erróneos ni sangrado entre celdas."
---

# sprite-sheet-production

**Propósito.** Armar, cortar y documentar hojas de sprites (atlas) con su JSON, sin márgenes erróneos ni sangrado entre celdas.

**Cuándo usarla.** Al exportar o importar atlas, o cuando aparecen líneas de píxeles de la celda vecina.

## Procedimiento
1. Celdas del mismo tamaño, sin recortar por pose; anotá columnas, filas, tamaño, margen y espaciado.
2. JSON con `frameWidth`, `frameHeight`, `columns`, `frameCount`, `frameDurationsMs` (formato del pack de Mugi).
3. Si hay filtrado o mipmaps, dejá 1–2 px de extrusión o espaciado.
4. Potencias de dos solo si el motor lo pide; WebP sin pérdida para la web.
5. Verificá cargando la hoja en el Studio con su JSON y comparando contra los PNG sueltos.

## Errores frecuentes
- Recortar transparencias por fotograma (cambia el pivote)
- Margen distinto del declarado
- Mezclar escalas en una misma hoja

## Criterios de calidad
- El corte del Studio coincide píxel a píxel con los PNG sueltos
- Pivote documentado

## Ejemplo práctico
`expression_focus/spritesheet.png`: 4 × 3 celdas de 352 px, 12 fotogramas de 100 ms, margen 0.

## Herramientas
- Animation Studio (Hoja de sprites + animation.json)
- Aseprite (export sheet + JSON)
- TexturePacker

## Código
```js
for (let i = 0; i < meta.frameCount; i++) {
  const sx = meta.margin + (i % meta.columns) * (meta.frameWidth + meta.spacing);
  const sy = meta.margin + Math.floor(i / meta.columns) * (meta.frameHeight + meta.spacing); }
```

## Profundización (investigación del 26 de diciembre)
- Aseprite exporta hoja + JSON con etiquetas por animación (tags) y duración por fotograma; ese JSON se puede traducir al formato del pack de Mugi.
- Si una hoja se muestra con filtrado o mipmaps, dejá 1–2 px de extrusión; con vecino más cercano y escala entera suele bastar espaciado 0, como en el pack de Mugi.

## Validación
Comparar el corte con los PNG sueltos (diferencia 0).

## Limitaciones conocidas
No empaqueta hojas: solo corta y valida.

## Fuentes
- codeandweb.com tutoriales de PixiJS
- pack de Mugi (manifest.json)
- Game Developer, «Road to the IGF: Celeste» (Aseprite para el pixel art, consultada)
