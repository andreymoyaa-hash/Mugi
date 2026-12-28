# Profundización de las skills tras la segunda ronda de investigación (26 de diciembre).
# EXTRA[nombre] = (lista de puntos, lista de fuentes nuevas). Las fuentes marcadas «consultada» se leyeron.
EXTRA = {
'walk-cycle-animation': ([
  'Dos convenciones que no coinciden: Richard Williams pone el punto más bajo en «down» (después del contacto) y el más alto en «up»; Raymond Schlitter (Slynyrd) pone el más bajo en «contact» y el más alto en «pass». Elegí una por personaje y mantenela; lo que importa es que haya dos subidas por ciclo y que el peso caiga después del contacto.',
  'El rebote de la cabeza se ve más natural como onda triangular que como seno perfecto (Slynyrd). El seno exacto da sensación de robot.',
  'Para pixel art, 8 fotogramas es lo más suave que suele hacer falta; 6 y 4 se logran quitando primero los fotogramas que menos mueven. Al quitar fotogramas, alargá la duración de los que quedan para conservar la energía (8 × 80 ms equivale a 4 × 160 ms).',
  'No espejes un sprite asimétrico para sacar la segunda mitad (ropa con abertura, accesorios en una mano): Sumi y Mugi son asimétricos por sus accesorios.',
  'Pliegues de ropa mínimos y con el mismo punto de tensión en todos los fotogramas: el haori de Sumi debe tener sus pliegues anclados siempre en el mismo lugar.'],
  ['Raymond Schlitter, «Pixelblog 50 – Human Walk Cycle» (consultada)', 'Raymond Schlitter, «Pixelblog 8 – Intro to Animation» (consultada)']),
'animation-quality-control': ([
  'Revisá primero las poses clave sin intermedios: si la idea no se entiende con las claves solas, los intermedios no la salvan (Slynyrd).',
  'Un píxel huérfano en un bucle se nota en cada repetición: pasá el ojo fotograma a fotograma buscando clusters rotos.',
  'Comparar convenciones: si la animación usa el punto bajo en contact (Slynyrd) en vez de down (Williams), no es un error; sí lo es que la convención cambie entre la primera y la segunda mitad.'],
  ['Raymond Schlitter, «Pixelblog 8 – Intro to Animation» (consultada)']),
'sprite-animation': ([
  'Cuphead corre la animación a 24 fps y el juego a 60: el desplazamiento va a 60 y el dibujo a 24 (consultada). Para Mugi: animaciones a 12 fps sobre un bucle de 60 Hz mantienen el aspecto de pixel art y el control inmediato.',
  'Phaser: `anims.create({ key, frames: [{ key, frame, duration }], frameRate, repeat })`; la duración por fotograma solo se respeta a la velocidad nativa; para cambiar la velocidad sin perderla, usar `sprite.anims.timeScale`. Un bucle infinito nunca emite ANIMATION_COMPLETE; `chain()` encola la siguiente (docs de Phaser, consultada).',
  'Los ataques de una sola vez deben escucharse con el evento de fin propio del clip (`animationcomplete-<clave>` en Phaser), no con temporizadores sueltos.'],
  ['phaser.io/oss/docs/phaser/concepts/animations (consultada)', 'Game Developer, «Animating Cuphead» (consultada)']),
'sprite-sheet-production': ([
  'Aseprite exporta hoja + JSON con etiquetas por animación (tags) y duración por fotograma; ese JSON se puede traducir al formato del pack de Mugi.',
  'Si una hoja se muestra con filtrado o mipmaps, dejá 1–2 px de extrusión; con vecino más cercano y escala entera suele bastar espaciado 0, como en el pack de Mugi.'],
  ['Game Developer, «Road to the IGF: Celeste» (Aseprite para el pixel art, consultada)']),
'character-consistency': ([
  'Las piezas del maniquí de prueba: cabeza, cuello, torso, brazos y piernas bastan; dividir más ralentiza sin mejorar (Slynyrd).',
  'Un cambio de 1 px en el lugar correcto (por ejemplo, bajar el pecho en el contacto) cambia mucho la lectura: en personajes de 2 cabezas, cada píxel de la cara cuenta el doble.',
  'Cuphead conserva el volumen aunque el squash sea extremo: estirar no es agrandar.'],
  ['Raymond Schlitter, «Pixelblog 50» (consultada)', 'Game Developer, «Animating Cuphead» (consultada)']),
'character-design': ([
  'Rasgo que comunica estado: un detalle del personaje que cambia de color cuando puede usar su habilidad (como hace Celeste) evita números en pantalla. Para Mugi, el pincel podría cargarse de tinta visible.',
  'Separar lo jugable de lo decorativo con contorno y saturación, como Cuphead con personajes entintados sobre fondos pintados.'],
  ['investigación 07 (vara de calidad)']),
'character-rigging': ([
  'Spine: planificá cada malla por su propósito y con la menor cantidad de huesos posible; poné vértices donde la malla dobla; empezá dando 100 % a los vértices extremos y suavizá el medio; probá los pesos en movimiento y llevá los huesos más allá del rango que vas a usar (consultada).',
  'Enlazá (bind) las mallas en la pose de configuración: si se enlazan con los huesos movidos, los vértices saltan.',
  'Las claves de deformación guardan cada vértice: usalas poco, para corregir una pose puntual; los huesos son más baratos en ejecución.',
  'Para Sumi, una malla tiene sentido en la cola y el faldón del haori (movimiento secundario), no en la cara.'],
  ['Esoteric Software, «Mesh weight workflows» (consultada)', 'Unity 2D Animation, «Character skinning and weighting workflow» (resultado de búsqueda)']),
'facial-animation': ([
  'La expresión se anticipa con cejas y ojos 1–2 fotogramas antes que la boca; la boca cierra el gesto.',
  'Para diálogos con voz en japonés, cinco bocas por vocal (a, i, u, e, o) más cerrada cubren casi todo; con texto sin voz, alcanza con abrir y cerrar al ritmo de las letras.'],
  []),
'pixel-art-production': ([
  'Construí primero el movimiento con poca definición y agregá detalle al final (Slynyrd).',
  'HD-2D (Octopath): el píxel no se ve viejo si el entorno moderniza la luz: sprites nítidos sobre escenarios con luz puntual, profundidad de campo y partículas de ambiente (consultada).',
  'La luz que acompaña a los efectos es lo que los hace «pegar»: en Octopath, sumarles una luz puntual que proyecta sombras resolvió efectos que no alcanzaban (consultada).'],
  ['Unreal Engine, «Octopath Traveler\'s HD-2D art style…» (consultada)', 'Raymond Schlitter, «Pixelblog 8» (consultada)']),
'mugi-art-direction': ([
  'Vara de calidad: Mugi debe cumplir los criterios de `academia-2d/investigacion/07-vara-de-calidad.md` (consistencia ±1 %, poses clave legibles sin intermedios, estado de la tinta visible en el pincel).'],
  []),
'sumi-art-direction': ([
  'Puntero en la mano derecha anatómica: decisión de Andy del 26 de diciembre. `sumi-writing.png` no coincide y no sirve como referencia de manos.',
  'Pliegues del haori anclados siempre en el mismo punto; no espejar a Sumi para la segunda mitad (es asimétrica).'],
  ['Decisión de Andy (canal mugi, 26 de diciembre)']),
'environment-art': ([
  'Escenarios a nivel Octopath: personajes de píxel nítidos sobre un entorno con luz ambiental y puntual, partículas de ambiente y desenfoque de profundidad en planos lejanos. En Canvas 2D se aproxima con capas prerenderizadas, gradientes de luz y partículas; con PixiJS, con filtros.',
  'Evitá el parpadeo: patrones repetitivos de alto contraste y dithering animado cansan la vista (Game Accessibility Guidelines).'],
  ['Unreal Engine, Octopath (consultada)', 'Game Accessibility Guidelines, nivel básico (consultada)']),
'parallax-backgrounds': ([
  'El desenfoque de profundidad de las capas lejanas se puede prerenderizar en la imagen de la capa; no hace falta calcularlo en cada fotograma.'],
  []),
'2d-game-development': ([
  'Animación a 12–24 fps sobre un bucle de 60 Hz (patrón de Cuphead) separa la estética del control.',
  'El sistema no debe estorbar el viaje (director de Octopath): menos menús entre el jugador y la siguiente escena.'],
  ['Game Developer, «Animating Cuphead» (consultada)', 'Unreal Engine, Octopath (consultada)']),
'platformer-physics': ([
  'Celeste además corrige esquinas al chocar con la cabeza, «sube» al jugador a un borde si el dash lo roza y da una ventana de 2 px (un cuarto de tile) para el salto en pared (consultada). Son candidatos para la exploración de Mugi.'],
  []),
'companion-ai': ([
  'El compañero no debe tapar la acción: en combate, detrás del jugador y fuera de la línea de los proyectiles.',
  'Si el compañero también enseña (Sumi), sus animaciones de apoyo deben leerse como ayuda, no como amenaza: colores fríos y movimientos lentos.'],
  []),
'combat-design': ([
  'Telegrafía legible como en los jefes de Cuphead: cada ataque tiene una anticipación propia y reconocible por silueta antes de que salga.',
  'El castigo por error no debe ser perder: en Mugi, Sumi enseña de nuevo. Ofrecer modo de asistencia y dificultad elegible (Game Accessibility Guidelines).'],
  ['Game Accessibility Guidelines, nivel básico (consultada)']),
'game-feel': ([
  'Hitstop según Masahiro Sakurai: se congelan atacante y golpeado; crece con el daño hasta un máximo; los proyectiles tienen menos; ambos vibran un poco, en horizontal si están en el suelo y en vertical en el aire (para no hundir los pies), y la vibración se apaga durante la pausa (consultada).',
  'Celeste baja el tempo de la música para no estresar y la usa para reflejar el estado interno de la protagonista (consultada): el sonido también es game feel.',
  'Temblor de cámara: modelo de trauma (0–1) que decae, con desplazamiento proporcional a trauma² y ruido suave en vez de azar puro (Squirrel Eiserloh, GDC 2016; la reseña de Game Developer no da los detalles: ver la charla).',
  'Opción para apagar vibración y temblor (Game Accessibility Guidelines: toggles de vibración, evitar parpadeos).'],
  ['Source Gaming, «Thoughts on Hitstop», traducción de la columna de Sakurai en Famitsu n.º 490 (consultada)', 'Game Developer, «Video: Sprucing up cameras with math» (consultada)', 'Game Accessibility Guidelines (consultada)']),
'magical-vfx': ([
  'Efecto + luz: un destello de luz que ilumina por un instante el suelo y a los personajes hace que la tinta «pegue» (lección de Octopath, consultada).',
  'Sin parpadeos rápidos de pantalla completa: limitá el destello a 1–3 fotogramas y bajo el 60 % de opacidad (Game Accessibility Guidelines).'],
  ['Unreal Engine, Octopath (consultada)', 'Game Accessibility Guidelines (consultada)']),
'cinematic-direction': ([
  'Kishōtenketsu para escenas cortas: presentar, desarrollar, girar y cerrar. El giro es el momento de cámara más fuerte.',
  'Dejar avanzar el texto al ritmo de cada persona y poder saltar cinemáticas (Game Accessibility Guidelines).'],
  ['Wikipedia, «Kishōtenketsu» (consultada)', 'Game Accessibility Guidelines (consultada)']),
'game-ui-design': ([
  'Nivel básico de Game Accessibility Guidelines: alto contraste, tamaño de letra legible por defecto, no transmitir información solo con color ni solo con sonido, controles táctiles grandes y separados, controles reasignables, volúmenes separados, subtítulos claros, texto al ritmo del jugador y ajustes que se recuerden (consultada).'],
  ['gameaccessibilityguidelines.com/basic (consultada)']),
'japanese-learning-games': ([
  'La repetición puede vivir dentro de la historia: un lugar pierde su tinta si no se vuelve, y un monstruo pide el kana que más se está olvidando (FSRS).',
  'Escribir debe ser la acción que mueve la historia (principio de Celeste: la mecánica es la historia).'],
  ['investigación 08 (narrativa)']),
'handwriting-recognition': ([
  '$P (Vatavu, Anthony y Wobbrock, 2012): compara nubes de puntos sin importar cantidad, orden ni sentido de trazos; código en JavaScript con licencia BSD. Útil como segunda opinión para aceptar una forma bien hecha en otro orden, pero no sirve para enseñar el orden de trazos, porque lo ignora (consultada).',
  '$Q es una versión más rápida para celulares; $P+ mejora la precisión (consultada).'],
  ['depts.washington.edu/acelab/proj/dollar/pdollar.html (consultada)']),
'game-performance': ([
  'Spine: las claves de deformación guardan cada vértice por clave (40 claves × 100 vértices × 4 huesos = 16.000 posiciones): preferí huesos (consultada).'],
  ['Esoteric Software, «Mesh weight workflows» (consultada)']),
'game-debugging': ([
  'Para errores de animación, registrá el nombre del clip y el fotograma junto a cada evento; un evento de fin que nunca llega suele ser un bucle infinito (en Phaser, un clip con repeat −1 no emite ANIMATION_COMPLETE).'],
  ['phaser.io/oss/docs/phaser/concepts/animations (consultada)']),
}
