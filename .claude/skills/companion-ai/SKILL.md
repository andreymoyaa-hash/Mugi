---
name: companion-ai
description: "Compañero que sigue al jugador (Sumi junto a Mugi): seguimiento con retraso, distancia preferida, velocidad igualada sin patinaje y comportamiento al saltar."
---

# companion-ai

**Propósito.** Compañero que sigue al jugador (Sumi junto a Mugi): seguimiento con retraso, distancia preferida, velocidad igualada sin patinaje y comportamiento al saltar.

**Cuándo usarla.** Al programar que Sumi acompañe a Mugi en exploración o combate.

## Procedimiento
1. Guardá un rastro de posiciones del jugador; el compañero sigue el punto de hace ~0,3–0,5 s.
2. Distancia preferida (por ejemplo 120 px detrás); si se aleja demasiado, acelera; si está cerca, se detiene con pose de idle.
3. Su animación avanza por distancia recorrida (nunca patina aunque cambie de velocidad).
4. Saltos: reproduce el salto cuando llega al punto del rastro donde el jugador saltó; si se queda atrás, teletransporte fuera de cámara.
5. En combate, posición fija detrás y animaciones de apoyo (sin bloquear la vista).

## Errores frecuentes
- Compañero pegado al jugador (se superponen)
- Misma cadencia que el jugador con otra zancada (patina)
- Atascos en esquinas sin plan B

## Criterios de calidad
- Sin superposición en caminata recta
- Desvío del pie apoyado ≈ 0

## Ejemplo práctico
Laboratorio v02, sección 2: Sumi 150 px detrás, fase por distancia.

## Herramientas
- pruebas/mugi-sumi-laboratorio-v02/

## Código
```js
trail.push({ x: player.x, y: player.y, jump: player.justJumped }); if (trail.length > 30) trail.shift();
const t = trail[0]; const dx = t.x - sumi.x; sumi.x += Math.sign(dx) * Math.min(Math.abs(dx), maxSpeed * dt);
sumi.phase += Math.abs(sumi.x - sumi.prevX) / sumi.cycleDist;
```

## Profundización (investigación del 26 de diciembre)
- El compañero no debe tapar la acción: en combate, detrás del jugador y fuera de la línea de los proyectiles.
- Si el compañero también enseña (Sumi), sus animaciones de apoyo deben leerse como ayuda, no como amenaza: colores fríos y movimientos lentos.

## Validación
Laboratorio v02 (desvío del pie) y prueba visual.

## Limitaciones conocidas
Sin pathfinding: suficiente para escenarios lineales.

## Fuentes
- GDC: técnicas de seguimiento por rastro (breadcrumbs), práctica común en juegos de plataformas
