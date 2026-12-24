# Informe final · fondos de Mugi y Sumi (noche del 24 dic 2026)

## Qué se hizo
- **Lugares:** 26 (prólogo Asagao, ficticio, + los 25 capítulos del mapa del viaje). No existían en el proyecto las 25 historias ni una versión v14, así que la lista sale del mapa que envió Andy.
- **Propuestas:** 130 (5 por lugar: A autenticidad, B cinematográfica, C aventura mágica de tinta, D exploración RPG ancha 2000×540, E premium con animación).
- **Por cada propuesta:** imagen original 640×270, versión 1280×540 (WebP sin pérdida), 11 capas PNG con transparencia, tiras animadas cuando aplica (27 en total), variantes sin tinta y restaurada, vista previa con Mugi a escala, mapa funcional (suelo, inicio, combate, enemigos, tinta, escritura, salida), vista de combate y `metadata.json`.
- **Investigación:** 3 páginas de referencia verificadas por lugar (oficiales o guías conocidas), enlazadas en la metadata y la galería. No se descargaron fotos por derechos de autor.
- **Vocabulario:** 4 palabras japonesas reales por lugar (incluye 駅, 電車, 山, 水, 森, 鹿, 寺, 神社, 入口, 出口).
- **Galería:** `art-development/gallery/index.html`, por región y capítulo, con zoom, comparación lado a lado, Mugi a escala, mapa funcional, combate, capas, sin tinta / restaurada, puntajes, paletas, referencias, filtros, favoritos guardados en el navegador y exportación JSON.

## Puntajes (honestos)
Ninguna propuesta llega a la meta de 85. Rango 61 a 79, promedio 71. Son borradores terminados, buenos como base de composición y paleta, no arte final.

| Capítulo | Recomendada | Puntaje |
|---|---|---|
| 0 Asagao | E | 76 |
| 1 Estación de Osaka | E | 78 |
| 2 Dōtonbori | E | 76 |
| 3 Castillo de Osaka | E | 77 |
| 4 Shinsekai | E | 75 |
| 5 Kaiyukan | E | 73 |
| 6 Fushimi Inari | E | 77 |
| 7 Arashiyama | E | 79 |
| 8 Kinkaku-ji | E | 78 |
| 9 Gion | E | 79 |
| 10 Kiyomizu-dera | A | 78 |
| 11 Parque de Nara | E | 76 |
| 12 Tōdai-ji | E | 74 |
| 13 Kasuga Taisha | B | 73 |
| 14 Naramachi | E | 75 |
| 15 Monte Wakakusa | B | 76 |
| 16 Lago Kawaguchiko | E | 75 |
| 17 Pagoda Chūreitō | E | 77 |
| 18 Oshino Hakkai | E | 75 |
| 19 Lago Ashi | E | 74 |
| 20 Ōwakudani | E | 75 |
| 21 Asakusa | E | 75 |
| 22 Akihabara | E | 75 |
| 23 Shibuya | E | 72 |
| 24 Parque de Ueno | E | 75 |
| 25 Estación de Tokio | E | 75 |

## Problemas y límites
- Sin generador de imágenes ni APIs de pago: todo se dibujó por código. El detalle es menor que en pixel art hecho a mano (edificios repetitivos, techos y estatuas simplificados, multitudes esquemáticas).
- Sumi no tiene sprite pixel; las vistas previas usan solo una copia de Mugi. No se tocó ningún sprite ni animación original.
- Puntos débiles conocidos: cruce de Shibuya poco legible, guardianes del Nandaimon y de Kaminarimon como siluetas, estanques rectangulares en Oshino Hakkai D.

## Pendiente
- Que Andy elija favoritos y exporte el JSON.
- Transiciones (interior de tren, Shinkansen, estación rural, teleférico).
- Refinar a mano las propuestas elegidas e integrarlas al juego solo después.

## Tamaño
Unos 35 MB de fondos (la galería para el visor de Claude pesa 30 MB porque incrusta las imágenes).

## Cómo revisar
1. Abrir `art-development/gallery/index.html` en el navegador (no necesita servidor) o la galería en Claude.
2. Filtrar por región o estilo, abrir una tarjeta para ver capas, mapa, combate y Mugi a escala.
3. Marcar favoritos y exportar el JSON de selección.
