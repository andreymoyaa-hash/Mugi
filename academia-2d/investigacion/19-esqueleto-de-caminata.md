# 19 · Esqueleto de caminata 2D pixel art (2 ene 2027)

Pedido de Andy: investigar más y hacer un esqueleto de cómo debería verse la caminata. Resultado en
`animacion/esqueleto-caminata/` (página, hojas, GIF y cuadros).

## Lo que dicen las fuentes
- **Cuatro poses por paso, ocho por ciclo**: contacto, bajada, paso y subida (o impulso); los cuadros 5 a 8 repiten
  las poses con las piernas cambiadas. La bajada es lo más bajo y la subida lo más alto
  ([BMCC OpenLab, walk cycles](https://openlab.bmcc.cuny.edu/ani-260-1300-intro-2d-animation-sp-2021/?p=386)).
- **Pixelblog 50 de Slynyrd** usa 8 cuadros sacados de una referencia de 72 y muestra versiones de 6 y 4; pone lo más
  alto en el paso y pide que la cabeza siga una onda triangular, no una senoide
  ([Slynyrd, Pixelblog 50](https://slynyrd.com/blog/2024/5/24/pixelblog-50-human-walk-cycle)). Las dos convenciones
  sirven; el esqueleto usa la clásica (abajo en la bajada, arriba en el impulso), que se lee mejor en un chibi.
- **Brazos contrarios a las piernas**: pierna cercana adelante, brazo cercano atrás
  ([itch.io, pixel art walk cycle](https://itch.io/blog/526535/pixel-art-walk-cycle-animation)).
- **Pie que no patina**: la velocidad de la animación tiene que coincidir con la del suelo; si un pie se queda quieto
  de más, se corre el cuerpo dentro del cuadro ([UCLA Game Lab, walk cycles](https://games.ucla.edu/?p=985)).
  Un ciclo de 4 cuadros queda a saltos; el Mario de 3 cuadros nunca apoya una pierna (misma fuente).
- Slynyrd en [Pixelblog 25](https://slynyrd.com/blog/2020/1/23/pixelblog-25-motion-cycles): animar primero las
  piernas, después brazos, cabeza y el sube y baja; para sprites de juego, menos cuadros y más estilo.

## Decisiones del esqueleto
- 8 cuadros, 120 ms cada uno: ciclo de ~1 s, un paso cada medio segundo. Variantes: 12 × 80 ms (como la v14 de
  Mugi), 6 × 150 ms, 4 × 180 ms.
- Sube y baja de 3 píxeles en un cuadro de 128 (1 a 2 píxeles en un sprite chico).
- Pie apoyado a velocidad constante: el cuerpo avanza media zancada por cuadro y el pie queda quieto (se ve en la
  página, modo «Avanzando»).
- Proporción chibi de dos cabezas, como piden las reglas de hoja; una variante de cinco cabezas para comparar.
- La hoja `gemini-paso-B.png` sigue el formato de `prompts/gemini/00-reglas-de-hoja.md` (2048, magenta, suelo a 88 %).

## No verificado
- La página no se probó en un navegador real; el código pasó la revisión de sintaxis y las imágenes se revisaron a ojo.
- No se probó todavía si Gemini copia mejor las poses con la hoja B adjunta.
