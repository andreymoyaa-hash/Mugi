# Game feel y efectos (P5)

| Técnica | Valor de partida | Cuándo |
| --- | --- | --- |
| Hitstop | 40–100 ms (2–6 fotogramas a 60 Hz) | Impactos; más largo cuanto más fuerte |
| Temblor por trauma | desplazamiento = máx · trauma², decae 1,5/s, ruido suave | Impactos fuertes, explosiones |
| Empuje de cámara | 3–8 px en la dirección del golpe, vuelve con easing | Golpes del jugador |
| Squash / stretch | 3–8 % (conservar área) | Aterrizaje, impacto en el enemigo |
| Smear frames | 1 fotograma estirado en el arco | Pinceladas rápidas |
| Destello | 1–3 fotogramas blancos al 40–60 % | Golpe crítico |
| Partículas | 10–40 por impacto, con pool | Salpicadura de tinta |
| Onda expansiva | anillo que crece y se desvanece en 0,3–0,4 s | Ataque cargado |
| Disolución | umbral sobre ruido fijo | Derrota de Borrón |
| Cámara lenta | ×0,15–0,30 | Mientras se escribe; carga del especial |

**Feedback según precisión** (propuesta): ≥ 90 % golpe cargado (todo el paquete), 60–90 % golpe
normal (sin onda ni destello), < 60 % golpe débil y Sumi muestra el trazo correcto. Probado en
`experimentos/game-feel/` (se ve en las capturas; el sonido no está implementado).

**Equilibrio:** un efecto por evento; con «Reducir movimiento» sin temblor ni empuje. Los efectos
nunca tapan errores de animación.

## Fuentes
- Jan Willem Nijman (Vlambeer), «The Art of Screenshake» (charla; referencia, no vista esta noche).
- Squirrel Eiserloh, «Juicing Your Cameras With Math», GDC 2016 (trauma²; referencia).
- Game Developer, nota sobre consejos de Vlambeer para juegos de acción (resultado de búsqueda).
