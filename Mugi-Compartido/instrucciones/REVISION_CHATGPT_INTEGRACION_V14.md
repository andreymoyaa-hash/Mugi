# Revisión independiente de la integración de Claude

Fecha: 24 de diciembre de 2026. Alcance: lectura de código, comparación de bytes, validación de sintaxis JavaScript y revisión de las capturas guardadas por Claude. No se ejecutó una partida ni se repitieron las 31 pruebas funcionales declaradas por Claude. El puerto local 8114 no estaba escuchando durante la revisión.

## Confirmado

- El archivo ESTADO_GEMINI.md existe y es legible desde ChatGPT. Su contenido declara acceso y herramientas de generación de imágenes en Antigravity; no se ha verificado aquí una generación nueva.
- Claude escribió RESULTADO_INTEGRACION_CLAUDE.md, modificó la copia de pruebas y dejó 26 capturas.
- Los 863 archivos del manifiesto de recursos conservan sus SHA-256.
- app/ coincide byte por byte con su respaldo previo y no contiene archivos adicionales.
- Las 13 imágenes PNG/GIF de Mugi incluidas en la demo integrada coinciden con los originales correspondientes de v14. Esto verifica conservación, no certifica por sí solo toda la anatomía en cada fotograma.
- sprites.js, mugi-life.js, mugi-jump.js, mugi-portrait-life.js, mugi-ink-ribbon.js, mugi-living-ink.js, mugi-spell-impact.js y recognizer.js coinciden con v14.
- El dibujo de sprites utiliza clips de dirección; se eliminó el espejado horizontal del antiguo dibujador. Las capturas de caminar en ambos sentidos muestran poses distintas.
- El fondo Asagao coincide con el archivo de app/. fondos.js mantiene la geometría del escenario y el selector anterior.
- No faltan las referencias locales src/href de los HTML revisados. Los JS de js/, art/ y art/mugi/ pasaron node --check. Esto no sustituye comprobar las solicitudes y errores en navegador.
- El índice carga los módulos finales activos y no carga los antiguos módulos de articulaciones descartados.

## Pendientes antes de aprobar como demo pulida

1. El mensaje superior de ayuda se superpone a la barra/nombre del monstruo; visible en la captura 13-ulti-impacto.png. Separar las regiones de HUD y comprobar escritorio y móvil.
2. Sumi y las maletas son gráficos provisionales, con acabado diferente al pixel art de Mugi y al escenario. No regenerar a Mugi para igualarlos; revisar los assets existentes de Sumi antes de encargar arte nuevo.
3. El escenario conserva torniquetes pintados y después dibuja una salida independiente. No impide necesariamente la mecánica, pero confunde la ausencia narrativa de la salida. Planificar una edición puntual del fondo con Gemini conservando el resto.
4. No existe un salto nuevo dibujado en v14: se reutilizan poses existentes. No declarar que hay un ciclo de salto ilustrado completo.
5. La aceptación de trazos entre 30 y 49 procede de v14, según el informe y la conservación del reconocedor; debe explicarse y decidirse conscientemente, no presentarse como equivalente al mínimo anterior de 50.
6. Revisar la pose vectorial de respaldo: si los sprites tardan o fallan, no debe mostrar un Mugi diferente o con la mano incorrecta. Evitar mostrarla como estado normal de carga.
7. Claude declara 31 pruebas aprobadas, pero no entregó scripts ejecutables de esas pruebas ni un registro detallado de resultados. Dejar pruebas reproducibles y resultados vinculados a esta copia exacta. Las capturas son evidencia visual estática, no demuestran fluidez, tiempos ni ausencia de dobles impactos.
8. El servidor de la demo estaba apagado. Iniciarlo con el servidor local existente y dejar instrucciones claras para el usuario; una URL escrita no garantiza que siga activa.

## Próxima tarea de Claude

Trabajar únicamente en pruebas/demo-animaciones-v14. Conservar las imágenes aprobadas y el comportamiento final de v14. Corregir el HUD y la carga de sprites, entregar pruebas reproducibles de los cambios e iniciar la demo para revisión del usuario. No reemplazar app/ ni atribuir a ChatGPT una validación funcional que todavía no realizó.

## Coordinación

Los tres pueden intercambiar archivos en la misma carpeta. Esto no equivale a conversaciones sincronizadas o asignaciones automáticas entre agentes. Mantener instrucciones y resultados explícitos y evitar editar simultáneamente un mismo archivo.
