# Capítulo 2 · Osaka (propuesta del 2 ene 2027)

- `STORYBOARD-OSAKA.md`: 65 escenas en 11 bloques (puente desde Asagao y 10 lugares).
- `JEFES-OSAKA.md`: los 10 tsukumogami, con objeto, fila de kana, color, combate y ficha.
- `CURRICULO-OSAKA.md`: qué se aprende en cada lugar y dónde se repite cada palabra.
- `pagina/`: la página con los 65 bocetos (artefacto «Mugi · Storyboards de Osaka» en Claude).
- `herramientas/generar.py` y `pagina.py`: regeneran bocetos y página desde los .md:
  ```
  python3 herramientas/generar.py pagina/panels STORYBOARD-OSAKA.md
  python3 herramientas/pagina.py STORYBOARD-OSAKA.md JEFES-OSAKA.md pagina/index.html
  ```
  `generar.py` lee los sprites del laboratorio (`pruebas/laboratorio-v03/assets`) y los fondos de
  `art-development/backgrounds` (ajustá las rutas del inicio si los tenés en otro lugar).
