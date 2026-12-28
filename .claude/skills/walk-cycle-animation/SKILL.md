---
name: walk-cycle-animation
description: "Diseñar, revisar o corregir ciclos de caminata 2D (4 a 24 fotogramas), sincronizar velocidad y zancada, y caminar a dos personajes juntos sin patinaje."
---

# walk-cycle-animation

**Propósito.** Diseñar, revisar o corregir ciclos de caminata 2D (4 a 24 fotogramas), sincronizar velocidad y zancada, y caminar a dos personajes juntos sin patinaje.

**Cuándo usarla.** Al crear o revisar una caminata, carrera o transición idle↔caminata; cuando un personaje patina, cojea, «da dos pasos con la misma pata» o salta en el enlace del ciclo.

## Procedimiento
1. Elegí fotogramas por tamaño: 8 para 32–64 px, 12 para 128–352 px (Mugi y Sumi). Más fotogramas no arreglan un mal planteo.
2. Bloqueá las 4 poses por paso: contact (piernas en V, talón adelante), down (punto más bajo), passing (rodillas cruzadas), up (punto más alto, empuje con la punta).
3. Segunda mitad = primera con las piernas intercambiadas: la pierna que adelanta en 01 debe ir atrás en 07. Dibujá la pierna lejana 15–20 % más oscura para que se lea.
4. Rebote: dos ondas por ciclo (bajo en down, alto en up). Cabeza, cola y ropa 1 fotograma tarde.
5. Medí el retroceso del pie apoyado por fotograma (p) y mové al personaje a v = p · fps. Para dos personajes a la misma v: fps_B = v / p_B, o avanzá la fase por distancia.
6. El último fotograma es el intermedio previo al contacto 01, nunca una copia del 01.
7. Validá con `analizar-carpeta.cjs` y mirá el ciclo a 1× y 0,25× en Animation Studio con «Avanzar en el mundo».

## Errores frecuentes
- Misma pata adelante en los dos contactos
- Fotograma 12 = 01 (tropiezo)
- Rebote de una sola onda (cojera)
- Mover al personaje a una velocidad distinta de la del pie (patinaje)
- Brazos y piernas del mismo lado adelante a la vez
- Ajustar alturas a ojo por fotograma

## Criterios de calidad
- Alternancia ✓, cabeza ≤ 2 %, enlace entre 0,3 y 2 veces la mediana
- El pie apoyado no se mueve respecto del suelo a 0,25×
- Silueta legible en cada contact

## Ejemplo práctico
Maqueta de Sumi a 40 px/s: un ciclo avanza unos 41 px y uno de Mugi unos 54,5 px, así que Sumi necesita 11,7 fps y Mugi 8,8 fps (con los valores sin redondear que muestra el laboratorio). Con la misma cadencia, el pie de Sumi se aleja hasta ~12 px de su huella (laboratorio v02, modo «misma cadencia»).

## Herramientas
- academia-2d/herramientas/animation-studio/ (onion skin, superposición, avance en el mundo)
- academia-2d/herramientas/cli/analizar-carpeta.cjs
- academia-2d/animacion/guia-sumi-caminata/GUIA.md

## Código
```js
// fase por distancia: nunca patina aunque acelere
phase = (((phase + dx / cycleDistance) % 1) + 1) % 1; // cycleDistance = px que avanza un ciclo; el doble % evita fases negativas al retroceder
frame = Math.floor(phase * frames.length);
```

## Profundización (investigación del 26 de diciembre)
- Dos convenciones que no coinciden: Richard Williams pone el punto más bajo en «down» (después del contacto) y el más alto en «up»; Raymond Schlitter (Slynyrd) pone el más bajo en «contact» y el más alto en «pass». Elegí una por personaje y mantenela; lo que importa es que haya dos subidas por ciclo y que el peso caiga después del contacto.
- El rebote de la cabeza se ve más natural como onda triangular que como seno perfecto (Slynyrd). El seno exacto da sensación de robot.
- Para pixel art, 8 fotogramas es lo más suave que suele hacer falta; 6 y 4 se logran quitando primero los fotogramas que menos mueven. Al quitar fotogramas, alargá la duración de los que quedan para conservar la energía (8 × 80 ms equivale a 4 × 160 ms).
- No espejes un sprite asimétrico para sacar la segunda mitad (ropa con abertura, accesorios en una mano): Sumi y Mugi son asimétricos por sus accesorios.
- Pliegues de ropa mínimos y con el mismo punto de tensión en todos los fotogramas: el haori de Sumi debe tener sus pliegues anclados siempre en el mismo lugar.

## Validación
`node --test academia-2d/herramientas/test/analisis.test.cjs` (detección de defectos) y revisión visual.

## Limitaciones conocidas
El analizador no mide bien el patinaje cuando los pies se superponen en casi todos los fotogramas (piernas muy cortas): ahí la prueba es visual. No reconoce poses de tres cuartos.

## Fuentes
- academia-2d/investigacion/01-animacion-y-caminata.md
- Richard Williams, The Animator's Survival Kit
- ACM SIGGRAPH HyperGraph «Learning to Walk»
- Monmouth University «Movement: Walk Cycle»
- Raymond Schlitter, «Pixelblog 50 – Human Walk Cycle» (consultada)
- Raymond Schlitter, «Pixelblog 8 – Intro to Animation» (consultada)
