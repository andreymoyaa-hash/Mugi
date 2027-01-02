# Maestro de Mugi animado por recorte (2 ene 2027)

`copia-01-Mugi-MAESTRO.png` es una copia del maestro de 12_Pruebas (Drive); el original no se tocó. `rig.py` la baja
a su grilla nativa de 128 × 128, separa piernas, cola y brazo del pincel, y los mueve con la lógica de
`../esqueleto-caminata/`: 8 cuadros de caminata (120 ms) y 16 de reposo (150 ms, respira, parpadea en 14 y 15).

`index.html` muestra el sketch (`sketch/`, copia de `../sketch-mugi/cuadros`) al lado del maestro animado (`cuadros/`).

Limitaciones: piernas de una sola pieza (no doblan la rodilla), el cuerpo queda de tres cuartos, los giros a píxel
grueso dejan bordes escalonados, la pata junto a la mochila no se mueve, y orejas y cabeza no tienen atraso.
Es una vista del ritmo con el arte real; el arte de juego sale de Gemini con `prompts/gemini/03` o `04` (v3).
