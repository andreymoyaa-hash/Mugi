# Índice de skills

Skills del proyecto en `.claude/skills/` (formato de Claude Code: carpeta con `SKILL.md`).
Generadas con `python3 academia-2d/skills/generar_skills.py`; editá `academia-2d/skills/fuente/` y volvé a generar.

| Prioridad | Skill | Úsala cuando |
| --- | --- | --- |
| P0 | [`animation-quality-control`](../.claude/skills/animation-quality-control/SKILL.md) | Antes de aprobar o integrar cualquier animación nueva, al recibir poses generadas por IA, o cuando algo «se ve raro» y no se sabe por qué. |
| P0 | [`character-consistency`](../.claude/skills/character-consistency/SKILL.md) | Al recibir poses nuevas (sobre todo generadas por IA), al mezclar clips de fuentes distintas o al notar que «no parece el mismo». |
| P0 | [`quality-bar`](../.claude/skills/quality-bar/SKILL.md) | Antes de dar por terminado cualquier arte, animación, escena o mecánica, o cuando Andy pregunta si algo «está al nivel». |
| P0 | [`sprite-animation`](../.claude/skills/sprite-animation/SKILL.md) | Al integrar clips (idle, ataques, expresiones) en el juego o al definir cómo se reproducen. |
| P0 | [`walk-cycle-animation`](../.claude/skills/walk-cycle-animation/SKILL.md) | Al crear o revisar una caminata, carrera o transición idle↔caminata; cuando un personaje patina, cojea, «da dos pasos con la misma pata» o salta en el enlace del ciclo. |
| P1 | [`companion-ai`](../.claude/skills/companion-ai/SKILL.md) | Al programar que Sumi acompañe a Mugi en exploración o combate. |
| P1 | [`dialogue-writing`](../.claude/skills/dialogue-writing/SKILL.md) | Al escribir o revisar cualquier línea de diálogo, consigna o texto de escena. |
| P1 | [`game-narrative`](../.claude/skills/game-narrative/SKILL.md) | Al planear capítulos, personajes, villanos o escenas, o cuando Andy pide ideas de historia. |
| P1 | [`mugi-art-direction`](../.claude/skills/mugi-art-direction/SKILL.md) | Siempre que se cree, se pida o se revise arte de Mugi. |
| P1 | [`sumi-art-direction`](../.claude/skills/sumi-art-direction/SKILL.md) | Siempre que se cree, se pida o se revise arte de Sumi, en especial su caminata. |
| P2 | [`ai-team-handoff`](../.claude/skills/ai-team-handoff/SKILL.md) | Cuando se acaban los tokens de una IA, cuando Andy quiere que otra IA siga una tarea, o al recibir trabajo hecho por otra IA. |
| P2 | [`game-debugging`](../.claude/skills/game-debugging/SKILL.md) | Cuando algo falla y no es evidente, o para preparar herramientas de revisión. |
| P2 | [`sprite-sheet-production`](../.claude/skills/sprite-sheet-production/SKILL.md) | Al exportar o importar atlas, o cuando aparecen líneas de píxeles de la celda vecina. |
| P3 | [`character-design`](../.claude/skills/character-design/SKILL.md) | Al crear personajes nuevos (enemigos, NPC) o al ajustar el diseño de uno existente antes de animarlo. |
| P3 | [`character-rigging`](../.claude/skills/character-rigging/SKILL.md) | Al planear muchas variantes de movimiento (caminata, carrera, cargar objetos) o movimiento secundario de cola y ropa. |
| P3 | [`environment-art`](../.claude/skills/environment-art/SKILL.md) | Al crear o revisar escenarios (estaciones, ciudades) o al ubicar personajes en un fondo. |
| P3 | [`facial-animation`](../.claude/skills/facial-animation/SKILL.md) | Al animar diálogos, reacciones o expresiones (alegría, sorpresa, concentración). |
| P3 | [`parallax-backgrounds`](../.claude/skills/parallax-backgrounds/SKILL.md) | Al desplazar fondos en un juego de scroll lateral. |
| P3 | [`pixel-art-production`](../.claude/skills/pixel-art-production/SKILL.md) | Al dibujar, limpiar o revisar sprites, tiles o fondos en pixel art, o al convertir arte generado a pixel art. |
| P4 | [`2d-game-development`](../.claude/skills/2d-game-development/SKILL.md) | Al empezar cualquier tarea de juego 2D en Mugi Aprende Japonés, o cuando no está claro qué skill aplica. |
| P4 | [`combat-design`](../.claude/skills/combat-design/SKILL.md) | Al diseñar o ajustar el combate de Mugi contra monstruos como Borrón. |
| P4 | [`game-ui-design`](../.claude/skills/game-ui-design/SKILL.md) | Al diseñar HUD, menús, lienzo de escritura y botones. |
| P4 | [`platformer-physics`](../.claude/skills/platformer-physics/SKILL.md) | Al programar el movimiento de Mugi (o cualquier personaje) en escenas de exploración. |
| P5 | [`cinematic-direction`](../.claude/skills/cinematic-direction/SKILL.md) | Al planear cinemáticas o transiciones entre escenas. |
| P5 | [`game-feel`](../.claude/skills/game-feel/SKILL.md) | Al ajustar impactos, saltos, aterrizajes, aciertos y errores. |
| P5 | [`magical-vfx`](../.claude/skills/magical-vfx/SKILL.md) | Al crear efectos para ataques de Mugi, aciertos de escritura o derrotas de monstruos. |
| P6 | [`handwriting-recognition`](../.claude/skills/handwriting-recognition/SKILL.md) | Al ajustar el reconocedor de escritura o diseñar ejercicios de trazo. |
| P6 | [`japanese-learning-games`](../.claude/skills/japanese-learning-games/SKILL.md) | Al diseñar qué kana aparecen, cuándo se repiten y cómo se recompensan. |
| P7 | [`game-performance`](../.claude/skills/game-performance/SKILL.md) | Si hay tirones, en Android de gama media, o antes de agregar muchos efectos. |
| – | [`game-accessibility`](../.claude/skills/game-accessibility/SKILL.md) | Al crear o cambiar una pantalla, un control, un efecto visual, un sonido con información o un texto. |
| – | [`game-audio`](../.claude/skills/game-audio/SKILL.md) | Al agregar cualquier sonido, música o voz, o al revisar el game feel de una acción. |
| – | [`game-design-loops`](../.claude/skills/game-design-loops/SKILL.md) | Al diseñar una estación, una mecánica, un jefe, el álbum o cualquier sistema de progreso o recompensa. |
| – | [`learning-design`](../.claude/skills/learning-design/SKILL.md) | Al diseñar una lección, un combate, una pista, un repaso o la interfaz de escritura. |
| – | [`production-playtesting`](../.claude/skills/production-playtesting/SKILL.md) | Al decidir qué hacer primero, al terminar una estación o una mecánica, o antes de agrandar un sistema. |
