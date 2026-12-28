# Fuente de las skills (parte A: arte y animación). La genera generar_skills.py.
S = {}

S['walk-cycle-animation'] = dict(
desc='Diseñar, revisar o corregir ciclos de caminata 2D (4 a 24 fotogramas), sincronizar velocidad y zancada, y caminar a dos personajes juntos sin patinaje.',
cuando='Al crear o revisar una caminata, carrera o transición idle↔caminata; cuando un personaje patina, cojea, «da dos pasos con la misma pata» o salta en el enlace del ciclo.',
pasos=[
 'Elegí fotogramas por tamaño: 8 para 32–64 px, 12 para 128–352 px (Mugi y Sumi). Más fotogramas no arreglan un mal planteo.',
 'Bloqueá las 4 poses por paso: contact (piernas en V, talón adelante), down (punto más bajo), passing (rodillas cruzadas), up (punto más alto, empuje con la punta).',
 'Segunda mitad = primera con las piernas intercambiadas: la pierna que adelanta en 01 debe ir atrás en 07. Dibujá la pierna lejana 15–20 % más oscura para que se lea.',
 'Rebote: dos ondas por ciclo (bajo en down, alto en up). Cabeza, cola y ropa 1 fotograma tarde.',
 'Medí el retroceso del pie apoyado por fotograma (p) y mové al personaje a v = p · fps. Para dos personajes a la misma v: fps_B = v / p_B, o avanzá la fase por distancia.',
 'El último fotograma es el intermedio previo al contacto 01, nunca una copia del 01.',
 'Validá con `analizar-carpeta.cjs` y mirá el ciclo a 1× y 0,25× en Animation Studio con «Avanzar en el mundo».'],
errores=['Misma pata adelante en los dos contactos', 'Fotograma 12 = 01 (tropiezo)', 'Rebote de una sola onda (cojera)', 'Mover al personaje a una velocidad distinta de la del pie (patinaje)', 'Brazos y piernas del mismo lado adelante a la vez', 'Ajustar alturas a ojo por fotograma'],
criterios=['Alternancia ✓, cabeza ≤ 2 %, enlace entre 0,3 y 2 veces la mediana', 'El pie apoyado no se mueve respecto del suelo a 0,25×', 'Silueta legible en cada contact'],
ejemplo='Maqueta de Sumi a 40 px/s: un ciclo avanza unos 41 px y uno de Mugi unos 54,5 px, así que Sumi necesita 11,7 fps y Mugi 8,8 fps (con los valores sin redondear que muestra el laboratorio). Con la misma cadencia, el pie de Sumi se aleja hasta ~12 px de su huella (laboratorio v02, modo «misma cadencia»).',
herr=['academia-2d/herramientas/animation-studio/ (onion skin, superposición, avance en el mundo)', 'academia-2d/herramientas/cli/analizar-carpeta.cjs', 'academia-2d/animacion/guia-sumi-caminata/GUIA.md'],
fuentes=['academia-2d/investigacion/01-animacion-y-caminata.md', 'Richard Williams, The Animator\'s Survival Kit', 'ACM SIGGRAPH HyperGraph «Learning to Walk»', 'Monmouth University «Movement: Walk Cycle»'],
codigo='''// fase por distancia: nunca patina aunque acelere
phase = (((phase + dx / cycleDistance) % 1) + 1) % 1; // cycleDistance = px que avanza un ciclo; el doble % evita fases negativas al retroceder
frame = Math.floor(phase * frames.length);''',
valid='`node --test academia-2d/herramientas/test/analisis.test.cjs` (detección de defectos) y revisión visual.',
limites='El analizador no mide bien el patinaje cuando los pies se superponen en casi todos los fotogramas (piernas muy cortas): ahí la prueba es visual. No reconoce poses de tres cuartos.')

S['animation-quality-control'] = dict(
desc='Control de calidad objetivo de animaciones de sprites: alternancia, escala de la cabeza, enlace del bucle, contacto con el suelo, patinaje y rebote, con informe exportable.',
cuando='Antes de aprobar o integrar cualquier animación nueva, al recibir poses generadas por IA, o cuando algo «se ve raro» y no se sabe por qué.',
pasos=[
 'Confirmá que todos los fotogramas comparten lienzo y origen (no recortados por pose).',
 'Corré `node cli/analizar-carpeta.cjs <carpeta> --informe <salida>` o el botón «Analizar» del Studio.',
 'Leé el informe: cada ✗ dice qué medir mirando. «–» significa que la prueba no aplica (por ejemplo, un idle).',
 'Revisá visualmente: velocidad real, 0,25×, onion skin ±1 y superposición con la versión aprobada.',
 'Separá correcciones sin redibujo (Δy al suelo, escala ≤ 6 %) de las que necesitan redibujo (alternancia, manos, accesorios).',
 'Exportá el informe (JSON o Markdown) y adjuntalo a la revisión.'],
errores=['Aprobar porque «el código corre»', 'Corregir con partículas, desenfoque o cámara lo que es un error de pose', 'Recortar cada fotograma por separado (rompe el origen)', 'Decir «lo vi en movimiento» cuando solo se miraron imágenes fijas'],
criterios=['Todas las comprobaciones aplicables en ✓', 'Diferencia clara entre lo medido y lo visto', 'Copias corregidas en carpeta aparte; originales intactos'],
ejemplo='Los clips reales de Mugi `expression_focus` y `expression_happy` muestran ±2,7 % de variación en el ancho de la cabeza: aceptable en un idle, no en una caminata.',
herr=['Animation Studio', 'analizar-carpeta.cjs (--corregir para copias)', 'smoke-ui.cjs para probar páginas sin navegador'],
fuentes=['academia-2d/evaluaciones/diagnostico-mugi-sumi.md', 'academia-2d/investigacion/01-animacion-y-caminata.md (tabla de errores)'],
codigo='''const rep = MugiAnalysis.analyzeCycle(frames, { fps: 12, facing: 1 });
rep.summary.forEach(s => console.log(s.check, s.ok, s.verdict));
const fixes = MugiAnalysis.proposeFixes(rep); // Δy y escala por fotograma''',
valid='Las 10 pruebas de `test/analisis.test.cjs` cubren cada defecto con un maniquí que lo tiene a propósito.',
limites='Supone perfil, suelo abajo y lienzo común. Umbrales calibrados con maquetas, no con muchas animaciones reales: revisarlos con las poses de Sumi.')

S['sprite-animation'] = dict(
desc='Producir y reproducir animaciones de sprites cuadro a cuadro: timing por fotograma, estados, eventos de golpe y nitidez pixel perfect.',
cuando='Al integrar clips (idle, ataques, expresiones) en el juego o al definir cómo se reproducen.',
pasos=['Definí cada clip con duración por fotograma (no solo fps): sostené más las poses clave.', 'Un origen fijo por clip; alineá clips entre sí por los pies, con un desplazamiento común por clip.', 'Marcá fotogramas de evento (lanzamiento, impacto) en datos, no en código suelto.', 'Ataques: una sola reproducción y vuelta al estado anterior; bucles solo en idle/caminata.', 'Nitidez: `imageSmoothingEnabled = false`, escala entera, posiciones redondeadas a píxel de pantalla.', 'Caja de colisión estable, independiente de cola, efectos y accesorios.'],
errores=['Usar el GIF de referencia como sprite', 'Disparar un proyectil por fotograma', 'Escalas no enteras que mezclan píxeles', 'Eventos pendientes tras salir del combate'],
criterios=['Sin borrosidad a ningún zoom entero', 'Un evento por ejecución', 'Transiciones solo en fotogramas marcados'],
ejemplo='El pack de Mugi trae `frameDurationsMs` y `releaseEvent.frame` en null: la demo fijó pincelada 6, carga 9 y especial 10 mirando los fotogramas.',
herr=['Animation Studio (fps, velocidad, paso a paso)', 'Phaser `anims.create` con `duration` por frame, PixiJS `AnimatedSprite`, Godot `SpriteFrames`'],
fuentes=['mugi-demo/assets-originales/ataques-y-expresiones/LEEME_Claude.md', 'docs.phaser.io (Animations)', 'pixijs.com/8.x/guides/components/sprite-sheets'],
codigo='''const clip = { frames, durations: [100,100,120,100], loop: false, events: { 5: 'release' } };
function update(dtMs) { acc += dtMs; while (acc >= clip.durations[i]) { acc -= clip.durations[i]; i++;
  if (clip.events[i]) emit(clip.events[i]); if (i >= clip.frames.length) { i = clip.loop ? 0 : clip.frames.length - 1; if (!clip.loop) done(); } } }''',
valid='Paso a paso en el Studio y la prueba de humo del juego (contador de proyectiles = 1).',
limites='No cubre animación esquelética (ver character-rigging).')

S['sprite-sheet-production'] = dict(
desc='Armar, cortar y documentar hojas de sprites (atlas) con su JSON, sin márgenes erróneos ni sangrado entre celdas.',
cuando='Al exportar o importar atlas, o cuando aparecen líneas de píxeles de la celda vecina.',
pasos=['Celdas del mismo tamaño, sin recortar por pose; anotá columnas, filas, tamaño, margen y espaciado.', 'JSON con `frameWidth`, `frameHeight`, `columns`, `frameCount`, `frameDurationsMs` (formato del pack de Mugi).', 'Si hay filtrado o mipmaps, dejá 1–2 px de extrusión o espaciado.', 'Potencias de dos solo si el motor lo pide; WebP sin pérdida para la web.', 'Verificá cargando la hoja en el Studio con su JSON y comparando contra los PNG sueltos.'],
errores=['Recortar transparencias por fotograma (cambia el pivote)', 'Margen distinto del declarado', 'Mezclar escalas en una misma hoja'],
criterios=['El corte del Studio coincide píxel a píxel con los PNG sueltos', 'Pivote documentado'],
ejemplo='`expression_focus/spritesheet.png`: 4 × 3 celdas de 352 px, 12 fotogramas de 100 ms, margen 0.',
herr=['Animation Studio (Hoja de sprites + animation.json)', 'Aseprite (export sheet + JSON)', 'TexturePacker'],
fuentes=['codeandweb.com tutoriales de PixiJS', 'pack de Mugi (manifest.json)'],
codigo='''for (let i = 0; i < meta.frameCount; i++) {
  const sx = meta.margin + (i % meta.columns) * (meta.frameWidth + meta.spacing);
  const sy = meta.margin + Math.floor(i / meta.columns) * (meta.frameHeight + meta.spacing); }''',
valid='Comparar el corte con los PNG sueltos (diferencia 0).',
limites='No empaqueta hojas: solo corta y valida.')

S['character-consistency'] = dict(
desc='Mantener el mismo personaje entre poses, clips y generaciones de IA: proporciones, tamaño de cabeza, manos, accesorios y colores.',
cuando='Al recibir poses nuevas (sobre todo generadas por IA), al mezclar clips de fuentes distintas o al notar que «no parece el mismo».',
pasos=['Fijá una hoja de modelo con medidas: alto total, ancho de cabeza, largo de pierna, colores clave.', 'Medí cada pose con el analizador (ancho de cabeza, caja, paleta) y compará con la hoja.', 'Superponé la pose nueva con la aprobada (Studio, «Superponer A y B») a la misma escala.', 'Revisá accesorios: mano correcta según el lado que mira el personaje.', 'Compará paletas: colores nuevos que no estaban suelen ser deriva de la IA.', 'Corregí escala uniforme si la deriva es ≤ 6 %; si no, redibujar.'],
errores=['Aceptar una cabeza 3 % más grande «porque no se nota»', 'Accesorio que cambia de mano al espejar', 'Paleta que crece con cada generación'],
criterios=['Cabeza ±2 %', 'Paleta sin colores ajenos en zonas grandes', 'Accesorios en su mano'],
ejemplo='En los clips de Mugi, el idle varía ±2,7 % y la calibración previa necesitó escalas por clip de 1,00 a 1,155 para que coincidan.',
herr=['Animation Studio (superposición, paletas)', 'analysis.headScale y palette'],
fuentes=['mugi-demo/pruebas/calibrar-sprites.py', 'academia-2d/evaluaciones/diagnostico-mugi-sumi.md'],
codigo='''const hs = MugiAnalysis.headScale(metrics); if (hs.maxDev > 0.02) warn(`cabeza ±${(hs.maxDev*100).toFixed(1)} %`);''',
valid='Informe del analizador + superposición visual.',
limites='La comparación de paletas es exacta por color; no agrupa tonos casi iguales.')

S['character-design'] = dict(
desc='Diseñar personajes originales legibles en sprite: silueta, proporciones chibi, formas 3D simples, hoja de modelo y turnaround.',
cuando='Al crear personajes nuevos (enemigos, NPC) o al ajustar el diseño de uno existente antes de animarlo.',
pasos=['Empezá por la silueta en negro: debe reconocerse a 64 px.', 'Proporción: chibi de 2 cabezas (como Mugi y Sumi) o 2,5–3 para personajes de acción.', 'Construí con volúmenes (esfera, cilindro, caja) para que las vistas sean coherentes.', 'Hoja de modelo: frente, perfil, espalda y tres cuartos, con líneas de altura (ojos, cuello, cadera, rodilla).', 'Definí qué distingue al personaje (antifaz continuo de Mugi, manchas separadas de Sumi) y no lo simplifiques.', 'Pensá la animación: piernas cortas leen el paso por separación y contraste, no por rodillas.'],
errores=['Diseños con detalle fino que desaparece al reducir', 'Proporciones que cambian entre vistas', 'Personajes que solo se distinguen por color'],
criterios=['Silueta distinta de los demás personajes', 'Medidas en la hoja de modelo'],
ejemplo='Mugi (mapache gris, sudadera lavanda, cola con anillos, pincel) y Sumi (tanuki café, haori verde, cola lisa) se distinguen en silueta por la cola y el accesorio.',
herr=['Aseprite, Krita, Procreate', 'Rig de maqueta (rig.js) para probar proporciones en movimiento'],
fuentes=['docs/design/DIRECCION_VISUAL.md', 'mediciones de la noche (PROGRESO.md)'],
codigo='—',
valid='Prueba de silueta a 64 px y lectura de pose en movimiento con el rig de maqueta.',
limites='No genero ilustraciones: preparo medidas, referencias y pedidos.')

S['character-rigging'] = dict(
desc='Decidir y montar animación esquelética 2D (cut-out, IK, mallas) o híbrida, y cuándo evitarla en pixel art.',
cuando='Al planear muchas variantes de movimiento (caminata, carrera, cargar objetos) o movimiento secundario de cola y ropa.',
pasos=['Elegí técnica: fotograma a fotograma para pixel art pequeño; esqueleto para ilustración pintada grande; híbrido para cola, orejas y ropa.', 'Dibujá las partes completas, incluida la zona que queda tapada.', 'Pivotes: cadera, hombro, rodilla, base de cola, base de orejas.', 'IK de dos huesos para piernas; rodilla hacia delante (+x al mirar a la derecha).', 'Si es pixel art: rotaciones en múltiplos que no deformen (o redibujar), sin suavizado.', 'Exportá a fotogramas y validá con el analizador como cualquier sprite.'],
errores=['Rotar pixel art con suavizado (se ve borroso)', 'Pivotes mal puestos: articulaciones que se despegan', 'Rodilla que se dobla hacia atrás', 'Cadera más baja que el alcance de la pierna (pie que se levanta en up)'],
criterios=['Sin huecos en articulaciones', 'Grosor de extremidades constante'],
ejemplo='En la maqueta, poner la cadera sin contar el tobillo hacía que la rodilla quedara bajo el suelo; con cadera = tobillo + 0,78 × pierna se resolvió.',
herr=['rig.js (IK de dos huesos)', 'Spine, DragonBones, Godot Skeleton2D, Rive'],
fuentes=['Godot docs: Using AnimationTree', 'investigación 01 §8'],
codigo='''function ik2(hip, foot, l1, l2, bend) { const dx = foot.x-hip.x, dy = foot.y-hip.y, d = Math.min(Math.hypot(dx,dy), l1+l2-1e-3);
  const a = Math.acos((l1*l1 + d*d - l2*l2) / (2*l1*d)), ang = Math.atan2(dy,dx) + bend*a;
  return { x: hip.x + l1*Math.cos(ang), y: hip.y + l1*Math.sin(ang) }; }''',
valid='Mirar el esqueleto (opción debug de rig.js) y la hoja de referencia.',
limites='rig.js es para maquetas; no exporta a Spine ni a Godot.')

S['facial-animation'] = dict(
desc='Expresiones, parpadeo y sincronización labial simple para personajes chibi sin deformar la cara.',
cuando='Al animar diálogos, reacciones o expresiones (alegría, sorpresa, concentración).',
pasos=['Separá ojos, cejas y boca en capas o en un set de bocas fijo.', 'Parpadeo: 2–3 fotogramas (abierto, medio, cerrado) cada 2–6 s al azar.', 'Bocas por grupo de sonido (cerrada, a, i/e, o/u) en vez de por letra; en japonés las vocales son a i u e o.', 'La cabeza no cambia de tamaño al cambiar de expresión.', 'Anticipá la expresión 1–2 fotogramas con cejas antes que boca.'],
errores=['Redibujar la cara entera por fotograma (deriva)', 'Bocas que saltan de lugar', 'Parpadeo con ritmo fijo'],
criterios=['Ojos y boca en la misma posición base', 'Ancho de cabeza estable'],
ejemplo='Para Sumi, la boca abierta de «sorpresa» debe caber dentro del hocico actual.',
herr=['Animation Studio (superposición para comparar caras)'],
fuentes=['Principios de Thomas y Johnston (appeal, timing)'],
codigo='''const MOUTH = { a:'a', i:'i', u:'u', e:'i', o:'u', n:'closed' }; // por vocal del kana''',
valid='Superponer expresiones a la pose neutral: solo cambia la cara.',
limites='Sin rig facial real hecho; es procedimiento.')

S['pixel-art-production'] = dict(
desc='Producción y limpieza de pixel art: paletas limitadas, clusters, contornos, antialias selectivo, dithering, hue shifting y render pixel perfect.',
cuando='Al dibujar, limpiar o revisar sprites, tiles o fondos en pixel art, o al convertir arte generado a pixel art.',
pasos=['Paleta limitada (8–32 colores por personaje); sombras con cambio de tono, no solo más oscuro (hue shifting).', 'Clusters limpios: evitá píxeles sueltos y «jaggies» (escalones irregulares) en curvas.', 'Antialias solo hacia adentro y en curvas grandes; nunca contra el fondo transparente.', 'Dithering con moderación, en superficies grandes y estáticas.', 'Revisá semitransparencias: en sprites deben ser 0 % o casi.', 'Render: escala entera, vecino más cercano, cámara redondeada.'],
errores=['Semitransparencias en el borde (halo al cambiar de fondo)', 'Cientos de colores en un sprite «pixel art» generado', 'Escalar 1,5×'],
criterios=['Colores únicos dentro de la paleta', '0–1 % de píxeles semitransparentes', 'Sin halo sobre fondo magenta'],
ejemplo='El Studio midió 643 colores y 8,8 % de semitransparencia en la maqueta (dibujada con suavizado): se ve bien pero **no** es pixel art limpio.',
herr=['Animation Studio (paleta, «Píxeles semitransparentes», fondo magenta)', 'Aseprite', 'Lospec (paletas)'],
fuentes=['Lospec palette list', 'Pedro Medeiros (Saint11) tutoriales', 'investigación 02'],
codigo='''ctx.imageSmoothingEnabled = false; canvas.style.imageRendering = 'pixelated';
const z = Math.max(1, Math.floor(Math.min(innerWidth / W, innerHeight / H))); // zoom entero''',
valid='Paleta y semitransparencia en el Studio; vista sobre fondo magenta.',
limites='No tengo un editor de pixel art: reviso y preparo, no pinto a mano.')

S['mugi-art-direction'] = dict(
desc='Reglas de dirección de arte de Mugi (mapache zurdo, diseño v14) para dibujar, animar o pedir arte nuevo.',
cuando='Siempre que se cree, se pida o se revise arte de Mugi.',
pasos=['Identidad: mapache gris, antifaz oscuro continuo, cola con anillos, sudadera lavanda con capucha, mochila azul, pincel japonés.', '**Zurdo**: el pincel va en la mano izquierda anatómica. Mirando a la derecha, es la mano lejana.', 'Conservá el diseño v14 de la caminata; no lo redibujes sin pedido.', 'Proporción: ~2 cabezas; ancho de cabeza ≈ 0,56 del alto (pixel art 352 px).', 'En el juego: 0,44 px lógicos por px del clip de referencia; nitidez pixel perfect.', 'Al integrar clips nuevos, calibrar escala y pies contra `expression_focus` (ver calibrar-sprites.py).'],
errores=['Pincel en la mano derecha', 'Antifaz partido como el de Sumi', 'Cabeza que varía entre clips'],
criterios=['Pincel en la izquierda en todas las poses', 'Cabeza ±2 % entre clips tras calibrar'],
ejemplo='Clip `expression_focus` fotograma 1: referencia neutral de pose y escala.',
herr=['Animation Studio', 'mugi-demo/pruebas/calibrar-sprites.py'],
fuentes=['mugi-demo/assets-originales/ataques-y-expresiones/LEEME_Claude.md', 'docs/design/DIRECCION_VISUAL.md'],
codigo='—',
valid='Superposición con `expression_focus-01` y analizador.',
limites='La caminata v14 no estaba en el repositorio esta noche; sus medidas quedan pendientes.')

S['sumi-art-direction'] = dict(
desc='Reglas de dirección de arte de Sumi (tanuki maestro, puntero y libro) para dibujar, animar o pedir arte nuevo, con la guía de la caminata de 12 fotogramas.',
cuando='Siempre que se cree, se pida o se revise arte de Sumi, en especial su caminata.',
pasos=['Identidad: tanuki robusto, haori verde, túnica crema, cola corta sin anillos, manchas de ojos separadas.', 'Puntero en la mano **derecha** anatómica (cercana al mirar a la derecha), libro en la izquierda (lejana).', 'Pierna lejana 15–20 % más oscura en perfil.', 'Más pesado que Mugi: baja más en down, zancada más corta, más pasos por segundo.', 'Brazos casi sin balanceo (manos ocupadas): el movimiento pasa a hombros, torso, haori y cola con 1 fotograma de retraso.', 'Usá `academia-2d/animacion/guia-sumi-caminata/GUIA.md` y su hoja de referencia para pedir poses.'],
errores=['Copiar 01–06 como 07–12 (misma pata)', 'Puntero en la mano izquierda: así está en `sumi-writing.png`, que no coincide (Andy decidió la derecha el 2026-12-26)', 'Cola con anillos (es de Mugi)', 'Cabeza que crece en la segunda mitad'],
criterios=['Analizador en ✓ y revisión visual de Andy', 'Accesorios en su mano en las 12 poses'],
ejemplo='Laboratorio v02: a 40 px/s Sumi necesita 11,7 fps frente a 8,8 de Mugi para no patinar.',
herr=['guia-sumi-caminata/ (GUIA.md, hoja, poses-sumi-12.json)', 'pruebas/mugi-sumi-laboratorio-v02/'],
fuentes=['academia-2d/evaluaciones/diagnostico-mugi-sumi.md', 'public/assets/mugi/characters/sumi-writing.png'],
codigo='—',
valid='`analizar-carpeta.cjs` sobre las 12 poses + sección 3 del laboratorio.',
limites='Las poses reales de Sumi no estaban en el repositorio; la guía usa medidas de una maqueta.')

S['environment-art'] = dict(
desc='Fondos y escenarios 2D: lectura del suelo jugable, capas por profundidad, iluminación ambiental y coherencia con los personajes.',
cuando='Al crear o revisar escenarios (estaciones, ciudades) o al ubicar personajes en un fondo.',
pasos=['Primero el mapa funcional: dónde se camina, se salta y se combate.', 'Contraste: personajes más saturados y con contorno; fondo menos contrastado.', 'Capas: cielo, lejano, arquitectura, intermedio, superficie, primer plano, luz.', 'Línea de suelo documentada (`ground_y` en metadata) y probada con el personaje.', 'Probar el fondo en mosaico si va a desplazarse (costuras).'],
errores=['Fondo que compite con el personaje', 'Suelo ambiguo', 'Costuras visibles al repetir'],
criterios=['Personaje legible sobre el fondo en captura', 'Costura < 12 de diferencia media'],
ejemplo='El laboratorio usa la propuesta A de la estación Asagao (rama dev/background-art) con el suelo en y = 440 a 2×.',
herr=['Animation Studio (costuras de tile)', 'art-development/backgrounds/*/metadata.json'],
fuentes=['rama dev/background-art (quality-report.json)'],
codigo='—',
valid='Captura con personajes (laboratorio, sección 2) y prueba de costuras.',
limites='Los fondos de esa rama también son generados por código.')

S['parallax-backgrounds'] = dict(
desc='Parallax multicapa nítido: factores por capa, repetición sin costuras y cámara redondeada.',
cuando='Al desplazar fondos en un juego de scroll lateral.',
pasos=['Factor por capa (cielo 0,05, lejano 0,2, edificios 0,5, suelo 1, primer plano 1,2).', 'Cada capa repetible en x; probá sus costuras.', 'Redondeá la posición de cada capa al píxel de pantalla.', 'Primer plano con poca opacidad o fuera del área de juego.'],
errores=['Capas que tiemblan por posiciones fraccionarias', 'Primer plano que tapa al personaje'],
criterios=['Sin temblor a velocidad lenta', 'Sin costura'],
ejemplo='`layers/01_cielo.png` … `11_atmosfera.png` en cada propuesta de fondo.',
herr=['Animation Studio (costuras)'],
fuentes=['Godot docs ParallaxBackground', 'Phaser TileSprite'],
codigo='''layers.forEach(l => {
  const w = l.img.width;
  const off = ((Math.round(-cam.x * l.factor) % w) + w) % w;   // siempre en [0, w)
  for (let x = off - w; x < screenW; x += w) ctx.drawImage(l.img, x, 0); // tantas copias como haga falta
});''',
valid='Mover la cámara 1 px por fotograma y mirar.',
limites='Sin implementación en la app principal (no se modificó).')
