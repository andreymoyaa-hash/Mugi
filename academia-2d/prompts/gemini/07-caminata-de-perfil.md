# Gemini · caminata de PERFIL mirando a la derecha (2 ene 2027)

Regla nueva de Andy: al caminar, los personajes van **de perfil, mirando a la derecha**, que es hacia donde avanza
el juego. Para caminar a la izquierda el motor voltea el sprite; como eso cambia los accesorios de mano, si hace falta
la versión a la izquierda se pide aparte más adelante.

El maestro está de tres cuartos, así que primero se pide un perfil quieto y después las dos hojas de caminata.
Todo en el **mismo chat**, en este orden:

1. Pegá `00-reglas-de-hoja.md` (la regla de cámara de tres cuartos queda reemplazada por el bloque 1).
2. Adjuntá el maestro (`01-Mugi-MAESTRO.png` o `02-Sumi-MAESTRO.png`) y pegá el **bloque 1**. Revisá que el
   perfil esté bien antes de seguir.
3. Adjuntá `animacion/esqueleto-caminata/gemini-paso-A.png` y pegá el **bloque 2** (hoja A, cuadros 1–4).
4. Adjuntá `gemini-paso-B.png` y la hoja A que salió, y pegá el **bloque 3** (hoja B, cuadros 5–8).
5. Subí las tres imágenes a Drive (`12_Pruebas/entregas/Perfil/`).

## Bloque 1 · perfil quieto
```
CÁMARA NUEVA PARA ESTE CHAT: de PERFIL, mirando a la DERECHA. Esto reemplaza la regla de cámara de tres cuartos. Todo lo demás de las reglas fijas sigue igual.

Con el maestro adjunto como modelo, dibujá UNA sola imagen de 1024 × 1024 con el personaje quieto, de pie, de perfil exacto mirando a la derecha. Fondo magenta #FF00FF plano. Pies a 88 % de la altura. Mismo tamaño de cabeza y mismas proporciones que el maestro (dos cabezas de alto).

Cómo se ve de perfil:
- Se ve UN solo ojo (el derecho anatómico) y el hocico apunta a la derecha. El antifaz se ve como una banda que pasa por el ojo hasta el hocico.
- Las dos orejas arriba: la cercana adelante y la lejana apenas asomando detrás.
- Lado CERCANO = derecho anatómico, hacia la cámara. Lado LEJANO = izquierdo anatómico, detrás del cuerpo y un 15–20 % más oscuro.
- La cola sale por detrás, del lado izquierdo de la imagen, sin tapar las piernas.
- Los brazos caen a los costados: el cercano delante del cuerpo y el lejano casi tapado.

Antes de generar, respondé en una línea: «Perfil: un ojo, hocico a la derecha, accesorio en la mano [derecha/izquierda] anatómica, lado [cercano/lejano]». Después generá.
```

## Bloque 2 · hoja A (cuadros 1 a 4)
```
HOJA A de 2: caminata de PERFIL hacia la derecha, en el lugar (el cuerpo queda centrado en la celda). Usá el perfil que acabás de dibujar como modelo. Hoja 2048 × 2048, cuatro celdas de 1024, fondo magenta, pies a 88 % en todas, misma escala en todas.

Te adjunto un ESQUELETO: usalo SOLO para copiar las poses de piernas y brazos y la altura del cuerpo. Naranja = lado cercano, azul = lado lejano. No uses sus colores ni su forma.

Cada pierna va con el brazo del lado CONTRARIO. La pierna y el brazo lejanos van detrás y un 15–20 % más oscuros en todas las celdas.
Altura del cuerpo (cabeza y cadera juntas): contacto = base; bajada = 3 % de la altura total más abajo; paso = base; impulso = 3 % más arriba.

Arriba izquierda · cuadro 1 · CONTACTO: pierna cercana ADELANTE, casi recta, talón en el suelo. Pierna lejana ATRÁS, en la punta del pie. Brazo cercano atrás, brazo lejano adelante. Altura base.
Arriba derecha · cuadro 2 · BAJADA: pie cercano PLANO, rodilla un poco doblada, carga el peso. Pie lejano se despega del suelo. Brazos un poco menos abiertos. 3 % MÁS ABAJO.
Abajo izquierda · cuadro 3 · PASO: pierna cercana recta bajo la cadera. Pierna lejana doblada y levantada, cruzando por detrás. Brazos junto al cuerpo. Altura base.
Abajo derecha · cuadro 4 · IMPULSO: pierna cercana ATRÁS, empuja con la punta. Pierna lejana ADELANTE, en el aire. Brazo cercano adelante, brazo lejano atrás. 3 % MÁS ARRIBA.

En las cuatro celdas: de perfil a la derecha, un solo ojo visible, sin espejar, la cabeza del mismo tamaño. La cola, las orejas y la ropa siguen la altura del cuerpo con un cuadro de atraso.

Antes de generar, respondé esta tabla (una línea por celda): cuadro · pierna adelante (cercana o lejana) · pie que apoya · brazo adelante · altura (base, abajo o arriba). Después generá.
```

## Bloque 3 · hoja B (cuadros 5 a 8)
```
HOJA B de 2: cuadros 5 a 8. Adjunto la HOJA A que salió bien y el ESQUELETO del segundo paso. Misma escala, misma línea de suelo, mismo tamaño de cabeza y misma posición del cuerpo que la hoja A, celda por celda, y las mismas reglas de perfil.

Es el mismo movimiento con piernas y brazos INTERCAMBIADOS: ahora adelanta la pierna LEJANA (la más oscura). No es un espejo: sigue de perfil a la DERECHA, el lado cercano sigue siendo el derecho anatómico y el accesorio sigue en la misma mano.

Arriba izquierda · cuadro 5 · CONTACTO: pierna lejana ADELANTE, talón en el suelo. Pierna cercana ATRÁS, en la punta. Brazo cercano adelante, brazo lejano atrás. Altura base.
Arriba derecha · cuadro 6 · BAJADA: pie lejano PLANO, carga el peso. Pie cercano se despega. 3 % MÁS ABAJO.
Abajo izquierda · cuadro 7 · PASO: pierna lejana recta bajo la cadera. Pierna cercana doblada y levantada, cruzando por delante. Altura base.
Abajo derecha · cuadro 8 · IMPULSO: pierna lejana ATRÁS, empuja. Pierna cercana ADELANTE, en el aire. Brazo cercano atrás, brazo lejano adelante. 3 % MÁS ARRIBA.

Antes de generar, respondé la misma tabla para los cuadros 5 a 8 y confirmá: «En el cuadro 1 adelanta la pierna clara y en el cuadro 5 la oscura». Si no es así, corregí la tabla y después generá.
```

## Agregados por personaje (pegalos al final de cada bloque)
```
MUGI: es ZURDO. El pincel va en la mano izquierda anatómica, que de perfil es el lado LEJANO: queda detrás del cuerpo, con la punta del pincel asomando adelante o arriba, y se balancea la mitad que un brazo libre. La mochila azul marino se ve entera en la espalda, del lado izquierdo de la imagen. De la sudadera lila se ve un solo cordón blanco y el bolsillo de costado.
```
```
SUMI: el puntero va en la mano derecha anatómica, que de perfil es el lado CERCANO: se ve delante del cuerpo y se balancea la mitad que un brazo libre. El libro va apretado contra el pecho con la mano izquierda (lado lejano) y casi no se mueve. El haori verde salvia se abre hacia atrás y se mueve con un cuadro de atraso. La cola es corta y sin anillos. Sumi es robusto: el paso es un poco más corto que el de Mugi.
```

## Si sale mal
Corregí en el mismo chat, **una cosa por mensaje**:
- «El cuadro N quedó de tres cuartos. Tiene que ser perfil exacto: un solo ojo visible y el hocico hacia la derecha.»
- «En el cuadro N el accesorio cambió de mano. Va en la mano [izquierda/derecha] anatómica, lado [lejano/cercano].»
- «En el cuadro N adelanta la pierna equivocada. Según la tabla, adelanta la [cercana/lejana].»
- «El cuadro N quedó espejado. Tiene que mirar a la derecha.»
