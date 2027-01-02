---
name: game-audio
description: "Planificar y conseguir sonido y música para Mugi con licencias seguras (CC0, CC BY), feedback sonoro sin castigo y tres canales de volumen."
---

# game-audio

**Propósito.** Planificar y conseguir sonido y música para Mugi con licencias seguras (CC0, CC BY), feedback sonoro sin castigo y tres canales de volumen.

**Cuándo usarla.** Al agregar cualquier sonido, música o voz, o al revisar el game feel de una acción.

## Procedimiento
1. Buscá el momento en la tabla de `investigacion/13-sonido.md`.
2. Conseguí el sonido en Kenney (CC0), Sound Effect Lab o Taira Komori (japoneses, gratis comerciales, no sueltos), Freesound (solo CC0 o CC BY si el juego se vende), o generalo con `academia-2d/sonido/herramientas/bocetos.py` o jsfxr. La música por lugar sigue el plan de `investigacion/20-musica-y-sonido-japones.md`.
3. Anotalo en `referencias/LICENCIAS.md` antes de usarlo.
4. Normalizá el volumen, exportá a OGG u Opus y variá un poco el tono de los sonidos repetidos.
5. Sincronizá los pasos con el fotograma de contacto del pie.
6. Comprobá que ninguna información importante quede solo en el sonido.

## Errores frecuentes
- Usar sonidos CC BY-NC en un juego que se vende
- Dejar sueltos en `public/` audios de sitios japoneses que exigen que no se puedan extraer
- Usar Udio, MusicGen o la biblioteca de audio de YouTube
- Buzzer de error que castiga
- Pasos desincronizados con la animación

## Criterios de calidad
- Cada sonido tiene su licencia registrada
- Efectos, voz y música tienen volumen propio

## Ejemplo práctico
Kana completo: acorde corto de Kenney (CC0) + voz grabada del kana, registrados en LICENCIAS.md.

## Herramientas
- investigacion/13-sonido.md
- referencias/LICENCIAS.md
- Audacity
- jsfxr

## Validación
Escucha en el teléfono con y sin auriculares; revisión del registro de licencias.

## Limitaciones conocidas
La voz japonesa necesita una persona nativa o una revisión por alguien que hable japonés.

## Fuentes
- kenney.nl/support (consultada)
- freesound.org/help/faq (consultada)
