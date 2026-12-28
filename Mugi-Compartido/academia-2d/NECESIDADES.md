# Lo que vamos a necesitar para desarrollar Mugi Aprende Japonés

Solo es una lista: no se instaló ni se contrató nada en la cuenta de Andy. Precios vistos el
26 de diciembre de 2026 en las páginas oficiales; pueden cambiar.

## Plugins y conectores de Claude

| Qué | Para qué | Estado | Costo |
| --- | --- | --- | --- |
| GitHub | Repositorio, ramas, Pull Requests | Ya conectado | Gratis |
| Vercel | Vista previa de cada Pull Request | Ya conectado (compiló el PR 3) | Plan actual de Andy |
| Context7 | Documentación al día de Phaser, PixiJS, Next.js | Disponible en esta sesión | Gratis |
| Figma | Hojas de modelo, storyboards, maquetas de interfaz; tiene generación de imágenes | Disponible en esta sesión; no lo usé | Revisar si la generación consume créditos de Figma |
| Claude in Chrome | Probar las demos en un navegador real (esta noche no hubo) | Por configurar en la computadora de Andy | Gratis |
| Remote Control / Claude Code en la PC de Andy | Correr el analizador sobre la carpeta `C:\workspace\Mugi-Compartido` sin subir todo a GitHub | Opcional | Incluido en Claude |
| Remotion (plugin disponible) | Tráiler o videos del juego más adelante | Opcional | Gratis para personas |
| Unity, Meshy (plugins disponibles) | No hacen falta: el juego es web 2D | No usar | — |

## Skills (ya en el repositorio)

34 skills en `.claude/skills/` (índice: `INDICE-SKILLS.md`), y la misma información para ChatGPT y
Gemini en `relevo/skills/`. Las clave: `walk-cycle-animation`, `animation-quality-control`,
`quality-bar`, `sumi-art-direction`, `mugi-art-direction`, `game-narrative`, `dialogue-writing`,
`ai-team-handoff`, `game-design-loops`, `learning-design`, `production-playtesting`, `game-accessibility`, `game-audio`.

## Software

| Programa | Para qué | Costo |
| --- | --- | --- |
| Aseprite | Pixel art y animación por fotograma, exporta hoja + JSON | De pago: US$19,99 (itch.io); el código fuente se puede compilar gratis según su licencia |
| Pixelorama / LibreSprite / Piskel | Alternativas libres a Aseprite | Gratis |
| Krita | Pintura y animación cuadro a cuadro, limpieza de arte generado | Gratis |
| Spine Professional | Animación esquelética con mallas (cola y haori de Sumi) | De pago: US$379 (página oficial); opcional |
| DragonBones / Godot Skeleton2D | Alternativas libres para esqueletos | Gratis |
| Tiled | Mapas de tiles de las estaciones | Gratis |
| Node 22 + `@napi-rs/canvas` (+ `jsdom` para pruebas) | Correr el analizador y las pruebas | Gratis |
| Python 3 + Pillow + NumPy | Analizador portátil (`relevo/herramientas/analizar_ciclo.py`) | Gratis |
| Audacity / sfxr (jsfxr) | Efectos de sonido simples | Gratis |
| Chrome DevTools | Medir rendimiento en el teléfono Android | Gratis |
| PixiJS | Solo si los efectos crecen; no migrar sin decidirlo | Gratis |

## Quién hace qué

| Integrante | Le toca |
| --- | --- |
| **Andy** | Decidir dirección de arte e historia (`narrativa/GUIA-HISTORIA.md`, tabla de decisiones), subir el arte a GitHub, probar en el teléfono, revisar y hacer merge de los Pull Requests |
| **Claude** (la mayor parte del trabajo) | Código, integración en el juego, analizador y pruebas, revisión de cada animación nueva, skills y documentación, guiones a partir de las decisiones de Andy, investigación, diseño de juego y didáctica |
| **ChatGPT** | Generar o corregir poses con el prompt de `animacion/guia-sumi-caminata/GUIA.md`, borradores de diálogo, correr `analizar_ciclo.py` con su intérprete de Python |
| **Gemini** | Generar o editar imágenes de poses y fondos con las mismas guías, revisar el repositorio completo por su contexto largo, lluvia de ideas de historia |

Todo lo que hagan ChatGPT o Gemini entra al repositorio a través de Andy (o de Claude), con el origen
anotado, y pasa el analizador antes de usarse. Detalle en `relevo/README.md`.

## Cuotas de uso
Cómo rendir la cuota de cada IA sin pagar más, y qué tarea mandarle a cada una: `USO-DE-CUOTAS.md`.
