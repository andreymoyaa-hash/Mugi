# Sonido de Mugi (2 ene 2027)

- Informe completo: `../investigacion/20-musica-y-sonido-japones.md` (fuentes, licencias, IA, plan por lugar, efectos).
- `pagina/index.html`: página de escucha (artefacto «Mugi · Música y sonido de Osaka» en Claude).
  Se abre también sirviendo la carpeta `pagina/` con cualquier servidor estático.
- `pagina/audio/`: 11 temas en 3 capas (`<id>-base`, `-ritmo`, `-melodia`) y 14 efectos (`sfx-*`), en MP3 y OGG,
  con `manifiesto.json` (bpm, compás, escala, segundos exactos del loop, instrumentos por capa).
- `herramientas/instrumentos.py` y `herramientas/bocetos.py`: regeneran todo con numpy y ffmpeg:
  ```
  cd herramientas && python3 bocetos.py ../pagina/audio
  ```
  Para cambiar una melodía, editá su línea en `pistas()`: cada nota es `grado/duración` en tiempos
  (`r` es silencio, `^` dobla la nota del koto hacia arriba, `~` hace entrar la flauta desde abajo).
- `motor/director-musical.js`: motor para el juego (capas por color, cambio en el compás, jefe, ducking, volúmenes).

Los audios son bocetos sintetizados por código: del proyecto, sin grabaciones de terceros, no son la música final.
