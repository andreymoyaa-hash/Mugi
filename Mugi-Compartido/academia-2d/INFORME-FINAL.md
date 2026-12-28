# Informe final · Academia 2D nocturna

Rama `claude/academia-2d-nocturna` · entrega: sábado 26 de diciembre de 2026, 7:00 p. m. de Costa Rica · trabajo hecho en la nube.
Versión navegable con imágenes: [`INFORME-FINAL.html`](INFORME-FINAL.html) (abrirla después de `git pull`).

> Buenos días, Andy. Terminé mi entrenamiento nocturno en desarrollo de videojuegos 2D. Estos son los
> resultados y esto es lo que ahora puedo demostrarte.

## Resumen

- **No estaban** en GitHub la caminata v14 de Mugi ni las poses de Sumi (`sumi_caminata_12_v01`,
  `sumi_capas_v04`, etc.). Las busqué en todas las ramas y en la carpeta compartida. Sin ellas no
  pude hacer caminar a la Sumi real: construí todo lo necesario para hacerlo en cuanto estén.
- Construí un **analizador de ciclos** que detecta los cinco defectos reportados (misma pata dos
  veces, cabeza que cambia, enlace 12→01, alturas a mano, patinaje). Lo probé con un maniquí de
  laboratorio que tiene esos defectos a propósito: 15 de 15 pruebas pasan.
- **Animation Studio**: visor de sprites con onion skin, comparación A/B, superposición, avance en
  el mundo para ver patinaje, paletas, semitransparencias, costuras e informes JSON/Markdown.
- **Laboratorio v02** (`pruebas/mugi-sumi-laboratorio-v02/`): antes/después, Mugi y Sumi caminando
  juntos en la estación Asagao con cuatro modos de avance, y carga de los PNG reales.
- **Guía de dibujo** de las 12 poses de Sumi con hoja de referencia y plantilla para ChatGPT o Gemini.
- **34 skills** de Claude Code en `.claude/skills/` con índice, y las mismas en formato portátil para
  ChatGPT y Gemini (`relevo/skills/`).
- Investigación con fuentes en 14 documentos: animación, pixel art, programación, game feel, referencias,
  japonés, **vara de calidad** (Celeste, Cuphead, Octopath), **narrativa**, **diseño de juego**, **didáctica**
  **producción con pruebas de jugadores**, **accesibilidad**, **sonido con licencias seguras** y **contenidos por estación**. Prototipo de
  **repaso espaciado (FSRS)** que elige el kana del monstruo, con 7 comprobaciones que pasan. Experimentos de **física de plataformas** y de **game feel**.
- **Narrativa**: canon de lo ya decidido y guía para escribir la historia juntos.
- **Relevo**: prompt maestro y 8 prompts listos para que ChatGPT y Gemini sigan si Claude se queda sin cuota.
- **Lo que vamos a necesitar** (plugins, skills, software, conectores y quién hace qué), **cómo rendir las
  cuotas** sin pagar más y un **mapa de estudio** con lo que falta aprender y en qué orden.

## Qué verifiqué y cómo

| Afirmación | Cómo la verifiqué |
| --- | --- |
| El analizador detecta cada defecto y no da falsos positivos en ciclos correctos | Pruebas automáticas (`test/analisis.test.cjs`) |
| A 40 px/s Mugi necesita 8,8 fps y Sumi 11,7 fps (maquetas) para no patinar | Cálculo + medición del pie en el laboratorio |
| Con la misma cadencia, el pie de Sumi se aleja hasta ~12 px de su huella | Medición en el laboratorio (modo «misma cadencia») |
| El salto es idéntico a 30, 60 y 144 Hz | Prueba automática del experimento de plataformas |
| La cabeza de Mugi varía ±2,7 % en el idle real | Analizador sobre los PNG del pack |
| El puntero de `sumi-writing.png` está en la mano izquierda | Lo vi en la imagen |
| Las páginas corren sin errores | jsdom + canvas en Node. **No es un navegador real**: no comprobé el diseño CSS ni el tacto |
| Las hojas de contacto y capturas se ven como se describe | Miré las imágenes renderizadas (estáticas). **No vi ninguna animación en tiempo real** |

## Errores detectados en nuestras animaciones

- En el arte real de Mugi: la cabeza «respira» ±2,7 % entre fotogramas y los pies cambian 1–2 px de
  fila. En idle pasa; en una caminata se nota.
- La ilustración de la app (`sumi-writing.png`) tiene el puntero en la mano izquierda. **Andy decidió
  la derecha**: esa ilustración queda marcada como la que no coincide.
- Sobre las poses de Sumi: ocho hipótesis ordenadas, cada una con la prueba que la confirma
  (`evaluaciones/diagnostico-mugi-sumi.md`). La de mayor peso coincide con el diagnóstico previo
  (07–12 sin alternancia), pero no la di por cierta sin ver las poses.

## Soluciones encontradas

- La alternancia **no se arregla** moviendo ni espejando fotogramas (los accesorios cambiarían de
  mano): hay que redibujar la segunda mitad con la otra pierna adelante.
- Alturas, deriva de escala ≤ 6 % y enlace duplicado sí se corrigen **sin redibujar**
  (`analizar-carpeta.cjs --corregir`).
- Pierna lejana 15–20 % más oscura para que se lea cuál va adelante.
- Sumi debe tener **más cadencia** que Mugi, o mejor, avanzar la animación por distancia recorrida.

## Herramientas y demos

| Qué | Dónde |
| --- | --- |
| Animation Studio | `academia-2d/herramientas/animation-studio/index.html` |
| Laboratorio v02 | `pruebas/mugi-sumi-laboratorio-v02/index.html` |
| Física de plataformas | `academia-2d/experimentos/plataformas/index.html` |
| Game feel y tinta | `academia-2d/experimentos/game-feel/index.html` |
| Repaso espaciado de kana | `academia-2d/experimentos/repaso-fsrs/index.html` |
| Luces de estación | `academia-2d/efectos/luces/index.html` |
| CLI de análisis | `academia-2d/herramientas/cli/analizar-carpeta.cjs` |
| Guía de dibujo de Sumi | `academia-2d/animacion/guia-sumi-caminata/GUIA.md` |

## Lo que vamos a necesitar y quién hace qué

Lista completa en [`NECESIDADES.md`](NECESIDADES.md). No instalé ni contraté nada.

- **Plugins y conectores**: GitHub y Vercel (ya conectados), Context7 (documentación), Figma (hojas de
  modelo y maquetas), Claude in Chrome (probar demos en un navegador real), Remote Control (analizar la carpeta
  compartida en tu PC), Remotion (tráiler, más adelante). Unity y Meshy no hacen falta.
- **Skills**: las 34 del repositorio.
- **Software gratis**: Krita, Pixelorama, LibreSprite, Piskel, Tiled, DragonBones, Audacity, jsfxr, Node y
  Python. **De pago y opcional**: Aseprite (US$19,99) y Spine Professional (US$379), precios vistos hoy.
- **Equipo**: Andy decide historia, arte y prioridades, y hace el merge. **Claude hace la mayor parte**: código,
  herramientas, revisión de animaciones, investigación, historia y diálogos con Andy. ChatGPT y Gemini generan
  las imágenes, leen documentos enormes (Gemini) y siguen el trabajo si Claude se queda sin cuota.

## Cómo rendir las cuotas sin pagar más

Guía en [`USO-DE-CUOTAS.md`](USO-DE-CUOTAS.md), con fuentes oficiales de hoy. Lo más importante:
una tarea por chat, mensaje completo al empezar, trabajar en bloques seguidos, cerrar con el resumen de
`relevo/prompts/99-cerrar-sesion.md`, y en ChatGPT usar el modelo Instant para texto simple (no gasta cuota).
En Claude Duet, si tu cuenta es elegible, hay crédito promocional semanal hasta el 8 de enero de 2027; se ve en
Ajustes > Uso.

## Narrativa, relevo y mapa de estudio

- [`narrativa/CANON.md`](narrativa/CANON.md): lo ya decidido, con un conflicto pendiente (el documento de
  diseño dice chaqueta y tablilla; vos dijiste haori, puntero y libro).
- [`narrativa/GUIA-HISTORIA.md`](narrativa/GUIA-HISTORIA.md): decisiones que te tocan, arco en tres actos y
  kishōtenketsu por estación.
- [`relevo/README.md`](relevo/README.md) y [`relevo/PROMPT-MAESTRO.md`](relevo/PROMPT-MAESTRO.md): cómo armar
  el GPT o el Gem y los prompts de cada tarea.
- [`MAPA-DE-ESTUDIO.md`](MAPA-DE-ESTUDIO.md): 12 temas pendientes, en orden, con fuentes y responsable.

## Recursos que necesitamos dibujar

1. Poses 07–12 de Sumi (puntero en la mano derecha) (o las 12) según la guía. 2. Idle de Sumi y transición a caminata.
3. Opcional: capas de Sumi para cola, haori, libro y puntero. 4. Subir la caminata v14 de Mugi.

## Limitaciones

- Sin navegador real, sin Graphify, sin generador de imágenes gratuito adecuado.
- Las figuras del laboratorio son **maquetas de blocking**, no ilustraciones.
- Umbrales del analizador calibrados con maquetas; hay que revisarlos con animaciones reales.
- El patinaje no se puede medir cuando los pies se superponen en casi todos los fotogramas.
- Cuando los pies se tocan, el analizador los separa por el contraste entre la pierna cercana y la lejana (al menos un 10 % y 12 niveles de luminancia). Con poco contraste o un sombreado fuerte puede equivocarse: por eso la guía pide la pierna lejana 15–20 % más oscura.

## Recomendaciones para seguir

1. Subir los archivos de Sumi y v14 y correr el analizador (15 minutos, ver `REANUDAR.md`).
2. Redibujar solo lo que el informe marque, una pose por pedido con la guía.
3. Integrar en el juego la fase por distancia para Sumi (no se tocó la app).
4. Seguir con Canvas 2D; considerar PixiJS si los efectos crecen.
5. Probar la estación Asagao con 3–5 personas antes de seguir aflojando el reconocedor (`investigacion/11-produccion-y-pruebas.md`).
6. Seguir el orden de `MAPA-DE-ESTUDIO.md`. El guion de la primera prueba con jugadores ya está en
   `evaluaciones/guion-prueba-jugadores.md`.
