# Relevo: cómo siguen ChatGPT y Gemini si a Claude se le acaban los tokens

Somos un equipo: Andy decide; **Claude hace la mayor parte del desarrollo** (código, herramientas,
revisión, historia con Andy, investigación); ChatGPT y Gemini son apoyo (imágenes, lectura de documentos
enormes) y relevo cuando Claude se queda sin cuota. Esta carpeta permite que cualquiera retome sin perder
contexto. Cómo gastar menos cuota: `../USO-DE-CUOTAS.md`.

## Preparación (una vez)

**ChatGPT** (GPT personalizado o un Proyecto):
1. Pegar `PROMPT-MAESTRO.md` como instrucciones.
2. Subir como archivos: `skills/TODAS-LAS-SKILLS.md`, `../PROGRESO.md`, `../PENDIENTES.md`,
   `../narrativa/CANON.md`, `../animacion/guia-sumi-caminata/GUIA.md` y
   `../animacion/guia-sumi-caminata/hoja-referencia-sumi-12.png`.
3. Para revisar animaciones, subir también `herramientas/analizar_ciclo.py` (corre en su intérprete de Python).

**Gemini** (un Gem):
1. Pegar `PROMPT-MAESTRO.md` como instrucciones del Gem.
2. Subir los mismos archivos como conocimiento.

## Cada sesión

1. Empezar con `prompts/00-retomar.md`.
2. Elegir el prompt de la tarea en `prompts/`.
3. Al terminar, pedirle a la IA un resumen con `prompts/99-cerrar-sesion.md` y pegarlo en
   `PROGRESO.md` (Andy o Claude lo suben a GitHub).

## Prompts disponibles

| Archivo | Para |
| --- | --- |
| `00-retomar.md` | Poner al día a cualquier IA |
| `01-pose-sumi.md` | Generar una pose de la caminata de Sumi |
| `02-revisar-caminata.md` | Revisar fotogramas con el analizador en Python |
| `03-historia.md` | Trabajar la historia con Andy |
| `04-dialogos.md` | Escribir o revisar diálogos |
| `05-fondo-estacion.md` | Generar un fondo de estación en capas |
| `06-codigo.md` | Pedir código compatible con el proyecto |
| `99-cerrar-sesion.md` | Dejar el resumen para el siguiente |

## Reglas para todo el equipo
- No cambiar la identidad de Mugi ni de Sumi (ver `PROMPT-MAESTRO.md`).
- No copiar personajes, sprites, escenas ni música de otros juegos.
- No modificar la app principal ni hacer merge a `main` sin Andy.
- Toda imagen nueva pasa el analizador antes de usarse; toda decisión de historia queda en `CANON.md`.
- Decir siempre qué se verificó y qué no.
