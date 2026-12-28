---
name: game-feel
description: "Que las acciones se sientan bien: hitstop, screen shake con trauma, camera punch, squash, partículas y feedback por precisión, sin saturar."
---

# game-feel

**Propósito.** Que las acciones se sientan bien: hitstop, screen shake con trauma, camera punch, squash, partículas y feedback por precisión, sin saturar.

**Cuándo usarla.** Al ajustar impactos, saltos, aterrizajes, aciertos y errores.

## Procedimiento
1. Hitstop: congelar 2–6 fotogramas (40–100 ms) al impactar; más largo cuanto más fuerte.
2. Shake por «trauma» (0–1): desplazamiento = máx × trauma², con ruido suave y decaimiento ~1,5/s.
3. Camera punch: empuje corto en la dirección del golpe y vuelta con easing.
4. Squash al aterrizar, stretch al saltar (3–8 %).
5. Opción de accesibilidad para reducir o quitar el temblor.
6. Un efecto por evento; no apilar todos en cada acierto.

## Errores frecuentes
- Shake aleatorio fuerte que marea
- Hitstop que congela también la UI de escritura
- Efectos que tapan la lectura del enemigo

## Criterios de calidad
- El impacto se entiende con sonido apagado
- Con «reducir movimiento» el juego sigue claro

## Ejemplo práctico
`experimentos/game-feel/index.html`: el mismo golpe con y sin cada técnica.

## Herramientas
- academia-2d/experimentos/game-feel/

## Código
```js
trauma = Math.min(1, trauma + hit); const s = trauma * trauma;
cam.x = MAX * s * noise(t * 20, 1); cam.y = MAX * s * noise(t * 20, 2); trauma = Math.max(0, trauma - 1.5 * dt);
if (hitstop > 0) { hitstop -= realDt; worldDt = 0; }
```

## Profundización (investigación del 26 de diciembre)
- Hitstop según Masahiro Sakurai: se congelan atacante y golpeado; crece con el daño hasta un máximo; los proyectiles tienen menos; ambos vibran un poco, en horizontal si están en el suelo y en vertical en el aire (para no hundir los pies), y la vibración se apaga durante la pausa (consultada).
- Celeste baja el tempo de la música para no estresar y la usa para reflejar el estado interno de la protagonista (consultada): el sonido también es game feel.
- Temblor de cámara: modelo de trauma (0–1) que decae, con desplazamiento proporcional a trauma² y ruido suave en vez de azar puro (Squirrel Eiserloh, GDC 2016; la reseña de Game Developer no da los detalles: ver la charla).
- Opción para apagar vibración y temblor (Game Accessibility Guidelines: toggles de vibración, evitar parpadeos).

## Validación
Prueba de humo del experimento + capturas del antes/después.

## Limitaciones conocidas
Sin sonido; sin pruebas de mareo con personas.

## Fuentes
- Jan Willem Nijman (Vlambeer), «The Art of Screenshake»
- Squirrel Eiserloh, «Juicing Your Cameras With Math» (GDC 2016)
- Source Gaming, «Thoughts on Hitstop», traducción de la columna de Sakurai en Famitsu n.º 490 (consultada)
- Game Developer, «Video: Sprucing up cameras with math» (consultada)
- Game Accessibility Guidelines (consultada)
