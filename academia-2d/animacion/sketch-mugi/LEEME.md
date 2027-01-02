# Sketch de Mugi caminando y en reposo (2 ene 2027)

Pixel art simplificado con la paleta de `mugi_idle_v14` y la lógica de `../esqueleto-caminata/`. Es una guía de
movimiento, no arte final.

- **Caminata**: 8 cuadros a 120 ms, dos pasos (cuadro 1 adelanta la pierna clara, cuadro 5 la oscura), sube y baja
  de 1 píxel (abajo en la bajada, arriba en el impulso), brazo contrario a la pierna, cola y orejas un cuadro tarde.
- **Reposo**: 16 cuadros a 150 ms. Respira 1 píxel (cuadros 5 a 12), parpadea en 14 (ojos a medias) y 15
  (cerrados), la cola se balancea una vez por ciclo y una oreja se mueve en 7 y 8.
- `index.html`: página animada (en el lugar y avanzando). `hoja-camina.png`, `hoja-reposo.png`, `camina.gif`,
  `reposo.gif`, `cuadros/`.

Regenerar: `python3 sketch.py` (importa `esqueleto.py` de la carpeta vecina).
