# Accesibilidad aplicada a Mugi

Base: las pautas **básicas** de Game Accessibility Guidelines (consultadas hoy) y Xbox Accessibility Guidelines.
Estado: «visto» = lo comprobé en el código de la app; «a revisar» = no lo pude comprobar acá.

| Pauta básica | En Mugi | Estado |
| --- | --- | --- |
| Botones grandes y separados en pantallas táctiles | Botones de 52–64 px de alto en la app | visto en `app/globals.css` |
| Etiquetas para lectores de pantalla | `aria-label` en lienzo y barras de progreso | visto en `components/` |
| Ninguna información solo por color | El feedback del trazo debe decir también con texto o forma qué falló | a revisar |
| Ninguna información solo por sonido | El sonido del kana en combate necesita su versión visible (rōmaji opcional o ícono) | a revisar |
| Volumen separado de efectos, voz y música | Tres controles en ajustes | a revisar |
| Subtítulos para toda voz importante | Globos de Sumi siempre visibles con la voz | a revisar |
| Texto al ritmo del jugador | Los globos avanzan al tocar, sin tiempo límite | a revisar |
| Lenguaje simple y fuente legible por defecto | 16 px de base; kana grande | visto en `app/globals.css` |
| Evitar destellos y patrones repetitivos | El destello de impacto del experimento de game feel tiene opción de reducir movimiento | visto en `experimentos/game-feel` |
| Ajustar la velocidad del juego | Velocidad del monstruo y modo sin tiempo | a revisar |
| Controles simples o alternativa simple | Escribir con dedo o lápiz; sin combinaciones de botones | a revisar |
| Varias dificultades | Exigencia del reconocedor y cantidad de pistas | a revisar |
| Guardar los ajustes | `localStorage` | a revisar |
| Explicar las opciones de accesibilidad en el juego | Pantalla de ajustes con descripción | a revisar |
| Pedir opiniones sobre accesibilidad | En la prueba con jugadores | pendiente |

## Lo propio de un juego de escritura
- **Zurdos**: Mugi es zurdo. La interfaz de escritura no debe tapar la letra con la mano: opción para
  mover los botones al otro lado.
- **Motricidad fina**: tolerancia del trazo ajustable; aceptar trazos lentos; no exigir velocidad.
- **Daltonismo**: usar forma y posición además de color (número de trazo, borde punteado para el trazo que falta).
- **Movimiento**: respetar la preferencia del sistema `prefers-reduced-motion` (temblor de cámara y destellos apagados).

## Fuentes
Game Accessibility Guidelines, pautas básicas (consultada) · Xbox Accessibility Guidelines (resultado de búsqueda,
learn.microsoft.com).
