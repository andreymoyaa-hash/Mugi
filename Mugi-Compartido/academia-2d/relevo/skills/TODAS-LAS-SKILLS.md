# Skills de Mugi Aprende Japonés (versión para ChatGPT y Gemini)

Cada sección es una skill. Usá la que corresponda a la tarea.


# animation-quality-control

**Propósito.** Control de calidad objetivo de animaciones de sprites: alternancia, escala de la cabeza, enlace del bucle, contacto con el suelo, patinaje y rebote, con informe exportable.

**Cuándo usarla.** Antes de aprobar o integrar cualquier animación nueva, al recibir poses generadas por IA, o cuando algo «se ve raro» y no se sabe por qué.

## Procedimiento
1. Confirmá que todos los fotogramas comparten lienzo y origen (no recortados por pose).
2. Corré `node cli/analizar-carpeta.cjs <carpeta> --informe <salida>` o el botón «Analizar» del Studio.
3. Leé el informe: cada ✗ dice qué medir mirando. «–» significa que la prueba no aplica (por ejemplo, un idle).
4. Revisá visualmente: velocidad real, 0,25×, onion skin ±1 y superposición con la versión aprobada.
5. Separá correcciones sin redibujo (Δy al suelo, escala ≤ 6 %) de las que necesitan redibujo (alternancia, manos, accesorios).
6. Exportá el informe (JSON o Markdown) y adjuntalo a la revisión.

## Errores frecuentes
- Aprobar porque «el código corre»
- Corregir con partículas, desenfoque o cámara lo que es un error de pose
- Recortar cada fotograma por separado (rompe el origen)
- Decir «lo vi en movimiento» cuando solo se miraron imágenes fijas

## Criterios de calidad
- Todas las comprobaciones aplicables en ✓
- Diferencia clara entre lo medido y lo visto
- Copias corregidas en carpeta aparte; originales intactos

## Ejemplo práctico
Los clips reales de Mugi `expression_focus` y `expression_happy` muestran ±2,7 % de variación en el ancho de la cabeza: aceptable en un idle, no en una caminata.

## Herramientas
- Animation Studio
- analizar-carpeta.cjs (--corregir para copias)
- smoke-ui.cjs para probar páginas sin navegador

## Código
```js
const rep = MugiAnalysis.analyzeCycle(frames, { fps: 12, facing: 1 });
rep.summary.forEach(s => console.log(s.check, s.ok, s.verdict));
const fixes = MugiAnalysis.proposeFixes(rep); // Δy y escala por fotograma
```

## Profundización (investigación del 26 de diciembre)
- Revisá primero las poses clave sin intermedios: si la idea no se entiende con las claves solas, los intermedios no la salvan (Slynyrd).
- Un píxel huérfano en un bucle se nota en cada repetición: pasá el ojo fotograma a fotograma buscando clusters rotos.
- Comparar convenciones: si la animación usa el punto bajo en contact (Slynyrd) en vez de down (Williams), no es un error; sí lo es que la convención cambie entre la primera y la segunda mitad.

## Validación
Las 10 pruebas de `test/analisis.test.cjs` cubren cada defecto con un maniquí que lo tiene a propósito.

## Limitaciones conocidas
Supone perfil, suelo abajo y lienzo común. Umbrales calibrados con maquetas, no con muchas animaciones reales: revisarlos con las poses de Sumi.

## Fuentes
- academia-2d/evaluaciones/diagnostico-mugi-sumi.md
- academia-2d/investigacion/01-animacion-y-caminata.md (tabla de errores)
- Raymond Schlitter, «Pixelblog 8 – Intro to Animation» (consultada)


---


# character-consistency

**Propósito.** Mantener el mismo personaje entre poses, clips y generaciones de IA: proporciones, tamaño de cabeza, manos, accesorios y colores.

**Cuándo usarla.** Al recibir poses nuevas (sobre todo generadas por IA), al mezclar clips de fuentes distintas o al notar que «no parece el mismo».

## Procedimiento
1. Fijá una hoja de modelo con medidas: alto total, ancho de cabeza, largo de pierna, colores clave.
2. Medí cada pose con el analizador (ancho de cabeza, caja, paleta) y compará con la hoja.
3. Superponé la pose nueva con la aprobada (Studio, «Superponer A y B») a la misma escala.
4. Revisá accesorios: mano correcta según el lado que mira el personaje.
5. Compará paletas: colores nuevos que no estaban suelen ser deriva de la IA.
6. Corregí escala uniforme si la deriva es ≤ 6 %; si no, redibujar.

## Errores frecuentes
- Aceptar una cabeza 3 % más grande «porque no se nota»
- Accesorio que cambia de mano al espejar
- Paleta que crece con cada generación

## Criterios de calidad
- Cabeza ±2 %
- Paleta sin colores ajenos en zonas grandes
- Accesorios en su mano

## Ejemplo práctico
En los clips de Mugi, el idle varía ±2,7 % y la calibración previa necesitó escalas por clip de 1,00 a 1,155 para que coincidan.

## Herramientas
- Animation Studio (superposición, paletas)
- analysis.headScale y palette

## Código
```js
const hs = MugiAnalysis.headScale(metrics); if (hs.maxDev > 0.02) warn(`cabeza ±${(hs.maxDev*100).toFixed(1)} %`);
```

## Profundización (investigación del 26 de diciembre)
- Las piezas del maniquí de prueba: cabeza, cuello, torso, brazos y piernas bastan; dividir más ralentiza sin mejorar (Slynyrd).
- Un cambio de 1 px en el lugar correcto (por ejemplo, bajar el pecho en el contacto) cambia mucho la lectura: en personajes de 2 cabezas, cada píxel de la cara cuenta el doble.
- Cuphead conserva el volumen aunque el squash sea extremo: estirar no es agrandar.

## Validación
Informe del analizador + superposición visual.

## Limitaciones conocidas
La comparación de paletas es exacta por color; no agrupa tonos casi iguales.

## Fuentes
- mugi-demo/pruebas/calibrar-sprites.py
- academia-2d/evaluaciones/diagnostico-mugi-sumi.md
- Raymond Schlitter, «Pixelblog 50» (consultada)
- Game Developer, «Animating Cuphead» (consultada)


---


# quality-bar

**Propósito.** Revisar si una animación, escena o mecánica de Mugi llega a la vara de Celeste, Cuphead y Octopath Traveler con criterios medibles, sin copiar nada de esos juegos.

**Cuándo usarla.** Antes de dar por terminado cualquier arte, animación, escena o mecánica, o cuando Andy pregunta si algo «está al nivel».

## Procedimiento
1. Abrí la tabla de criterios de `academia-2d/investigacion/07-vara-de-calidad.md`.
2. Para cada área tocada, marcá mínimo, objetivo o no cumple, con la prueba que lo demuestra (analizador, prueba automática, captura).
3. Separá lo que depende del código (control, game feel, efectos) de lo que depende del arte (calidad del personaje).
4. Si no cumple por falta de arte, decilo así y prepará el pedido de arte con la guía correspondiente.
5. Nunca subas la nota escondiendo un problema con efectos, cámara o desenfoque.

## Errores frecuentes
- Decir «nivel Celeste» sin una prueba
- Copiar un rasgo reconocible de esos juegos
- Medir el código y presentar el resultado como calidad del arte

## Criterios de calidad
- Cada criterio tiene su evidencia
- Lo no verificado queda escrito como no verificado

## Ejemplo práctico
Control: nivel objetivo (coyote, buffer y salto variable probados). Personajes: no cumple todavía, porque son maquetas.

## Herramientas
- investigacion/07-vara-de-calidad.md
- Animation Studio
- experimentos/plataformas y game-feel

## Validación
Tabla completa con evidencia por criterio.

## Limitaciones conocidas
Los juegos no se vieron en movimiento esta noche; el análisis sale de entrevistas y conocimiento general.

## Fuentes
- Game Developer, Road to the IGF: Celeste (consultada)
- Game Developer, Animating Cuphead (consultada)
- Unreal Engine, Octopath HD-2D (consultada)
- Maddy Thorson, Celeste & Forgiveness (consultada)


---


# sprite-animation

**Propósito.** Producir y reproducir animaciones de sprites cuadro a cuadro: timing por fotograma, estados, eventos de golpe y nitidez pixel perfect.

**Cuándo usarla.** Al integrar clips (idle, ataques, expresiones) en el juego o al definir cómo se reproducen.

## Procedimiento
1. Definí cada clip con duración por fotograma (no solo fps): sostené más las poses clave.
2. Un origen fijo por clip; alineá clips entre sí por los pies, con un desplazamiento común por clip.
3. Marcá fotogramas de evento (lanzamiento, impacto) en datos, no en código suelto.
4. Ataques: una sola reproducción y vuelta al estado anterior; bucles solo en idle/caminata.
5. Nitidez: `imageSmoothingEnabled = false`, escala entera, posiciones redondeadas a píxel de pantalla.
6. Caja de colisión estable, independiente de cola, efectos y accesorios.

## Errores frecuentes
- Usar el GIF de referencia como sprite
- Disparar un proyectil por fotograma
- Escalas no enteras que mezclan píxeles
- Eventos pendientes tras salir del combate

## Criterios de calidad
- Sin borrosidad a ningún zoom entero
- Un evento por ejecución
- Transiciones solo en fotogramas marcados

## Ejemplo práctico
El pack de Mugi trae `frameDurationsMs` y `releaseEvent.frame` en null: la demo fijó pincelada 6, carga 9 y especial 10 mirando los fotogramas.

## Herramientas
- Animation Studio (fps, velocidad, paso a paso)
- Phaser `anims.create` con `duration` por frame, PixiJS `AnimatedSprite`, Godot `SpriteFrames`

## Código
```js
const clip = { frames, durations: [100,100,120,100], loop: false, events: { 5: 'release' } };
function update(dtMs) { acc += dtMs; while (acc >= clip.durations[i]) { acc -= clip.durations[i]; i++;
  if (clip.events[i]) emit(clip.events[i]); if (i >= clip.frames.length) { i = clip.loop ? 0 : clip.frames.length - 1; if (!clip.loop) done(); } } }
```

## Profundización (investigación del 26 de diciembre)
- Cuphead corre la animación a 24 fps y el juego a 60: el desplazamiento va a 60 y el dibujo a 24 (consultada). Para Mugi: animaciones a 12 fps sobre un bucle de 60 Hz mantienen el aspecto de pixel art y el control inmediato.
- Phaser: `anims.create({ key, frames: [{ key, frame, duration }], frameRate, repeat })`; la duración por fotograma solo se respeta a la velocidad nativa; para cambiar la velocidad sin perderla, usar `sprite.anims.timeScale`. Un bucle infinito nunca emite ANIMATION_COMPLETE; `chain()` encola la siguiente (docs de Phaser, consultada).
- Los ataques de una sola vez deben escucharse con el evento de fin propio del clip (`animationcomplete-<clave>` en Phaser), no con temporizadores sueltos.

## Validación
Paso a paso en el Studio y la prueba de humo del juego (contador de proyectiles = 1).

## Limitaciones conocidas
No cubre animación esquelética (ver character-rigging).

## Fuentes
- mugi-demo/assets-originales/ataques-y-expresiones/LEEME_Claude.md
- docs.phaser.io (Animations)
- pixijs.com/8.x/guides/components/sprite-sheets
- phaser.io/oss/docs/phaser/concepts/animations (consultada)
- Game Developer, «Animating Cuphead» (consultada)


---


# walk-cycle-animation

**Propósito.** Diseñar, revisar o corregir ciclos de caminata 2D (4 a 24 fotogramas), sincronizar velocidad y zancada, y caminar a dos personajes juntos sin patinaje.

**Cuándo usarla.** Al crear o revisar una caminata, carrera o transición idle↔caminata; cuando un personaje patina, cojea, «da dos pasos con la misma pata» o salta en el enlace del ciclo.

## Procedimiento
1. Elegí fotogramas por tamaño: 8 para 32–64 px, 12 para 128–352 px (Mugi y Sumi). Más fotogramas no arreglan un mal planteo.
2. Bloqueá las 4 poses por paso: contact (piernas en V, talón adelante), down (punto más bajo), passing (rodillas cruzadas), up (punto más alto, empuje con la punta).
3. Segunda mitad = primera con las piernas intercambiadas: la pierna que adelanta en 01 debe ir atrás en 07. Dibujá la pierna lejana 15–20 % más oscura para que se lea.
4. Rebote: dos ondas por ciclo (bajo en down, alto en up). Cabeza, cola y ropa 1 fotograma tarde.
5. Medí el retroceso del pie apoyado por fotograma (p) y mové al personaje a v = p · fps. Para dos personajes a la misma v: fps_B = v / p_B, o avanzá la fase por distancia.
6. El último fotograma es el intermedio previo al contacto 01, nunca una copia del 01.
7. Validá con `analizar-carpeta.cjs` y mirá el ciclo a 1× y 0,25× en Animation Studio con «Avanzar en el mundo».

## Errores frecuentes
- Misma pata adelante en los dos contactos
- Fotograma 12 = 01 (tropiezo)
- Rebote de una sola onda (cojera)
- Mover al personaje a una velocidad distinta de la del pie (patinaje)
- Brazos y piernas del mismo lado adelante a la vez
- Ajustar alturas a ojo por fotograma

## Criterios de calidad
- Alternancia ✓, cabeza ≤ 2 %, enlace entre 0,3 y 2 veces la mediana
- El pie apoyado no se mueve respecto del suelo a 0,25×
- Silueta legible en cada contact

## Ejemplo práctico
Maqueta de Sumi a 40 px/s: un ciclo avanza unos 41 px y uno de Mugi unos 54,5 px, así que Sumi necesita 11,7 fps y Mugi 8,8 fps (con los valores sin redondear que muestra el laboratorio). Con la misma cadencia, el pie de Sumi se aleja hasta ~12 px de su huella (laboratorio v02, modo «misma cadencia»).

## Herramientas
- academia-2d/herramientas/animation-studio/ (onion skin, superposición, avance en el mundo)
- academia-2d/herramientas/cli/analizar-carpeta.cjs
- academia-2d/animacion/guia-sumi-caminata/GUIA.md

## Código
```js
// fase por distancia: nunca patina aunque acelere
phase = (((phase + dx / cycleDistance) % 1) + 1) % 1; // cycleDistance = px que avanza un ciclo; el doble % evita fases negativas al retroceder
frame = Math.floor(phase * frames.length);
```

## Profundización (investigación del 26 de diciembre)
- Dos convenciones que no coinciden: Richard Williams pone el punto más bajo en «down» (después del contacto) y el más alto en «up»; Raymond Schlitter (Slynyrd) pone el más bajo en «contact» y el más alto en «pass». Elegí una por personaje y mantenela; lo que importa es que haya dos subidas por ciclo y que el peso caiga después del contacto.
- El rebote de la cabeza se ve más natural como onda triangular que como seno perfecto (Slynyrd). El seno exacto da sensación de robot.
- Para pixel art, 8 fotogramas es lo más suave que suele hacer falta; 6 y 4 se logran quitando primero los fotogramas que menos mueven. Al quitar fotogramas, alargá la duración de los que quedan para conservar la energía (8 × 80 ms equivale a 4 × 160 ms).
- No espejes un sprite asimétrico para sacar la segunda mitad (ropa con abertura, accesorios en una mano): Sumi y Mugi son asimétricos por sus accesorios.
- Pliegues de ropa mínimos y con el mismo punto de tensión en todos los fotogramas: el haori de Sumi debe tener sus pliegues anclados siempre en el mismo lugar.

## Validación
`node --test academia-2d/herramientas/test/analisis.test.cjs` (detección de defectos) y revisión visual.

## Limitaciones conocidas
El analizador no mide bien el patinaje cuando los pies se superponen en casi todos los fotogramas (piernas muy cortas): ahí la prueba es visual. No reconoce poses de tres cuartos.

## Fuentes
- academia-2d/investigacion/01-animacion-y-caminata.md
- Richard Williams, The Animator's Survival Kit
- ACM SIGGRAPH HyperGraph «Learning to Walk»
- Monmouth University «Movement: Walk Cycle»
- Raymond Schlitter, «Pixelblog 50 – Human Walk Cycle» (consultada)
- Raymond Schlitter, «Pixelblog 8 – Intro to Animation» (consultada)


---


# companion-ai

**Propósito.** Compañero que sigue al jugador (Sumi junto a Mugi): seguimiento con retraso, distancia preferida, velocidad igualada sin patinaje y comportamiento al saltar.

**Cuándo usarla.** Al programar que Sumi acompañe a Mugi en exploración o combate.

## Procedimiento
1. Guardá un rastro de posiciones del jugador; el compañero sigue el punto de hace ~0,3–0,5 s.
2. Distancia preferida (por ejemplo 120 px detrás); si se aleja demasiado, acelera; si está cerca, se detiene con pose de idle.
3. Su animación avanza por distancia recorrida (nunca patina aunque cambie de velocidad).
4. Saltos: reproduce el salto cuando llega al punto del rastro donde el jugador saltó; si se queda atrás, teletransporte fuera de cámara.
5. En combate, posición fija detrás y animaciones de apoyo (sin bloquear la vista).

## Errores frecuentes
- Compañero pegado al jugador (se superponen)
- Misma cadencia que el jugador con otra zancada (patina)
- Atascos en esquinas sin plan B

## Criterios de calidad
- Sin superposición en caminata recta
- Desvío del pie apoyado ≈ 0

## Ejemplo práctico
Laboratorio v02, sección 2: Sumi 150 px detrás, fase por distancia.

## Herramientas
- pruebas/mugi-sumi-laboratorio-v02/

## Código
```js
trail.push({ x: player.x, y: player.y, jump: player.justJumped }); if (trail.length > 30) trail.shift();
const t = trail[0]; const dx = t.x - sumi.x; sumi.x += Math.sign(dx) * Math.min(Math.abs(dx), maxSpeed * dt);
sumi.phase += Math.abs(sumi.x - sumi.prevX) / sumi.cycleDist;
```

## Profundización (investigación del 26 de diciembre)
- El compañero no debe tapar la acción: en combate, detrás del jugador y fuera de la línea de los proyectiles.
- Si el compañero también enseña (Sumi), sus animaciones de apoyo deben leerse como ayuda, no como amenaza: colores fríos y movimientos lentos.

## Validación
Laboratorio v02 (desvío del pie) y prueba visual.

## Limitaciones conocidas
Sin pathfinding: suficiente para escenarios lineales.

## Fuentes
- GDC: técnicas de seguimiento por rastro (breadcrumbs), práctica común en juegos de plataformas


---


# dialogue-writing

**Propósito.** Escribir diálogos de juego en español con voseo para Mugi y Sumi: cortos, con voz propia por personaje y con japonés bien presentado.

**Cuándo usarla.** Al escribir o revisar cualquier línea de diálogo, consigna o texto de escena.

## Procedimiento
1. Una idea por globo; máximo 2 líneas de unos 40 caracteres.
2. Voz de Mugi: impulsivo, curioso, frases cortas, exclamaciones. Voz de Sumi: paciente, maestra, explica con imágenes concretas. (Propuesta: confirmar con Andy.)
3. Japonés en kana con la lectura y el significado cerca, nunca en una imagen.
4. Consignas de ejercicio sin pistas que regalen la respuesta (como en el combate actual: solo el sonido).
5. Errores del jugador: Sumi da una pista concreta, nunca un reproche.
6. Leé los diálogos en voz alta: si suena a manual, reescribí.

## Errores frecuentes
- Párrafos largos
- Todos los personajes hablan igual
- Mezclar tú y vos

## Criterios de calidad
- Se lee en menos de 3 s por globo
- Cada personaje se reconoce sin el nombre

## Ejemplo práctico
Storyboard: «¿Eh? ¿Dónde está la salida?» (Mugi) · «Mirá el álbum. La foto de esta puerta está descolorida.» (Sumi).

## Herramientas
- narrativa/GUIA-HISTORIA.md

## Validación
Lectura en voz alta y revisión de Andy.

## Limitaciones conocidas
Las voces de los personajes son una propuesta hasta que Andy las apruebe.

## Fuentes
- Game Accessibility Guidelines: lenguaje simple y texto al ritmo del jugador (consultada)
- Storyboard de la estación Asagao


---


# game-narrative

**Propósito.** Escribir y estructurar la historia de Mugi Aprende Japonés con Andy: canon, arcos de personaje, capítulos por estación con kishōtenketsu y aprendizaje integrado a la trama.

**Cuándo usarla.** Al planear capítulos, personajes, villanos o escenas, o cuando Andy pide ideas de historia.

## Procedimiento
1. Leé `academia-2d/narrativa/CANON.md`: no contradigas lo establecido sin preguntarle a Andy.
2. Cada capítulo es una estación y un grupo de kana; estructura kishōtenketsu (presentar, desarrollar, girar, cerrar).
3. La mecánica cuenta la historia: escribir devuelve tinta y color; el kana tiene un papel en la escena.
4. Arco de cada personaje: deseo, necesidad, defecto; anotá en qué capítulo cambia.
5. Proponé 2–3 opciones cuando la decisión es de Andy (el tono, el villano, el final) y dejá que él elija.
6. Registrá cada decisión de Andy en CANON.md con la fecha.

## Errores frecuentes
- Tutoriales disfrazados de diálogo
- Villano sin motivo
- Inventar canon y presentarlo como decidido
- Historias que no tocan la mecánica

## Criterios de calidad
- Cada capítulo enseña algo que la trama necesita
- Cada personaje cambia en algo a lo largo del juego
- Andy aprobó cada pieza del canon

## Ejemplo práctico
Asagao: ki = llegan con el álbum; shō = la salida no está; ten = la foto perdió tinta y la puerta desapareció por eso; ketsu = escriben あ y la foto se vuelve puerta.

## Herramientas
- narrativa/CANON.md
- narrativa/GUIA-HISTORIA.md
- investigacion/08-narrativa.md

## Validación
Revisión con Andy; prueba de lectura en voz alta de los diálogos.

## Limitaciones conocidas
La historia es de Andy: esta skill propone y ordena, no decide.

## Fuentes
- Wikipedia, Kishōtenketsu (consultada)
- Game Developer, Road to the IGF: Celeste (consultada)
- Storyboard de la estación Asagao (mugi-demo)


---


# mugi-art-direction

**Propósito.** Reglas de dirección de arte de Mugi (mapache zurdo, diseño v14) para dibujar, animar o pedir arte nuevo.

**Cuándo usarla.** Siempre que se cree, se pida o se revise arte de Mugi.

## Procedimiento
1. Identidad: mapache gris, antifaz oscuro continuo, cola con anillos, sudadera lavanda con capucha, mochila azul, pincel japonés.
2. **Zurdo**: el pincel va en la mano izquierda anatómica. Mirando a la derecha, es la mano lejana.
3. Conservá el diseño v14 de la caminata; no lo redibujes sin pedido.
4. Proporción: ~2 cabezas; ancho de cabeza ≈ 0,56 del alto (pixel art 352 px).
5. En el juego: 0,44 px lógicos por px del clip de referencia; nitidez pixel perfect.
6. Al integrar clips nuevos, calibrar escala y pies contra `expression_focus` (ver calibrar-sprites.py).

## Errores frecuentes
- Pincel en la mano derecha
- Antifaz partido como el de Sumi
- Cabeza que varía entre clips

## Criterios de calidad
- Pincel en la izquierda en todas las poses
- Cabeza ±2 % entre clips tras calibrar

## Ejemplo práctico
Clip `expression_focus` fotograma 1: referencia neutral de pose y escala.

## Herramientas
- Animation Studio
- mugi-demo/pruebas/calibrar-sprites.py

## Profundización (investigación del 26 de diciembre)
- Vara de calidad: Mugi debe cumplir los criterios de `academia-2d/investigacion/07-vara-de-calidad.md` (consistencia ±1 %, poses clave legibles sin intermedios, estado de la tinta visible en el pincel).

## Validación
Superposición con `expression_focus-01` y analizador.

## Limitaciones conocidas
La caminata v14 no estaba en el repositorio esta noche; sus medidas quedan pendientes.

## Fuentes
- mugi-demo/assets-originales/ataques-y-expresiones/LEEME_Claude.md
- docs/design/DIRECCION_VISUAL.md


---


# sumi-art-direction

**Propósito.** Reglas de dirección de arte de Sumi (tanuki maestro, puntero y libro) para dibujar, animar o pedir arte nuevo, con la guía de la caminata de 12 fotogramas.

**Cuándo usarla.** Siempre que se cree, se pida o se revise arte de Sumi, en especial su caminata.

## Procedimiento
1. Identidad: tanuki robusto, haori verde, túnica crema, cola corta sin anillos, manchas de ojos separadas.
2. Puntero en la mano **derecha** anatómica (cercana al mirar a la derecha), libro en la izquierda (lejana).
3. Pierna lejana 15–20 % más oscura en perfil.
4. Más pesado que Mugi: baja más en down, zancada más corta, más pasos por segundo.
5. Brazos casi sin balanceo (manos ocupadas): el movimiento pasa a hombros, torso, haori y cola con 1 fotograma de retraso.
6. Usá `academia-2d/animacion/guia-sumi-caminata/GUIA.md` y su hoja de referencia para pedir poses.

## Errores frecuentes
- Copiar 01–06 como 07–12 (misma pata)
- Puntero en la mano izquierda: así está en `sumi-writing.png`, que no coincide (Andy decidió la derecha el 2026-12-26)
- Cola con anillos (es de Mugi)
- Cabeza que crece en la segunda mitad

## Criterios de calidad
- Analizador en ✓ y revisión visual de Andy
- Accesorios en su mano en las 12 poses

## Ejemplo práctico
Laboratorio v02: a 40 px/s Sumi necesita 11,7 fps frente a 8,8 de Mugi para no patinar.

## Herramientas
- guia-sumi-caminata/ (GUIA.md, hoja, poses-sumi-12.json)
- pruebas/mugi-sumi-laboratorio-v02/

## Profundización (investigación del 26 de diciembre)
- Puntero en la mano derecha anatómica: decisión de Andy del 26 de diciembre. `sumi-writing.png` no coincide y no sirve como referencia de manos.
- Pliegues del haori anclados siempre en el mismo punto; no espejar a Sumi para la segunda mitad (es asimétrica).

## Validación
`analizar-carpeta.cjs` sobre las 12 poses + sección 3 del laboratorio.

## Limitaciones conocidas
Las poses reales de Sumi no estaban en el repositorio; la guía usa medidas de una maqueta.

## Fuentes
- academia-2d/evaluaciones/diagnostico-mugi-sumi.md
- public/assets/mugi/characters/sumi-writing.png
- Decisión de Andy (canal mugi, 26 de diciembre)


---


# ai-team-handoff

**Propósito.** Pasar trabajo entre Claude, ChatGPT y Gemini sin perder contexto: carpeta de relevo, prompts listos, skills en formato portátil y reglas para que cada IA deje su trabajo guardado.

**Cuándo usarla.** Cuando se acaban los tokens de una IA, cuando Andy quiere que otra IA siga una tarea, o al recibir trabajo hecho por otra IA.

## Procedimiento
1. Usá `academia-2d/relevo/`: README, PROMPT-MAESTRO y la carpeta `prompts/`.
2. Pegá el prompt maestro como instrucciones del Gem o GPT personalizado y subí `relevo/skills/TODAS-LAS-SKILLS.md` como conocimiento.
3. Cada sesión empieza leyendo PROGRESO.md y PENDIENTES.md y termina actualizándolos.
4. Lo que haga otra IA (texto, imágenes) entra al repositorio por Andy o por Claude, con su origen anotado.
5. El trabajo de otra IA se revisa igual que el propio: analizador para animaciones, CANON para historia.

## Errores frecuentes
- Pedirle a otra IA que «siga» sin darle el estado actual
- Aceptar imágenes generadas sin pasar el analizador
- Perder decisiones de Andy porque quedaron en un chat

## Criterios de calidad
- Cualquier IA puede retomar con solo la carpeta de relevo y el repositorio
- Cada decisión queda escrita en el repositorio

## Ejemplo práctico
Gemini genera la pose 07 de Sumi con el prompt de la guía; Andy la sube a `entrada/sumi/`; Claude corre el analizador y actualiza PENDIENTES.md.

## Herramientas
- academia-2d/relevo/
- academia-2d/relevo/herramientas/analizar_ciclo.py (versión en Python para ChatGPT o Gemini)

## Validación
Una IA sin contexto previo puede contestar «¿qué sigue?» con solo leer el relevo.

## Limitaciones conocidas
ChatGPT y Gemini no pueden hacer push al repositorio por sí solos: Andy sube sus resultados.

## Fuentes
- Experiencia de esta sesión


---


# game-debugging

**Propósito.** Depurar juegos 2D: panel de desarrollo, paso a paso, cámara lenta, cajas visibles, registro de eventos y pruebas sin navegador.

**Cuándo usarla.** Cuando algo falla y no es evidente, o para preparar herramientas de revisión.

## Procedimiento
1. Panel de desarrollo (F2) con estado actual, cajas de colisión y fotograma.
2. Avance fotograma a fotograma y velocidad 0,25×.
3. Registro de eventos de combate con id de combate.
4. Pruebas de humo sin navegador con jsdom + canvas (`smoke-ui.cjs`).
5. Reproducir con semilla fija cuando hay azar.

## Errores frecuentes
- Depurar con console.log por fotograma
- Afirmar que se probó en navegador cuando fue en jsdom

## Criterios de calidad
- El error se reproduce con pasos escritos
- La prueba queda guardada

## Ejemplo práctico
`smoke-ui.cjs` encontró en minutos que `window.eval` sin `runScripts` no expone variables globales.

## Herramientas
- academia-2d/herramientas/cli/smoke-ui.cjs
- mugi-demo/demo/js/devpanel.js

## Código
```js
NODE_PATH=<node_modules con jsdom y @napi-rs/canvas> node smoke-ui.cjs pagina.html salida acciones.json
```

## Profundización (investigación del 26 de diciembre)
- Para errores de animación, registrá el nombre del clip y el fotograma junto a cada evento; un evento de fin que nunca llega suele ser un bucle infinito (en Phaser, un clip con repeat −1 no emite ANIMATION_COMPLETE).

## Validación
La prueba de humo devuelve «Sin errores de script».

## Limitaciones conocidas
jsdom no prueba CSS, tacto ni rendimiento.

## Fuentes
- jsdom docs
- phaser.io/oss/docs/phaser/concepts/animations (consultada)


---


# sprite-sheet-production

**Propósito.** Armar, cortar y documentar hojas de sprites (atlas) con su JSON, sin márgenes erróneos ni sangrado entre celdas.

**Cuándo usarla.** Al exportar o importar atlas, o cuando aparecen líneas de píxeles de la celda vecina.

## Procedimiento
1. Celdas del mismo tamaño, sin recortar por pose; anotá columnas, filas, tamaño, margen y espaciado.
2. JSON con `frameWidth`, `frameHeight`, `columns`, `frameCount`, `frameDurationsMs` (formato del pack de Mugi).
3. Si hay filtrado o mipmaps, dejá 1–2 px de extrusión o espaciado.
4. Potencias de dos solo si el motor lo pide; WebP sin pérdida para la web.
5. Verificá cargando la hoja en el Studio con su JSON y comparando contra los PNG sueltos.

## Errores frecuentes
- Recortar transparencias por fotograma (cambia el pivote)
- Margen distinto del declarado
- Mezclar escalas en una misma hoja

## Criterios de calidad
- El corte del Studio coincide píxel a píxel con los PNG sueltos
- Pivote documentado

## Ejemplo práctico
`expression_focus/spritesheet.png`: 4 × 3 celdas de 352 px, 12 fotogramas de 100 ms, margen 0.

## Herramientas
- Animation Studio (Hoja de sprites + animation.json)
- Aseprite (export sheet + JSON)
- TexturePacker

## Código
```js
for (let i = 0; i < meta.frameCount; i++) {
  const sx = meta.margin + (i % meta.columns) * (meta.frameWidth + meta.spacing);
  const sy = meta.margin + Math.floor(i / meta.columns) * (meta.frameHeight + meta.spacing); }
```

## Profundización (investigación del 26 de diciembre)
- Aseprite exporta hoja + JSON con etiquetas por animación (tags) y duración por fotograma; ese JSON se puede traducir al formato del pack de Mugi.
- Si una hoja se muestra con filtrado o mipmaps, dejá 1–2 px de extrusión; con vecino más cercano y escala entera suele bastar espaciado 0, como en el pack de Mugi.

## Validación
Comparar el corte con los PNG sueltos (diferencia 0).

## Limitaciones conocidas
No empaqueta hojas: solo corta y valida.

## Fuentes
- codeandweb.com tutoriales de PixiJS
- pack de Mugi (manifest.json)
- Game Developer, «Road to the IGF: Celeste» (Aseprite para el pixel art, consultada)


---


# character-design

**Propósito.** Diseñar personajes originales legibles en sprite: silueta, proporciones chibi, formas 3D simples, hoja de modelo y turnaround.

**Cuándo usarla.** Al crear personajes nuevos (enemigos, NPC) o al ajustar el diseño de uno existente antes de animarlo.

## Procedimiento
1. Empezá por la silueta en negro: debe reconocerse a 64 px.
2. Proporción: chibi de 2 cabezas (como Mugi y Sumi) o 2,5–3 para personajes de acción.
3. Construí con volúmenes (esfera, cilindro, caja) para que las vistas sean coherentes.
4. Hoja de modelo: frente, perfil, espalda y tres cuartos, con líneas de altura (ojos, cuello, cadera, rodilla).
5. Definí qué distingue al personaje (antifaz continuo de Mugi, manchas separadas de Sumi) y no lo simplifiques.
6. Pensá la animación: piernas cortas leen el paso por separación y contraste, no por rodillas.

## Errores frecuentes
- Diseños con detalle fino que desaparece al reducir
- Proporciones que cambian entre vistas
- Personajes que solo se distinguen por color

## Criterios de calidad
- Silueta distinta de los demás personajes
- Medidas en la hoja de modelo

## Ejemplo práctico
Mugi (mapache gris, sudadera lavanda, cola con anillos, pincel) y Sumi (tanuki café, haori verde, cola lisa) se distinguen en silueta por la cola y el accesorio.

## Herramientas
- Aseprite, Krita, Procreate
- Rig de maqueta (rig.js) para probar proporciones en movimiento

## Profundización (investigación del 26 de diciembre)
- Rasgo que comunica estado: un detalle del personaje que cambia de color cuando puede usar su habilidad (como hace Celeste) evita números en pantalla. Para Mugi, el pincel podría cargarse de tinta visible.
- Separar lo jugable de lo decorativo con contorno y saturación, como Cuphead con personajes entintados sobre fondos pintados.

## Validación
Prueba de silueta a 64 px y lectura de pose en movimiento con el rig de maqueta.

## Limitaciones conocidas
No genero ilustraciones: preparo medidas, referencias y pedidos.

## Fuentes
- docs/design/DIRECCION_VISUAL.md
- mediciones de la noche (PROGRESO.md)
- investigación 07 (vara de calidad)


---


# character-rigging

**Propósito.** Decidir y montar animación esquelética 2D (cut-out, IK, mallas) o híbrida, y cuándo evitarla en pixel art.

**Cuándo usarla.** Al planear muchas variantes de movimiento (caminata, carrera, cargar objetos) o movimiento secundario de cola y ropa.

## Procedimiento
1. Elegí técnica: fotograma a fotograma para pixel art pequeño; esqueleto para ilustración pintada grande; híbrido para cola, orejas y ropa.
2. Dibujá las partes completas, incluida la zona que queda tapada.
3. Pivotes: cadera, hombro, rodilla, base de cola, base de orejas.
4. IK de dos huesos para piernas; rodilla hacia delante (+x al mirar a la derecha).
5. Si es pixel art: rotaciones en múltiplos que no deformen (o redibujar), sin suavizado.
6. Exportá a fotogramas y validá con el analizador como cualquier sprite.

## Errores frecuentes
- Rotar pixel art con suavizado (se ve borroso)
- Pivotes mal puestos: articulaciones que se despegan
- Rodilla que se dobla hacia atrás
- Cadera más baja que el alcance de la pierna (pie que se levanta en up)

## Criterios de calidad
- Sin huecos en articulaciones
- Grosor de extremidades constante

## Ejemplo práctico
En la maqueta, poner la cadera sin contar el tobillo hacía que la rodilla quedara bajo el suelo; con cadera = tobillo + 0,78 × pierna se resolvió.

## Herramientas
- rig.js (IK de dos huesos)
- Spine, DragonBones, Godot Skeleton2D, Rive

## Código
```js
function ik2(hip, foot, l1, l2, bend) { const dx = foot.x-hip.x, dy = foot.y-hip.y, d = Math.min(Math.hypot(dx,dy), l1+l2-1e-3);
  const a = Math.acos((l1*l1 + d*d - l2*l2) / (2*l1*d)), ang = Math.atan2(dy,dx) + bend*a;
  return { x: hip.x + l1*Math.cos(ang), y: hip.y + l1*Math.sin(ang) }; }
```

## Profundización (investigación del 26 de diciembre)
- Spine: planificá cada malla por su propósito y con la menor cantidad de huesos posible; poné vértices donde la malla dobla; empezá dando 100 % a los vértices extremos y suavizá el medio; probá los pesos en movimiento y llevá los huesos más allá del rango que vas a usar (consultada).
- Enlazá (bind) las mallas en la pose de configuración: si se enlazan con los huesos movidos, los vértices saltan.
- Las claves de deformación guardan cada vértice: usalas poco, para corregir una pose puntual; los huesos son más baratos en ejecución.
- Para Sumi, una malla tiene sentido en la cola y el faldón del haori (movimiento secundario), no en la cara.

## Validación
Mirar el esqueleto (opción debug de rig.js) y la hoja de referencia.

## Limitaciones conocidas
rig.js es para maquetas; no exporta a Spine ni a Godot.

## Fuentes
- Godot docs: Using AnimationTree
- investigación 01 §8
- Esoteric Software, «Mesh weight workflows» (consultada)
- Unity 2D Animation, «Character skinning and weighting workflow» (resultado de búsqueda)


---


# environment-art

**Propósito.** Fondos y escenarios 2D: lectura del suelo jugable, capas por profundidad, iluminación ambiental y coherencia con los personajes.

**Cuándo usarla.** Al crear o revisar escenarios (estaciones, ciudades) o al ubicar personajes en un fondo.

## Procedimiento
1. Primero el mapa funcional: dónde se camina, se salta y se combate.
2. Contraste: personajes más saturados y con contorno; fondo menos contrastado.
3. Capas: cielo, lejano, arquitectura, intermedio, superficie, primer plano, luz.
4. Línea de suelo documentada (`ground_y` en metadata) y probada con el personaje.
5. Probar el fondo en mosaico si va a desplazarse (costuras).

## Errores frecuentes
- Fondo que compite con el personaje
- Suelo ambiguo
- Costuras visibles al repetir

## Criterios de calidad
- Personaje legible sobre el fondo en captura
- Costura < 12 de diferencia media

## Ejemplo práctico
El laboratorio usa la propuesta A de la estación Asagao (rama dev/background-art) con el suelo en y = 440 a 2×.

## Herramientas
- Animation Studio (costuras de tile)
- art-development/backgrounds/*/metadata.json

## Profundización (investigación del 26 de diciembre)
- Escenarios a nivel Octopath: personajes de píxel nítidos sobre un entorno con luz ambiental y puntual, partículas de ambiente y desenfoque de profundidad en planos lejanos. En Canvas 2D se aproxima con capas prerenderizadas, gradientes de luz y partículas; con PixiJS, con filtros.
- Evitá el parpadeo: patrones repetitivos de alto contraste y dithering animado cansan la vista (Game Accessibility Guidelines).

## Validación
Captura con personajes (laboratorio, sección 2) y prueba de costuras.

## Limitaciones conocidas
Los fondos de esa rama también son generados por código.

## Fuentes
- rama dev/background-art (quality-report.json)
- Unreal Engine, Octopath (consultada)
- Game Accessibility Guidelines, nivel básico (consultada)


---


# facial-animation

**Propósito.** Expresiones, parpadeo y sincronización labial simple para personajes chibi sin deformar la cara.

**Cuándo usarla.** Al animar diálogos, reacciones o expresiones (alegría, sorpresa, concentración).

## Procedimiento
1. Separá ojos, cejas y boca en capas o en un set de bocas fijo.
2. Parpadeo: 2–3 fotogramas (abierto, medio, cerrado) cada 2–6 s al azar.
3. Bocas por grupo de sonido (cerrada, a, i/e, o/u) en vez de por letra; en japonés las vocales son a i u e o.
4. La cabeza no cambia de tamaño al cambiar de expresión.
5. Anticipá la expresión 1–2 fotogramas con cejas antes que boca.

## Errores frecuentes
- Redibujar la cara entera por fotograma (deriva)
- Bocas que saltan de lugar
- Parpadeo con ritmo fijo

## Criterios de calidad
- Ojos y boca en la misma posición base
- Ancho de cabeza estable

## Ejemplo práctico
Para Sumi, la boca abierta de «sorpresa» debe caber dentro del hocico actual.

## Herramientas
- Animation Studio (superposición para comparar caras)

## Código
```js
const MOUTH = { a:'a', i:'i', u:'u', e:'i', o:'u', n:'closed' }; // por vocal del kana
```

## Profundización (investigación del 26 de diciembre)
- La expresión se anticipa con cejas y ojos 1–2 fotogramas antes que la boca; la boca cierra el gesto.
- Para diálogos con voz en japonés, cinco bocas por vocal (a, i, u, e, o) más cerrada cubren casi todo; con texto sin voz, alcanza con abrir y cerrar al ritmo de las letras.

## Validación
Superponer expresiones a la pose neutral: solo cambia la cara.

## Limitaciones conocidas
Sin rig facial real hecho; es procedimiento.

## Fuentes
- Principios de Thomas y Johnston (appeal, timing)


---


# parallax-backgrounds

**Propósito.** Parallax multicapa nítido: factores por capa, repetición sin costuras y cámara redondeada.

**Cuándo usarla.** Al desplazar fondos en un juego de scroll lateral.

## Procedimiento
1. Factor por capa (cielo 0,05, lejano 0,2, edificios 0,5, suelo 1, primer plano 1,2).
2. Cada capa repetible en x; probá sus costuras.
3. Redondeá la posición de cada capa al píxel de pantalla.
4. Primer plano con poca opacidad o fuera del área de juego.

## Errores frecuentes
- Capas que tiemblan por posiciones fraccionarias
- Primer plano que tapa al personaje

## Criterios de calidad
- Sin temblor a velocidad lenta
- Sin costura

## Ejemplo práctico
`layers/01_cielo.png` … `11_atmosfera.png` en cada propuesta de fondo.

## Herramientas
- Animation Studio (costuras)

## Código
```js
layers.forEach(l => {
  const w = l.img.width;
  const off = ((Math.round(-cam.x * l.factor) % w) + w) % w;   // siempre en [0, w)
  for (let x = off - w; x < screenW; x += w) ctx.drawImage(l.img, x, 0); // tantas copias como haga falta
});
```

## Profundización (investigación del 26 de diciembre)
- El desenfoque de profundidad de las capas lejanas se puede prerenderizar en la imagen de la capa; no hace falta calcularlo en cada fotograma.

## Validación
Mover la cámara 1 px por fotograma y mirar.

## Limitaciones conocidas
Sin implementación en la app principal (no se modificó).

## Fuentes
- Godot docs ParallaxBackground
- Phaser TileSprite


---


# pixel-art-production

**Propósito.** Producción y limpieza de pixel art: paletas limitadas, clusters, contornos, antialias selectivo, dithering, hue shifting y render pixel perfect.

**Cuándo usarla.** Al dibujar, limpiar o revisar sprites, tiles o fondos en pixel art, o al convertir arte generado a pixel art.

## Procedimiento
1. Paleta limitada (8–32 colores por personaje); sombras con cambio de tono, no solo más oscuro (hue shifting).
2. Clusters limpios: evitá píxeles sueltos y «jaggies» (escalones irregulares) en curvas.
3. Antialias solo hacia adentro y en curvas grandes; nunca contra el fondo transparente.
4. Dithering con moderación, en superficies grandes y estáticas.
5. Revisá semitransparencias: en sprites deben ser 0 % o casi.
6. Render: escala entera, vecino más cercano, cámara redondeada.

## Errores frecuentes
- Semitransparencias en el borde (halo al cambiar de fondo)
- Cientos de colores en un sprite «pixel art» generado
- Escalar 1,5×

## Criterios de calidad
- Colores únicos dentro de la paleta
- 0–1 % de píxeles semitransparentes
- Sin halo sobre fondo magenta

## Ejemplo práctico
El Studio midió 643 colores y 8,8 % de semitransparencia en la maqueta (dibujada con suavizado): se ve bien pero **no** es pixel art limpio.

## Herramientas
- Animation Studio (paleta, «Píxeles semitransparentes», fondo magenta)
- Aseprite
- Lospec (paletas)

## Código
```js
ctx.imageSmoothingEnabled = false; canvas.style.imageRendering = 'pixelated';
const z = Math.max(1, Math.floor(Math.min(innerWidth / W, innerHeight / H))); // zoom entero
```

## Profundización (investigación del 26 de diciembre)
- Construí primero el movimiento con poca definición y agregá detalle al final (Slynyrd).
- HD-2D (Octopath): el píxel no se ve viejo si el entorno moderniza la luz: sprites nítidos sobre escenarios con luz puntual, profundidad de campo y partículas de ambiente (consultada).
- La luz que acompaña a los efectos es lo que los hace «pegar»: en Octopath, sumarles una luz puntual que proyecta sombras resolvió efectos que no alcanzaban (consultada).

## Validación
Paleta y semitransparencia en el Studio; vista sobre fondo magenta.

## Limitaciones conocidas
No tengo un editor de pixel art: reviso y preparo, no pinto a mano.

## Fuentes
- Lospec palette list
- Pedro Medeiros (Saint11) tutoriales
- investigación 02
- Unreal Engine, «Octopath Traveler's HD-2D art style…» (consultada)
- Raymond Schlitter, «Pixelblog 8» (consultada)


---


# 2d-game-development

**Propósito.** Punto de entrada para desarrollar juegos 2D en este proyecto: arquitectura, game loop, estados, elección de tecnología y qué skill usar para cada tarea.

**Cuándo usarla.** Al empezar cualquier tarea de juego 2D en Mugi Aprende Japonés, o cuando no está claro qué skill aplica.

## Procedimiento
1. Leé `academia-2d/CLAUDE.md` y `INDICE-SKILLS.md`.
2. Respetá la tecnología actual: la app es Next.js; la demo de juego es Canvas 2D + JS sin motor. No migrar sin autorización.
3. Loop con paso fijo (1/60 s) y render interpolado; tiempo de mundo escalable (cámara lenta) separado del tiempo de UI.
4. Máquina de estados por entidad (idle, caminar, saltar, atacar, herido) con transiciones explícitas.
5. Arte separado del código (funciones de dibujo o atlas con JSON).
6. Probá sin navegador con `smoke-ui.cjs` y con capturas; marcá lo que no se pudo ver en un navegador real.

## Errores frecuentes
- Física dependiente de los fps
- Lógica mezclada con dibujo
- Migrar a un motor «porque es mejor» sin pedido

## Criterios de calidad
- Mismo resultado a 30, 60 y 144 Hz
- Estados con transiciones documentadas

## Ejemplo práctico
La demo de la estación Asagao usa lienzo lógico 960 × 540, escala de tiempo 0,15 al escribir y Canvas 2D.

## Herramientas
- academia-2d/motores/comparacion.md
- academia-2d/experimentos/

## Código
```js
let acc = 0, prev = performance.now(); const DT = 1/60;
function frame(now) { acc += Math.min(0.25, (now - prev) / 1000); prev = now;
  while (acc >= DT) { update(DT * timeScale); acc -= DT; } render(acc / DT); requestAnimationFrame(frame); }
```

## Profundización (investigación del 26 de diciembre)
- Animación a 12–24 fps sobre un bucle de 60 Hz (patrón de Cuphead) separa la estética del control.
- El sistema no debe estorbar el viaje (director de Octopath): menos menús entre el jugador y la siguiente escena.

## Validación
Experimento `experimentos/plataformas/` con física idéntica a distintos fps (prueba en Node).

## Limitaciones conocidas
Comparé motores por documentación, no con prototipos de cada uno.

## Fuentes
- Glenn Fiedler, «Fix Your Timestep!» (gafferongames.com)
- Godot, Phaser y PixiJS docs
- Game Developer, «Animating Cuphead» (consultada)
- Unreal Engine, Octopath (consultada)


---


# combat-design

**Propósito.** Combate educativo: el ataque nace de escribir bien un kana; ritmo, telegrafía del enemigo, daño, proyectiles y jefes sin frustración.

**Cuándo usarla.** Al diseñar o ajustar el combate de Mugi contra monstruos como Borrón.

## Procedimiento
1. El acierto de escritura es la acción principal; la precisión modula el efecto, no la posibilidad de avanzar.
2. Telegrafiá cada ataque enemigo 0,5–1 s antes (anticipación visible).
3. Cámara lenta mientras se escribe (ya existe: ×0,15).
4. Sin derrota dura: si se pierden corazones, Sumi ayuda (ya existe).
5. Jefes: fases que piden kana distintos; combos con kana relacionados (あ→い→う).
6. Un proyectil por ataque, cancelable al salir.

## Errores frecuentes
- Castigar la lentitud de escritura
- Ataques enemigos sin aviso
- Daño extra por repetir la animación

## Criterios de calidad
- Nadie pierde por escribir despacio
- Cada fallo da una pista concreta

## Ejemplo práctico
Propuesta: precisión ≥ 90 % → pincelada cargada con brillo; 60–90 % → pincelada normal; < 60 % → Sumi muestra el trazo y se reintenta sin daño.

## Herramientas
- academia-2d/investigacion/06-aprendizaje-japones.md (propuestas)

## Profundización (investigación del 26 de diciembre)
- Telegrafía legible como en los jefes de Cuphead: cada ataque tiene una anticipación propia y reconocible por silueta antes de que salga.
- El castigo por error no debe ser perder: en Mugi, Sumi enseña de nuevo. Ofrecer modo de asistencia y dificultad elegible (Game Accessibility Guidelines).

## Validación
Prueba con jugadores reales (pendiente).

## Limitaciones conocidas
Propuesta; no se modificó el sistema actual.

## Fuentes
- mugi-demo/notas/decisiones-y-bloqueos.md
- Game Accessibility Guidelines, nivel básico (consultada)


---


# game-ui-design

**Propósito.** Interfaz de juego educativo: HUD mínimo, lienzo de escritura grande, textos en español con japonés legible y controles táctiles.

**Cuándo usarla.** Al diseñar HUD, menús, lienzo de escritura y botones.

## Procedimiento
1. HUD mínimo: corazones, energía de tinta y kana objetivo.
2. Japonés con Noto Sans JP; furigana cuando haga falta; tamaño ≥ 24 px para kana.
3. Lienzo de escritura ≥ 280 px en móvil, con zona de rechazo de palma.
4. Botones táctiles ≥ 44 px; teclado y control como alternativas.
5. Contraste AA; modo de movimiento reducido.

## Errores frecuentes
- Kana pequeños
- Botones táctiles diminutos
- Información crítica solo por color

## Criterios de calidad
- Usable con una mano en 390 px de ancho
- Contraste ≥ 4,5:1

## Ejemplo práctico
Capturas de la app en 390 px (`capturas/escribir-390.png`).

## Herramientas
- docs/design/tokens.css

## Profundización (investigación del 26 de diciembre)
- Nivel básico de Game Accessibility Guidelines: alto contraste, tamaño de letra legible por defecto, no transmitir información solo con color ni solo con sonido, controles táctiles grandes y separados, controles reasignables, volúmenes separados, subtítulos claros, texto al ritmo del jugador y ajustes que se recuerden (consultada).

## Validación
Capturas a 390 y 1440 px.

## Limitaciones conocidas
No probé en un teléfono real.

## Fuentes
- WCAG 2.2
- docs/design/DIRECCION_VISUAL.md
- gameaccessibilityguidelines.com/basic (consultada)


---


# platformer-physics

**Propósito.** Física de plataformas que se siente bien: gravedad, salto variable, coyote time, jump buffering, colisiones AABB por ejes y plataformas móviles.

**Cuándo usarla.** Al programar el movimiento de Mugi (o cualquier personaje) en escenas de exploración.

## Procedimiento
1. Paso fijo de 1/60 s.
2. Colisión AABB resolviendo primero x y luego y, contra tiles.
3. Salto: velocidad inicial; si se suelta el botón, cortar la subida (salto variable).
4. Coyote time ~0,1 s después de dejar el borde; jump buffer ~0,1 s antes de aterrizar.
5. Gravedad mayor al caer que al subir; media gravedad cerca del ápice si se mantiene el botón.
6. Plataformas móviles: el personaje hereda su desplazamiento mientras está encima.

## Errores frecuentes
- Atravesar paredes a alta velocidad (usar subpasos)
- Salto que depende de los fps
- Sin tolerancias: el juego se siente injusto

## Criterios de calidad
- Misma altura de salto a cualquier fps
- Saltar justo después del borde funciona

## Ejemplo práctico
Celeste usa coyote time, jump buffering, media gravedad en el ápice y corrección de esquinas (Maddy Thorson, «Celeste & Forgiveness»).

## Herramientas
- academia-2d/experimentos/plataformas/

## Código
```js
if (onGround) coyote = 0.10; else coyote -= dt;  if (jumpPressed) buffer = 0.10; else buffer -= dt;
if (buffer > 0 && coyote > 0) { vy = -JUMP; buffer = coyote = 0; }
if (!jumpHeld && vy < 0) vy *= 0.5;  vy += (vy > 0 ? G_FALL : G_UP) * dt;
```

## Profundización (investigación del 26 de diciembre)
- Celeste además corrige esquinas al chocar con la cabeza, «sube» al jugador a un borde si el dash lo roza y da una ventana de 2 px (un cuarto de tile) para el salto en pared (consultada). Son candidatos para la exploración de Mugi.

## Validación
`node experimentos/plataformas/prueba.cjs` (altura de salto a 30/60/144 Hz y coyote).

## Limitaciones conocidas
No hay pendientes ni colisión continua contra objetos rotados.

## Fuentes
- maddymakesgames.com/articles/celeste_and_forgiveness
- gafferongames.com/post/fix_your_timestep


---


# cinematic-direction

**Propósito.** Dirección de escenas cortas: encuadre, ritmo, cortes, transiciones y cámara para momentos narrativos (llegada, foto que se colorea, puerta).

**Cuándo usarla.** Al planear cinemáticas o transiciones entre escenas.

## Procedimiento
1. Storyboard de 6–8 viñetas con intención de cada plano.
2. Plano general para ubicar, medio para acción, primer plano para emoción.
3. Ritmo: sostener 0,5–1 s antes de un cambio importante (anticipación de cámara).
4. Transiciones con significado (tinta que cubre, foto que se vuelve puerta).
5. Lenguaje de cámara inspirado en juegos de acción con cinemáticas, sin copiar escenas.
6. Permitir saltar cinemáticas.

## Errores frecuentes
- Cámara que se mueve sin motivo
- Escenas que no se pueden saltar

## Criterios de calidad
- Se entiende sin texto
- Duración < 15 s

## Ejemplo práctico
Storyboard de 8 viñetas de la demo (artifact del 23 de diciembre).

## Herramientas
- mugi-demo/storyboard/

## Profundización (investigación del 26 de diciembre)
- Kishōtenketsu para escenas cortas: presentar, desarrollar, girar y cerrar. El giro es el momento de cámara más fuerte.
- Dejar avanzar el texto al ritmo de cada persona y poder saltar cinemáticas (Game Accessibility Guidelines).

## Validación
Revisión con Andy.

## Limitaciones conocidas
No vi juegos en movimiento: análisis por conocimiento y descripciones.

## Fuentes
- análisis de referencias (investigación 05)
- Wikipedia, «Kishōtenketsu» (consultada)
- Game Accessibility Guidelines (consultada)


---


# game-feel

**Propósito.** Que las acciones se sientan bien: hitstop, screen shake con trauma, camera punch, squash, partículas y feedback por precisión, sin saturar.

**Cuándo usarla.** Al ajustar impactos, saltos, aterrizajes, aciertos y errores.

## Procedimiento
1. Hitstop: congelar 2–6 fotogramas (40–100 ms) al impactar; más largo cuanto más fuerte.
2. Shake por «trauma» (0–1): desplazamiento = máx × trauma², con ruido suave y decaimiento ~1,5/s.
3. Camera punch: empuje corto en la dirección del golpe y vuelta con easing.
4. Squash al aterrizar, stretch al saltar (3–8 %).
5. Opción de accesibilidad para reducir o quitar el temblor.
6. Un efecto por evento; no apilar todos en cada acierto.

## Errores frecuentes
- Shake aleatorio fuerte que marea
- Hitstop que congela también la UI de escritura
- Efectos que tapan la lectura del enemigo

## Criterios de calidad
- El impacto se entiende con sonido apagado
- Con «reducir movimiento» el juego sigue claro

## Ejemplo práctico
`experimentos/game-feel/index.html`: el mismo golpe con y sin cada técnica.

## Herramientas
- academia-2d/experimentos/game-feel/

## Código
```js
trauma = Math.min(1, trauma + hit); const s = trauma * trauma;
cam.x = MAX * s * noise(t * 20, 1); cam.y = MAX * s * noise(t * 20, 2); trauma = Math.max(0, trauma - 1.5 * dt);
if (hitstop > 0) { hitstop -= realDt; worldDt = 0; }
```

## Profundización (investigación del 26 de diciembre)
- Hitstop según Masahiro Sakurai: se congelan atacante y golpeado; crece con el daño hasta un máximo; los proyectiles tienen menos; ambos vibran un poco, en horizontal si están en el suelo y en vertical en el aire (para no hundir los pies), y la vibración se apaga durante la pausa (consultada).
- Celeste baja el tempo de la música para no estresar y la usa para reflejar el estado interno de la protagonista (consultada): el sonido también es game feel.
- Temblor de cámara: modelo de trauma (0–1) que decae, con desplazamiento proporcional a trauma² y ruido suave en vez de azar puro (Squirrel Eiserloh, GDC 2016; la reseña de Game Developer no da los detalles: ver la charla).
- Opción para apagar vibración y temblor (Game Accessibility Guidelines: toggles de vibración, evitar parpadeos).

## Validación
Prueba de humo del experimento + capturas del antes/después.

## Limitaciones conocidas
Sin sonido; sin pruebas de mareo con personas.

## Fuentes
- Jan Willem Nijman (Vlambeer), «The Art of Screenshake»
- Squirrel Eiserloh, «Juicing Your Cameras With Math» (GDC 2016)
- Source Gaming, «Thoughts on Hitstop», traducción de la columna de Sakurai en Famitsu n.º 490 (consultada)
- Game Developer, «Video: Sprucing up cameras with math» (consultada)
- Game Accessibility Guidelines (consultada)


---


# magical-vfx

**Propósito.** Efectos mágicos de tinta y pincel: estelas, salpicaduras, ondas expansivas, disolución de enemigos y ataques cargados, legibles y baratos.

**Cuándo usarla.** Al crear efectos para ataques de Mugi, aciertos de escritura o derrotas de monstruos.

## Procedimiento
1. Forma primero: el efecto debe leerse en silueta (círculo, línea, abanico).
2. Partículas simples con pool (sin crear objetos por fotograma).
3. Mezcla aditiva solo para brillos; la tinta va en mezcla normal.
4. Disolución: umbral sobre ruido que avanza (dissolve) o recorte en manchas.
5. Ataque cargado: anillo que se cierra + vibración leve + destello al liberar.
6. Duración corta (0,2–0,6 s) y color coherente con la paleta.

## Errores frecuentes
- Pantalla llena de partículas
- Brillo aditivo sobre fondos claros
- Usar efectos para tapar animación mal hecha

## Criterios de calidad
- Se entiende qué pasó en una captura
- < 300 partículas activas

## Ejemplo práctico
Al acertar, la letra escrita vuela como proyectil de tinta (ya está en la demo).

## Herramientas
- experimentos/game-feel/ (partículas, onda, disolución)

## Código
```js
ctx.globalCompositeOperation = 'lighter'; /* brillos */  ctx.globalCompositeOperation = 'source-over'; /* tinta */
```

## Profundización (investigación del 26 de diciembre)
- Efecto + luz: un destello de luz que ilumina por un instante el suelo y a los personajes hace que la tinta «pegue» (lección de Octopath, consultada).
- Sin parpadeos rápidos de pantalla completa: limitá el destello a 1–3 fotogramas y bajo el 60 % de opacidad (Game Accessibility Guidelines).

## Validación
Capturas del experimento y conteo de partículas.

## Limitaciones conocidas
Sin shaders WebGL en esta noche; todo en Canvas 2D.

## Fuentes
- Documentación de PixiJS (blend modes)
- práctica de VFX 2D
- Unreal Engine, Octopath (consultada)
- Game Accessibility Guidelines (consultada)


---


# handwriting-recognition

**Propósito.** Reconocer kana escritos a mano con tolerancia: comparación trazo a trazo con plantillas (KanjiVG), orden y sentido de trazos, niveles de exigencia y calibración con datos reales.

**Cuándo usarla.** Al ajustar el reconocedor de escritura o diseñar ejercicios de trazo.

## Procedimiento
1. Normalizar cada trazo por separado; comparar forma, posición y largo con pesos distintos.
2. Aceptar otro orden o sentido si la forma coincide, mostrando la pista del orden correcto.
3. Unir trazos partidos (dedo levantado) probando combinaciones vecinas.
4. Control de estructura (cruces entre trazos) para no aceptar formas sin sentido.
5. Niveles Suave/Normal/Estricta; umbrales calibrados con escritura real guardada.
6. Mensajes de error que digan qué trazo corregir.

## Errores frecuentes
- Calibrar solo con datos sintéticos
- Rechazar letras correctas por posición
- Aceptar garabatos por aflojar umbrales a ciegas

## Criterios de calidad
- 0 % de falsos aciertos en negativos clave (お, あ en espejo)
- Aceptación alta con escritura real

## Ejemplo práctico
El reconocedor de la demo pasa 3.252 casos sintéticos; falta calibrar con personas (bloqueo registrado el 23 de diciembre).

## Herramientas
- mugi-demo/demo/js/recognizer.js
- mugi-demo/pruebas/evaluar-trazos.js

## Profundización (investigación del 26 de diciembre)
- $P (Vatavu, Anthony y Wobbrock, 2012): compara nubes de puntos sin importar cantidad, orden ni sentido de trazos; código en JavaScript con licencia BSD. Útil como segunda opinión para aceptar una forma bien hecha en otro orden, pero no sirve para enseñar el orden de trazos, porque lo ignora (consultada).
- $Q es una versión más rápida para celulares; $P+ mejora la precisión (consultada).

## Validación
`node pruebas/test-recognizer.js` en mugi-demo.

## Limitaciones conocidas
Sin datos reales de escritura todavía.

## Fuentes
- KanjiVG (CC BY-SA 3.0)
- mugi-demo/notas/investigacion.md
- depts.washington.edu/acelab/proj/dollar/pdollar.html (consultada)


---


# japanese-learning-games

**Propósito.** Integrar aprendizaje de japonés en el juego: recuperación activa, repetición espaciada (FSRS), dificultad adaptativa y aprendizaje como consecuencia de jugar.

**Cuándo usarla.** Al diseñar qué kana aparecen, cuándo se repiten y cómo se recompensan.

## Procedimiento
1. Recuperación activa: el jugador produce (escribe, dice) antes de ver la respuesta.
2. Repetición espaciada por kana: estabilidad, dificultad y probabilidad de recordar (FSRS, retención objetivo 0,9).
3. Intercalar kana parecidos (あ/お, ぬ/め) después de dominar cada uno.
4. Dificultad adaptativa: menos ayudas cuando sube la precisión; más pistas tras dos fallos.
5. Recompensa por dominio (colorear la foto), no por repetición mecánica.
6. La narrativa necesita el kana: la puerta se abre con el sonido que se aprendió.

## Errores frecuentes
- Repetir todo el día lo mismo
- Castigo por error
- Recompensas que no dependen del aprendizaje

## Criterios de calidad
- Cada kana vuelve justo antes de olvidarse
- Sin pantalla de derrota

## Ejemplo práctico
Propuesta en investigación 06: combate que elige el kana con menor probabilidad de recuerdo entre los vistos.

## Herramientas
- lib/engine.ts (repaso existente, no modificado)

## Código
```js
const R = (t, S) => Math.pow(1 + FACTOR * t / S, DECAY); // DECAY = -0.5, FACTOR = 0.9^(1/DECAY) - 1
const interval = S / FACTOR * (Math.pow(0.9, 1 / DECAY) - 1); // días hasta R = 0,9
```

## Profundización (investigación del 26 de diciembre)
- La repetición puede vivir dentro de la historia: un lugar pierde su tinta si no se vuelve, y un monstruo pide el kana que más se está olvidando (FSRS).
- Escribir debe ser la acción que mueve la historia (principio de Celeste: la mecánica es la historia).

## Validación
Pruebas del motor actual (`npm test`) sin cambios.

## Limitaciones conocidas
Propuestas sin implementar en la app.

## Fuentes
- Roediger y Karpicke (2006), efecto de la evaluación
- Cepeda et al. (2006), efecto de espaciado
- open-spaced-repetition (FSRS)
- investigación 08 (narrativa)


---


# game-performance

**Propósito.** Rendimiento en web y móvil: presupuesto por fotograma, pools, atlas, evitar recolección de basura y medir en el dispositivo.

**Cuándo usarla.** Si hay tirones, en Android de gama media, o antes de agregar muchos efectos.

## Procedimiento
1. Presupuesto: 16,7 ms por fotograma a 60 Hz; dejar margen.
2. Pools de partículas y proyectiles; nada de objetos nuevos por fotograma.
3. Atlas y pocos cambios de textura; WebP sin pérdida.
4. Cachear lo estático en lienzos fuera de pantalla.
5. Medir con el panel de rendimiento en el teléfono real.

## Errores frecuentes
- Optimizar sin medir
- Crear canvases por fotograma (lo hace el laboratorio v02 por simplicidad; no copiar a producción)

## Criterios de calidad
- Sin tirones de GC en 1 min de juego
- 60 fps estables en el dispositivo objetivo

## Ejemplo práctico
El laboratorio redibuja la maqueta en un lienzo nuevo cada fotograma: correcto para una prueba, no para el juego.

## Herramientas
- Chrome DevTools Performance
- academia-2d/optimizacion/notas.md

## Profundización (investigación del 26 de diciembre)
- Spine: las claves de deformación guardan cada vértice por clave (40 claves × 100 vértices × 4 huesos = 16.000 posiciones): preferí huesos (consultada).

## Validación
Perfil de 60 s en el teléfono.

## Limitaciones conocidas
No medí en un dispositivo real esta noche.

## Fuentes
- PixiJS y Phaser docs (batching)
- Esoteric Software, «Mesh weight workflows» (consultada)


---


# game-accessibility

**Propósito.** Revisar y diseñar la accesibilidad de Mugi con las pautas básicas de Game Accessibility Guidelines, más lo propio de un juego de escritura (zurdos, motricidad fina, daltonismo, movimiento).

**Cuándo usarla.** Al crear o cambiar una pantalla, un control, un efecto visual, un sonido con información o un texto.

## Procedimiento
1. Abrí la tabla de `investigacion/12-accesibilidad.md` y marcá cada pauta que toca el cambio.
2. Ninguna información solo por color ni solo por sonido: agregá forma, texto o ícono.
3. Botones táctiles grandes y separados; nada de combinaciones de botones.
4. Texto al ritmo del jugador; sin tiempo límite obligatorio.
5. Respetá `prefers-reduced-motion`: sin temblor ni destellos cuando está activo.
6. Opción para zurdos en la interfaz de escritura.
7. Guardá los ajustes y explicalos en pantalla.

## Errores frecuentes
- Feedback del trazo solo en rojo y verde
- Destellos sin opción para apagarlos
- Sonido del kana sin versión visible

## Criterios de calidad
- Cada pauta básica tiene estado (visto, a revisar, pendiente)
- El juego se puede jugar sin sonido y sin distinguir colores

## Ejemplo práctico
Trazo que falta: borde punteado y número, además del color.

## Herramientas
- investigacion/12-accesibilidad.md
- experimentos/game-feel (opción de reducir movimiento)

## Validación
Revisión con la tabla y prueba con jugadores que usen lector de pantalla, zurdos y daltónicos.

## Limitaciones conocidas
Sin navegador real esta noche: el estado «visto» sale del código, no de una prueba de uso.

## Fuentes
- Game Accessibility Guidelines, pautas básicas (consultada)
- Xbox Accessibility Guidelines


---


# game-audio

**Propósito.** Planificar y conseguir sonido y música para Mugi con licencias seguras (CC0, CC BY), feedback sonoro sin castigo y tres canales de volumen.

**Cuándo usarla.** Al agregar cualquier sonido, música o voz, o al revisar el game feel de una acción.

## Procedimiento
1. Buscá el momento en la tabla de `investigacion/13-sonido.md`.
2. Conseguí el sonido en Kenney (CC0), Freesound (solo CC0 o CC BY si el juego se vende) o generalo con jsfxr.
3. Anotalo en `referencias/LICENCIAS.md` antes de usarlo.
4. Normalizá el volumen, exportá a OGG u Opus y variá un poco el tono de los sonidos repetidos.
5. Sincronizá los pasos con el fotograma de contacto del pie.
6. Comprobá que ninguna información importante quede solo en el sonido.

## Errores frecuentes
- Usar sonidos CC BY-NC en un juego que se vende
- Buzzer de error que castiga
- Pasos desincronizados con la animación

## Criterios de calidad
- Cada sonido tiene su licencia registrada
- Efectos, voz y música tienen volumen propio

## Ejemplo práctico
Kana completo: acorde corto de Kenney (CC0) + voz grabada del kana, registrados en LICENCIAS.md.

## Herramientas
- investigacion/13-sonido.md
- referencias/LICENCIAS.md
- Audacity
- jsfxr

## Validación
Escucha en el teléfono con y sin auriculares; revisión del registro de licencias.

## Limitaciones conocidas
La voz japonesa necesita una persona nativa o una revisión por alguien que hable japonés.

## Fuentes
- kenney.nl/support (consultada)
- freesound.org/help/faq (consultada)


---


# game-design-loops

**Propósito.** Diseñar bucles, niveles, progresión, dificultad y retención sana para Mugi Aprende Japonés: enseñar cada mecánica sin texto y recompensar el dominio, no el volumen.

**Cuándo usarla.** Al diseñar una estación, una mecánica, un jefe, el álbum o cualquier sistema de progreso o recompensa.

## Procedimiento
1. Escribí los tres bucles que toca: central (segundos), capítulo (minutos), meta (días). Cada uno cierra con una recompensa visible.
2. Enseñá cada mecánica como World 1-1: sola y sin peligro → combinada con algo conocido → puesta a prueba → con un giro.
3. Revisá competencia y autonomía (autodeterminación): ¿el jugador entiende por qué falló? ¿elige algo?
4. Dificultad: ajustes que el jugador elige (exigencia del trazo, pistas, velocidad) antes que una dificultad que cambia a escondidas.
5. Retención: sin rachas diarias punitivas, sin ligas, sin premiar repetición fácil. Premiar el color recuperado.
6. Probá con la skill production-playtesting antes de agrandar el sistema.

## Errores frecuentes
- Tutorial de texto antes de jugar
- Recompensas por cantidad que invitan a hacer trampa
- Castigo por no entrar un día
- Subir la dificultad sin decirle al jugador

## Criterios de calidad
- Cada mecánica tiene su escena de introducción sin peligro
- Cada bucle cierra con algo visible
- Ningún sistema premia el volumen sobre el dominio

## Ejemplo práctico
Asagao: caminar → saltar el banco (sin peligro) → saltar maletas y hueco (prueba) → la puerta desaparece (giro) → escribir あ la devuelve.

## Herramientas
- investigacion/09-diseno-de-juego.md
- experimentos/plataformas

## Validación
Ficha del capítulo con los tres bucles y la escalera de introducción; prueba con jugadores.

## Limitaciones conocidas
Diseño en papel hasta que se pruebe con personas.

## Fuentes
- Wikipedia, World 1-1 (consultada)
- Ryan, Rigby y Przybylski (2006), Motivation and Emotion (consultada)
- Engadget sobre Jenova Chen y flOw (consultada)
- arXiv 2203.16175 (consultada)
- Game Accessibility Guidelines (consultada)


---


# learning-design

**Propósito.** Aplicar didáctica con evidencia al juego: recuperación activa, espaciado, carga cognitiva, andamiaje decreciente y feedback que explica, para que jugar a Mugi enseñe de verdad.

**Cuándo usarla.** Al diseñar una lección, un combate, una pista, un repaso o la interfaz de escritura.

## Procedimiento
1. Un kana nuevo por escena; el resto de la pantalla quieta mientras se escribe (carga cognitiva).
2. Primero ejemplo resuelto (lección animada de Sumi), después práctica guiada, después de memoria en combate.
3. Ayuda decreciente: guía animada → números de trazo → solo el sonido (reversión por pericia).
4. Explicación pegada a lo que explica (números sobre el trazo), sin repetir la misma frase en voz y texto.
5. Feedback que dice qué corregir («tiene 3 trazos y dibujaste 2»), nunca solo «mal».
6. Repaso espaciado con FSRS: el monstruo trae el kana de menor probabilidad de recuerdo.
7. Intercalar parecidos (あ/お) solo cuando cada uno se domina.

## Errores frecuentes
- El aprendizaje como interrupción del juego
- Mucho texto mientras el jugador escribe
- Ayuda que nunca se retira
- Castigar el error

## Criterios de calidad
- Cada kana pasa por ejemplo → guiado → de memoria
- Cada error del jugador recibe una pista concreta
- El repaso usa la memoria del jugador, no un orden fijo

## Ejemplo práctico
Combate de あ: después de dos fallos, Sumi muestra solo el trazo que falla, animado, y desaparece.

## Herramientas
- investigacion/10-didactica.md
- investigacion/06-aprendizaje-japones.md

## Validación
Prueba con jugadores: ¿recuerdan el kana al día siguiente sin ayuda?

## Limitaciones conocidas
La eficacia real solo se sabe midiendo a jugadores reales.

## Fuentes
- PMC 7940870, revisión sobre carga cognitiva (consultada)
- Roediger y Karpicke (2006)
- Cepeda et al. (2006)
- open-spaced-repetition/FSRS (consultada)


---


# production-playtesting

**Propósito.** Planificar la producción de Mugi como equipo pequeño (Andy y tres IA) y probar con jugadores en cada etapa: rebanada vertical, pruebas uno a uno, encuestas y métricas.

**Cuándo usarla.** Al decidir qué hacer primero, al terminar una estación o una mecánica, o antes de agrandar un sistema.

## Procedimiento
1. Elegí la rebanada vertical: una estación completa al nivel final (Asagao).
2. Escribí qué querés aprender de la prueba (¿se entiende? ¿es divertido? ¿se aprende?).
3. Probá con 3–5 personas en el teléfono, en voz alta, sin ayudarlas.
4. Anotá dónde dudan, qué kana fallan, qué no entendieron. Guardá sus trazos para calibrar el reconocedor.
5. Arreglá lo que más se repite y volvé a probar. Registrá todo en PROGRESO.md.

## Errores frecuentes
- Producir todas las estaciones antes de probar una
- Ayudar al jugador durante la prueba
- Preguntar «¿te gustó?» en vez de observar

## Criterios de calidad
- Cada etapa tiene su prueba con personas
- Cada cambio grande sale de algo observado

## Ejemplo práctico
Prueba 1 de Asagao: 4 personas; 3 no entendieron que la foto era la puerta → agregar un brillo en la foto antes de que Sumi hable.

## Herramientas
- investigacion/11-produccion-y-pruebas.md
- Botón «Copiar mis trazos» de la app

## Validación
Notas de cada prueba en el repositorio.

## Limitaciones conocidas
Las pruebas con personas las organiza Andy; Claude prepara el guion y analiza las notas.

## Fuentes
- Games User Research, Five essential playtests (consultada)
