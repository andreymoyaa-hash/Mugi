# Animación 2D y ciclos de caminata (P0)

Resumen práctico para este proyecto. Fuentes al final; las marcadas con «consultada» las leí esta
noche, las demás son referencias clásicas que conozco y que conviene tener a mano.

## 1. Los 12 principios aplicados a sprites chibi

| Principio | En un personaje de 2 cabezas de alto (Mugi, Sumi) |
| --- | --- |
| Squash & stretch | En la bajada del paso (down) se aplasta 2–4 % en vertical y se ensancha lo mismo. Nunca cambiar el ancho de la cabeza: el volumen debe conservarse en el cuerpo, no en la cara. |
| Anticipación | Antes de arrancar a caminar: 1–2 fotogramas de peso hacia atrás. Antes de un ataque: 2–4 fotogramas. |
| Staging / silueta | Cada pose clave debe leerse en negro sólido. Si las dos patas se funden en una mancha en contact, la pose no se entiende. |
| Pose a pose vs directo | Caminatas: pose a pose (contact → passing → contact). Pelo, cola, haori: directo encima, como capa secundaria. |
| Follow-through / overlap | Cola, orejas y haori llegan 1–2 fotogramas tarde respecto de la cadera. En 12 fotogramas, un retraso de 1 es suficiente; 3 ya parece goma. |
| Slow in / slow out | En pixel art casi no hay intermedios: el spacing se controla con cuánto se mueve cada parte entre fotogramas, no con curvas. |
| Arcos | La cabeza dibuja una onda (dos subidas por ciclo). La mano libre dibuja un arco, no una línea. |
| Acción secundaria | Libro y puntero de Sumi: se mueven menos que un brazo libre porque tienen peso y propósito. |
| Timing | Ver tabla de la sección 3. |
| Exageración | En chibi se exagera la bajada del cuerpo (bob), no la zancada (las piernas son cortas). |
| Dibujo sólido | Las patas son cilindros: su grosor no cambia entre fotogramas aunque giren. |
| Appeal | La cara no se deforma en la caminata. Parpadeo ocasional en idle, no en el ciclo. |

## 2. Anatomía del paso

Un ciclo = 2 pasos (izquierdo y derecho). Cada paso tiene cuatro poses clave (Richard Williams):

1. **Contact**: talón delantero toca el suelo, pierna trasera en la punta del pie. Piernas en «V»
   máxima. Cadera a altura media.
2. **Down** (recepción): la pierna delantera absorbe el peso, rodilla flexionada. **Punto más bajo
   del cuerpo.** El pie delantero queda plano.
3. **Passing**: la pierna de apoyo está recta bajo la cadera; la otra pasa por delante, levantada.
   Las rodillas se cruzan. En perfil las dos patas casi se superponen.
4. **Up** (empuje): la pierna de apoyo empuja con la punta (toe off). **Punto más alto.**
   Luego viene el contact del otro pie.

Biomecánica real (para no inventar): cada pie está ~60 % del ciclo en apoyo y ~40 % en el aire;
hay **dos fases de doble apoyo** de ~10 % cada una alrededor de los contact. La pelvis rota y se
inclina; los hombros rotan al revés (contrarrotación); el brazo opuesto a la pierna adelantada va
adelante. Caminar es una «caída controlada»: el cuerpo se adelanta y un pie lo ataja.

**Reglas que delatan un error:**
- La pierna que está adelante en el contact de la primera mitad **debe** estar atrás en el
  contact de la segunda mitad. Si la misma pata queda adelante en ambos contact, el personaje
  «da dos pasos con la misma pata» (es el síntoma reportado en Sumi 07–12).
- El pie de apoyo no se mueve respecto del suelo mientras sostiene peso. En un ciclo en el sitio,
  se desliza hacia atrás a velocidad **constante** y el juego mueve al personaje a esa misma
  velocidad hacia delante. Cualquier diferencia es patinaje (foot sliding).
- La altura del cuerpo es mínima en down y máxima en up: **dos ondas por ciclo**, no una.
- Brazo y pierna del mismo lado nunca van adelante al mismo tiempo (salvo un efecto cómico).

## 3. Cuántos fotogramas

A 24 fps (cine), un paso natural dura 12 fotogramas (2 pasos/s); a 12 fps de sprite, 6.

| Fotogramas por ciclo | Poses | Uso |
| --- | --- | --- |
| 4 | contact, passing, contact, passing | Retro, NPC lejano. Sin down/up: se ve rígido. |
| 6 | contact, passing, up × 2 | Sprites pequeños (16–32 px). |
| 8 | contact, down, passing, up × 2 | **Estándar de pixel art** (32–64 px). |
| 12 | contact, down, mid, passing, up, mid × 2 | Personajes grandes (128–352 px) como Mugi y Sumi. |
| 16 | + intermedios de swing | Personajes muy grandes o caminata lenta. |
| 24 | ciclo completo a 24 fps | Cine/rotoscopia; en juego suele sobrar. |

Regla de pixel art: si el sprite mide H px, el número útil de fotogramas crece con H. Para 300 px
de alto y estilo pintado, 12 fotogramas a 12–15 fps es el punto razonable. Más fotogramas no
arreglan un ciclo mal planteado: lo hacen más caro de corregir.

**Tiempos variables**: en sprites conviene sostener más el down y el passing (por ejemplo
100 ms) que los intermedios (70 ms). Phaser, PixiJS y Godot permiten duración por fotograma.

## 4. Zancada, duración y velocidad (la fórmula que evita el patinaje)

Sea `N` fotogramas por ciclo, `f` fps de la animación y `L` la longitud de paso en píxeles
(distancia que avanza el cuerpo en un paso = recorrido del pie de apoyo durante su apoyo, medido en
el sprite en el sitio).

- Duración del ciclo: `T = N / f` segundos.
- Velocidad en el mundo: `v = 2L / T = 2 L f / N` px/s.
- Desplazamiento por fotograma del pie de apoyo en el sprite: `2L / N` px.

Ejemplo: Mugi con N = 12, f = 12 fps y L = 40 px → v = 80 px/s. Si el juego lo mueve a 100 px/s,
el pie patina 20 px/s hacia delante (se ve que «resbala sobre hielo»).

**Dos personajes que caminan juntos a la misma velocidad** (Mugi y Sumi):
`v` es común, pero cada uno tiene su `L`. La cadencia (pasos por segundo) debe ser `v / L`.
El de piernas más cortas da **más pasos por segundo**, no pasos más largos.

- Opción A: mismo N, distinto fps: `f_sumi = f_mugi · L_mugi / L_sumi`.
- Opción B: mismo fps, distinto N: `N_sumi = N_mugi · L_sumi / L_mugi` (redondear).
- Opción C (la más robusta en motor): avanzar la animación por **distancia recorrida**, no por
  tiempo: `fase += Δx / (2L)`. Así nunca patina, aunque el personaje acelere o frene.

Para que no marchen «como soldados», sus ciclos no deben coincidir en fase. Un desfase de 1/4 de
ciclo o cadencias distintas ya lo evita.

## 5. Piernas cortas y cuerpo robusto (chibi)

- Zancada corta (L ≈ 0,6–0,9 veces el largo de la pierna), más rebote vertical y más balanceo
  lateral del cuerpo (en perfil: ligera inclinación del torso hacia la pierna de apoyo).
- En perfil, las patas cortas casi siempre se tocan en passing: dibujar la pierna lejana **un tono
  más oscura** y un poco más corta. Eso es lo que permite leer cuál pierna va adelante.
- Un cuerpo pesado (Sumi) baja más en down y tarda más en subir. Un cuerpo ligero (Mugi) sube
  rápido y rebota.
- Con las manos ocupadas (libro y puntero) los brazos casi no se balancean: el balanceo pasa al
  torso y a los hombros, y el objeto reacciona con 1 fotograma de retraso.

## 6. Transiciones

- Idle → caminata: 2–3 fotogramas de transición (el peso pasa a una pierna) y entrar al ciclo en
  el fotograma cuyo contact coincide con la pierna que se adelantó.
- Caminata → carrera: aumentar velocidad; el doble apoyo desaparece (fase de vuelo). Cambiar de
  ciclo en el passing, que es la pose más parecida entre ambos.
- Frenado: un paso más corto + una pose de recuperación. Cambio de dirección: girar en passing.
- En código: máquina de estados con transiciones permitidas solo en fotogramas marcados
  (`syncFrames: [0, 6]`), y avance de fase por distancia.

## 7. Errores frecuentes y cómo se detectan

| Error | Señal medible | Herramienta |
| --- | --- | --- |
| Misma pata dos veces seguidas | El pie más oscuro queda adelante en los dos contact | `analysis.legAlternation` |
| Cabeza que cambia de tamaño | Ancho del bloque más largo en la franja de la cabeza varía > 2 % | `analysis.headScale` |
| Salto en el enlace último→primero | Diferencia entre último y primero > 2 veces la mediana de diferencias consecutivas | `analysis.loopSeam` |
| Pies que atraviesan el suelo o flotan | La fila más baja del pie de apoyo cambia de y | `analysis.groundContact` |
| Patinaje | El pie de apoyo no se mueve a velocidad constante, o no coincide con la velocidad del juego | `analysis.footSlide` |
| Brazos de espagueti / grosor variable | El ancho de las extremidades varía entre fotogramas | revisión visual con onion skin |
| Accesorio que cambia de mano | La posición del objeto salta de lado del cuerpo | revisión visual; superposición |
| Movimiento de marioneta | Todo el cuerpo se traslada en bloque sin bob ni overlap | curva de bob plana |

Una animación puede pasar todas las mediciones y verse mal. Las mediciones sirven para encontrar
errores; la aprobación final es mirar el ciclo en movimiento a velocidad real y a 0,25×.

## 8. Rigging, mallas y animación híbrida (cuándo sí y cuándo no)

- **Fotograma a fotograma**: mejor calidad para pixel art y personajes pequeños. Caro de corregir.
- **Esqueleto / cut-out (Spine, DragonBones, Godot Skeleton2D)**: barato de variar, pero en pixel
  art rota píxeles y se ve borroso. Requiere partes dibujadas por separado con zonas ocultas
  completas (la parte del brazo que queda tapada por el cuerpo también tiene que existir).
- **Mallas** (deformación): útiles en cola, ropa y respiración. Evitarlas en caras.
- **Híbrido** (lo recomendado para Sumi): piernas, torso y cabeza dibujados por fotograma; cola,
  haori y orejas como capas secundarias con retraso programado o dibujado.
- **IK** en 2D: dos huesos (muslo y pierna) resuelven la rodilla desde la cadera y el pie. Útil para
  generar referencias y maquetas, no para el arte final de pixel art.
- Pivotes: cadera para piernas, hombro para brazos, base de la cola, base de las orejas. Un pivote
  mal puesto produce «articulaciones desconectadas».

## Fuentes

- Wikipedia, «Walk cycle» (consultada): cuatro poses clave e intermedios.
- Monmouth University Animation, «Movement: Walk Cycle» (consultada): poses en los fotogramas 1,
  4, 7, 10, 13 de un ciclo de 24 y tabla de duraciones (8 a 64 fotogramas). Ojo: en esa tabla los
  «pasos por segundo» tienen errores; los fotogramas por paso sí son correctos.
- ACM SIGGRAPH HyperGraph, «Learning to Walk» (consultada): 1/3 a 2/3 s por paso, 8–16
  fotogramas por paso a 24 fps, variar la cadencia entre personajes para que no marchen igual.
- Richard Williams, *The Animator's Survival Kit* (referencia clásica, no consultada en línea).
- Frank Thomas y Ollie Johnston, *The Illusion of Life* (los 12 principios).
- Eadweard Muybridge, *The Human Figure in Motion* (fotografías de la marcha).
- Pedro Medeiros (Saint11), tutoriales de animación de pixel art en Patreon: la página de 80.lv
  que los resume no trae el texto (consultada, sin contenido útil).
