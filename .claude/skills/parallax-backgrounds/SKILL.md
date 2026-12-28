---
name: parallax-backgrounds
description: "Parallax multicapa nítido: factores por capa, repetición sin costuras y cámara redondeada."
---

# parallax-backgrounds

**Propósito.** Parallax multicapa nítido: factores por capa, repetición sin costuras y cámara redondeada.

**Cuándo usarla.** Al desplazar fondos en un juego de scroll lateral.

## Procedimiento
1. Factor por capa (cielo 0,05, lejano 0,2, edificios 0,5, suelo 1, primer plano 1,2).
2. Cada capa repetible en x; probá sus costuras.
3. Redondeá la posición de cada capa al píxel de pantalla.
4. Primer plano con poca opacidad o fuera del área de juego.

## Errores frecuentes
- Capas que tiemblan por posiciones fraccionarias
- Primer plano que tapa al personaje

## Criterios de calidad
- Sin temblor a velocidad lenta
- Sin costura

## Ejemplo práctico
`layers/01_cielo.png` … `11_atmosfera.png` en cada propuesta de fondo.

## Herramientas
- Animation Studio (costuras)

## Código
```js
layers.forEach(l => {
  const w = l.img.width;
  const off = ((Math.round(-cam.x * l.factor) % w) + w) % w;   // siempre en [0, w)
  for (let x = off - w; x < screenW; x += w) ctx.drawImage(l.img, x, 0); // tantas copias como haga falta
});
```

## Profundización (investigación del 26 de diciembre)
- El desenfoque de profundidad de las capas lejanas se puede prerenderizar en la imagen de la capa; no hace falta calcularlo en cada fotograma.

## Validación
Mover la cámara 1 px por fotograma y mirar.

## Limitaciones conocidas
Sin implementación en la app principal (no se modificó).

## Fuentes
- Godot docs ParallaxBackground
- Phaser TileSprite
