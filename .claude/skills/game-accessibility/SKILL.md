---
name: game-accessibility
description: "Revisar y diseñar la accesibilidad de Mugi con las pautas básicas de Game Accessibility Guidelines, más lo propio de un juego de escritura (zurdos, motricidad fina, daltonismo, movimiento)."
---

# game-accessibility

**Propósito.** Revisar y diseñar la accesibilidad de Mugi con las pautas básicas de Game Accessibility Guidelines, más lo propio de un juego de escritura (zurdos, motricidad fina, daltonismo, movimiento).

**Cuándo usarla.** Al crear o cambiar una pantalla, un control, un efecto visual, un sonido con información o un texto.

## Procedimiento
1. Abrí la tabla de `investigacion/12-accesibilidad.md` y marcá cada pauta que toca el cambio.
2. Ninguna información solo por color ni solo por sonido: agregá forma, texto o ícono.
3. Botones táctiles grandes y separados; nada de combinaciones de botones.
4. Texto al ritmo del jugador; sin tiempo límite obligatorio.
5. Respetá `prefers-reduced-motion`: sin temblor ni destellos cuando está activo.
6. Opción para zurdos en la interfaz de escritura.
7. Guardá los ajustes y explicalos en pantalla.

## Errores frecuentes
- Feedback del trazo solo en rojo y verde
- Destellos sin opción para apagarlos
- Sonido del kana sin versión visible

## Criterios de calidad
- Cada pauta básica tiene estado (visto, a revisar, pendiente)
- El juego se puede jugar sin sonido y sin distinguir colores

## Ejemplo práctico
Trazo que falta: borde punteado y número, además del color.

## Herramientas
- investigacion/12-accesibilidad.md
- experimentos/game-feel (opción de reducir movimiento)

## Validación
Revisión con la tabla y prueba con jugadores que usen lector de pantalla, zurdos y daltónicos.

## Limitaciones conocidas
Sin navegador real esta noche: el estado «visto» sale del código, no de una prueba de uso.

## Fuentes
- Game Accessibility Guidelines, pautas básicas (consultada)
- Xbox Accessibility Guidelines
