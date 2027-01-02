# Mapa de estudio: lo que falta aprender y en qué orden

Ordenado por lo que más mejora a Mugi. Cada tema dice quién lo estudia, con qué fuentes y qué entrega.
Lo ya estudiado está en `investigacion/01` a `11`.

| Orden | Tema | Por qué importa para Mugi | Fuentes para empezar | Quién | Entrega |
| --- | --- | --- | --- | --- | --- |
| 1 | Caminata con el arte real de Mugi v14 y Sumi (examinada el 28 dic: falta el segundo paso de Sumi) | Es la prioridad P0 | Richard Williams, *The Animator's Survival Kit*; Slynyrd, «Pixelblog 17: Walk cycles» | Claude analiza; ChatGPT o Gemini dibujan | Ciclos que pasan el analizador |
| 2 | Prueba con jugadores de la estación Asagao (guion listo: `evaluaciones/guion-prueba-jugadores.md`) | Saber si se entiende y si enseña | Games User Research, «Five essential playtests» | Andy organiza; Claude prepara guion y analiza | Notas en `evaluaciones/` |
| 3 | Reconocimiento de trazos con trazos reales | El combate depende de esto | Documentación del reconocedor actual; trazos guardados con «Copiar mis trazos» | Claude | Umbrales calibrados |
| 4 | Repaso espaciado (FSRS) dentro del juego (prototipo hecho: `experimentos/repaso-fsrs/`) | Que el jugador recuerde días después | open-spaced-repetition/FSRS | Claude | Prototipo en `experimentos/` |
| 5 | Sonido y música original (plan y licencias hechos: `investigacion/13-sonido.md`) | Game feel y ambiente | GDC Vault, charlas de audio de juego; Freesound (revisar licencia de cada sonido) | Claude con Andy | Lista de sonidos y licencias |
| 6 | Accesibilidad completa (tabla hecha: `investigacion/12-accesibilidad.md`; falta probar) | Que juegue cualquiera, también zurdos | Game Accessibility Guidelines; Xbox Accessibility Guidelines | Claude | Lista de verificación aplicada |
| 7 | Iluminación y efectos estilo HD-2D (primer experimento: `efectos/luces/`) | Vara de Octopath | Charlas de Unreal sobre Octopath; documentación de WebGL/PixiJS | Claude | Experimento en `efectos/` |
| 8 | Animación facial y lip-sync simple | Escenas de diálogo con vida | *The Illusion of Life* (Thomas y Johnston); hojas de bocas | ChatGPT o Gemini dibujan; Claude arma | Set de expresiones |
| 9 | Rendimiento en teléfonos (pasos de medición listos: `optimizacion/notas.md`) | El juego se usa en el teléfono | web.dev, rendimiento de renderizado; MDN Canvas | Claude | Medición con el perfilador |
| 10 | Historia completa por estaciones | El juego necesita su arco | `narrativa/GUIA-HISTORIA.md`; Kishōtenketsu | Andy decide; Claude escribe | Capítulos en `CANON.md` |
| 11 | Katakana y kanji básicos (propuesta por estación: `investigacion/14-contenidos-por-estacion.md`) | Siguiente etapa del aprendizaje | Tofugu, guías de katakana; Japan Foundation, Marugoto | Claude | Plan de contenidos |
| 12 | Monetización ética y publicación | Solo cuando Andy decida publicar | Políticas de las tiendas de apps; leyes de privacidad para menores | Andy decide; Claude investiga | Informe de opciones |

## Cómo seguir
- Un tema por sesión, con la skill correspondiente y el prompt de `relevo/prompts/`.
- Cada tema termina con su archivo en `investigacion/` y, si cambia cómo se trabaja, con la skill actualizada
  (`skills/fuente/` y `python3 skills/generar_skills.py`).
- Para ahorrar cuota, ver `USO-DE-CUOTAS.md`.

## Agregado el 2 ene 2027
- `investigacion/15-caminata-y-emociones-aplicadas.md`: medición de 12_Pruebas, un solo paso, emociones en capas.
- `investigacion/16-pixel-art-y-juegos-de-referencia-2.md`: densidad de píxel y 13 juegos de referencia.
- `investigacion/17-herramientas-ia-conectores-gems.md`: conectores, Aseprite MCP, PixelLab, Proyectos de ChatGPT y Gems.
- `investigacion/18-programacion-animacion-y-escenas.md`: fase por distancia, emociones, diálogo y escenas en JSON.
