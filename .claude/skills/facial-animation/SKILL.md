---
name: facial-animation
description: "Expresiones, parpadeo y sincronización labial simple para personajes chibi sin deformar la cara."
---

# facial-animation

**Propósito.** Expresiones, parpadeo y sincronización labial simple para personajes chibi sin deformar la cara.

**Cuándo usarla.** Al animar diálogos, reacciones o expresiones (alegría, sorpresa, concentración).

## Procedimiento
1. Separá ojos, cejas y boca en capas o en un set de bocas fijo.
2. Parpadeo: 2–3 fotogramas (abierto, medio, cerrado) cada 2–6 s al azar.
3. Bocas por grupo de sonido (cerrada, a, i/e, o/u) en vez de por letra; en japonés las vocales son a i u e o.
4. La cabeza no cambia de tamaño al cambiar de expresión.
5. Anticipá la expresión 1–2 fotogramas con cejas antes que boca.

## Errores frecuentes
- Redibujar la cara entera por fotograma (deriva)
- Bocas que saltan de lugar
- Parpadeo con ritmo fijo

## Criterios de calidad
- Ojos y boca en la misma posición base
- Ancho de cabeza estable

## Ejemplo práctico
Para Sumi, la boca abierta de «sorpresa» debe caber dentro del hocico actual.

## Herramientas
- Animation Studio (superposición para comparar caras)

## Código
```js
const MOUTH = { a:'a', i:'i', u:'u', e:'i', o:'u', n:'closed' }; // por vocal del kana
```

## Profundización (investigación del 26 de diciembre)
- La expresión se anticipa con cejas y ojos 1–2 fotogramas antes que la boca; la boca cierra el gesto.
- Para diálogos con voz en japonés, cinco bocas por vocal (a, i, u, e, o) más cerrada cubren casi todo; con texto sin voz, alcanza con abrir y cerrar al ritmo de las letras.

## Validación
Superponer expresiones a la pose neutral: solo cambia la cara.

## Limitaciones conocidas
Sin rig facial real hecho; es procedimiento.

## Fuentes
- Principios de Thomas y Johnston (appeal, timing)
