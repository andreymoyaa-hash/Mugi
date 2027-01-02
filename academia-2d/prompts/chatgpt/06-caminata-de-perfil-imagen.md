# ChatGPT · dibujar la caminata de PERFIL con su generador de imágenes (2 ene 2027)

Elegí adaptar el pedido al generador de imágenes de ChatGPT, y no pedirle a ChatGPT que escriba un prompt para
Gemini: el prompt de Gemini ya está hecho (`prompts/gemini/07-caminata-de-perfil.md`) y así tenés dos dibujantes para
comparar con el mismo pedido.

Diferencias con Gemini: ChatGPT genera en 1024 × 1024, así que cada hoja es de 2 × 2 celdas de 512; tiende a suavizar
el pixel art, por eso el pedido insiste en píxeles grandes y sin antialias; y funciona mejor con un pedido por imagen.

Qué adjuntar en el chat (un chat nuevo, fuera del proyecto de historia):
1. El maestro (`01-Mugi-MAESTRO.png` o `02-Sumi-MAESTRO.png`).
2. `animacion/esqueleto-caminata/gemini-paso-A.png` para la hoja A; después `gemini-paso-B.png` y la hoja A que salió,
   para la hoja B.
3. Pegá el texto de abajo, y al final el agregado del personaje (el de `prompts/gemini/07-caminata-de-perfil.md`).
4. Para la hoja B, en el mismo chat, adjuntá `gemini-paso-B.png` y la hoja A que salió, y escribí: «Ahora dibujá la
   HOJA B». Las poses de la hoja B ya están en el texto.

```
Vas a dibujar la caminata de un personaje de videojuego en PIXEL ART, usando la imagen adjunta del personaje como único modelo de diseño (cara, ojos, colores, ropa, accesorios, cola, contorno, proporciones de dos cabezas de alto). No cambies el diseño.

FORMATO
- Una imagen cuadrada de 1024 × 1024 con una cuadrícula de 2 × 2 celdas iguales de 512 × 512, sin líneas divisorias.
- Fondo magenta puro #FF00FF plano en toda la imagen, sin suelo dibujado, sin sombras, sin texto.
- Pixel art de verdad: píxeles grandes y cuadrados del mismo tamaño en toda la imagen, contorno oscuro de 1 píxel, sin antialias, sin degradados suaves, sin desenfoque.
- El personaje mide lo mismo en las cuatro celdas y sus pies tocan una línea imaginaria a 88 % de la altura de cada celda. Margen libre de 10 % en cada lado.

CÁMARA
- De PERFIL exacto, mirando a la DERECHA, en las cuatro celdas. Se ve un solo ojo y el hocico apunta a la derecha. No espejes ninguna celda.
- Lado CERCANO = derecho anatómico, hacia la cámara, se dibuja encima. Lado LEJANO = izquierdo anatómico, detrás, con la pierna y el brazo un 15–20 % más oscuros.

MOVIMIENTO (caminata en el lugar, el cuerpo centrado en la celda)
- Cada pierna va con el brazo del lado contrario.
- Altura del cuerpo: contacto = base; bajada = 3 % más abajo; paso = base; impulso = 3 % más arriba.
- La cola, las orejas y la ropa siguen el cuerpo con un cuadro de atraso.
- La segunda imagen adjunta es un esqueleto de colores (naranja = cercano, azul = lejano): copiá SOLO sus poses de piernas y brazos, no sus colores ni su forma.

HOJA A (esta imagen)
- Arriba izquierda, cuadro 1, CONTACTO: pierna cercana adelante con el talón en el suelo; pierna lejana atrás en la punta del pie; brazo cercano atrás, brazo lejano adelante; altura base.
- Arriba derecha, cuadro 2, BAJADA: pie cercano plano cargando el peso, rodilla apenas doblada; pie lejano se despega; 3 % más abajo.
- Abajo izquierda, cuadro 3, PASO: pierna cercana recta bajo la cadera; pierna lejana doblada y levantada cruzando por detrás; brazos junto al cuerpo; altura base.
- Abajo derecha, cuadro 4, IMPULSO: pierna cercana atrás empujando con la punta; pierna lejana adelante en el aire; brazo cercano adelante, brazo lejano atrás; 3 % más arriba.

HOJA B (solo cuando te la pida, en otra imagen, con la hoja A como referencia de escala)
- Cuadro 5, CONTACTO: pierna lejana adelante con el talón; cercana atrás en la punta; brazo cercano adelante, lejano atrás; base.
- Cuadro 6, BAJADA: pie lejano plano carga el peso; 3 % más abajo.
- Cuadro 7, PASO: pierna lejana recta; cercana doblada y levantada cruzando por delante; base.
- Cuadro 8, IMPULSO: pierna lejana atrás empujando; cercana adelante en el aire; brazo cercano atrás, lejano adelante; 3 % más arriba.

ANTES DE DIBUJAR
Respondé primero esta tabla, una línea por celda de la hoja que vas a dibujar: cuadro · pierna adelante (cercana o lejana) · pie que apoya · brazo adelante · altura (base, abajo o arriba). En la hoja B confirmá además: «en el cuadro 1 adelanta la pierna clara y en el cuadro 5 la oscura». Después generá la imagen.
```

## Variante mirando a la IZQUIERDA
Andy decidió pedirla aparte para que los accesorios sigan en su mano correcta. Chat nuevo: adjuntá el maestro y
`animacion/esqueleto-caminata/gemini-paso-A-izquierda.png`, pegá este texto y el agregado del personaje «mirando a la
izquierda» (en `prompts/gemini/08-caminata-de-perfil-izquierda.md`). Para la hoja B, adjuntá
`gemini-paso-B-izquierda.png` y la hoja A que salió, y escribí «Ahora dibujá la HOJA B».

```
Vas a dibujar la caminata de un personaje de videojuego en PIXEL ART, usando la imagen adjunta del personaje como único modelo de diseño (cara, ojos, colores, ropa, accesorios, cola, contorno, proporciones de dos cabezas de alto). No cambies el diseño.

FORMATO
- Una imagen cuadrada de 1024 × 1024 con una cuadrícula de 2 × 2 celdas iguales de 512 × 512, sin líneas divisorias.
- Fondo magenta puro #FF00FF plano en toda la imagen, sin suelo dibujado, sin sombras, sin texto.
- Pixel art de verdad: píxeles grandes y cuadrados del mismo tamaño en toda la imagen, contorno oscuro de 1 píxel, sin antialias, sin degradados suaves, sin desenfoque.
- El personaje mide lo mismo en las cuatro celdas y sus pies tocan una línea imaginaria a 88 % de la altura de cada celda. Margen libre de 10 % en cada lado.

CÁMARA
- De PERFIL exacto, mirando a la IZQUIERDA, en las cuatro celdas. Se ve un solo ojo y el hocico apunta a la izquierda.
- NO es un espejo de una versión a la derecha: los accesorios se quedan en su mano anatómica.
- Lado CERCANO = izquierdo anatómico, hacia la cámara, se dibuja encima. Lado LEJANO = derecho anatómico, detrás, con la pierna y el brazo un 15–20 % más oscuros.

MOVIMIENTO (caminata en el lugar, el cuerpo centrado en la celda; "adelante" es hacia la izquierda de la imagen)
- Cada pierna va con el brazo del lado contrario.
- Altura del cuerpo: contacto = base; bajada = 3 % más abajo; paso = base; impulso = 3 % más arriba.
- La cola, las orejas y la ropa siguen el cuerpo con un cuadro de atraso.
- La segunda imagen adjunta es un esqueleto de colores que mira a la izquierda (naranja = cercano, azul = lejano): copiá SOLO sus poses de piernas y brazos, no sus colores ni su forma.

HOJA A (esta imagen)
- Arriba izquierda, cuadro 1, CONTACTO: pierna cercana adelante con el talón en el suelo; pierna lejana atrás en la punta del pie; brazo cercano atrás, brazo lejano adelante; altura base.
- Arriba derecha, cuadro 2, BAJADA: pie cercano plano cargando el peso, rodilla apenas doblada; pie lejano se despega; 3 % más abajo.
- Abajo izquierda, cuadro 3, PASO: pierna cercana recta bajo la cadera; pierna lejana doblada y levantada cruzando por detrás; brazos junto al cuerpo; altura base.
- Abajo derecha, cuadro 4, IMPULSO: pierna cercana atrás empujando con la punta; pierna lejana adelante en el aire; brazo cercano adelante, brazo lejano atrás; 3 % más arriba.

HOJA B (solo cuando te la pida, en otra imagen, con la hoja A como referencia de escala)
- Cuadro 5, CONTACTO: pierna lejana adelante con el talón; cercana atrás en la punta; brazo cercano adelante, lejano atrás; base.
- Cuadro 6, BAJADA: pie lejano plano carga el peso; 3 % más abajo.
- Cuadro 7, PASO: pierna lejana recta; cercana doblada y levantada cruzando por delante; base.
- Cuadro 8, IMPULSO: pierna lejana atrás empujando; cercana adelante en el aire; brazo cercano atrás, lejano adelante; 3 % más arriba.

ANTES DE DIBUJAR
Respondé primero esta tabla, una línea por celda de la hoja que vas a dibujar: cuadro · pierna adelante (cercana o lejana) · pie que apoya · brazo adelante · altura (base, abajo o arriba). Confirmá también en qué mano anatómica y de qué lado (cercano o lejano) va el accesorio. En la hoja B confirmá además: «en el cuadro 1 adelanta la pierna clara y en el cuadro 5 la oscura». Después generá la imagen.
```
