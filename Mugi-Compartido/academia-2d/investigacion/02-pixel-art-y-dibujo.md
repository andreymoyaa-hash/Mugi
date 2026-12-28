# Pixel art y dibujo (P3)

## Lo esencial
- **Escala entera y vecino más cercano.** Un píxel del arte = N píxeles de pantalla, N entero. Cámara
  y sprites en posiciones enteras de pantalla. Canvas: `imageSmoothingEnabled = false` y CSS
  `image-rendering: pixelated`. Ya se aplica en la demo de la estación Asagao.
- **Paleta limitada** (8–32 colores por personaje). Sombras con cambio de tono (*hue shifting*):
  hacia azul o violeta en las sombras, hacia amarillo en las luces, no solo más oscuro.
- **Clusters**: grupos de píxeles del mismo color con forma clara. Píxeles sueltos = ruido.
- **Contornos**: líneas de 1 px sin escalones irregulares (*jaggies*); en curvas, segmentos que
  crecen o decrecen de forma regular (1-1-2-2-3…).
- **Antialias selectivo**: solo hacia adentro, en curvas grandes. Nunca contra transparente.
- **Dithering**: para degradados grandes y estáticos; evitarlo en sprites que se mueven (parpadea).
- **Semitransparencias**: en sprites deberían ser ~0 %. El Studio las marca en magenta.
- **Lectura**: silueta en negro reconocible, contraste de valor entre personaje y fondo.

## Construcción de personajes (chibi)
- 2 cabezas de alto (Mugi y Sumi). Cabeza ≈ 0,56 del alto de ancho (medido esta noche).
- Formas 3D simples (esfera para la cabeza, barril para el torso, cilindros para patas) para que
  perfil, frente y tres cuartos sean coherentes.
- **Hoja de modelo** con líneas horizontales (ojos, cuello, cintura, rodilla) y **turnaround**.
- Patas cortas: la caminata se lee por separación de pies en el contacto y por contraste
  cercana/lejana, no por rodillas.
- Escorzo y perspectiva: en tres cuartos la pierna lejana es más corta y queda más alta.

## Arte generado por IA → pixel art
Lo que medimos en los clips de Mugi: muchos colores (degradados suaves), cabeza que «respira»
±2,7 % entre fotogramas y pies que cambian 1–2 px de fila. Para producción:
1. Reducir a paleta fija y limpiar semitransparencias.
2. Normalizar escala y suelo por fotograma con el analizador (`proposeFixes`).
3. Revisar manos y accesorios a mano: es donde más falla la generación.

## Herramientas disponibles esta noche
- Sí: Python (Pillow, NumPy), ImageMagick, ffmpeg, Node con `@napi-rs/canvas`.
- No: Aseprite, Krita ni un generador de imágenes gratuito adecuado. **No pinté arte final.**
  Preparé medidas, referencias de pose (`animacion/guia-sumi-caminata/`) y pedidos para ChatGPT/Gemini.

## Fuentes
- Lospec (paletas y tutoriales) · Pixel Joint (foro y galería) · OpenGameArt (licencias claras).
- Pedro Medeiros (Saint11): tutoriales en Patreon; la nota de 80.lv no trae el texto (consultada).
- itch.io, «pixel art walk cycle animation» (resultado de búsqueda, no leído completo).
- Pack de Mugi (`mugi-demo/assets-originales/`) y `calibrar-sprites.py` (leídos).
