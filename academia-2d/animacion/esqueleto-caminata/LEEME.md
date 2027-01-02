# Esqueleto de caminata (2 ene 2027)

Guía de poses para la caminata 2D pixel art de Mugi y Sumi: **8 cuadros, 2 pasos**, vista de costado mirando a la
derecha. Naranja = lado cercano (pierna y brazo derechos); azul = lado lejano. En el dibujo final el lado lejano va
del mismo color, 15–20 % más oscuro.

| # | Pose | Pierna adelante | Brazo adelante | Cadera |
|---|------|-----------------|----------------|--------|
| 1 | Contacto | cercana, talón | lejano | media |
| 2 | Bajada | cercana, apoya | lejano | abajo |
| 3 | Paso | se cruzan | junto al cuerpo | media |
| 4 | Impulso | lejana, en el aire | cercano | arriba |
| 5 | Contacto | lejana, talón | cercano | media |
| 6 | Bajada | lejana, apoya | cercano | abajo |
| 7 | Paso | se cruzan | junto al cuerpo | media |
| 8 | Impulso | cercana, en el aire | lejano | arriba |

Tiempo base: 120 ms por cuadro (ciclo de ~1 s, un paso cada medio segundo).

## Archivos
- `gemini-paso-A.png`, `gemini-paso-B.png`: hojas 2 × 2 de 2048, fondo magenta, suelo a 88 %, sin texto.
  Adjuntá la **B** a Gemini con `prompts/gemini/04-caminata-segunda-mitad.md` como guía de poses del segundo paso.
- `hoja-guia-chibi.png`, `hoja-guia-estandar.png`: los 8 cuadros con etiquetas, suelo, altura de cadera y pie que apoya.
- `caminata-chibi.gif`, `caminata-estandar.gif`: animación en el lugar.
- `cuadros/`: cada cuadro de 128 × 128 con fondo transparente (para el laboratorio o para calcar).
- `index.html` + `datos.json`: la página animada (en el lugar, avanzando, cuadro anterior, velocidad).

## Regenerar
`python3 esqueleto.py` rehace todo y `datos.json`. La página lleva los datos pegados: si cambiás las medidas,
reemplazá el objeto `DATOS` de `index.html` por el contenido de `datos.json`.

Modelo: cada pie sigue 8 fases (0 a 4 en el suelo, de +zancada a −zancada a velocidad constante; 5 a 7 en el aire).
La pierna lejana va 4 fases detrás. Las rodillas salen por cinemática inversa de dos huesos.

## Hacia la izquierda
`gemini-paso-A-izquierda.png` y `gemini-paso-B-izquierda.png`: el mismo esqueleto mirando a la izquierda (cada celda
espejada en su lugar). El esqueleto no tiene manos, así que espejarlo no cambia accesorios; en el dibujo final los
accesorios se quedan en su mano anatómica (ver `prompts/gemini/08-caminata-de-perfil-izquierda.md`).
