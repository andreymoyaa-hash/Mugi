# Fondos de Mugi con ChatGPT y Gemini

Prompts listos para pegar que cubren los **26 lugares** del juego (prólogo en Asagao y las 25 paradas de
`art-development/backgrounds/`). ChatGPT y Gemini solo dibujan; Claude recorta, limpia, separa capas y revisa.

## Qué hay acá
| Archivo | Para qué |
| --- | --- |
| `00-estilo-fijo.md` | Bloque de estilo que va al inicio de cada chat. Es el canon visual de los fondos. |
| `lugares/NNN-*.md` | Un archivo por lugar con sus 4 pedidos (escena, capa lejana, capa media, primer plano). |
| `TODOS-LOS-PROMPTS.md` | Los 26 lugares en un solo archivo, agrupados por región. |
| `herramientas/lugares.json` | Datos de cada lugar. Si cambia algo, se edita acá y se corre `generar-prompts.py`. |
| `herramientas/preparar-fondo.py` | Convierte lo que dibuja la IA en capas del juego y avisa qué falla. |

## Cuántas imágenes
- **Mínimo, 26** (solo el pedido 1): una escena completa por lugar, que ya sirve como fondo fijo.
- **Con parallax, 78** (pedidos 1, 2 y 3): escena, capa lejana y capa media con el suelo.
- **Con primer plano, hasta 104** (pedido 4 opcional). Conviene dejarlo para los lugares donde se note.
- Las versiones «sin tinta» y «restaurada» **no se piden**: las saca `preparar-fondo.py` sin gastar cuota.

## Orden de trabajo
1. **Asagao primero.** Generá la escena 000 y, si te gusta, guardala como referencia de estilo.
2. En cada chat siguiente adjuntá esa imagen en el primer mensaje con esta frase al final del pedido 1:
   «Usá la imagen adjunta solo como referencia de estilo y de paleta, no de contenido.»
   Así los 26 lugares salen parecidos entre sí.
3. **Primero las 26 escenas**, después las capas. Las capas (pedidos 2 a 4) solo para las escenas aprobadas.
4. Subí las imágenes al canal con sus nombres (`002-escena`, `002-lejano`, `002-medio`, `002-frente`) y Claude
   las prepara con la herramienta y las sube al repositorio.

## Gastar poca cuota
1. **Un chat por lugar.** El primer mensaje lleva el bloque de estilo y el pedido 1 juntos: un solo mensaje, no dos.
2. **Las capas en el mismo chat**, justo después de la escena: la IA reusa la imagen anterior y las capas
   quedan alineadas. No abras otro chat para las capas.
3. **Corregí con una frase** (lista abajo). No repitas el prompt entero.
4. **Dos correcciones como máximo.** Si no sale, chat nuevo con el pedido 1: editar una base rota rara vez la arregla.
5. **Tamaño normal.** No pidas 4K ni «máxima resolución»: la herramienta la reduce a 640×270 igual.
   Si Gemini ofrece elegir resolución, 1K alcanza.
6. **Nada animado ni variantes de color**: agua, vapor, faroles y pétalos se animan en el juego.
7. **Tandas por región** (Prólogo y Osaka 6, Kioto 5, Nara 5, Fuji y Hakone 5, Tokio 5). En Gemini la cuota se
   renueva cada 5 horas: una región por ventana. Mientras se renueva, seguí con la otra región en ChatGPT.
   Cuántas entran en cada ventana depende del plan: miralo en Ajustes > Uso antes de empezar.
8. **ChatGPT Instant** (no cuenta para la cuota) sirve para revisar o ajustar el texto de un prompt, no para dibujar.

### ChatGPT o Gemini
- **ChatGPT**: la proporción 21:9 va en el texto (ChatGPT Images 2.0 acepta panorámicas de hasta 3:1, según
  OpenAI el 21 de abril de 2026). Si la imagen sale 16:9, corregí con «hacela panorámica 21:9».
- **Gemini**: si la app muestra un selector de proporción, elegí 21:9; si no, ya va en el texto. Gemini admite
  21:9 desde Gemini 2.5 Flash Image (blog de Google para desarrolladores).
- Las dos ponen el magenta de los pedidos 3 y 4; ninguna da transparencia de forma pareja, por eso se usa magenta.

## Corregir con una frase
| Si pasa esto | Mandá solo esto |
| --- | --- |
| Suelo inclinado o en perspectiva | «Mismo lugar, pero el suelo recto y horizontal, de 76 % a 85 % de la altura.» |
| Aparecen letras o números | «Igual, pero todos los carteles en blanco, sin letras.» |
| Aparecen personas o animales | «Igual, sin personas ni animales.» |
| El centro está ocupado | «Igual, pero sin columnas ni objetos altos en el centro del suelo.» |
| Arriba al centro hay mucho detalle | «Igual, con cielo tranquilo arriba al centro.» |
| El fondo compite con los personajes | «Igual, con la banda media más apagada y menos contraste.» |
| No parece pixel art | «Igual, en pixel art de bloques limpios, como ampliado 2× sin suavizado.» |
| La capa cambió el lugar | «La capa tiene que ser exactamente la escena anterior, sin redibujar nada.» |
| El magenta tiene sombras o degradado | «El magenta tiene que ser un solo color plano #FF00FF.» |

## Revisar en 30 segundos (antes de guardar)
- Suelo recto y horizontal, cerca del cuarto inferior.
- Ninguna letra, número, persona, animal ni marca.
- Cielo tranquilo arriba al centro y suelo libre al centro.
- El edificio principal a la derecha o al fondo.
- El borde izquierdo y el derecho empiezan y terminan a la misma altura.

## Después: preparar y separar capas (lo hace Claude)
```
python3 -I academia-2d/prompts-fondos/herramientas/preparar-fondo.py CARPETA_CON_IMAGENES CARPETA_SALIDA --arreglar-costura 64
```
- Recorta a 64:27, reduce a **640×270** con paleta de 32 colores (pixel art real) y amplía a **1280×540**.
- Recorta el magenta de las capas media y de primer plano, con transparencia solo 0 % o 100 % (sin halo).
- `--arreglar-costura 64` funde los bordes de la escena y la capa lejana para que se repitan sin corte.
- Saca la versión **sin tinta** de cada capa (para antes de que Mugi devuelva el color).
- Dibuja el **mapa** con las zonas del juego encima y arma la **compuesta** con las capas juntas.
- `informe.json` avisa: costura visible, zona de escritura con mucho detalle, suelo fuera de lugar, objetos en la
  zona de combate y magenta que quedó en una capa.

### Medidas del juego (a 1×, iguales a las propuestas de `art-development/backgrounds/`)
| Zona | Rectángulo x0, y0, x1, y1 | En la imagen |
| --- | --- | --- |
| Suelo | 0, 206, 640, 229 · pies en y = 220 | 76 % a 85 % del alto |
| Escritura | 192, 27, 396, 119 | arriba al centro |
| Combate | 243, 120, 460, 220 | centro, libre de columnas |
| Inicio | 26, 150, 90, 222 | izquierda |
| Salida | 563, 150, 621, 222 | derecha |

Prueba de la herramienta: `python3 -I academia-2d/prompts-fondos/herramientas/prueba-preparar.py` (imágenes sintéticas: tamaño, alfa sin semitransparencia, suelo, zona de combate y costura).
También se probó con las capas de la propuesta E de Asagao pasadas a magenta: recorte limpio y costura de 28 a 1,8.

Factores de parallax sugeridos (skill `parallax-backgrounds`): lejano 0,2 · medio y suelo 1 · primer plano 1,2.

## Relación con las propuestas hechas por código
Andy todavía no eligió favoritas en la galería de `art-development/backgrounds/`, así que estos prompts no copian
ninguna. Usan el canon de `docs/design/DIRECCION_VISUAL.md` (Tokio al anochecer, paleta de la app) y los datos
investigados de cada `location.json`. Si Andy elige una propuesta, se puede adjuntar como referencia de composición.

## Fuentes
- [ChatGPT Images 2.0 con proporciones de 3:1 a 1:3](https://blockchainnews.azurewebsites.net/ainews/chatgpt-images-2-0-adds-flexible-aspect-ratios-up-to-3-1-and-1-3-latest-analysis-and-business-use-cases) (consultada el 26 dic 2026)
- [Gemini 2.5 Flash Image y la proporción 21:9](https://developers.googleblog.com/en/gemini-2-5-flash-image-now-ready-for-production-with-new-aspect-ratios/) (consultada el 26 dic 2026)
- [Nano Banana 2: resoluciones de 512 px a 4K](https://blog.google/innovation-and-ai/technology/developers-tools/build-with-nano-banana-2/) (consultada el 26 dic 2026)
- Límites de cuota: `academia-2d/USO-DE-CUOTAS.md`
