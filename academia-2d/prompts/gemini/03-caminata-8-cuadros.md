# Gemini · caminata completa de 8 cuadros (v3, con la lógica del esqueleto)

Usalo para Mugi sin pincel, Mugi con pincel o Sumi. Son dos hojas 2 × 2 en el mismo chat: la hoja A (cuadros 1–4) y
la hoja B (cuadros 5–8). Cada celda dice qué hace cada pierna, cada brazo y la altura del cuerpo, igual que el
esqueleto de `animacion/esqueleto-caminata/`.

Orden en el chat:
1. Pegá `00-reglas-de-hoja.md` y adjuntá el maestro del personaje.
2. Adjuntá `animacion/esqueleto-caminata/gemini-paso-A.png` y pegá el texto de la hoja A.
3. Cuando la hoja A salga bien, adjuntá `gemini-paso-B.png` y la hoja A que salió, y pegá el texto de la hoja B.
4. Si es Mugi con pincel o Sumi, pegá al final de cada pedido el agregado de su sección.

Qué cambió respecto de la v2: el cuerpo queda más alto en el IMPULSO, no en el paso (la v2 decía lo contrario y no
coincidía con el esqueleto); cada celda nombra los dos brazos; la altura va en porcentaje y no en píxeles; y Gemini
tiene que responder la tabla de control de las 4 celdas antes de dibujar.

## Hoja A · primer paso (adelanta la pierna cercana)
```
HOJA A de 2: cuadros 1 a 4 de una caminata lateral hacia la DERECHA, en el lugar (el cuerpo queda centrado en la celda; solo se mueven las piernas, los brazos y la altura).

Te adjunto un ESQUELETO de referencia. Usalo SOLO para copiar las poses de piernas y brazos y la altura del cuerpo. El dibujo, la cara, la ropa, los colores y las proporciones salen del maestro. En el esqueleto, naranja = lado cercano y azul = lado lejano; en tu dibujo NO uses esos colores.

Lados, mirando a la derecha:
- CERCANO = lado derecho anatómico, el que queda hacia la cámara. Se dibuja encima.
- LEJANO = lado izquierdo anatómico. Se dibuja detrás y un 15–20 % más oscuro que el cercano, en la pierna y en el brazo, en todas las celdas.
- Cada pierna va con el brazo del lado CONTRARIO: cuando la pierna cercana va adelante, el brazo cercano va atrás.

Altura del cuerpo (cabeza y cadera juntas): contacto = altura base; bajada = un 3 % de la altura total más abajo; paso = altura base; impulso = un 3 % más arriba. La línea de suelo no se mueve.

Arriba izquierda · cuadro 1 · CONTACTO
- Pierna cercana ADELANTE, casi recta, el talón toca el suelo y la punta apenas levantada.
- Pierna lejana ATRÁS, apoyada en la punta del pie, talón levantado.
- Brazo cercano atrás. Brazo lejano adelante.
- Altura base. Es la V más abierta de las piernas.

Arriba derecha · cuadro 2 · BAJADA
- Pierna cercana adelante, pie PLANO en el suelo, rodilla un poco doblada: carga todo el peso.
- Pierna lejana atrás, el pie se DESPEGA del suelo.
- Brazo cercano atrás, brazo lejano adelante, un poco menos abiertos que en el cuadro 1.
- Cuerpo 3 % MÁS ABAJO: es el cuadro más bajo del paso.

Abajo izquierda · cuadro 3 · PASO
- Pierna cercana recta, debajo de la cadera, pie plano.
- Pierna lejana DOBLADA y levantada, cruzando por detrás de la cercana: el pie lejano pasa a la altura del tobillo cercano.
- Los dos brazos junto al cuerpo, casi verticales.
- Altura base.

Abajo derecha · cuadro 4 · IMPULSO
- Pierna cercana ATRÁS, empuja con la punta del pie, talón levantado.
- Pierna lejana ADELANTE, en el aire, estirándose para apoyar el talón.
- Brazo cercano adelante. Brazo lejano atrás.
- Cuerpo 3 % MÁS ARRIBA: es el cuadro más alto del paso.

La cabeza no cambia de tamaño ni de forma. Orejas, cola y ropa siguen la altura del cuerpo con un cuadro de atraso. No espejes ninguna celda: el personaje mira a la derecha en las cuatro.

Antes de generar, respondé esta tabla (una línea por celda): cuadro · pierna adelante (cercana o lejana) · pie que apoya · brazo adelante · altura (base, abajo o arriba). Después generá.
```

## Hoja B · segundo paso (adelanta la pierna lejana)
```
HOJA B de 2: cuadros 5 a 8. Adjunto la HOJA A que ya salió bien y el ESQUELETO del segundo paso. Misma escala, misma línea de suelo, mismo tamaño de cabeza y misma posición del cuerpo que en la hoja A, celda por celda.

Es el mismo movimiento que la hoja A con las piernas y los brazos INTERCAMBIADOS: ahora adelanta la pierna LEJANA (la más oscura). No es un espejo: el personaje sigue mirando a la DERECHA, el lado cercano sigue siendo el derecho anatómico y los accesorios siguen en la misma mano.

Arriba izquierda · cuadro 5 · CONTACTO
- Pierna lejana ADELANTE, casi recta, el talón toca el suelo.
- Pierna cercana ATRÁS, apoyada en la punta del pie.
- Brazo cercano adelante. Brazo lejano atrás.
- Altura base.

Arriba derecha · cuadro 6 · BAJADA
- Pierna lejana adelante, pie PLANO, rodilla un poco doblada: carga el peso.
- Pierna cercana atrás, el pie se despega del suelo.
- Brazo cercano adelante, brazo lejano atrás, un poco menos abiertos.
- Cuerpo 3 % MÁS ABAJO.

Abajo izquierda · cuadro 7 · PASO
- Pierna lejana recta debajo de la cadera, pie plano.
- Pierna cercana DOBLADA y levantada, cruzando por delante de la lejana (se dibuja encima).
- Brazos junto al cuerpo.
- Altura base.

Abajo derecha · cuadro 8 · IMPULSO
- Pierna lejana ATRÁS, empuja con la punta del pie.
- Pierna cercana ADELANTE, en el aire, estirándose.
- Brazo cercano atrás. Brazo lejano adelante.
- Cuerpo 3 % MÁS ARRIBA.

La pierna lejana sigue un 15–20 % más oscura, igual que en la hoja A. Orejas, cola y ropa con un cuadro de atraso.

Antes de generar, respondé la misma tabla para los cuadros 5 a 8 y confirmá en una línea: «En el cuadro 1 adelanta la pierna clara y en el cuadro 5 la oscura». Si tu tabla no dice eso, corregila antes de generar.
```

## Agregado para Mugi con pincel
```
Mugi es ZURDO: el pincel va en la mano izquierda anatómica, que es el brazo LEJANO. Ese brazo se balancea la mitad que el otro porque lleva el pincel, y el pincel no cambia de tamaño ni de mano en ninguna celda. El aro y el cordón rojo se ven completos.
```

## Agregado para Sumi
```
Sumi lleva el puntero en la mano derecha anatómica (brazo CERCANO) y el libro apretado contra el cuerpo con la izquierda (brazo LEJANO). El brazo del libro casi no se mueve; el del puntero se balancea la mitad que un brazo libre. El haori se mueve con un cuadro de atraso. Sumi es robusto: la bajada y el impulso se notan igual, pero el paso es un poco más corto.
```

## Si una celda sale mal
Corregí en el mismo chat, **una celda por mensaje**:
- «En el cuadro N adelanta la pierna equivocada. Según la tabla, adelanta la pierna [cercana/lejana]. Dejá el resto igual.»
- «En el cuadro N la pierna lejana no está más oscura. Oscurecela 15–20 % sin cambiar la pose.»
- «El cuadro N quedó espejado. Tiene que mirar a la derecha, con el accesorio en la misma mano que en el cuadro 1.»
- «En el cuadro 4 el cuerpo tiene que quedar un poco más alto que en el 3, y en el 2 un poco más bajo que en el 1.»

Cuando lleguen las dos hojas, subilas a Drive (`12_Pruebas/entregas/Nueva Caminata/`) y yo las recorto, igualo la
escala y las pruebo en el laboratorio con el orden 1–8.
