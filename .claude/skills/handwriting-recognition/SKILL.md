---
name: handwriting-recognition
description: "Reconocer kana escritos a mano con tolerancia: comparación trazo a trazo con plantillas (KanjiVG), orden y sentido de trazos, niveles de exigencia y calibración con datos reales."
---

# handwriting-recognition

**Propósito.** Reconocer kana escritos a mano con tolerancia: comparación trazo a trazo con plantillas (KanjiVG), orden y sentido de trazos, niveles de exigencia y calibración con datos reales.

**Cuándo usarla.** Al ajustar el reconocedor de escritura o diseñar ejercicios de trazo.

## Procedimiento
1. Normalizar cada trazo por separado; comparar forma, posición y largo con pesos distintos.
2. Aceptar otro orden o sentido si la forma coincide, mostrando la pista del orden correcto.
3. Unir trazos partidos (dedo levantado) probando combinaciones vecinas.
4. Control de estructura (cruces entre trazos) para no aceptar formas sin sentido.
5. Niveles Suave/Normal/Estricta; umbrales calibrados con escritura real guardada.
6. Mensajes de error que digan qué trazo corregir.

## Errores frecuentes
- Calibrar solo con datos sintéticos
- Rechazar letras correctas por posición
- Aceptar garabatos por aflojar umbrales a ciegas

## Criterios de calidad
- 0 % de falsos aciertos en negativos clave (お, あ en espejo)
- Aceptación alta con escritura real

## Ejemplo práctico
El reconocedor de la demo pasa 3.252 casos sintéticos; falta calibrar con personas (bloqueo registrado el 23 de diciembre).

## Herramientas
- mugi-demo/demo/js/recognizer.js
- mugi-demo/pruebas/evaluar-trazos.js

## Profundización (investigación del 26 de diciembre)
- $P (Vatavu, Anthony y Wobbrock, 2012): compara nubes de puntos sin importar cantidad, orden ni sentido de trazos; código en JavaScript con licencia BSD. Útil como segunda opinión para aceptar una forma bien hecha en otro orden, pero no sirve para enseñar el orden de trazos, porque lo ignora (consultada).
- $Q es una versión más rápida para celulares; $P+ mejora la precisión (consultada).

## Validación
`node pruebas/test-recognizer.js` en mugi-demo.

## Limitaciones conocidas
Sin datos reales de escritura todavía.

## Fuentes
- KanjiVG (CC BY-SA 3.0)
- mugi-demo/notas/investigacion.md
- depts.washington.edu/acelab/proj/dollar/pdollar.html (consultada)
