# Cómo retomar el trabajo

1. Leer `CLAUDE.md` (raíz), `docs/development/ART_DIRECTION.md` y `DECISIONS.md`.
2. Ver `PROJECT_STATE.md` y `TASK_QUEUE.json` para saber qué falta.
3. Abrir `art-development/gallery/index.html` para ver las 130 propuestas.
4. Si Andy ya eligió favoritos, su JSON exportado indica qué propuestas refinar. No integrar nada sin esa selección.
5. Para regenerar una región: `cd art-development/tools && ART_OUT=../backgrounds python3 render.py <módulo> [abcde] [id]`.
   Módulos: `loc_asagao`, `reg_osaka`, `reg_osaka2`, `reg_kyoto`, `reg_kyoto2`, `reg_nara`, `reg_fuji`, `reg_tokyo`.
6. Tras revisar a ojo, ajustar `scores.json` con puntajes honestos y correr `scores.py`, `combat_all.py` y `gallery.py ../`.
7. Siguiente tarea sugerida: transiciones entre regiones (interior de tren, Shinkansen, estación rural, teleférico de Hakone).
