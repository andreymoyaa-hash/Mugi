# Gemini · pedir solo el paso que falta (v3, con la lógica del esqueleto)

Para cuando ya tenés un paso bueno y querés el otro sin rehacer todo: la `Revision09/05` de Mugi (4 cuadros) o la
`Nueva Caminata` de Sumi (8 poses repartidas en P1 y P3).

Orden en el chat:
1. Pegá `00-reglas-de-hoja.md` y adjuntá el maestro.
2. Adjuntá la hoja buena.
3. **Solo para Mugi**: adjuntá también `animacion/esqueleto-caminata/gemini-paso-B.png`. Para Sumi no, porque su paso
   tiene 8 poses y el esqueleto tiene 4 por paso.
4. Pegá el texto de abajo. Si es Mugi con pincel o Sumi, agregá al final el párrafo de su personaje que está en
   `03-caminata-8-cuadros.md`.
5. Sumi: pedilo dos veces, una con P1 y otra con P3, y salen los 8 cuadros del segundo paso.

Qué cambió respecto de la v2: la regla de intercambio va celda por celda para piernas **y** brazos, la altura de cada
celda se copia de la hoja buena, y Gemini tiene que responder una tabla de las 4 celdas (hoja buena y hoja nueva)
antes de dibujar.

```
Te adjunto una hoja BUENA de 4 cuadros de caminata lateral hacia la DERECHA: es el PRIMER paso. Necesito el SEGUNDO paso: otra hoja 2 × 2 con la misma escala, la misma línea de suelo, el mismo tamaño de cabeza y el cuerpo en la misma posición dentro de cada celda.

Lados, mirando a la derecha:
- CERCANO = lado derecho anatómico, el que queda hacia la cámara. Se dibuja encima.
- LEJANO = lado izquierdo anatómico. Se dibuja detrás y un 15–20 % más oscuro que el cercano, en la pierna y en el brazo.

Regla del segundo paso, para CADA celda (arriba izquierda con arriba izquierda, y así con las cuatro):
1. Las piernas se INTERCAMBIAN: la pose que hace la pierna cercana en la celda adjunta ahora la hace la pierna lejana, y la pose de la lejana ahora la hace la cercana. Si en la celda adjunta la cercana está adelante con el talón en el suelo, en la nueva está adelante la lejana con el talón en el suelo.
2. Los brazos también se intercambian: el brazo que iba adelante ahora va atrás. Cada pierna sigue yendo con el brazo del lado contrario.
3. La ALTURA del cuerpo (cabeza y cadera) es la MISMA que en la celda adjunta: si ahí el cuerpo está más bajo o más alto, acá también.
4. El pie que apoya en el suelo queda en el mismo lugar de la celda que el pie que apoya en la celda adjunta.
5. La cabeza, el torso, la cola, las orejas y la ropa quedan casi iguales a la celda adjunta.
6. No espejes la imagen: el personaje sigue mirando a la DERECHA, el lado cercano sigue siendo el derecho y los accesorios siguen en la misma mano.
7. La pierna lejana sigue un 15–20 % más oscura, aunque ahora sea la que va adelante.

Si además adjunto un esqueleto de colores, usalo SOLO para copiar las poses de piernas y brazos: naranja = lado cercano, azul = lado lejano. No copies sus colores ni su forma; el dibujo sale del maestro.

Antes de generar, respondé esta tabla, una línea por celda:
celda · en la hoja adjunta: pierna adelante (cercana o lejana), brazo adelante, altura (base, abajo o arriba) · en la hoja nueva: pierna adelante, brazo adelante, altura.
En cada línea, la pierna adelante y el brazo adelante tienen que cambiar y la altura tiene que quedar igual. Si alguna línea no cumple, corregila y después generá.
```

## Si una celda sale mal
Usá las correcciones de `03-caminata-8-cuadros.md`, una celda por mensaje.

Cuando llegue, subila a Drive (`12_Pruebas/entregas/Nueva Caminata/`) y yo la recorto, igualo la escala y la pruebo en
el laboratorio con el orden 1–8.
