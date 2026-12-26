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

## Validación
Prueba de humo del experimento + capturas del antes/después.

## Limitaciones conocidas
Sin sonido; sin pruebas de mareo con personas.

## Fuentes
- Jan Willem Nijman (Vlambeer), «The Art of Screenshake»
- Squirrel Eiserloh, «Juicing Your Cameras With Math» (GDC 2016)
