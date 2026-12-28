Claude, implementá la segunda versión jugable de Asagao. Trabajá en C:\workspace\Mugi-Compartido. Usá pruebas/asagao-jugable-v01 como base y entregá una sola demo en pruebas/asagao-jugable-v02/index.html. Conservá v01, app, originales y progreso anterior. No publiques ni invoques servicios de pago. Trabajá hasta probar el recorrido completo.

Leé solo las secciones pertinentes del checklist y de 02_CLAUDE_ASAGAO.md. Este encargo tiene prioridad. El grafo predeterminado apunta a v14, verificá siempre el código de Asagao. Revisá en particular js/game.js, actores.js, escena.js, vowel-fx.js, art/art.js y la interfaz. Reutilizá lo aprobado de v11 y v14. No leas atlas incrustados en el chat ni generes informes intermedios. Conservá los ataques de las cinco vocales, la ulti desde 90 %, el reconocedor, los cinco sellos, el álbum y la salida IC.

1. Prólogo jugable en pixel art
Reemplazá el inicio apresurado por escenas breves en el mundo del juego, con cámara lateral, actuación y diálogos avanzables. Permití saltar el prólogo y volver a verlo. Mugi viaja a Japón para visitar a su amigo Sumi. Sumi lo recibe y ambos toman el tren hacia Asagao. El tren se detiene, abren las puertas del vagón y bajan al andén. Allí encuentran un álbum olvidado con un pincel japonés sujeto al lomo. El pincel aparece en la mano izquierda solo después de recogerlo. Antes, usá capas sin pincel y conservá el volumen de la mano. No espejes a Mugi ni estires el brazo.

Guion base, una intervención por avance. Dejá que los gestos y los silencios cuenten parte de la historia.
- Mugi, al llegar: «¡Sumi! ¡Al fin llegué a Japón!»
- Sumi, saludando: «¡Mugi! Qué bueno verte. Vení, que ya sale nuestro tren.»
- Al bajar en Asagao, Mugi mira el banco: «¿Ese álbum es tuyo?»
- Sumi se acerca: «No… Alguien se lo debe haber dejado. Llevémoslo a objetos perdidos.»
- Mugi: «Mirá, tiene un pincel.»
- Al tomarlo, una gota luminosa recorre las cerdas y el álbum se abre solo. Mugi se sorprende. Sumi: «¿Viste eso? ¡El pincel te eligió!»
- Mostrá fotos a color y una foto de la misma estación gris, incompleta y con bordes de tinta. Mugi: «Esa es nuestra estación… ¿Por qué le falta el color?»
- La cámara compara la foto con el lugar real. Falta la salida del lector IC. Sumi: «¡Mugi, la salida tampoco está acá!»
- Una gota escapa de la página. Sumi: «¡Se mueve! Probá escribir あ con el pincel. Yo te enseño.» Enlazá con el primer frasco y la lección sin repetir el tutorial.
Nadie robó la salida. No confundas las puertas del vagón con el acceso de salida de la estación. Al terminar, retomá el compromiso de llevar el álbum a objetos perdidos.

2. Tren y restauración
Redibujá o reconstruí los elementos deficientes con sprites o capas de pixel art originales y reutilizables. Evitá cajas genéricas, imágenes estiradas y simples fundidos. Igualá densidad de píxel, contornos, perspectiva y luz del andén de Gemini. Separá fondo, tren, puertas, luces, reflejos y primer plano. Si el fondo ya tiene un tren pintado, resolvé ese tramo para que nunca se vean dos superpuestos. El tren entra con velocidad, desacelera progresivamente, se asienta suavemente y solo entonces abre las dos hojas deslizantes. Alineá el umbral al piso. Coordiná descenso y cámara. Evitá temblores, saltos de escala y movimiento del andén mientras los personajes están quietos.

La salida necesita tres estados visuales reales: ausente, materializándose y recuperada. El fondo de Gemini ya contiene torniquetes. Prepará una placa limpia para ocultar el acceso correspondiente mientras falta y evitá que haya duplicados al restaurarlo. Conservá el encuadre. Al derrotar a Sumimori, el jugador recoge la tinta y la aplica sobre la foto. El color se expande desde la gota. La imagen de la salida se desprende de la página, viaja al punto exacto del escenario y se convierte en un torniquete japonés con volumen, paneles, lector IC, indicador y aletas móviles. Usá el mismo dibujo en la foto y el mundo. Mantené bloqueado el paso durante la transición. Activá el lector al terminar. Mugi pasa su tarjeta, el indicador cambia, las aletas abren y ambos salen. Verificá capas, oclusión y colisiones al cruzar.

3. Sumi y expresiones
Al retroceder Mugi, Sumi debe girar y seguirlo desde detrás en la nueva dirección. Usá distancia objetivo, zona muerta, velocidad limitada y una pequeña tolerancia antes de invertir para evitar oscilaciones. No calcules el destino siempre a la izquierda de Mugi. Si se cruzarían, resolvé el cambio de lado con una maniobra visible, por ejemplo un saltito corto de Sumi por detrás con separación vertical y trayectoria libre. Nunca teletransportes, superpongas los cuerpos ni bloquees a Mugi. En paredes, bancos, bordes y combate elegí un punto seguro. Si no hay espacio, que espere y se reincorpore. Conservá libro, lápiz, cola, escala y apoyo. Para Mugi mantené siempre el pincel zurdo, incluido al frenar hacia la izquierda.
Revisá expresiones de ambos durante saludo, hallazgo, sorpresa, enseñanza, quietud, caminata, giro, salto, daño, acierto, fallo, ulti y despedida. Priorizá reacción sobre expresión automática, parpadeos independientes y boca solo del hablante. Sin saltos de hocico, reinicios de pasos ni cambios de diseño.

4. Escritura, diálogos y corazones
Rediseñá la caja inferior con retrato pixel art del hablante, nombre, texto legible en español con voseo y señal de avance. Máximo dos o tres líneas por página según pantalla. Primer toque completa el texto y el siguiente avanza. Sin tapar pies, peligro, frascos o lector. Respetá áreas seguras y evitá que el mismo toque cierre dos diálogos. Paleta azul noche #161F2B, panel #223143, crema #F4F1E9, menta #8ED9CB y naranja #EAA078. Revisá tildes y glifos japoneses.
En escritura, priorizá un lienzo cuadrado amplio y despejado. Mostrá el sonido pedido, progreso y botones claros de pista, deshacer, borrar y lanzar. Admití mouse, lápiz y dedo. Evitá desplazamiento accidental y pérdida de trazos al redimensionar. El mundo se ralentiza, el trazo responde en tiempo real. Separá la demostración del intento libre. Feedback breve y útil en vez de solo un porcentaje.
Rehacé los corazones como sprites pixel art coherentes, con fondo contrastante, borde oscuro, brillo y estados lleno y vacío. Mantené los tres puntos de vida. Animá solo el corazón afectado y distinguí la vida de Mugi de los cinco sellos de Sumimori. Sin tapar la escena en móvil.

5. Pistas y ataques enemigos
En la batalla final Sumi ayuda a Mugi. Cada sello pide solo el sonido de una de las cinco vocales. Botón «Pista de Sumi» disponible desde el primer intento. Primera ayuda: pista verbal específica y cantidad de trazos. Segunda: Sumi demuestra el orden y sentido usando kana-data.js. Ocultá el modelo al volver a escribir, sin otorgar aciertos automáticos. Después de dos fallos ofrecé ayuda de forma amable. Conservá el intento previo, el sello y los corazones. No castigues al jugador por consultar la pista. Evitá impactos al salir de la ayuda.
Dale a la Gota anticipación, ataque y recuperación. Sumimori alterna gota en arco con zona de caída señalada, onda baja que se salta y ráfaga espaciada con ruta de escape. Usá señales de silueta y suelo además de color. La flor se ilumina antes de atacar, reacciona a los impactos y pierde un sello por vocal correcta, incluso con el ataque doble de い. Aumentá dificultad gradualmente, sin ataques inevitables ni daño múltiple por el mismo contacto. Respetá pausa, lección, pista, escritura y ulti. Limpiá proyectiles al morir o reiniciar.

6. Verificación y entrega
- Reproducí sin saltos desde llegada hasta salida. Revisá también saltar prólogo, repetir y recargar.
- Probá diez cambios de dirección seguidos, frenadas, paredes, saltos y transición 12→01. Inspeccioná expresiones y accesorios en ambos sentidos.
- Probá cada vocal correcta e incorrecta, ayuda, dos fallos, deshacer, reintentar, daño, derrota, victoria, restauración y tarjeta. Comprobá 89/90/100 y diferenciá puntajes simulados de trazos reconocidos.
- Revisá escritorio y móvil horizontal y vertical. Indicá si es emulación. Comprobá consola, recursos, legibilidad y ausencia de colisiones invisibles.
- Dejá una sola demo v02 con lanzador Windows y servidor local en un puerto libre, sin cerrar 8127 ni 8128. Abrila. Actualizá el checklist con lo verificado y anotá cualquier arte provisional. Si falta una ilustración no detengas el resto ni gastes créditos externos. Entregá enlace, controles y pendientes reales en un solo mensaje breve.
