---
name: game-performance
description: "Rendimiento en web y móvil: presupuesto por fotograma, pools, atlas, evitar recolección de basura y medir en el dispositivo."
---

# game-performance

**Propósito.** Rendimiento en web y móvil: presupuesto por fotograma, pools, atlas, evitar recolección de basura y medir en el dispositivo.

**Cuándo usarla.** Si hay tirones, en Android de gama media, o antes de agregar muchos efectos.

## Procedimiento
1. Presupuesto: 16,7 ms por fotograma a 60 Hz; dejar margen.
2. Pools de partículas y proyectiles; nada de objetos nuevos por fotograma.
3. Atlas y pocos cambios de textura; WebP sin pérdida.
4. Cachear lo estático en lienzos fuera de pantalla.
5. Medir con el panel de rendimiento en el teléfono real.

## Errores frecuentes
- Optimizar sin medir
- Crear canvases por fotograma (lo hace el laboratorio v02 por simplicidad; no copiar a producción)

## Criterios de calidad
- Sin tirones de GC en 1 min de juego
- 60 fps estables en el dispositivo objetivo

## Ejemplo práctico
El laboratorio redibuja la maqueta en un lienzo nuevo cada fotograma: correcto para una prueba, no para el juego.

## Herramientas
- Chrome DevTools Performance
- academia-2d/optimizacion/notas.md

## Profundización (investigación del 26 de diciembre)
- Spine: las claves de deformación guardan cada vértice por clave (40 claves × 100 vértices × 4 huesos = 16.000 posiciones): preferí huesos (consultada).

## Validación
Perfil de 60 s en el teléfono.

## Limitaciones conocidas
No medí en un dispositivo real esta noche.

## Fuentes
- PixiJS y Phaser docs (batching)
- Esoteric Software, «Mesh weight workflows» (consultada)
