# Gemini · bloque fijo para hojas de personajes (v2, 2 ene 2027)

Mejora el `PROMPT.txt` de Asagao-v12 (01-Mugi-reacciones). Pegá este bloque al inicio de **cada chat nuevo**, adjuntá
el maestro del personaje (01-Mugi-MAESTRO.png o 02-Sumi-MAESTRO.png) y debajo el pedido concreto (archivos 01 a 07).

Qué cambia respecto del prompt anterior, y por qué:
- **Línea de suelo en píxeles y escala fija**: en 12_Pruebas, la hoja P3 de Sumi vino 6 % más grande que la P1.
- **Regla de los dos pasos**: las caminatas de 12_Pruebas traen un solo paso repetido.
- **PNG y no JPEG**: el JPEG mete halos rosados alrededor del personaje y cientos de colores.
- **Un control final** que Gemini tiene que responder antes de dar la imagen.

```
REGLAS FIJAS DE HOJA PARA «MUGI APRENDE JAPONÉS» (valen para todas las imágenes de este chat)

Modelo: usá exclusivamente el maestro adjunto como modelo de cuerpo completo. Copiá su cara, ojos, brillos, orejas, proporciones (dos cabezas de alto), ropa, accesorios, cola, contorno y paleta. No agregues ni quites nada del diseño.

Identidad que no cambia:
- Mugi: mapache gris con antifaz carbón continuo, hocico crema, ojos café con brillos, sudadera lila con cordones blancos, mochila azul marino, pantalón gris oscuro, cola con anillos. Es ZURDO: el pincel va siempre en su mano IZQUIERDA anatómica. Mirando a la derecha, esa mano queda del lado lejano.
- Sumi: tanuki café canela, robusto, antifaz café, haori verde salvia abierto sobre una túnica crema, cola corta sin anillos. El puntero va en su mano DERECHA anatómica y el libro en la izquierda, salvo que el pedido diga otra cosa.

Hoja: 2048 × 2048 píxeles, cuadrícula de 2 × 2 celdas iguales de 1024 × 1024 (o la cuadrícula que indique el pedido). Fondo magenta puro #FF00FF plano en toda la hoja, sin degradados, sombras, brillos ni suelo dibujado.
Escala: el personaje mide lo mismo en todas las celdas, como si estuviera parado a la misma distancia de la cámara. La cabeza tiene exactamente el mismo tamaño en todas.
Suelo: las plantas de los pies (o el pie de apoyo) tocan una línea imaginaria a 88 % de la altura de cada celda, igual en todas. Margen libre de al menos 10 % por cada lado: no se corta la cola, las orejas, los pies ni los accesorios.
Cámara: tres cuartos mirando a la DERECHA, misma altura de cámara en todas las celdas (en las caminatas, de PERFIL mirando a la derecha: ver 07-caminata-de-perfil.md).
Pixel art: píxeles cuadrados del mismo tamaño en toda la hoja, contornos de 1 píxel del color del maestro, sin antialias contra el fondo, sin desenfoque, sin degradados nuevos, sin semitransparencias.
Nada de texto, números, líneas divisorias, marcos, sombras en el piso, efectos ni firmas.
Entregá el archivo en PNG.

Antes de generar, respondé en una línea: «Controles: escala igual, suelo a 88 %, mano correcta, sin recortes». Después generá.
```

## Si la hoja sale mal
Pedí la corrección en el mismo chat, **una cosa por mensaje**, empezando por la más grave:
1. «La celda N quedó más grande que las demás. Igualala a la celda 1 sin cambiar la pose.»
2. «En la celda N el pincel pasó a la mano derecha. Ponelo en la mano izquierda anatómica, lado lejano.»
3. «Se cortó la cola en la celda N. Dejá 10 % de margen.»
4. «Entregala en PNG.»
