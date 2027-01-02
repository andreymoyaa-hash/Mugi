# Pixel art 2D y juegos de referencia, segunda vuelta (2 ene 2027)

Amplía `02-pixel-art-y-dibujo.md` y `05-juegos-de-referencia.md`. De cada juego saco **una técnica**, nunca
personajes, arte, música ni niveles. Donde no jugué ni vi el juego esta noche, lo digo.

## 1. Lo que hay que dominar para que Mugi se vea profesional

1. **Un solo tamaño de píxel en pantalla.** Los fondos están a 640×270 escalados ×2 y los personajes a 384×384
   dibujados a una escala mayor: en pantalla el píxel de Mugi es más fino que el del fondo. Se nota como «pegatina».
   Opciones: (a) reducir personajes a la misma densidad (Mugi ≈ 105 px de alto sobre fondo de 270) o (b) aceptar
   alta definición y subir los fondos. La demo tiene un botón para comparar las dos.
2. **Paleta por personaje cerrada** (16–24 colores) y los fondos con su propia rampa. Las hojas de Gemini llegan en JPEG
   con cientos de colores: hay que cuantizar (`prompts-fondos/herramientas/preparar-fondo.py` ya lo hace para fondos).
3. **Contorno de color**, no negro puro: el contorno de Mugi es un violeta muy oscuro. Mantenerlo en todos los recortes.
4. **Sin semitransparencias** en sprites. El recorte con fondo magenta deja halo rosado: `cortar-hoja.py` lo quita.
5. **Contraste de valor** entre personaje y fondo: fondos al anochecer con valores medios; personajes con luces claras.

## 2. Juegos de referencia y qué aprender

| Juego | Técnica que tomar | Para qué la usamos |
| --- | --- | --- |
| **Sea of Stars** (Sabotage, 2023) | Pixel art de 16 bits con luz dinámica en tiempo real: el sprite no cambia, la luz sí. | Estaciones al atardecer y farolitos sin redibujar personajes. |
| **Eastward** (Pixpil) | Personajes pequeños con animaciones de actuación muy expresivas; cinemáticas hechas con sprites, no con ilustraciones. | Las escenas de storyboard con Mugi y Sumi actuando. |
| **Octopath Traveler** | «HD-2D»: sprites pixel art dentro de escenarios con profundidad y desenfoque. | Si algún día pasamos los fondos a capas con profundidad. |
| **Okami** (Capcom) | El jugador **dibuja símbolos** con un pincel y el mundo responde; el color vuelve a la tierra al vencer. | Es la referencia más cercana a nuestro núcleo: escribir kana con el pincel devuelve el color. Tomamos la idea general de «trazo que cambia el mundo», no sus símbolos ni su arte. |
| **Chants of Sennaar** (Rundisc) | Aprender un idioma por deducción: cada palabra aparece al menos dos veces en contextos distintos; un cuaderno confirma las hipótesis; la dificultad se mide en «palabras sin resolver» (3 al inicio, 12 después). | Cuaderno de Sumi: el jugador anota y confirma; repetir cada palabra nueva en dos lugares de Osaka. |
| **Shujinkou** | RPG que enseña japonés con modos de texto intercambiables (español, kana, furigana, rōmaji). (Solo leí la tienda.) | Botón de furigana/rōmaji en los diálogos, para que el niño suba de nivel a su ritmo. |
| **Undertale / Deltarune** | Emoción con muy pocos píxeles: la cara del retrato cambia por cuadro de diálogo; el texto tiembla o va lento según la emoción. | Retratos de diálogo de Mugi y Sumi con 6 expresiones y texto con efectos. |
| **Celeste** | Tolerancias de control y retratos que cambian por línea. | Física de exploración (ya en `experimentos/plataformas`). |
| **Paper Mario / Mario & Luigi** | Jefes con **patrón que se aprende** y un momento cómico antes del combate; cada jefe enseña una mecánica que luego se combina. | Un jefe por lugar, cada uno con una regla de escritura nueva. |
| **Pokémon Negro/Blanco** | Sprites de combate con respiración permanente de 2–4 cuadros: nada está quieto. | Jefes «vivos» en el combate por turnos sin hojas enormes. |
| **Stardew Valley** | Rutina diaria y NPCs con horarios: el mundo parece habitado. | NPCs de Osaka que aparecen en distintos lugares y repiten vocabulario. |
| **Mother 3 / Earthbound** | Humor y ternura en lo cotidiano; enemigos que son objetos raros. | Tono de los tsukumogami: dan más risa o pena que miedo. |
| **Wandersong** | El canto como verbo principal, con reacciones del mundo a cada nota. | Jefe del koto y jefe del gong: escuchar y responder sílabas. |

## 3. Cómo se estudia un juego sin copiarlo

1. Grabar 10 s de una acción (caminar, golpe, reacción).
2. Contar cuadros y medir tiempos (en ms) con el Studio del repo.
3. Escribir la **regla** en una línea («la anticipación dura 3 cuadros y el golpe 1»).
4. Aplicar la regla a nuestros dibujos. Nunca calcar la pose.

## 4. Pixel art: ejercicios que hice esta noche

- Recorte de hojas 2×2 de Gemini con fondo magenta → celdas de 384×384 con suelo en la fila 362 (`herramientas/py/cortar-hoja.py`).
- Igualación de escala por hoja (P3 de Sumi era 6 % más grande).
- Medición de duplicados entre cuadros (diferencia absoluta media) para detectar ciclos de un solo paso.

## Fuentes
- Game Developer, *Immersing players in the culture of a people with language puzzler Chants of Sennaar* (consultada).
- Steam, página de Shujinkou (consultada; no describe las batallas en detalle).
- Slynyrd, Pixelblog 50 (consultada).
- Sea of Stars: entrevistas de Game Informer (2023) y Nintendo Life (resultados de búsqueda, no leídas completas);
  el uso de iluminación dinámica es conocido y lo confirma la nota de foro3d de jul 2026 (resultado de búsqueda).
- Okami, Eastward, Octopath, Undertale, Paper Mario, Pokémon, Stardew, Mother, Wandersong: conocimiento general,
  no los vi esta noche.
