---
name: environment-art
description: "Fondos y escenarios 2D: lectura del suelo jugable, capas por profundidad, iluminación ambiental y coherencia con los personajes."
---

# environment-art

**Propósito.** Fondos y escenarios 2D: lectura del suelo jugable, capas por profundidad, iluminación ambiental y coherencia con los personajes.

**Cuándo usarla.** Al crear o revisar escenarios (estaciones, ciudades) o al ubicar personajes en un fondo.

## Procedimiento
1. Primero el mapa funcional: dónde se camina, se salta y se combate.
2. Contraste: personajes más saturados y con contorno; fondo menos contrastado.
3. Capas: cielo, lejano, arquitectura, intermedio, superficie, primer plano, luz.
4. Línea de suelo documentada (`ground_y` en metadata) y probada con el personaje.
5. Probar el fondo en mosaico si va a desplazarse (costuras).

## Errores frecuentes
- Fondo que compite con el personaje
- Suelo ambiguo
- Costuras visibles al repetir

## Criterios de calidad
- Personaje legible sobre el fondo en captura
- Costura < 12 de diferencia media

## Ejemplo práctico
El laboratorio usa la propuesta A de la estación Asagao (rama dev/background-art) con el suelo en y = 440 a 2×.

## Herramientas
- Animation Studio (costuras de tile)
- art-development/backgrounds/*/metadata.json

## Profundización (investigación del 26 de diciembre)
- Escenarios a nivel Octopath: personajes de píxel nítidos sobre un entorno con luz ambiental y puntual, partículas de ambiente y desenfoque de profundidad en planos lejanos. En Canvas 2D se aproxima con capas prerenderizadas, gradientes de luz y partículas; con PixiJS, con filtros.
- Evitá el parpadeo: patrones repetitivos de alto contraste y dithering animado cansan la vista (Game Accessibility Guidelines).

## Validación
Captura con personajes (laboratorio, sección 2) y prueba de costuras.

## Limitaciones conocidas
Los fondos de esa rama también son generados por código.

## Fuentes
- rama dev/background-art (quality-report.json)
- Unreal Engine, Octopath (consultada)
- Game Accessibility Guidelines, nivel básico (consultada)
