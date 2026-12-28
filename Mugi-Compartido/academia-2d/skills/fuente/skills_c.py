# Fuente de las skills (parte C: vara de calidad, narrativa y trabajo en equipo con otras IA).
S = {}

S['quality-bar'] = dict(
desc='Revisar si una animación, escena o mecánica de Mugi llega a la vara de Celeste, Cuphead y Octopath Traveler con criterios medibles, sin copiar nada de esos juegos.',
cuando='Antes de dar por terminado cualquier arte, animación, escena o mecánica, o cuando Andy pregunta si algo «está al nivel».',
pasos=['Abrí la tabla de criterios de `academia-2d/investigacion/07-vara-de-calidad.md`.', 'Para cada área tocada, marcá mínimo, objetivo o no cumple, con la prueba que lo demuestra (analizador, prueba automática, captura).', 'Separá lo que depende del código (control, game feel, efectos) de lo que depende del arte (calidad del personaje).', 'Si no cumple por falta de arte, decilo así y prepará el pedido de arte con la guía correspondiente.', 'Nunca subas la nota escondiendo un problema con efectos, cámara o desenfoque.'],
errores=['Decir «nivel Celeste» sin una prueba', 'Copiar un rasgo reconocible de esos juegos', 'Medir el código y presentar el resultado como calidad del arte'],
criterios=['Cada criterio tiene su evidencia', 'Lo no verificado queda escrito como no verificado'],
ejemplo='Control: nivel objetivo (coyote, buffer y salto variable probados). Personajes: no cumple todavía, porque son maquetas.',
herr=['investigacion/07-vara-de-calidad.md', 'Animation Studio', 'experimentos/plataformas y game-feel'],
fuentes=['Game Developer, Road to the IGF: Celeste (consultada)', 'Game Developer, Animating Cuphead (consultada)', 'Unreal Engine, Octopath HD-2D (consultada)', 'Maddy Thorson, Celeste & Forgiveness (consultada)'],
codigo='—', valid='Tabla completa con evidencia por criterio.', limites='Los juegos no se vieron en movimiento esta noche; el análisis sale de entrevistas y conocimiento general.')

S['game-narrative'] = dict(
desc='Escribir y estructurar la historia de Mugi Aprende Japonés con Andy: canon, arcos de personaje, capítulos por estación con kishōtenketsu y aprendizaje integrado a la trama.',
cuando='Al planear capítulos, personajes, villanos o escenas, o cuando Andy pide ideas de historia.',
pasos=['Leé `academia-2d/narrativa/CANON.md`: no contradigas lo establecido sin preguntarle a Andy.', 'Cada capítulo es una estación y un grupo de kana; estructura kishōtenketsu (presentar, desarrollar, girar, cerrar).', 'La mecánica cuenta la historia: escribir devuelve tinta y color; el kana tiene un papel en la escena.', 'Arco de cada personaje: deseo, necesidad, defecto; anotá en qué capítulo cambia.', 'Proponé 2–3 opciones cuando la decisión es de Andy (el tono, el villano, el final) y dejá que él elija.', 'Registrá cada decisión de Andy en CANON.md con la fecha.'],
errores=['Tutoriales disfrazados de diálogo', 'Villano sin motivo', 'Inventar canon y presentarlo como decidido', 'Historias que no tocan la mecánica'],
criterios=['Cada capítulo enseña algo que la trama necesita', 'Cada personaje cambia en algo a lo largo del juego', 'Andy aprobó cada pieza del canon'],
ejemplo='Asagao: ki = llegan con el álbum; shō = la salida no está; ten = la foto perdió tinta y la puerta desapareció por eso; ketsu = escriben あ y la foto se vuelve puerta.',
herr=['narrativa/CANON.md', 'narrativa/GUIA-HISTORIA.md', 'investigacion/08-narrativa.md'],
fuentes=['Wikipedia, Kishōtenketsu (consultada)', 'Game Developer, Road to the IGF: Celeste (consultada)', 'Storyboard de la estación Asagao (mugi-demo)'],
codigo='—', valid='Revisión con Andy; prueba de lectura en voz alta de los diálogos.', limites='La historia es de Andy: esta skill propone y ordena, no decide.')

S['dialogue-writing'] = dict(
desc='Escribir diálogos de juego en español con voseo para Mugi y Sumi: cortos, con voz propia por personaje y con japonés bien presentado.',
cuando='Al escribir o revisar cualquier línea de diálogo, consigna o texto de escena.',
pasos=['Una idea por globo; máximo 2 líneas de unos 40 caracteres.', 'Voz de Mugi: impulsivo, curioso, frases cortas, exclamaciones. Voz de Sumi: paciente, maestra, explica con imágenes concretas. (Propuesta: confirmar con Andy.)', 'Japonés en kana con la lectura y el significado cerca, nunca en una imagen.', 'Consignas de ejercicio sin pistas que regalen la respuesta (como en el combate actual: solo el sonido).', 'Errores del jugador: Sumi da una pista concreta, nunca un reproche.', 'Leé los diálogos en voz alta: si suena a manual, reescribí.'],
errores=['Párrafos largos', 'Todos los personajes hablan igual', 'Mezclar tú y vos'],
criterios=['Se lee en menos de 3 s por globo', 'Cada personaje se reconoce sin el nombre'],
ejemplo='Storyboard: «¿Eh? ¿Dónde está la salida?» (Mugi) · «Mirá el álbum. La foto de esta puerta está descolorida.» (Sumi).',
herr=['narrativa/GUIA-HISTORIA.md'],
fuentes=['Game Accessibility Guidelines: lenguaje simple y texto al ritmo del jugador (consultada)', 'Storyboard de la estación Asagao'],
codigo='—', valid='Lectura en voz alta y revisión de Andy.', limites='Las voces de los personajes son una propuesta hasta que Andy las apruebe.')

S['ai-team-handoff'] = dict(
desc='Pasar trabajo entre Claude, ChatGPT y Gemini sin perder contexto: carpeta de relevo, prompts listos, skills en formato portátil y reglas para que cada IA deje su trabajo guardado.',
cuando='Cuando se acaban los tokens de una IA, cuando Andy quiere que otra IA siga una tarea, o al recibir trabajo hecho por otra IA.',
pasos=['Usá `academia-2d/relevo/`: README, PROMPT-MAESTRO y la carpeta `prompts/`.', 'Pegá el prompt maestro como instrucciones del Gem o GPT personalizado y subí `relevo/skills/TODAS-LAS-SKILLS.md` como conocimiento.', 'Cada sesión empieza leyendo PROGRESO.md y PENDIENTES.md y termina actualizándolos.', 'Lo que haga otra IA (texto, imágenes) entra al repositorio por Andy o por Claude, con su origen anotado.', 'El trabajo de otra IA se revisa igual que el propio: analizador para animaciones, CANON para historia.'],
errores=['Pedirle a otra IA que «siga» sin darle el estado actual', 'Aceptar imágenes generadas sin pasar el analizador', 'Perder decisiones de Andy porque quedaron en un chat'],
criterios=['Cualquier IA puede retomar con solo la carpeta de relevo y el repositorio', 'Cada decisión queda escrita en el repositorio'],
ejemplo='Gemini genera la pose 07 de Sumi con el prompt de la guía; Andy la sube a `entrada/sumi/`; Claude corre el analizador y actualiza PENDIENTES.md.',
herr=['academia-2d/relevo/', 'academia-2d/relevo/herramientas/analizar_ciclo.py (versión en Python para ChatGPT o Gemini)'],
fuentes=['Experiencia de esta sesión'],
codigo='—', valid='Una IA sin contexto previo puede contestar «¿qué sigue?» con solo leer el relevo.', limites='ChatGPT y Gemini no pueden hacer push al repositorio por sí solos: Andy sube sus resultados.')

S['game-design-loops'] = dict(
desc='Diseñar bucles, niveles, progresión, dificultad y retención sana para Mugi Aprende Japonés: enseñar cada mecánica sin texto y recompensar el dominio, no el volumen.',
cuando='Al diseñar una estación, una mecánica, un jefe, el álbum o cualquier sistema de progreso o recompensa.',
pasos=['Escribí los tres bucles que toca: central (segundos), capítulo (minutos), meta (días). Cada uno cierra con una recompensa visible.', 'Enseñá cada mecánica como World 1-1: sola y sin peligro → combinada con algo conocido → puesta a prueba → con un giro.', 'Revisá competencia y autonomía (autodeterminación): ¿el jugador entiende por qué falló? ¿elige algo?', 'Dificultad: ajustes que el jugador elige (exigencia del trazo, pistas, velocidad) antes que una dificultad que cambia a escondidas.', 'Retención: sin rachas diarias punitivas, sin ligas, sin premiar repetición fácil. Premiar el color recuperado.', 'Probá con la skill production-playtesting antes de agrandar el sistema.'],
errores=['Tutorial de texto antes de jugar', 'Recompensas por cantidad que invitan a hacer trampa', 'Castigo por no entrar un día', 'Subir la dificultad sin decirle al jugador'],
criterios=['Cada mecánica tiene su escena de introducción sin peligro', 'Cada bucle cierra con algo visible', 'Ningún sistema premia el volumen sobre el dominio'],
ejemplo='Asagao: caminar → saltar el banco (sin peligro) → saltar maletas y hueco (prueba) → la puerta desaparece (giro) → escribir あ la devuelve.',
herr=['investigacion/09-diseno-de-juego.md', 'experimentos/plataformas'],
fuentes=['Wikipedia, World 1-1 (consultada)', 'Ryan, Rigby y Przybylski (2006), Motivation and Emotion (consultada)', 'Engadget sobre Jenova Chen y flOw (consultada)', 'arXiv 2203.16175 (consultada)', 'Game Accessibility Guidelines (consultada)'],
codigo='—', valid='Ficha del capítulo con los tres bucles y la escalera de introducción; prueba con jugadores.', limites='Diseño en papel hasta que se pruebe con personas.')

S['learning-design'] = dict(
desc='Aplicar didáctica con evidencia al juego: recuperación activa, espaciado, carga cognitiva, andamiaje decreciente y feedback que explica, para que jugar a Mugi enseñe de verdad.',
cuando='Al diseñar una lección, un combate, una pista, un repaso o la interfaz de escritura.',
pasos=['Un kana nuevo por escena; el resto de la pantalla quieta mientras se escribe (carga cognitiva).', 'Primero ejemplo resuelto (lección animada de Sumi), después práctica guiada, después de memoria en combate.', 'Ayuda decreciente: guía animada → números de trazo → solo el sonido (reversión por pericia).', 'Explicación pegada a lo que explica (números sobre el trazo), sin repetir la misma frase en voz y texto.', 'Feedback que dice qué corregir («tiene 3 trazos y dibujaste 2»), nunca solo «mal».', 'Repaso espaciado con FSRS: el monstruo trae el kana de menor probabilidad de recuerdo.', 'Intercalar parecidos (あ/お) solo cuando cada uno se domina.'],
errores=['El aprendizaje como interrupción del juego', 'Mucho texto mientras el jugador escribe', 'Ayuda que nunca se retira', 'Castigar el error'],
criterios=['Cada kana pasa por ejemplo → guiado → de memoria', 'Cada error del jugador recibe una pista concreta', 'El repaso usa la memoria del jugador, no un orden fijo'],
ejemplo='Combate de あ: después de dos fallos, Sumi muestra solo el trazo que falla, animado, y desaparece.',
herr=['investigacion/10-didactica.md', 'investigacion/06-aprendizaje-japones.md'],
fuentes=['PMC 7940870, revisión sobre carga cognitiva (consultada)', 'Roediger y Karpicke (2006)', 'Cepeda et al. (2006)', 'open-spaced-repetition/FSRS (consultada)'],
codigo='—', valid='Prueba con jugadores: ¿recuerdan el kana al día siguiente sin ayuda?', limites='La eficacia real solo se sabe midiendo a jugadores reales.')

S['production-playtesting'] = dict(
desc='Planificar la producción de Mugi como equipo pequeño (Andy y tres IA) y probar con jugadores en cada etapa: rebanada vertical, pruebas uno a uno, encuestas y métricas.',
cuando='Al decidir qué hacer primero, al terminar una estación o una mecánica, o antes de agrandar un sistema.',
pasos=['Elegí la rebanada vertical: una estación completa al nivel final (Asagao).', 'Escribí qué querés aprender de la prueba (¿se entiende? ¿es divertido? ¿se aprende?).', 'Probá con 3–5 personas en el teléfono, en voz alta, sin ayudarlas.', 'Anotá dónde dudan, qué kana fallan, qué no entendieron. Guardá sus trazos para calibrar el reconocedor.', 'Arreglá lo que más se repite y volvé a probar. Registrá todo en PROGRESO.md.'],
errores=['Producir todas las estaciones antes de probar una', 'Ayudar al jugador durante la prueba', 'Preguntar «¿te gustó?» en vez de observar'],
criterios=['Cada etapa tiene su prueba con personas', 'Cada cambio grande sale de algo observado'],
ejemplo='Prueba 1 de Asagao: 4 personas; 3 no entendieron que la foto era la puerta → agregar un brillo en la foto antes de que Sumi hable.',
herr=['investigacion/11-produccion-y-pruebas.md', 'Botón «Copiar mis trazos» de la app'],
fuentes=['Games User Research, Five essential playtests (consultada)'],
codigo='—', valid='Notas de cada prueba en el repositorio.', limites='Las pruebas con personas las organiza Andy; Claude prepara el guion y analiza las notas.')

S['game-accessibility'] = dict(
desc='Revisar y diseñar la accesibilidad de Mugi con las pautas básicas de Game Accessibility Guidelines, más lo propio de un juego de escritura (zurdos, motricidad fina, daltonismo, movimiento).',
cuando='Al crear o cambiar una pantalla, un control, un efecto visual, un sonido con información o un texto.',
pasos=['Abrí la tabla de `investigacion/12-accesibilidad.md` y marcá cada pauta que toca el cambio.', 'Ninguna información solo por color ni solo por sonido: agregá forma, texto o ícono.', 'Botones táctiles grandes y separados; nada de combinaciones de botones.', 'Texto al ritmo del jugador; sin tiempo límite obligatorio.', 'Respetá `prefers-reduced-motion`: sin temblor ni destellos cuando está activo.', 'Opción para zurdos en la interfaz de escritura.', 'Guardá los ajustes y explicalos en pantalla.'],
errores=['Feedback del trazo solo en rojo y verde', 'Destellos sin opción para apagarlos', 'Sonido del kana sin versión visible'],
criterios=['Cada pauta básica tiene estado (visto, a revisar, pendiente)', 'El juego se puede jugar sin sonido y sin distinguir colores'],
ejemplo='Trazo que falta: borde punteado y número, además del color.',
herr=['investigacion/12-accesibilidad.md', 'experimentos/game-feel (opción de reducir movimiento)'],
fuentes=['Game Accessibility Guidelines, pautas básicas (consultada)', 'Xbox Accessibility Guidelines'],
codigo='—', valid='Revisión con la tabla y prueba con jugadores que usen lector de pantalla, zurdos y daltónicos.', limites='Sin navegador real esta noche: el estado «visto» sale del código, no de una prueba de uso.')

S['game-audio'] = dict(
desc='Planificar y conseguir sonido y música para Mugi con licencias seguras (CC0, CC BY), feedback sonoro sin castigo y tres canales de volumen.',
cuando='Al agregar cualquier sonido, música o voz, o al revisar el game feel de una acción.',
pasos=['Buscá el momento en la tabla de `investigacion/13-sonido.md`.', 'Conseguí el sonido en Kenney (CC0), Freesound (solo CC0 o CC BY si el juego se vende) o generalo con jsfxr.', 'Anotalo en `referencias/LICENCIAS.md` antes de usarlo.', 'Normalizá el volumen, exportá a OGG u Opus y variá un poco el tono de los sonidos repetidos.', 'Sincronizá los pasos con el fotograma de contacto del pie.', 'Comprobá que ninguna información importante quede solo en el sonido.'],
errores=['Usar sonidos CC BY-NC en un juego que se vende', 'Buzzer de error que castiga', 'Pasos desincronizados con la animación'],
criterios=['Cada sonido tiene su licencia registrada', 'Efectos, voz y música tienen volumen propio'],
ejemplo='Kana completo: acorde corto de Kenney (CC0) + voz grabada del kana, registrados en LICENCIAS.md.',
herr=['investigacion/13-sonido.md', 'referencias/LICENCIAS.md', 'Audacity', 'jsfxr'],
fuentes=['kenney.nl/support (consultada)', 'freesound.org/help/faq (consultada)'],
codigo='—', valid='Escucha en el teléfono con y sin auriculares; revisión del registro de licencias.', limites='La voz japonesa necesita una persona nativa o una revisión por alguien que hable japonés.')
