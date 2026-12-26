---
name: magical-vfx
description: "Efectos mágicos de tinta y pincel: estelas, salpicaduras, ondas expansivas, disolución de enemigos y ataques cargados, legibles y baratos."
---

# magical-vfx

**Propósito.** Efectos mágicos de tinta y pincel: estelas, salpicaduras, ondas expansivas, disolución de enemigos y ataques cargados, legibles y baratos.

**Cuándo usarla.** Al crear efectos para ataques de Mugi, aciertos de escritura o derrotas de monstruos.

## Procedimiento
1. Forma primero: el efecto debe leerse en silueta (círculo, línea, abanico).
2. Partículas simples con pool (sin crear objetos por fotograma).
3. Mezcla aditiva solo para brillos; la tinta va en mezcla normal.
4. Disolución: umbral sobre ruido que avanza (dissolve) o recorte en manchas.
5. Ataque cargado: anillo que se cierra + vibración leve + destello al liberar.
6. Duración corta (0,2–0,6 s) y color coherente con la paleta.

## Errores frecuentes
- Pantalla llena de partículas
- Brillo aditivo sobre fondos claros
- Usar efectos para tapar animación mal hecha

## Criterios de calidad
- Se entiende qué pasó en una captura
- < 300 partículas activas

## Ejemplo práctico
Al acertar, la letra escrita vuela como proyectil de tinta (ya está en la demo).

## Herramientas
- experimentos/game-feel/ (partículas, onda, disolución)

## Código
```js
ctx.globalCompositeOperation = 'lighter'; /* brillos */  ctx.globalCompositeOperation = 'source-over'; /* tinta */
```

## Validación
Capturas del experimento y conteo de partículas.

## Limitaciones conocidas
Sin shaders WebGL en esta noche; todo en Canvas 2D.

## Fuentes
- Documentación de PixiJS (blend modes)
- práctica de VFX 2D
