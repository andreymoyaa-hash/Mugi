# Programación: animación, emociones, interfaz y escenas por datos (2 ene 2027)

Continúa `03-programacion.md` y `motores/comparacion.md` (sigue valiendo: Canvas 2D ahora, PixiJS si crecen los
efectos). Todo lo de abajo está implementado y probado sin navegador en `pruebas/laboratorio-v03/`.

## 1. Clips como datos
Cada animación es una hoja horizontal de celdas de 384 × 384 con su **línea de suelo** y su **escala**:
```js
mugi_walk_sinpincel: { archivo: 'assets/mugi_walk_sinpincel.webp', n: 8, suelo: 334, escala: 1.12, pasos: 2 }
```
- `suelo` se mide (fila más baja con píxeles) y sirve de ancla: el personaje se dibuja con los pies en el suelo del
  fondo aunque cada hoja de Gemini traiga el suelo en otra fila.
- `escala` iguala el tamaño de cabeza entre hojas (las de 12_Pruebas vienen entre 0,98 y 1,15 respecto de v14).
- `pasos` dice cuántos pasos dibuja la hoja, para calcular la zancada.

## 2. Orden de cuadros editable
El orden es texto (`"1,2,3,4,1t,2t,3t,4t"`), así Andy prueba órdenes sin tocar código. La `t` pide la variante con
el tono de piernas cambiado (parche para hojas de un solo paso; ver investigación 15). Las variantes se calculan
una vez y se guardan en caché por cuadro.

## 3. Caminar sin patinar: fase por distancia
```js
const loop = PASO * clip.pasos * (orden.length / clip.n);   // px que avanza una vuelta del orden
const fase = (distancia / loop) % 1;                        // 0..1
const cuadro = orden[Math.floor(fase * orden.length)];
```
La velocidad la fija Mugi y **Sumi la sigue con su propia zancada**: dos personajes a la misma velocidad con zancadas
distintas necesitan cadencias distintas. Si se anima por tiempo (casilla apagada en el laboratorio), se ve el patinaje.

## 4. Rebote y sombra
- Rebote extra opcional con **onda triangular** de dos picos por vuelta (cae en 30 % del paso, sube en 70 %).
- Sombra elíptica que se achica cuando el cuerpo sube: peso gratis.

## 5. Densidad de píxel
Modo «mismo tamaño de píxel que el fondo»: el personaje se pinta primero en la grilla del fondo (640 × 270) y después
todo se agranda ×2 sin suavizado. Así se ve qué pasaría si los sprites tuvieran la densidad de los fondos.

## 6. Emociones en capas
`dibujo de la hoja` (decide la emoción) + `movimiento procedural` (salto, pop, temblor, respiración) + `globo`.
Si falta el dibujo de una emoción, la página lo dice en pantalla en lugar de disimularlo.
Tabla de emociones → `js/datos.js` (`MUGI.emociones`).

## 7. Diálogo con cuatro modos de texto
Cada línea guarda `kana`, `romaji` y `es`; el modo (kana + español, kana + rōmaji, solo kana, solo español) se elige
en la interfaz. Texto de máquina de escribir a 45 ms por carácter; tocar completa la línea y volver a tocar avanza.
Retrato a la izquierda con nombre en una placa de color del personaje.

## 8. Escritura: lo que el laboratorio sí y no hace
El panel de き cuenta trazos y mira la dirección de los tres primeros (dos horizontales de izquierda a derecha y uno
hacia abajo). **No es un reconocedor**: el reconocedor real sigue siendo el de la demo (`mugi-demo/demo`).

## 9. Escenas como datos (storyboard → juego)
`herramientas/py/storyboard-a-json.py` convierte `STORYBOARD-OSAKA.md` en `narrativa/osaka/escenas-osaka.json`
(65 escenas, 10 jefes, elecciones detectadas). Esquema de cada escena:
```json
{ "id": "O1-04", "lugar": "O1", "titulo": "Ken y el boleto", "plano": "Plano medio con Ken",
  "accion": "…", "emocion": "…", "japones": "きっぷ, こっち", "jugador": "Reescribir el boleto.",
  "eleccion": ["ayudar a Ken primero (…)", "seguir el tictac (…)"], "estado": "propuesta" }
```
Flujo propuesto: ChatGPT escribe o corrige el `.md` con el formato de escena (prompt `chatgpt/01`), yo corro el
conversor y el juego lee el JSON. Así la historia se cambia sin tocar código y el storyboard visual se regenera igual.

## 10. Probar sin navegador
`pruebas/laboratorio-v03/prueba/harness.cjs` carga la página con un DOM mínimo y `@napi-rs/canvas`, ejecuta acciones
(`acc.json`) y guarda capturas. Sirve para detectar errores de carga y de dibujo; no mide fluidez ni sensación.
Pendiente: probarlo en un navegador real y en el teléfono.

## Fuentes
- Código propio de esta noche (`pruebas/laboratorio-v03/js/`), con pruebas en `prueba/`.
- `03-programacion.md` y sus fuentes (Fiedler, Celeste).
