---
name: character-design
description: "Diseñar personajes originales legibles en sprite: silueta, proporciones chibi, formas 3D simples, hoja de modelo y turnaround."
---

# character-design

**Propósito.** Diseñar personajes originales legibles en sprite: silueta, proporciones chibi, formas 3D simples, hoja de modelo y turnaround.

**Cuándo usarla.** Al crear personajes nuevos (enemigos, NPC) o al ajustar el diseño de uno existente antes de animarlo.

## Procedimiento
1. Empezá por la silueta en negro: debe reconocerse a 64 px.
2. Proporción: chibi de 2 cabezas (como Mugi y Sumi) o 2,5–3 para personajes de acción.
3. Construí con volúmenes (esfera, cilindro, caja) para que las vistas sean coherentes.
4. Hoja de modelo: frente, perfil, espalda y tres cuartos, con líneas de altura (ojos, cuello, cadera, rodilla).
5. Definí qué distingue al personaje (antifaz continuo de Mugi, manchas separadas de Sumi) y no lo simplifiques.
6. Pensá la animación: piernas cortas leen el paso por separación y contraste, no por rodillas.

## Errores frecuentes
- Diseños con detalle fino que desaparece al reducir
- Proporciones que cambian entre vistas
- Personajes que solo se distinguen por color

## Criterios de calidad
- Silueta distinta de los demás personajes
- Medidas en la hoja de modelo

## Ejemplo práctico
Mugi (mapache gris, sudadera lavanda, cola con anillos, pincel) y Sumi (tanuki café, haori verde, cola lisa) se distinguen en silueta por la cola y el accesorio.

## Herramientas
- Aseprite, Krita, Procreate
- Rig de maqueta (rig.js) para probar proporciones en movimiento

## Profundización (investigación del 26 de diciembre)
- Rasgo que comunica estado: un detalle del personaje que cambia de color cuando puede usar su habilidad (como hace Celeste) evita números en pantalla. Para Mugi, el pincel podría cargarse de tinta visible.
- Separar lo jugable de lo decorativo con contorno y saturación, como Cuphead con personajes entintados sobre fondos pintados.

## Validación
Prueba de silueta a 64 px y lectura de pose en movimiento con el rig de maqueta.

## Limitaciones conocidas
No genero ilustraciones: preparo medidas, referencias y pedidos.

## Fuentes
- docs/design/DIRECCION_VISUAL.md
- mediciones de la noche (PROGRESO.md)
- investigación 07 (vara de calidad)
