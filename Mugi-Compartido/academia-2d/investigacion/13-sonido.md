# Sonido y música para Mugi

## Qué necesita el juego
| Momento | Sonido | Para qué |
| --- | --- | --- |
| Cada trazo bien hecho | Pincel corto, tono que sube con cada trazo | Feedback inmediato (game feel) |
| Kana completo | Acorde corto + la voz del kana | Refuerza la asociación sonido–forma |
| Trazo fallido | Sonido suave, nunca un buzzer | Sin castigo |
| Impacto de la tinta | Golpe con cola de tinta (y hitstop) | Sensación de poder |
| Color que vuelve | Ascenso brillante largo | Recompensa de la escena |
| Pasos de Mugi y Sumi | Pasos distintos por personaje, sincronizados con el contacto del pie | Peso y personalidad |
| Interfaz | Clics cortos y discretos | Claridad |
| Música por estación | Tema por estación con capas que se suman al recuperar color | Progreso que se oye |

## De dónde sacarlo sin pagar
- **Kenney**: sus assets son de dominio público (CC0), se pueden usar en proyectos comerciales y no
  piden atribución; no usar su logo (kenney.nl/support, consultada). Tiene paquetes de interfaz y RPG.
- **Freesound**: cada sonido tiene su licencia (FAQ oficial, consultada). CC0 se usa libremente; CC BY exige
  nombrar al autor; **CC BY-NC no sirve si el juego se vende**.
- **jsfxr / sfxr**: genera sonidos simples en el navegador.
- **Audacity**: editar, cortar y normalizar.
- La voz de los kana conviene grabarla con una persona nativa o revisarla con alguien que hable japonés.

## Reglas técnicas
- Formato OGG u Opus para la web, con MP3 de respaldo si hace falta.
- Normalizar a un volumen parejo; tres canales con volumen propio (efectos, voz, música).
- Variar un poco el tono de los sonidos repetidos (pasos, trazos) para que no cansen.
- Registrar cada sonido en `referencias/LICENCIAS.md` con origen, autor y licencia.

## Fuentes
kenney.nl/support (consultada) · freesound.org/help/faq (consultada) · `investigacion/04-game-feel-y-vfx.md`.
