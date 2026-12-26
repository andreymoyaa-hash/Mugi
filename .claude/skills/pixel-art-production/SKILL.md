---
name: pixel-art-production
description: "Producción y limpieza de pixel art: paletas limitadas, clusters, contornos, antialias selectivo, dithering, hue shifting y render pixel perfect."
---

# pixel-art-production

**Propósito.** Producción y limpieza de pixel art: paletas limitadas, clusters, contornos, antialias selectivo, dithering, hue shifting y render pixel perfect.

**Cuándo usarla.** Al dibujar, limpiar o revisar sprites, tiles o fondos en pixel art, o al convertir arte generado a pixel art.

## Procedimiento
1. Paleta limitada (8–32 colores por personaje); sombras con cambio de tono, no solo más oscuro (hue shifting).
2. Clusters limpios: evitá píxeles sueltos y «jaggies» (escalones irregulares) en curvas.
3. Antialias solo hacia adentro y en curvas grandes; nunca contra el fondo transparente.
4. Dithering con moderación, en superficies grandes y estáticas.
5. Revisá semitransparencias: en sprites deben ser 0 % o casi.
6. Render: escala entera, vecino más cercano, cámara redondeada.

## Errores frecuentes
- Semitransparencias en el borde (halo al cambiar de fondo)
- Cientos de colores en un sprite «pixel art» generado
- Escalar 1,5×

## Criterios de calidad
- Colores únicos dentro de la paleta
- 0–1 % de píxeles semitransparentes
- Sin halo sobre fondo magenta

## Ejemplo práctico
El Studio midió 643 colores y 8,8 % de semitransparencia en la maqueta (dibujada con suavizado): se ve bien pero **no** es pixel art limpio.

## Herramientas
- Animation Studio (paleta, «Píxeles semitransparentes», fondo magenta)
- Aseprite
- Lospec (paletas)

## Código
```js
ctx.imageSmoothingEnabled = false; canvas.style.imageRendering = 'pixelated';
const z = Math.max(1, Math.floor(Math.min(innerWidth / W, innerHeight / H))); // zoom entero
```

## Validación
Paleta y semitransparencia en el Studio; vista sobre fondo magenta.

## Limitaciones conocidas
No tengo un editor de pixel art: reviso y preparo, no pinto a mano.

## Fuentes
- Lospec palette list
- Pedro Medeiros (Saint11) tutoriales
- investigación 02
