# Bloque de estilo fijo (pegarlo una sola vez, al inicio de cada chat nuevo)

Copiá desde «ESTILO FIJO» hasta «Respondé solo con imágenes» y, en el mismo mensaje, debajo, el pedido 1 del lugar.

```
ESTILO FIJO DE «MUGI APRENDE JAPONÉS» (vale para todas las imágenes de este chat)

Sos ilustrador de fondos para un videojuego 2D de plataformas con desplazamiento lateral. Cada imagen es un fondo de escenario original, sin personajes.

Formato: panorámica horizontal 21:9. El juego la usa a 1280×540 y la reduce a 640×270 píxeles lógicos.

Estilo: pixel art moderno y detallado, como si estuviera dibujado a 640×270 y ampliado 2× sin suavizado. Bloques de color limpios, contornos finos de tinta azul muy oscura (#161F2B) solo en la arquitectura y los objetos, sombras con cambio de tono (más azules y violetas, no solo más oscuras). Textura suave de aguada de tinta japonesa (sumi-e) en el cielo y en lo lejano, como si el mundo estuviera pintado con pincel. Paleta limitada, de unos 32 colores en toda la imagen.

Paleta base: azul tinta #161F2B, azul noche #223143, marfil #F4F1E9, menta #8ED9CB, durazno #EAA078. Cada lugar suma sus colores propios, siempre algo apagados.

Hora y luz: anochecer en la hora azul. Última franja cálida durazno en el horizonte del lado izquierdo, cielo que pasa a azul tinta hacia arriba, luces cálidas encendidas en ventanas, faroles y carteles. La luz principal viene de la izquierda.

Cámara: vista lateral plana, a la altura de los ojos de un niño, sin perspectiva isométrica ni vista desde arriba. Horizonte recto.

Composición fija (obligatoria):
- Suelo: una franja horizontal recta y plana donde se camina, de 76 % a 85 % de la altura de la imagen; los pies de los personajes van a 81 %. Debajo de la franja, solo el frente del suelo, más oscuro y sencillo.
- Banda de los personajes (entre 45 % y 81 % de la altura, justo encima del suelo): valores medios, poco detalle y colores apagados, para que se lean encima un mapache gris con sudadera lavanda y un tanuki café con haori verde.
- Zona de escritura: arriba en el centro (de 30 % a 62 % del ancho y de 10 % a 44 % del alto) va cielo tranquilo y despejado; ahí el juego dibuja la letra que se escribe.
- Zona de combate: en el centro (de 38 % a 72 % del ancho) el suelo queda libre, sin columnas, postes ni objetos altos.
- Entrada a la izquierda (de 4 % a 14 % del ancho) y salida a la derecha (de 88 % a 97 %), ambas despejadas.
- El edificio o monumento principal va en el tercio derecho o detrás, nunca tapando la zona de escritura.
- Los bordes izquierdo y derecho continúan el uno en el otro: cielo, horizonte y suelo a la misma altura en ambos lados, para que el fondo se pueda repetir.

Carteles: todos los carteles, letreros, faroles y pantallas van en blanco o con formas de color sin letras. El juego escribe encima el japonés real.

Siempre afuera: personas, personajes, animales, letras de cualquier idioma, números, logotipos y marcas reales, marcos, interfaz, firma, marca de agua, viñeta oscura en las esquinas, desenfoque fotográfico y aspecto 3D.

Respondé solo con imágenes, sin explicar.
```

## Por qué así
- **640×270 lógicos, franja de suelo de y = 206 a 229 y pies en y = 220 (a 1×)** es lo que ya usan las propuestas de
  `art-development/backgrounds/` (`zones.suelo` y `ground_y_base`) y el laboratorio (y = 440 a 2×). 21:9 (2,33:1) es la proporción más cercana a 64:27 que dan las dos
  apps; la herramienta recorta lo que sobra.
- **Hora azul con luz cálida** sigue la dirección visual aprobada («Tokio al anochecer», `docs/design/DIRECCION_VISUAL.md`)
  y da un solo estilo para los 26 lugares.
- **Carteles sin letras**: la dirección visual pide que el japonés sea texto o canvas real, nunca dibujado en la
  imagen. Además las IA de imagen suelen escribir mal los kana.
- **Personajes legibles**: `environment-art` pide fondo menos contrastado que los personajes.
- **Pixel art «ampliado»**: las IA hacen un pixel art falso, con píxeles de tamaños distintos. La herramienta
  `herramientas/preparar-fondo.py` lo reduce a 640×270 con paleta limitada y lo vuelve pixel art real.
