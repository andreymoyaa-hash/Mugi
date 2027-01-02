# Caminata, peso y emociones aplicadas a los assets reales (2 ene 2027)

Continúa `01-animacion-y-caminata.md` (teoría) y `evaluaciones/sumi-real-12-v01/` (examen del 28 dic).
Esta vez medí los dibujos de la carpeta **12_Pruebas** de tu Drive (copiada el 2 ene a las 03:04 CR).
Lo marcado «medido» salió de un script; lo marcado «visto» es mi lectura de la imagen fija.

## 1. Lo que encontré en 12_Pruebas

| Material | Qué es | Resultado |
| --- | --- | --- |
| `entregas/Gemini-Continuidad-v07/Revision09/05` | Mugi sin pincel caminando, 8 cuadros de 384×384 | **Medido:** los cuadros 5–8 son casi copias de 1–4 (diferencia 16–36 contra 56–120 entre poses distintas). Es **un solo paso dibujado dos veces**: la misma pata adelante en los dos contactos. |
| `Revision09/04` | Mugi con pincel, 7 recortes + 8 originales | Misma estructura que 05 (no la medí entera). |
| `entregas/Nueva Caminata/07-P1, P2, P3` | Sumi caminando, hojas 2×2 | **Medido:** P1 y P2 son la misma hoja (diferencia media 1,8 de 255). Hay 8 poses distintas, no 12. P3 viene dibujada **6 % más grande** que P1: hay que igualar la escala por hoja antes de animar. **Medido:** el pie delantero llega a su punto más adelantado una sola vez por vuelta (cuadros 1 y 7 a 307 px, el resto 266–301): las 8 poses son **un solo paso**, igual que Mugi sin pincel. **Visto:** esta caminata no trae puntero ni libro. |
| `Asagao-v12-Gemini/01-Mugi-reacciones` | 10 hojas de reacciones de Mugi + maestro | Buenas para emociones: concentración, sorpresa, celebración. |
| `Asagao-v12-Gemini/02-Sumi-reacciones` | Sumi con cartel y con álbum | Sumi sostiene el cartel con la izquierda: es un accesorio de escena, no contradice el canon del puntero. |
| `storyboards-canon/v2` | Storyboards v2 (55 escenas), discrepancias y fichas de yokai | Los leí enteros. Son la base de los storyboards de Osaka. |

El analizador del repo (`herramientas/cli/analizar-carpeta.cjs`) también dice que Sumi nueva repite pata (cuadros 1 y 6),
y la medida del pie delantero lo confirma. En la demo dejé un editor de orden con la propuesta «8 cuadros normales + los
mismos 8 con el tono de piernas cambiado» (16 en total), para que lo juzgues en movimiento.

## 2. Por qué se ve «cojo» un ciclo de un solo paso

Un ciclo tiene **dos pasos**. Si se repite el mismo paso, la pierna cercana siempre adelanta y la lejana siempre
queda atrás: el cerebro lo lee como cojera o como patinar sobre un pie. Tres salidas, de la más barata a la mejor:

1. **Intercambio de tono (barato, lo probé en la demo):** en la segunda mitad, oscurecer la pierna que va adelante
   y aclarar la de atrás. En chibi con patas cortas casi no se nota que la forma es la misma. Lo usaron muchos juegos
   de 16 bits para ahorrar cuadros. Sirve como parche, no como arte final.
2. **Pedir solo la segunda mitad:** mandarle a Gemini los cuadros 1–4 y pedir los mismos cuatro con la **otra pierna**
   adelante, misma cámara y escala (prompt en `academia-2d/prompts/gemini/04-caminata-segunda-mitad.md`).
3. **Dibujar 8 cuadros desde cero con la regla de dos contactos** (`prompts/gemini/03-caminata-8-cuadros.md`). Es lo que hace un estudio.

## 3. Reglas de peso que ahora puedo comprobar

- **Dos subidas por ciclo** (una por paso). Medido en Sumi nueva: ✓.
- **Onda triangular, no senoidal**: el cuerpo cae rápido en la recepción y sube más lento (Slynyrd, Pixelblog 50).
  En la demo el rebote procedural usa esa curva.
- **El pie de apoyo no se mueve respecto del suelo.** Velocidad = retroceso del pie por cuadro × fps. Como los
  pies de Sumi se superponen, la demo mueve a cada personaje por **fase según distancia** (ver `laboratorio-v03/js/motor.js`).
- **Cola y haori llegan 1 cuadro tarde** (follow-through). Con sprites planos se simula con una oscilación de la
  capa de la cola desfasada 1 cuadro; con un solo PNG no se puede sin recortar la cola. Pendiente hasta tener capas.
- **Sombra de contacto:** una elipse que se achica cuando el cuerpo sube. Da peso gratis. Está en la demo.

## 4. Emociones: cómo se leen en un personaje de dos cabezas

| Emoción | Postura | Cara | Movimiento (procedural en la demo) |
| --- | --- | --- | --- |
| Alegría | Pecho arriba, brazos abiertos | Boca abierta, ojos en arco | Saltito con squash al caer (3 % alto) y partículas de notas ♪ |
| Sorpresa | Torso atrás | Boca en O, **sin agrandar ojos** (regla del prompt 01) | Pop rápido de 2 cuadros y signo «!» |
| Concentración | Hombros abajo, torso adelante | Boca cerrada | Respiración casi quieta, línea de foco |
| Miedo | Rodillas juntas, cola baja | Boca temblando | Temblor de 1 px alterno, gota de sudor |
| Tristeza | Cabeza baja | Ojos al suelo | Respiración lenta (2,4 s), nube gris |
| Orgullo (Sumi) | Puntero arriba | Sonrisa cerrada | Brillo en el puntero |

Regla de producción: **la emoción sale del dibujo** (hojas de reacciones de Gemini) y **el motor solo la acentúa**
(rebote, temblor, globo). Nunca al revés: un temblor sobre una cara neutra se ve como error.

Globos y símbolos («!», «?», ♪, gota, espiral) son el lenguaje de los RPG de 16 bits y del manga. Son baratos,
no requieren redibujar y se leen incluso en la pantalla pequeña del teléfono.

## 5. Idle (reposo)

- Respiración de 2–3 s con el torso subiendo 1–2 px (nunca la cabeza sola).
- Parpadeo cada 3–6 s al azar, 2 cuadros.
- Después de 8–10 s sin tocar nada, un **idle secundario** con carácter: Mugi mira el pincel, Sumi hojea el libro.
  Está en la lista de hojas para pedir a Gemini (`prompts/gemini/01-reacciones.md`).

## 6. Orden de producción que propongo

1. Sumi: igualar escala de P1 y P3 (hecho en la demo), elegir orden en el editor y pedir la segunda mitad si hace falta.
2. Mugi sin pincel: pedir la segunda mitad del paso (`prompts/gemini/04-caminata-segunda-mitad.md`) o usar el intercambio de tono mientras tanto.
3. Reacciones: recortar las 10 hojas de Mugi con `herramientas/py/cortar-hoja.py` (nuevo) y cargarlas en el motor de emociones.
4. Idle secundario de los dos.

## Fuentes
- Raymond Schlitter (Slynyrd), *Pixelblog 50 – Human Walk Cycle*, 2024 (consultada): 8 cuadros, onda triangular,
  contact/down/pass/swing, brazos opuestos a piernas.
- Slynyrd, *Pixelblog 8 – Intro to Animation* (resultado de búsqueda).
- Richard Williams, *The Animator's Survival Kit* (referencia clásica, ya citada en 01).
- Medición propia con `herramientas/py/cortar-hoja.py` y `analizar-carpeta.cjs` sobre 12_Pruebas.
