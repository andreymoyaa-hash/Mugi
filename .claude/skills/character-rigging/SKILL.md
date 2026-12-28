---
name: character-rigging
description: "Decidir y montar animación esquelética 2D (cut-out, IK, mallas) o híbrida, y cuándo evitarla en pixel art."
---

# character-rigging

**Propósito.** Decidir y montar animación esquelética 2D (cut-out, IK, mallas) o híbrida, y cuándo evitarla en pixel art.

**Cuándo usarla.** Al planear muchas variantes de movimiento (caminata, carrera, cargar objetos) o movimiento secundario de cola y ropa.

## Procedimiento
1. Elegí técnica: fotograma a fotograma para pixel art pequeño; esqueleto para ilustración pintada grande; híbrido para cola, orejas y ropa.
2. Dibujá las partes completas, incluida la zona que queda tapada.
3. Pivotes: cadera, hombro, rodilla, base de cola, base de orejas.
4. IK de dos huesos para piernas; rodilla hacia delante (+x al mirar a la derecha).
5. Si es pixel art: rotaciones en múltiplos que no deformen (o redibujar), sin suavizado.
6. Exportá a fotogramas y validá con el analizador como cualquier sprite.

## Errores frecuentes
- Rotar pixel art con suavizado (se ve borroso)
- Pivotes mal puestos: articulaciones que se despegan
- Rodilla que se dobla hacia atrás
- Cadera más baja que el alcance de la pierna (pie que se levanta en up)

## Criterios de calidad
- Sin huecos en articulaciones
- Grosor de extremidades constante

## Ejemplo práctico
En la maqueta, poner la cadera sin contar el tobillo hacía que la rodilla quedara bajo el suelo; con cadera = tobillo + 0,78 × pierna se resolvió.

## Herramientas
- rig.js (IK de dos huesos)
- Spine, DragonBones, Godot Skeleton2D, Rive

## Código
```js
function ik2(hip, foot, l1, l2, bend) { const dx = foot.x-hip.x, dy = foot.y-hip.y, d = Math.min(Math.hypot(dx,dy), l1+l2-1e-3);
  const a = Math.acos((l1*l1 + d*d - l2*l2) / (2*l1*d)), ang = Math.atan2(dy,dx) + bend*a;
  return { x: hip.x + l1*Math.cos(ang), y: hip.y + l1*Math.sin(ang) }; }
```

## Profundización (investigación del 26 de diciembre)
- Spine: planificá cada malla por su propósito y con la menor cantidad de huesos posible; poné vértices donde la malla dobla; empezá dando 100 % a los vértices extremos y suavizá el medio; probá los pesos en movimiento y llevá los huesos más allá del rango que vas a usar (consultada).
- Enlazá (bind) las mallas en la pose de configuración: si se enlazan con los huesos movidos, los vértices saltan.
- Las claves de deformación guardan cada vértice: usalas poco, para corregir una pose puntual; los huesos son más baratos en ejecución.
- Para Sumi, una malla tiene sentido en la cola y el faldón del haori (movimiento secundario), no en la cara.

## Validación
Mirar el esqueleto (opción debug de rig.js) y la hoja de referencia.

## Limitaciones conocidas
rig.js es para maquetas; no exporta a Spine ni a Godot.

## Fuentes
- Godot docs: Using AnimationTree
- investigación 01 §8
- Esoteric Software, «Mesh weight workflows» (consultada)
- Unity 2D Animation, «Character skinning and weighting workflow» (resultado de búsqueda)
