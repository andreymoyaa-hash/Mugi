# Sumi: caminata v01 (prueba independiente)

Estado: pendiente de la revisión de Andy. No está integrada, y no se modificaron `app` ni los originales.

**Para abrirla:** doble clic en `abrir-demo.cmd`, o entrar a http://127.0.0.1:8121/ con el servidor en marcha.

## Veredicto
El paso ya alterna contacto, apoyo, cruce y despegue sin patinar. **No es una caminata terminada**: las patas son un dibujo provisorio hecho por código y, de la cintura para arriba, Sumi sigue siendo un solo dibujo que se inclina apenas, así que puede verse algo rígido. Revisé cuadros fijos, no el movimiento a velocidad real; esa evaluación le queda a Andy.

## Qué animé
- Ciclo de 40 cuadros en 1,15 s. El cuerpo avanza 5 px por cuadro, 200 px por ciclo, a la escala del PNG original.
- **Patas:** cada una apoya 25 cuadros y avanza en 15, con un arco bajo (unos 30 px). El talón se levanta antes del despegue.
- **Torso:** se corre 3 px y se inclina 0,5° hacia la pata que apoya. No hay rebote vertical.
- **Cabeza:** acompaña hasta 4 px de costado, sin girar.
- **Cola:** gira 2,2° desde su base, con unos 6 cuadros de retraso respecto del torso.
- **Mano con puntero y brazo con libro:** 2,4° y 1,2°, en sentidos opuestos.

## Qué es original y qué no
- **Píxeles de la v05:** cabeza, ropa, cola, manos, puntero y libro. Al girar tan poco, algunos bordes se corren 1 px.
- **Completado por mí:** lo que tapaban la mano, el puntero, el libro y el mentón (bata, cola y cuello). Se ve apenas unos píxeles.
- **Redibujado por código:** caderas, patas y pies, con los colores y bloques de 10 px del original. Las dos patas usan la misma forma rígida; el pie copia el contorno del pie delantero de la v05. No hay estiramientos, fundidos ni espejado.

## Limitaciones
1. La v05 trae una sola posición de cada pata. La derecha solo está dibujada en puntas de pie, así que no hay con qué apoyarla plana.
2. Las patas provisorias son más angostas y rectas que las de la v05, y la zancada es más corta. Se nota al comparar. En la v05 el pie trasero se ve de frente y en puntas; acá se ve de costado.
3. Cuando los pies se juntan, el derecho tapa parte del izquierdo y queda un hueco chico entre las patas.
4. La ropa no tiene pliegues propios del paso, y los brazos solo giran desde la manga.

## Dibujos que hacen falta
Todos con la misma vista, escala y lienzo de la v05 (1254 × 1254, fondo transparente). Lo ideal es Sumi completo; si no, solo caderas y patas, sin ropa encima.

| # | Pose | Función |
|---|---|---|
| 1 | Pata derecha adelante, apoyando el talón; izquierda atrás en puntas | Contacto derecho, opuesto a la v05 |
| 2 | Derecha plana bajo el cuerpo; izquierda levantada, a su lado | Cruce con apoyo derecho |
| 3 | Izquierda plana bajo el cuerpo; derecha levantada, a su lado | Cruce con apoyo izquierdo |
| 4 | Derecha recién apoyada, con el peso encima; izquierda despegando | Recepción del peso, lado derecho |
| 5 | Izquierda recién apoyada, con el peso encima; derecha despegando | Recepción del peso, lado izquierdo |
| 6 | Torso con la bata, sin manos, libro, puntero, cabeza ni cola | Mover brazos y cabeza sin rellenos míos |
| 7 | Cola completa, con su base | Moverla sin rellenos míos |

La v05 sirve como contacto izquierdo. Con 1, 2 y 3 ya se puede armar un ciclo básico; 4 y 5 le dan peso.

## Verificación
- Miré hojas con los 40 cuadros de las patas y del torso bajo, 20 cuadros de cuerpo entero, y ampliaciones del cuello, la cola, la mano y el enlace final-inicio. Corregí los huecos y costuras que encontré.
- Mientras una sola pata apoya, la punta del pie se corre 0 px respecto del suelo.
- En el enlace, cabeza, cola, brazos y patas cambian igual o menos que en el resto del ciclo.
- Los controles principales y la vista de celular (simulada en Chrome) funcionan sin errores.
- Datos en `verificacion/resultados.json`; imágenes en `capturas/`.

## Qué falta para integrarla
1. Que Andy apruebe el movimiento.
2. Reemplazar las patas provisorias por los dibujos de la lista.
3. Probarla en una copia del juego: tamaño real, velocidad y paso entre quieto y caminando.
4. Dibujar las otras direcciones, sin espejar a Sumi.

## Archivos
- `sumi-caminata.js`: dibuja un cuadro. `ciclo.js`: poses y medidas (generado). `art/`: piezas.
- `index.html` y `demo.js`: la página de revisión.
- `construir/`: genera las piezas y el ciclo desde la v05. `verificacion/`: las mediciones.
