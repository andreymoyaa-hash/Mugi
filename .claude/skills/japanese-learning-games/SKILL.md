---
name: japanese-learning-games
description: "Integrar aprendizaje de japonés en el juego: recuperación activa, repetición espaciada (FSRS), dificultad adaptativa y aprendizaje como consecuencia de jugar."
---

# japanese-learning-games

**Propósito.** Integrar aprendizaje de japonés en el juego: recuperación activa, repetición espaciada (FSRS), dificultad adaptativa y aprendizaje como consecuencia de jugar.

**Cuándo usarla.** Al diseñar qué kana aparecen, cuándo se repiten y cómo se recompensan.

## Procedimiento
1. Recuperación activa: el jugador produce (escribe, dice) antes de ver la respuesta.
2. Repetición espaciada por kana: estabilidad, dificultad y probabilidad de recordar (FSRS, retención objetivo 0,9).
3. Intercalar kana parecidos (あ/お, ぬ/め) después de dominar cada uno.
4. Dificultad adaptativa: menos ayudas cuando sube la precisión; más pistas tras dos fallos.
5. Recompensa por dominio (colorear la foto), no por repetición mecánica.
6. La narrativa necesita el kana: la puerta se abre con el sonido que se aprendió.

## Errores frecuentes
- Repetir todo el día lo mismo
- Castigo por error
- Recompensas que no dependen del aprendizaje

## Criterios de calidad
- Cada kana vuelve justo antes de olvidarse
- Sin pantalla de derrota

## Ejemplo práctico
Propuesta en investigación 06: combate que elige el kana con menor probabilidad de recuerdo entre los vistos.

## Herramientas
- lib/engine.ts (repaso existente, no modificado)

## Código
```js
const R = (t, S) => Math.pow(1 + FACTOR * t / S, DECAY); // DECAY = -0.5, FACTOR = 0.9^(1/DECAY) - 1
const interval = S / FACTOR * (Math.pow(0.9, 1 / DECAY) - 1); // días hasta R = 0,9
```

## Profundización (investigación del 26 de diciembre)
- La repetición puede vivir dentro de la historia: un lugar pierde su tinta si no se vuelve, y un monstruo pide el kana que más se está olvidando (FSRS).
- Escribir debe ser la acción que mueve la historia (principio de Celeste: la mecánica es la historia).

## Validación
Pruebas del motor actual (`npm test`) sin cambios.

## Limitaciones conocidas
Propuestas sin implementar en la app.

## Fuentes
- Roediger y Karpicke (2006), efecto de la evaluación
- Cepeda et al. (2006), efecto de espaciado
- open-spaced-repetition (FSRS)
- investigación 08 (narrativa)
