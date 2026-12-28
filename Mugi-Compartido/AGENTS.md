# Mugi: trabajo compartido y contexto reducido

- Antes de explorar código desconocido, consulta `graphify.cmd query "simbolo"` desde esta raíz (presupuesto predeterminado: 500 tokens). Para definiciones usa `graphify.cmd def simbolo`. No cargues el JSON completo del grafo ni todo el proyecto en el chat.
- El comando actualiza automáticamente el índice local si cambió el código. Usa `--target app` para la app estable; sin ese argumento consulta `pruebas/demo-animaciones-v14`. No confundas ambas versiones. Si Graphify falla o no encuentra algo, lee directamente el fragmento pertinente; no bloquees el trabajo ni hagas consultas repetidas sin utilidad.
- El grafo orienta; el archivo actual es la autoridad. Las dependencias inferidas pueden ser incompletas. El índice excluye imágenes, videos, respaldos, el entorno instalado y los grandes atlas de datos; no sirve para aprobar arte ni hashes.
- Lecturas breves, búsquedas acotadas y respuestas concisas. No abrir imágenes o historias salvo que la tarea lo necesite. No afirmar porcentajes de ahorro sin medirlos.
- Trabajar en pruebas antes de sustituir app. Preservar originales, respaldos y versiones aprobadas. Mugi conserva sus imágenes, volumen y mano izquierda; no espejarlo ni deformar su brazo. Sumi usa maestro v03 y capas v02 hasta nueva aprobación.
- Claude programa; Gemini crea propuestas en assets/propuestas; ChatGPT dirige y verifica. No editar simultáneamente el mismo archivo. No activar modelos, cargas remotas o análisis semántico en Graphify para estas consultas.

Ejemplos: `graphify.cmd query "moveSumi"`, `graphify.cmd def drawMugi`, `graphify.cmd --target app query "startGate"`.

## Academia 2D compartida
Para animaciones consulta academia-2d/INDICE.md y academia-2d/relevo/README.md. Usa Abrir-Animation-Studio.cmd para comparar Mugi v14 (A) y Sumi 12 v01 (B). Para refrescar sin abrir la ventana ejecuta node academia-2d/herramientas/animation-studio/actualizar.cjs. Conserva los originales, guarda variantes en pruebas/ y evita leer el archivo generado proyecto-sprites.js en el chat (PNG en base64).
