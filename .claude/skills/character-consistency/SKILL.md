---
name: character-consistency
description: "Mantener el mismo personaje entre poses, clips y generaciones de IA: proporciones, tamaño de cabeza, manos, accesorios y colores."
---

# character-consistency

**Propósito.** Mantener el mismo personaje entre poses, clips y generaciones de IA: proporciones, tamaño de cabeza, manos, accesorios y colores.

**Cuándo usarla.** Al recibir poses nuevas (sobre todo generadas por IA), al mezclar clips de fuentes distintas o al notar que «no parece el mismo».

## Procedimiento
1. Fijá una hoja de modelo con medidas: alto total, ancho de cabeza, largo de pierna, colores clave.
2. Medí cada pose con el analizador (ancho de cabeza, caja, paleta) y compará con la hoja.
3. Superponé la pose nueva con la aprobada (Studio, «Superponer A y B») a la misma escala.
4. Revisá accesorios: mano correcta según el lado que mira el personaje.
5. Compará paletas: colores nuevos que no estaban suelen ser deriva de la IA.
6. Corregí escala uniforme si la deriva es ≤ 6 %; si no, redibujar.

## Errores frecuentes
- Aceptar una cabeza 3 % más grande «porque no se nota»
- Accesorio que cambia de mano al espejar
- Paleta que crece con cada generación

## Criterios de calidad
- Cabeza ±2 %
- Paleta sin colores ajenos en zonas grandes
- Accesorios en su mano

## Ejemplo práctico
En los clips de Mugi, el idle varía ±2,7 % y la calibración previa necesitó escalas por clip de 1,00 a 1,155 para que coincidan.

## Herramientas
- Animation Studio (superposición, paletas)
- analysis.headScale y palette

## Código
```js
const hs = MugiAnalysis.headScale(metrics); if (hs.maxDev > 0.02) warn(`cabeza ±${(hs.maxDev*100).toFixed(1)} %`);
```

## Profundización (investigación del 26 de diciembre)
- Las piezas del maniquí de prueba: cabeza, cuello, torso, brazos y piernas bastan; dividir más ralentiza sin mejorar (Slynyrd).
- Un cambio de 1 px en el lugar correcto (por ejemplo, bajar el pecho en el contacto) cambia mucho la lectura: en personajes de 2 cabezas, cada píxel de la cara cuenta el doble.
- Cuphead conserva el volumen aunque el squash sea extremo: estirar no es agrandar.

## Validación
Informe del analizador + superposición visual.

## Limitaciones conocidas
La comparación de paletas es exacta por color; no agrupa tonos casi iguales.

## Fuentes
- mugi-demo/pruebas/calibrar-sprites.py
- academia-2d/evaluaciones/diagnostico-mugi-sumi.md
- Raymond Schlitter, «Pixelblog 50» (consultada)
- Game Developer, «Animating Cuphead» (consultada)
