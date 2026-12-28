# Mugi: caminata, salto y cambios de dirección con imágenes intactas

Esta entrega amplía la prueba por capas aprobada por Andy. Conserva reposo y pincelada, y añade caminata derecha, caminata izquierda y reposo izquierdo. Total: 5 clips, 72 fotogramas originales y 360 PNG de capas.

## Abrir

- `movimiento.html`: prueba interactiva con teclado y botones. Caminata, salto y cambio de dirección, también en el aire.
- `preview.html`: comparación animada entre cada original y su recomposición. Permite ocultar capas y revisar fotogramas.

Ambas páginas se abren directamente en el navegador; no necesitan instalar dependencias ni usar un servidor.

## Requisito de Andy: imágenes conservadas

Se usan los mismos PNG de `Mugi_Demo_Pulida_Zurdo_v2.zip`. Los originales de cada clip se copiaron byte por byte. Sus píxeles, tamaño, paleta, proporciones y tiempos permanecen iguales. No se generaron ni redibujaron imágenes, no se cambiaron los bordes y no se añadió un pincel nuevo.

Se mantienen intactas también las capas de reposo y pincelada de la prueba anterior. Las nuevas capas contienen únicamente los píxeles visibles que ya existían en cada fotograma. El tamaño continúa siendo 384 × 384 y el apoyo común es (192, 360).

## Movimiento de mano y pincel

Conservar el recorrido original del brazo. Si al moverlo la mano queda detrás del cuerpo, esa profundidad es parte de la pose y debe mantenerse. No corregirla colocándola siempre delante ni fijar su posición en pantalla.

La recomposición usa los recortes visibles de un MISMO fotograma. Lo que el cuerpo oculta en el dibujo no se añadió a la capa de mano o brazo. Eso conserva la oclusión original aunque las capas tengan un orden de composición estable: sus píxeles visibles no se superponen.

No trasladar una mano de otro fotograma, no interpolar el pincel independientemente y no usar el marcador `grip` para arrastrarlo hacia una posición fija. Los marcadores son estimaciones editables para inspección; no deben sustituir el movimiento que ya está dibujado.

Mugi sigue siendo zurdo. Las vistas `walk_left` e `idle_left` son las imágenes izquierdas existentes. No usar reflejo horizontal para producirlas.

## Salto: reutilización de la demo existente

No existe una secuencia dibujada de salto entre los assets establecidos. La demo anterior ya usaba una pose neutral mientras la física movía al personaje.

Se conserva ese criterio: durante el vuelo se usa el fotograma 0 de `idle` o `idle_left`, según la dirección. La trayectoria viene de las mismas constantes de la demo: velocidad vertical inicial −780, gravedad 2200 y velocidad horizontal 270. No se inventó un ciclo de salto, no se deformaron las piernas ni se vendieron poses de caminata como un salto nuevo.

Al cambiar la dirección en el aire, conservar la posición, la altura y la velocidad vertical; solo cambiar a la vista existente correspondiente. Al aterrizar, volver a caminar o al reposo según la entrada del jugador.

## Integración

1. Leer `manifest.json`: contiene clips, tiempos, capas, vistas y las acciones de salto.
2. Cargar `runtime/mugi-layers.js` para usar el reproductor de capas de referencia. Este recompone primero cada fotograma a su tamaño original y después dibuja el conjunto con una sola transformación uniforme. Evita que las piezas se separen o se deformen por escalas diferentes.
3. Mantener una fase de caminata común al cambiar entre derecha e izquierda. No reiniciar al fotograma 0 cada vez que el jugador gira.
4. Mantener un origen común y las coordenadas de cada recorte. No centrar las capas individualmente ni hacerlas seguir objetivos externos.
5. Conservar el suavizado desactivado, la escala uniforme y el apoyo común. La prueba usa la escala 0,44 de la demo recibida.
6. Si la demo ya compone los PNG completos, también puede seguir usando los atlas de `originales/`: el resultado visual es el mismo. Conservar las capas para edición e inspección.
7. No modificar el reconocedor, Sumi, el escenario ni el resto del combate como parte de esta integración.

## Alcance y validación

`verificacion.json` comprueba copias idénticas y 0 píxeles distintos al recomponer los 72 fotogramas. La verificación del navegador comprueba además la comparación en Canvas, las dos direcciones, el salto, el aterrizaje y la continuidad al girar.

Las superficies ocultas por la mano o el cuerpo siguen sin existir como imágenes separadas; no se rellenaron. Estos son recortes visibles por fotograma, no un rig completo que pueda generar poses arbitrarias. El agarre dibujado se conserva según lo aprobado en la prueba anterior.
