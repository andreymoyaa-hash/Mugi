# Conectores, addons y Gems para trabajar entre Claude, ChatGPT y Gemini (2 ene 2027)

Resumen: **Claude programa, mide y corrige; Gemini dibuja; ChatGPT escribe y revisa la historia.** El repositorio
de GitHub es la fuente de verdad y Drive es el buzón de arte. Lo marcado «verificado» lo leí esta noche en la fuente.

## 1. Lo que ya tenés conectado conmigo (Claude)

| Conector o addon | Para qué sirve en Mugi | Estado esta noche |
| --- | --- | --- |
| **GitHub** (repo Mugi) | Ramas, PR, historial. Todo lo que hago queda ahí. | Funciona. |
| **Google Drive** | Leo tus carpetas (12_Pruebas) y descargo las hojas de Gemini sin que me mandes zips. | Funciona: así encontré 12_Pruebas. |
| **Figma** | Maquetas de interfaz y storyboards editables. | Conectado; no lo usé esta noche. |
| **Remotion** (skills) | Videos del juego (tráiler, devlog) hechos con código. | Disponible. |
| **SpriteCook y Microsprite** (plugins de pixel art) | Generar y animar sprites desde la conversación. | **No conectaron esta noche** (error de conexión de los servidores). Si querés usarlos, hay que revisarlos en la configuración de plugins. |
| **Context7** | Documentación al día de librerías (Phaser, Godot, etc.). | Disponible. |

## 2. Addons que valen la pena para Claude (MCP)

| Addon | Qué hace | Costo / requisito | Recomendación |
| --- | --- | --- | --- |
| **Aseprite MCP** (diivi/aseprite-mcp, verificado) | 145 herramientas: capas, cuadros, paletas, onion skin, exportar hojas, convertir imagen a pixel art, revisar movimiento. | Necesita **Aseprite instalado** (programa de pago; ver precio en su sitio) y Python 3.13 en tu PC. Funciona con archivos, no con la ventana abierta. | **La mejor inversión** si querés que yo edite cuadro por cuadro en tu computadora. Se instala en Claude Code o Claude Desktop. |
| **PixelLab MCP** (verificado) | Genera personajes, rota a otras direcciones, estima esqueleto y anima con texto («walking») a partir de un dibujo de referencia. | Cuenta en pixellab.ai con créditos (no encontré el precio en la página). | Probar con **una** pose de Mugi antes de pagar. Sirve para la segunda mitad de la caminata. |
| **pixel-mcp** (Go) | Edición de pixel art por línea de comandos. | Código abierto en pkg.go.dev (no revisé su licencia ni si funciona). | Alternativa si no querés comprar Aseprite. |

Nada de esto lo instalé: instalar algo en tu computadora o pagar créditos es decisión tuya.

## 3. ChatGPT

- **Apps (antes «conectores»)**: desde dic 2025 OpenAI los llama Apps y usan MCP (según Composio, consultada).
  Con Plus o superior se conectan **Google Drive y GitHub** para que ChatGPT lea los mismos archivos que yo.
- **Proyectos de ChatGPT**: carpeta con instrucciones y archivos fijos. Es el equivalente de un Gem. Propuesta:
  un proyecto «Mugi · Historia» con `CANON.md`, `GUIA-HISTORIA.md`, los storyboards v2 y `osaka/STORYBOARD-OSAKA.md`.
  Instrucciones listas en `prompts/chatgpt/00-instrucciones-proyecto.md`.
- **GPT personalizado**: solo si querés compartirlo; para uso tuyo el proyecto alcanza.
- Lo que no pude verificar: la página de ayuda de OpenAI no cargó esta noche, así que los nombres exactos de menús pueden variar.

## 4. Gemini y los Gems

Verificado en la ayuda de Google: un Gem tiene **nombre, instrucciones y «Conocimiento»** (archivos del equipo o de
Drive; hace falta tener el Historial activado y Workspace conectado). 9to5Google informó un máximo de **10 archivos**
de texto o datos (PDF, DOCX, TXT, Sheets, CSV). Las imágenes de referencia no van como conocimiento: **se adjuntan en
cada conversación** (hasta 10 imágenes por pedido con Google AI Pro, según la ayuda de generación de imágenes).
La ayuda no dice si un Gem puede generar imágenes; en la práctica el chat de Gemini las genera con Nano Banana, así que
el Gem se usa como «director de arte» que escribe y revisa, y la imagen se pide en el mismo chat.

Gems propuestos (texto listo para pegar en `gems/GEMS.md`):

| Gem | Trabajo | Archivos de conocimiento |
| --- | --- | --- |
| **Mugi · Director de arte de personajes** | Dibuja hojas de poses y reacciones respetando los maestros. | `CANON.md`, `prompts/gemini/00-reglas-de-hoja.md`, `gems/CONTROL-DE-CALIDAD.md` |
| **Mugi · Animador de caminatas** | Solo ciclos de caminata y carrera, con la regla de dos contactos. | Lo mismo + `investigacion/15-...md` |
| **Mugi · Fondos de Osaka** | Fondos en capas al anochecer, sin letras legibles. | `prompts-fondos/00-estilo-fijo.md`, `lugares.json` |
| **Mugi · Diseñador de yokai** | Jefes tsukumogami con el lenguaje visual del canon (objeto viejo, ojo menta, brazos de tinta). | Fichas de yokai, `osaka/JEFES-OSAKA.md` |
| **Mugi · Revisor de continuidad** | Compara una hoja nueva con el maestro y lista errores antes de que me la mandes. | `CANON.md`, `gems/CONTROL-DE-CALIDAD.md` |

## 5. Flujo entre las tres IA

1. **ChatGPT** escribe o revisa la escena (proyecto «Mugi · Historia»). Vos aprobás.
2. **Gemini** dibuja con el Gem que toca y **el Gem revisor** la compara con el maestro.
3. Subís la hoja a Drive (carpeta `12_Pruebas/entregas/...`). **Yo la leo directo desde Drive**, la recorto,
   la mido y la pruebo en la demo. Te devuelvo lo que falla con un prompt de corrección listo.
4. Todo queda en una rama del repo con informe.

## Fuentes
- Google, *Get started with Gems in Gemini Apps* (consultada).
- 9to5Google, *Gemini Advanced Gems files*, nov 2024 (consultada): 10 archivos.
- Google, *Generate & edit images with Gemini Apps* (consultada): Nano Banana, 4 o 10 imágenes por pedido.
- diivi/aseprite-mcp, README (consultada). pixellab-mcp 1.1.0, README (consultada).
- Composio, *ChatGPT custom connectors* (consultada).
