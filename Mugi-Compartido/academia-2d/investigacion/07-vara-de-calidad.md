# La vara de calidad: Celeste, Cuphead y Octopath Traveler

Andy quiere que Mugi esté a ese nivel. Este documento traduce «ese nivel» a criterios que se pueden
revisar, sin copiar personajes, sprites, escenas ni música de esos juegos.

## Qué hace funcionar a cada uno

### Celeste (pixel art pequeño, control perfecto)
- **El control es la historia.** Su compositora lo dice así: el desafío y el juego *son* la historia
  (Game Developer, «Road to the IGF», consultada). La escalada es la lucha de Madeline.
- **Tolerancias invisibles**: coyote time, jump buffering, media gravedad en el ápice, corrección de
  esquinas, ventana amplia para el salto en pared (Maddy Thorson, consultada).
- **Lectura instantánea del estado**: un rasgo del personaje cambia de color para decir si puede usar
  su habilidad. El jugador nunca lee un número para saberlo.
- **Feedback físico**: polvo al aterrizar y al saltar, squash breve, temblor de pantalla corto y con
  opción para apagarlo. Modo de asistencia para que nadie se quede afuera.
- Arte de píxel hecho en Aseprite; arte de alta resolución aparte para retratos y escenas.

### Cuphead (animación a mano, 24 fps sobre juego a 60 fps)
- **La animación corre a 24 fps y el juego a 60** (Game Developer, consultada): el control responde
  de inmediato y el dibujo conserva el ritmo de dibujo animado. El desplazamiento va a 60 y el ciclo
  dibujado a 24 encima.
- **Bucles a propósito**, como en los dibujos de los años 30.
- **Volúmenes constantes** a pesar del squash extremo: el personaje se estira, pero no cambia de tamaño
  ni de diseño. Cada ataque enemigo tiene una anticipación muy legible.
- Fondos pintados y personajes con contorno: separación total entre lo jugable y lo decorativo.

### Octopath Traveler (HD-2D)
- **Sprites de píxel sobre escenarios 3D con luz moderna** (Unreal Engine, consultada): el equipo quería
  que el píxel no se viera «viejo», sino nuevo, combinándolo con escenarios 3D.
- **Luz que acompaña a los efectos**: los efectos de combate no alcanzaban; sumarles una luz puntual que
  proyecta sombras de los personajes sobre el escenario los hizo funcionar (consultada).
- Profundidad de campo, bloom y partículas de ambiente (polvo, hojas) dan escala sin redibujar a los
  personajes. Los sprites quedan nítidos y el entorno hace el trabajo de atmósfera.
- El sistema «no debe estorbar el placer del viaje» (director, consultada).

## Criterios medibles para Mugi

| Área | Mínimo aceptable | Nivel objetivo (Celeste / Cuphead / Octopath) | Cómo se revisa |
| --- | --- | --- | --- |
| Caminata | Analizador sin ✗ | Además: pierna lejana diferenciada, cabeza y cola con 1 fotograma de retraso, peso distinto entre Mugi y Sumi | `analizar-carpeta.cjs` + revisión a 1× y 0,25× |
| Consistencia del personaje | Cabeza ±2 % | Cabeza ±1 %, contorno de grosor constante, accesorios siempre en su mano | Studio: superposición y análisis |
| Ritmo de animación | Duración por fotograma definida | Animación a 12–24 fps sobre juego a 60 fps (como Cuphead); poses clave sostenidas | Paso a paso en el Studio |
| Control | Paso fijo, salto igual a cualquier fps | Coyote 0,10 s, buffer 0,10 s, salto variable, corrección de esquinas | `experimentos/plataformas/prueba.cjs` |
| Feedback de acción | Un efecto por evento | Hitstop 40–100 ms, polvo al aterrizar, temblor con trauma² y opción de apagarlo | `experimentos/game-feel/` |
| Lectura del estado | Barra de vida visible | El estado de la tinta se ve en Mugi (por ejemplo, el pincel cambia de color), sin números | Captura sin HUD |
| Telegrafía enemiga | Aviso antes de cada ataque | 0,5–1 s de anticipación con silueta clara | Captura de la anticipación |
| Escenarios | Suelo legible | Capas con luz ambiental, partículas de ambiente, personajes nítidos sobre fondo más suave | Captura con personajes |
| Pixel art | Escala entera, sin suavizado | Paleta limitada por personaje, 0 % semitransparencias en sprites | Studio: paleta y semitransparencias |
| Accesibilidad | Movimiento reducido | Modo de asistencia (más tiempo, menos daño) sin castigo | Lista de opciones |
| Narrativa | Diálogos cortos | La mecánica cuenta la historia: escribir devuelve la tinta y el color al mundo | Revisión de guion (ver 08) |

## Lo que se puede lograr sin el arte real, dicho con honestidad

- **Sí, ahora:** control al nivel de Celeste (física con tolerancias, probada), game feel (hitstop,
  temblor, polvo), reglas de animación y su control automático, dirección de luz y capas para los
  escenarios, estructura narrativa y guion.
- **Solo con arte nuevo:** la calidad visual de los personajes. Ningún código convierte una maqueta en
  un sprite al nivel de Celeste o un dibujo al nivel de Cuphead. Eso lo dan un artista o un generador de
  imágenes bien dirigido, con las guías de esta carpeta y revisión con el analizador.
- **Riesgo real:** el arte generado por IA tiende a variar entre fotogramas (medido: ±2,7 % en la
  cabeza de Mugi). Para llegar a esta vara, cada pose generada tiene que pasar el analizador y luego
  limpiarse a mano o con herramientas.

## Fuentes
- Game Developer, «Road to the IGF: Matt Makes Games' Celeste» (consultada).
- Maddy Thorson, «Celeste & Forgiveness» (consultada).
- Game Developer, «Animating Cuphead: the verve of the 1930s with the tech of now» (consultada).
- Unreal Engine, «Octopath Traveler's HD-2D art style and story make for a JRPG dream come true» (consultada).
- Wikipedia, «HD-2D» (resultado de búsqueda; referencia).
