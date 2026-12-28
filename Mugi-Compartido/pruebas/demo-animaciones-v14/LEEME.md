# Demo de animaciones v14

## Verla

    python C:\workspace\Mugi-Compartido\pruebas\demo-animaciones-v14\servidor.py

Abrí http://127.0.0.1:8114/ (demo completa) o http://127.0.0.1:8114/ataques.html (solo ataques).
La dirección funciona solo en este equipo y mientras esa ventana siga abierta; Ctrl+C la detiene.

## Repetir las pruebas

    python C:\workspace\Mugi-Compartido\pruebas\demo-animaciones-v14\verificacion\ejecutar.py

Tarda cerca de un minuto. Necesita Python 3 y Google Chrome; no instala nada y no hace falta encender la demo.
Escribe `verificacion/RESULTADOS.md` (cada comprobación, lo medido y el SHA-256 de cada archivo probado),
`verificacion/resultados/*.json` y `verificacion/capturas/`. También se puede correr una sola, por ejemplo
`python verificacion\prueba_hud.py`. La carpeta `capturas/` es de la primera entrega.

## Cambios tras la revisión de ChatGPT (24/12/2026)

- **HUD:** la vida de Borrón, el contador de tinta, la ayuda y los avisos van en una misma columna (`#hud-top`),
  entre los corazones y el botón Dev. Antes la ayuda tapaba la barra y Dev tapaba el contador de tinta.
  En pantallas de hasta 640 px de ancho, un aviso reemplaza a la ayuda mientras dura, para no tapar a Mugi.
  En pantallas táctiles la ayuda ya no menciona la tecla E.
- **Carga:** el juego espera a todos los dibujos de Mugi. A los 8 s avisa que tardan; si fallan, lo dice. En los
  dos casos ofrece «Reintentar». Antes, a los 5 s empezaba con un Mugi vectorial distinto.
- **Cuadro con otro Mugi:** al terminar cada ataque se dibujaba un cuadro con ese Mugi vectorial, aunque los
  sprites estuvieran cargados. Ahora ese cuadro muestra el reposo de v14.
- Los dibujos y datos de Mugi y `sprites.js` no se tocaron.

## Pendiente (no incluido en este cambio)

- Sumi y las maletas son arte provisional. En `assets/` no hay archivos con el nombre de Sumi.
- El fondo tiene torniquetes pintados donde la historia dice que falta la salida.
- v14 no trae un salto dibujado; usa poses de la caminata.
- v14 acepta el ataque estándar con 30 a 49 puntos si los cruces de la letra están bien; antes el mínimo era 50.
- `expression_happy`, cuadro 14: mancha blanca que ya viene en el PNG original.
- No se probó en un celular real.
- En teléfono vertical, el cuadro de diálogo tapa a los personajes mientras hablan. Ya pasaba antes.

## Temporal: fondo «Suavizado / Nítido»

Los botones están debajo de la escena, en la demo y en `ataques.html`. Cambian al instante, sin reiniciar, y solo
afectan al fondo nuevo. Se abre en Suavizado (como estaba) y recuerda la última elección.
Comparaciones: `verificacion/capturas/nitidez-comparacion-*.png`.
Para quitarlo: buscar «TEMPORAL» en `js/fondos.js`, `js/game.js`, `css/style.css`, `index.html` y `ataques.html`,
y borrar `verificacion/prueba_nitidez.py`.

## Fondo de 3792 × 1024

La demo usa `art/fondos/asagao-prueba-2x.jpg`, copia exacta de
`assets/propuestas/Gemini_Generated_Image_56852e10069cf39e.jpeg`. En `js/fondos.js` cambiaron el archivo, la escala
(2500 / 3792) y las referencias (`feetY` 824, `landingY` 596). El fondo ocupa el mismo lugar del mundo que antes; cámara,
colisiones y posiciones no cambiaron. `asagao-prueba.jpg` se conserva. Para volver a él, en `IMG`:
`{ src: "art/fondos/asagao-prueba.jpg", w: 1896, h: 512, feetY: 412, landingY: 298 }`.
