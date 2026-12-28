# Fuente de las skills (parte B: programación, diseño y aprendizaje).
S = {}

S['2d-game-development'] = dict(
desc='Punto de entrada para desarrollar juegos 2D en este proyecto: arquitectura, game loop, estados, elección de tecnología y qué skill usar para cada tarea.',
cuando='Al empezar cualquier tarea de juego 2D en Mugi Aprende Japonés, o cuando no está claro qué skill aplica.',
pasos=['Leé `academia-2d/CLAUDE.md` y `INDICE-SKILLS.md`.', 'Respetá la tecnología actual: la app es Next.js; la demo de juego es Canvas 2D + JS sin motor. No migrar sin autorización.', 'Loop con paso fijo (1/60 s) y render interpolado; tiempo de mundo escalable (cámara lenta) separado del tiempo de UI.', 'Máquina de estados por entidad (idle, caminar, saltar, atacar, herido) con transiciones explícitas.', 'Arte separado del código (funciones de dibujo o atlas con JSON).', 'Probá sin navegador con `smoke-ui.cjs` y con capturas; marcá lo que no se pudo ver en un navegador real.'],
errores=['Física dependiente de los fps', 'Lógica mezclada con dibujo', 'Migrar a un motor «porque es mejor» sin pedido'],
criterios=['Mismo resultado a 30, 60 y 144 Hz', 'Estados con transiciones documentadas'],
ejemplo='La demo de la estación Asagao usa lienzo lógico 960 × 540, escala de tiempo 0,15 al escribir y Canvas 2D.',
herr=['academia-2d/motores/comparacion.md', 'academia-2d/experimentos/'],
fuentes=['Glenn Fiedler, «Fix Your Timestep!» (gafferongames.com)', 'Godot, Phaser y PixiJS docs'],
codigo='''let acc = 0, prev = performance.now(); const DT = 1/60;
function frame(now) { acc += Math.min(0.25, (now - prev) / 1000); prev = now;
  while (acc >= DT) { update(DT * timeScale); acc -= DT; } render(acc / DT); requestAnimationFrame(frame); }''',
valid='Experimento `experimentos/plataformas/` con física idéntica a distintos fps (prueba en Node).',
limites='Comparé motores por documentación, no con prototipos de cada uno.')

S['platformer-physics'] = dict(
desc='Física de plataformas que se siente bien: gravedad, salto variable, coyote time, jump buffering, colisiones AABB por ejes y plataformas móviles.',
cuando='Al programar el movimiento de Mugi (o cualquier personaje) en escenas de exploración.',
pasos=['Paso fijo de 1/60 s.', 'Colisión AABB resolviendo primero x y luego y, contra tiles.', 'Salto: velocidad inicial; si se suelta el botón, cortar la subida (salto variable).', 'Coyote time ~0,1 s después de dejar el borde; jump buffer ~0,1 s antes de aterrizar.', 'Gravedad mayor al caer que al subir; media gravedad cerca del ápice si se mantiene el botón.', 'Plataformas móviles: el personaje hereda su desplazamiento mientras está encima.'],
errores=['Atravesar paredes a alta velocidad (usar subpasos)', 'Salto que depende de los fps', 'Sin tolerancias: el juego se siente injusto'],
criterios=['Misma altura de salto a cualquier fps', 'Saltar justo después del borde funciona'],
ejemplo='Celeste usa coyote time, jump buffering, media gravedad en el ápice y corrección de esquinas (Maddy Thorson, «Celeste & Forgiveness»).',
herr=['academia-2d/experimentos/plataformas/'],
fuentes=['maddymakesgames.com/articles/celeste_and_forgiveness', 'gafferongames.com/post/fix_your_timestep'],
codigo='''if (onGround) coyote = 0.10; else coyote -= dt;  if (jumpPressed) buffer = 0.10; else buffer -= dt;
if (buffer > 0 && coyote > 0) { vy = -JUMP; buffer = coyote = 0; }
if (!jumpHeld && vy < 0) vy *= 0.5;  vy += (vy > 0 ? G_FALL : G_UP) * dt;''',
valid='`node experimentos/plataformas/prueba.cjs` (altura de salto a 30/60/144 Hz y coyote).',
limites='No hay pendientes ni colisión continua contra objetos rotados.')

S['companion-ai'] = dict(
desc='Compañero que sigue al jugador (Sumi junto a Mugi): seguimiento con retraso, distancia preferida, velocidad igualada sin patinaje y comportamiento al saltar.',
cuando='Al programar que Sumi acompañe a Mugi en exploración o combate.',
pasos=['Guardá un rastro de posiciones del jugador; el compañero sigue el punto de hace ~0,3–0,5 s.', 'Distancia preferida (por ejemplo 120 px detrás); si se aleja demasiado, acelera; si está cerca, se detiene con pose de idle.', 'Su animación avanza por distancia recorrida (nunca patina aunque cambie de velocidad).', 'Saltos: reproduce el salto cuando llega al punto del rastro donde el jugador saltó; si se queda atrás, teletransporte fuera de cámara.', 'En combate, posición fija detrás y animaciones de apoyo (sin bloquear la vista).'],
errores=['Compañero pegado al jugador (se superponen)', 'Misma cadencia que el jugador con otra zancada (patina)', 'Atascos en esquinas sin plan B'],
criterios=['Sin superposición en caminata recta', 'Desvío del pie apoyado ≈ 0'],
ejemplo='Laboratorio v02, sección 2: Sumi 150 px detrás, fase por distancia.',
herr=['pruebas/mugi-sumi-laboratorio-v02/'],
fuentes=['GDC: técnicas de seguimiento por rastro (breadcrumbs), práctica común en juegos de plataformas'],
codigo='''trail.push({ x: player.x, y: player.y, jump: player.justJumped }); if (trail.length > 30) trail.shift();
const t = trail[0]; const dx = t.x - sumi.x; sumi.x += Math.sign(dx) * Math.min(Math.abs(dx), maxSpeed * dt);
sumi.phase += Math.abs(sumi.x - sumi.prevX) / sumi.cycleDist;''',
valid='Laboratorio v02 (desvío del pie) y prueba visual.',
limites='Sin pathfinding: suficiente para escenarios lineales.')

S['combat-design'] = dict(
desc='Combate educativo: el ataque nace de escribir bien un kana; ritmo, telegrafía del enemigo, daño, proyectiles y jefes sin frustración.',
cuando='Al diseñar o ajustar el combate de Mugi contra monstruos como Borrón.',
pasos=['El acierto de escritura es la acción principal; la precisión modula el efecto, no la posibilidad de avanzar.', 'Telegrafiá cada ataque enemigo 0,5–1 s antes (anticipación visible).', 'Cámara lenta mientras se escribe (ya existe: ×0,15).', 'Sin derrota dura: si se pierden corazones, Sumi ayuda (ya existe).', 'Jefes: fases que piden kana distintos; combos con kana relacionados (あ→い→う).', 'Un proyectil por ataque, cancelable al salir.'],
errores=['Castigar la lentitud de escritura', 'Ataques enemigos sin aviso', 'Daño extra por repetir la animación'],
criterios=['Nadie pierde por escribir despacio', 'Cada fallo da una pista concreta'],
ejemplo='Propuesta: precisión ≥ 90 % → pincelada cargada con brillo; 60–90 % → pincelada normal; < 60 % → Sumi muestra el trazo y se reintenta sin daño.',
herr=['academia-2d/investigacion/06-aprendizaje-japones.md (propuestas)'],
fuentes=['mugi-demo/notas/decisiones-y-bloqueos.md'],
codigo='—',
valid='Prueba con jugadores reales (pendiente).',
limites='Propuesta; no se modificó el sistema actual.')

S['game-feel'] = dict(
desc='Que las acciones se sientan bien: hitstop, screen shake con trauma, camera punch, squash, partículas y feedback por precisión, sin saturar.',
cuando='Al ajustar impactos, saltos, aterrizajes, aciertos y errores.',
pasos=['Hitstop: congelar 2–6 fotogramas (40–100 ms) al impactar; más largo cuanto más fuerte.', 'Shake por «trauma» (0–1): desplazamiento = máx × trauma², con ruido suave y decaimiento ~1,5/s.', 'Camera punch: empuje corto en la dirección del golpe y vuelta con easing.', 'Squash al aterrizar, stretch al saltar (3–8 %).', 'Opción de accesibilidad para reducir o quitar el temblor.', 'Un efecto por evento; no apilar todos en cada acierto.'],
errores=['Shake aleatorio fuerte que marea', 'Hitstop que congela también la UI de escritura', 'Efectos que tapan la lectura del enemigo'],
criterios=['El impacto se entiende con sonido apagado', 'Con «reducir movimiento» el juego sigue claro'],
ejemplo='`experimentos/game-feel/index.html`: el mismo golpe con y sin cada técnica.',
herr=['academia-2d/experimentos/game-feel/'],
fuentes=['Jan Willem Nijman (Vlambeer), «The Art of Screenshake»', 'Squirrel Eiserloh, «Juicing Your Cameras With Math» (GDC 2016)'],
codigo='''trauma = Math.min(1, trauma + hit); const s = trauma * trauma;
cam.x = MAX * s * noise(t * 20, 1); cam.y = MAX * s * noise(t * 20, 2); trauma = Math.max(0, trauma - 1.5 * dt);
if (hitstop > 0) { hitstop -= realDt; worldDt = 0; }''',
valid='Prueba de humo del experimento + capturas del antes/después.',
limites='Sin sonido; sin pruebas de mareo con personas.')

S['magical-vfx'] = dict(
desc='Efectos mágicos de tinta y pincel: estelas, salpicaduras, ondas expansivas, disolución de enemigos y ataques cargados, legibles y baratos.',
cuando='Al crear efectos para ataques de Mugi, aciertos de escritura o derrotas de monstruos.',
pasos=['Forma primero: el efecto debe leerse en silueta (círculo, línea, abanico).', 'Partículas simples con pool (sin crear objetos por fotograma).', 'Mezcla aditiva solo para brillos; la tinta va en mezcla normal.', 'Disolución: umbral sobre ruido que avanza (dissolve) o recorte en manchas.', 'Ataque cargado: anillo que se cierra + vibración leve + destello al liberar.', 'Duración corta (0,2–0,6 s) y color coherente con la paleta.'],
errores=['Pantalla llena de partículas', 'Brillo aditivo sobre fondos claros', 'Usar efectos para tapar animación mal hecha'],
criterios=['Se entiende qué pasó en una captura', '< 300 partículas activas'],
ejemplo='Al acertar, la letra escrita vuela como proyectil de tinta (ya está en la demo).',
herr=['experimentos/game-feel/ (partículas, onda, disolución)'],
fuentes=['Documentación de PixiJS (blend modes)', 'práctica de VFX 2D'],
codigo='''ctx.globalCompositeOperation = 'lighter'; /* brillos */  ctx.globalCompositeOperation = 'source-over'; /* tinta */''',
valid='Capturas del experimento y conteo de partículas.',
limites='Sin shaders WebGL en esta noche; todo en Canvas 2D.')

S['cinematic-direction'] = dict(
desc='Dirección de escenas cortas: encuadre, ritmo, cortes, transiciones y cámara para momentos narrativos (llegada, foto que se colorea, puerta).',
cuando='Al planear cinemáticas o transiciones entre escenas.',
pasos=['Storyboard de 6–8 viñetas con intención de cada plano.', 'Plano general para ubicar, medio para acción, primer plano para emoción.', 'Ritmo: sostener 0,5–1 s antes de un cambio importante (anticipación de cámara).', 'Transiciones con significado (tinta que cubre, foto que se vuelve puerta).', 'Lenguaje de cámara inspirado en juegos de acción con cinemáticas, sin copiar escenas.', 'Permitir saltar cinemáticas.'],
errores=['Cámara que se mueve sin motivo', 'Escenas que no se pueden saltar'],
criterios=['Se entiende sin texto', 'Duración < 15 s'],
ejemplo='Storyboard de 8 viñetas de la demo (artifact del 23 de diciembre).',
herr=['mugi-demo/storyboard/'],
fuentes=['análisis de referencias (investigación 05)'],
codigo='—',
valid='Revisión con Andy.',
limites='No vi juegos en movimiento: análisis por conocimiento y descripciones.')

S['game-ui-design'] = dict(
desc='Interfaz de juego educativo: HUD mínimo, lienzo de escritura grande, textos en español con japonés legible y controles táctiles.',
cuando='Al diseñar HUD, menús, lienzo de escritura y botones.',
pasos=['HUD mínimo: corazones, energía de tinta y kana objetivo.', 'Japonés con Noto Sans JP; furigana cuando haga falta; tamaño ≥ 24 px para kana.', 'Lienzo de escritura ≥ 280 px en móvil, con zona de rechazo de palma.', 'Botones táctiles ≥ 44 px; teclado y control como alternativas.', 'Contraste AA; modo de movimiento reducido.'],
errores=['Kana pequeños', 'Botones táctiles diminutos', 'Información crítica solo por color'],
criterios=['Usable con una mano en 390 px de ancho', 'Contraste ≥ 4,5:1'],
ejemplo='Capturas de la app en 390 px (`capturas/escribir-390.png`).',
herr=['docs/design/tokens.css'],
fuentes=['WCAG 2.2', 'docs/design/DIRECCION_VISUAL.md'],
codigo='—',
valid='Capturas a 390 y 1440 px.',
limites='No probé en un teléfono real.')

S['japanese-learning-games'] = dict(
desc='Integrar aprendizaje de japonés en el juego: recuperación activa, repetición espaciada (FSRS), dificultad adaptativa y aprendizaje como consecuencia de jugar.',
cuando='Al diseñar qué kana aparecen, cuándo se repiten y cómo se recompensan.',
pasos=['Recuperación activa: el jugador produce (escribe, dice) antes de ver la respuesta.', 'Repetición espaciada por kana: estabilidad, dificultad y probabilidad de recordar (FSRS, retención objetivo 0,9).', 'Intercalar kana parecidos (あ/お, ぬ/め) después de dominar cada uno.', 'Dificultad adaptativa: menos ayudas cuando sube la precisión; más pistas tras dos fallos.', 'Recompensa por dominio (colorear la foto), no por repetición mecánica.', 'La narrativa necesita el kana: la puerta se abre con el sonido que se aprendió.'],
errores=['Repetir todo el día lo mismo', 'Castigo por error', 'Recompensas que no dependen del aprendizaje'],
criterios=['Cada kana vuelve justo antes de olvidarse', 'Sin pantalla de derrota'],
ejemplo='Propuesta en investigación 06: combate que elige el kana con menor probabilidad de recuerdo entre los vistos.',
herr=['lib/engine.ts (repaso existente, no modificado)'],
fuentes=['Roediger y Karpicke (2006), efecto de la evaluación', 'Cepeda et al. (2006), efecto de espaciado', 'open-spaced-repetition (FSRS)'],
codigo='''const R = (t, S) => Math.pow(1 + FACTOR * t / S, DECAY); // DECAY = -0.5, FACTOR = 0.9^(1/DECAY) - 1
const interval = S / FACTOR * (Math.pow(0.9, 1 / DECAY) - 1); // días hasta R = 0,9''',
valid='Pruebas del motor actual (`npm test`) sin cambios.',
limites='Propuestas sin implementar en la app.')

S['handwriting-recognition'] = dict(
desc='Reconocer kana escritos a mano con tolerancia: comparación trazo a trazo con plantillas (KanjiVG), orden y sentido de trazos, niveles de exigencia y calibración con datos reales.',
cuando='Al ajustar el reconocedor de escritura o diseñar ejercicios de trazo.',
pasos=['Normalizar cada trazo por separado; comparar forma, posición y largo con pesos distintos.', 'Aceptar otro orden o sentido si la forma coincide, mostrando la pista del orden correcto.', 'Unir trazos partidos (dedo levantado) probando combinaciones vecinas.', 'Control de estructura (cruces entre trazos) para no aceptar formas sin sentido.', 'Niveles Suave/Normal/Estricta; umbrales calibrados con escritura real guardada.', 'Mensajes de error que digan qué trazo corregir.'],
errores=['Calibrar solo con datos sintéticos', 'Rechazar letras correctas por posición', 'Aceptar garabatos por aflojar umbrales a ciegas'],
criterios=['0 % de falsos aciertos en negativos clave (お, あ en espejo)', 'Aceptación alta con escritura real'],
ejemplo='El reconocedor de la demo pasa 3.252 casos sintéticos; falta calibrar con personas (bloqueo registrado el 23 de diciembre).',
herr=['mugi-demo/demo/js/recognizer.js', 'mugi-demo/pruebas/evaluar-trazos.js'],
fuentes=['KanjiVG (CC BY-SA 3.0)', 'mugi-demo/notas/investigacion.md'],
codigo='—',
valid='`node pruebas/test-recognizer.js` en mugi-demo.',
limites='Sin datos reales de escritura todavía.')

S['game-performance'] = dict(
desc='Rendimiento en web y móvil: presupuesto por fotograma, pools, atlas, evitar recolección de basura y medir en el dispositivo.',
cuando='Si hay tirones, en Android de gama media, o antes de agregar muchos efectos.',
pasos=['Presupuesto: 16,7 ms por fotograma a 60 Hz; dejar margen.', 'Pools de partículas y proyectiles; nada de objetos nuevos por fotograma.', 'Atlas y pocos cambios de textura; WebP sin pérdida.', 'Cachear lo estático en lienzos fuera de pantalla.', 'Medir con el panel de rendimiento en el teléfono real.'],
errores=['Optimizar sin medir', 'Crear canvases por fotograma (lo hace el laboratorio v02 por simplicidad; no copiar a producción)'],
criterios=['Sin tirones de GC en 1 min de juego', '60 fps estables en el dispositivo objetivo'],
ejemplo='El laboratorio redibuja la maqueta en un lienzo nuevo cada fotograma: correcto para una prueba, no para el juego.',
herr=['Chrome DevTools Performance', 'academia-2d/optimizacion/notas.md'],
fuentes=['PixiJS y Phaser docs (batching)'],
codigo='—',
valid='Perfil de 60 s en el teléfono.',
limites='No medí en un dispositivo real esta noche.')

S['game-debugging'] = dict(
desc='Depurar juegos 2D: panel de desarrollo, paso a paso, cámara lenta, cajas visibles, registro de eventos y pruebas sin navegador.',
cuando='Cuando algo falla y no es evidente, o para preparar herramientas de revisión.',
pasos=['Panel de desarrollo (F2) con estado actual, cajas de colisión y fotograma.', 'Avance fotograma a fotograma y velocidad 0,25×.', 'Registro de eventos de combate con id de combate.', 'Pruebas de humo sin navegador con jsdom + canvas (`smoke-ui.cjs`).', 'Reproducir con semilla fija cuando hay azar.'],
errores=['Depurar con console.log por fotograma', 'Afirmar que se probó en navegador cuando fue en jsdom'],
criterios=['El error se reproduce con pasos escritos', 'La prueba queda guardada'],
ejemplo='`smoke-ui.cjs` encontró en minutos que `window.eval` sin `runScripts` no expone variables globales.',
herr=['academia-2d/herramientas/cli/smoke-ui.cjs', 'mugi-demo/demo/js/devpanel.js'],
fuentes=['jsdom docs'],
codigo='''NODE_PATH=<node_modules con jsdom y @napi-rs/canvas> node smoke-ui.cjs pagina.html salida acciones.json''',
valid='La prueba de humo devuelve «Sin errores de script».',
limites='jsdom no prueba CSS, tacto ni rendimiento.')
