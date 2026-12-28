# Integrar animaciones aprobadas en una demo de prueba

Andy autoriza integrar los recursos existentes para mostrar una demo con el fondo nuevo y las animaciones finales de Mugi. Completa el trabajo y las verificaciones; no te limites a proponer un plan. No hace falta producir dibujos nuevos.

## Ubicación y alcance

Raíz: `C:/workspace/Mugi-Compartido`.

- Demo actual: `app/`. Consérvala intacta durante esta integración.
- Destino preparado: `pruebas/demo-animaciones-v14/`. Ya contiene una copia del demo actual con el fondo Asagao de Gemini. Trabaja aquí.
- Recursos completos: `assets/animaciones_v14/`.
- Respaldo del demo anterior: `respaldos/app-antes-animaciones-20261224-101220.zip`.

## Lee solo lo necesario

1. `assets/animaciones_v14/01_Demo_Actual_v14/GUIA_Claude_v14.md`.
2. El `index.html` y los módulos activos de ese demo como referencia funcional; `ataques.html` permite revisar los ataques y `laboratorio.html` los movimientos.
3. El código actual de `pruebas/demo-animaciones-v14/`, especialmente `js/fondos.js`, `js/game.js` y `js/sprites.js`.
4. Consulta `04_Capas_Mugi_Movimiento/` solo para capas y clips de dirección que necesites. Sus atlases incluyen `walk`, `walk_left`, `idle` e `idle_left`.
5. `05_Animaciones_Originales/` es referencia histórica, NO una versión superior a v14.

No cargues todos los PNG ni leas todo el manifiesto en contexto: usa rutas, metadatos y hashes. Hay un video de referencia final `Vista_Previa_Mugi_Impacto_Tinta_v14.webm` en la carpeta de recursos.

## Integración requerida

Conserva el fondo nuevo, el selector de fondo anterior, el encuadre proporcional, la adaptación móvil, el reconocedor de escritura y el flujo narrativo de la demo actual. Integra el comportamiento aprobado de v14 adaptándolo a sus posiciones, cámara, escalera y colisiones; no reemplaces ciegamente todo `game.js` ni devuelvas la demo al escenario viejo.

- Caminata y reposo: utiliza los clips existentes para cada dirección, con escala y apoyo de pies estables. No reflejes todo el sprite con `scale(-1,1)` para cambiar de dirección.
- Salto: reutiliza el controlador y los recursos aprobados de v14, incluyendo anticipación, vuelo y aterrizaje que estén disponibles. Evita estirar el cuerpo o inventar extremidades.
- Expresiones y pincel: recupera los módulos aprobados de vida, parpadeo, respiración y gotas discretas. No hagas que el pincel cambie de mano ni atraviese la mano.
- Ataques estándar: recupera las variantes aprobadas y un único evento de lanzamiento por ejecución.
- Precisión admitida mayor que 90: utiliza la ulti final de v14 con retrato estable, espiral líquida, escritura del trazo del jugador, salida de la misma letra, vuelo e impacto. Con 90 o menos conserva el ataque estándar. No cambies el reconocedor para favorecer la puntuación.
- Reutiliza el orden de carga documentado para escritura, luz, retrato, espiral, tinta viva, impacto y juego, junto con las dependencias de movimiento que requiera v14.
- Mantén 2,62 s de cinemática y 0,21 s de vuelo como referencia normal; no aceleres toda la física para conseguirlo.
- Conserva pausa, reinicio, cancelación, omisión de la ulti y movimiento reducido. El daño ocurre una sola vez al impacto; los efectos no crean daño ni proyectiles adicionales.

## Conservación obligatoria

Mugi conserva exactamente sus imágenes, proporciones, volumen, ropa y colores. Es zurdo anatómicamente siempre: de frente, el pincel está a la derecha del espectador. No redibujes ni regeneres assets; no deformes hombro, codo o muñeca. No reactives `mugi-cinematic.js`, `mugi-joints.js` ni el rig antiguo del brazo; algunos archivos históricos están incluidos únicamente como archivo de etapas anteriores.

La ulti usa el retrato completo estable, con el brazo y pincel incorporados, y tinta autónoma que escribe. Conserva la implementación final, no la versión antigua del brazo que escribe mediante articulaciones.

Verifica por SHA-256 que las imágenes de origen integradas permanezcan idénticas. Si un recurso de dirección necesario realmente no existe, identifica exactamente cuál y usa temporalmente la pose aprobada disponible, sin espejarla ni inventar otra anatomía. No declares resuelta una animación ausente.

Sumi mantiene su función y diseño actuales. No agregues música, voces ni sonidos nuevos para esta tarea.

## Historia y escenario

La foto está en el álbum pero descolorida. La puerta real falta; al vencer al monstruo se recupera tinta, se colorea la foto y esta se vuelve una salida real. Nadie robó la foto ni el torno. Mantén la pared vacía del fondo y la puerta independiente del escenario.

## Verificación y entrega

Prueba en navegador servido localmente, sin depender solo de abrir el HTML como archivo. Usa un puerto libre y comunica la URL exacta. Incluye escritorio y viewport móvil, sin alterar datos de otros proyectos.

Comprueba carga sin errores ni recursos faltantes; caminar en ambos sentidos; reposo; saltar y aterrizar en andén y escalera; transiciones sin cambios de tamaño; ataques estándar y especial mayor que 90; un proyectil y un daño por ataque; impacto en menos de tres segundos aproximadamente; pausa, omisión y reinicio durante la ulti; movimiento reducido; recolectar tinta, restaurar la foto y salir.

Los botones de simulación deben identificarse como herramientas de prueba, separados del reconocimiento real. Usa pruebas existentes de v14 cuando apliquen y añade solo verificaciones necesarias para los cambios de integración. No presentes resultados históricos como pruebas ejecutadas sobre esta nueva demo.

Entrega la demo funcionando en `pruebas/demo-animaciones-v14/`, la URL para verla y un informe breve `instrucciones/RESULTADO_INTEGRACION_CLAUDE.md`: cambios, pruebas realmente ejecutadas, limitaciones pendientes y hashes de los assets conservados. No reemplaces `app/` todavía: Andy quiere revisar primero cómo queda esta demo.
