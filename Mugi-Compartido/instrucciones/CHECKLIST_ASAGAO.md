# Asagao · Primer encuentro
Base de trabajo 27/12/2026. Cada responsable marca lo probado y deja la próxima acción aquí. Las propuestas no implican aprobación final.

## 1 · Arte y escala
- [x] Gemini entregó assets/propuestas/asagao_gemini_01/anden.png (1344 × 756) y gota.png (1024 × 1024).
- [x] Reutilizar el recorte transparente de 680 × 728 en pruebas/mugi-sumi-caminata-v05/gota.png. Respetar originales.
- [x] Componer caminata y expresiones v11 con andén, Gota flotante y sombra. Vista local Asagao-Encuentro-01.html. Prueba de movimiento en sitio, sin combate.
- [ ] Andy revisa escala, contraste, nitidez y posición frente al torniquete. El fondo se amplía a 2240 × 1260 en el lienzo. Revisar a tamaño real antes de pedir más resolución.

## 2 · Próxima tanda local · Claude y ChatGPT
Demo: pruebas/asagao-jugable-v01/index.html, puerto 8128, se abre con Abrir-Asagao.cmd. Probado el 27/12/2026 en Chrome automático, con teclado y mouse en 1280 × 800 y con toques emulados en 812 × 375. No se probó en un celular real ni con escritura de una persona.
- [x] Reutilizar controles, escritura, daño y álbum de v14 sin modificar v14.
- [x] Avance real, Sumi que sigue y se detiene, frenado y reposo. Sin espejar a Mugi: hacia la izquierda usa los clips de v14.
- [x] Gota con aviso, ataque, impacto y derrota con tinta. Se esquivan sus cinco variantes al retroceder.
- [x] Sumi enseña あ い う え お y se escribe de memoria en cámara lenta. Vacío, otra vocal y garabato se rechazan sin ataque.
- [x] Cinco ataques con un solo daño por acierto. Umbral de ulti con puntajes simulados: 89 estándar, 90 y 100 ulti.
- [x] Frascos y placa. Sumimori pide las cinco vocales mezcladas, un sello por acierto. Derrota y reintento.
- [x] La salida falta y no se puede pasar hasta aplicar tinta a la foto. Después aparece la puerta y el lector IC termina el nivel.
- [x] Pausa, reinicio, recarga en cada etapa y progreso en clave propia. Sin errores de consola ni recursos faltantes.
- [ ] Andy prueba con su mano la escritura, sobre todo い y う, y en un celular real.
- [ ] Decidir arte faltante: Sumi hacia la izquierda, frenado de Mugi hacia la izquierda, puerta y álbum en pixel art.

## 2b · Asagao v02 · Claude
Demo: pruebas/asagao-jugable-v02/index.html, puerto 8129, se abre con Abrir-Asagao-v02.cmd. La v01 queda intacta en 8128. Probado el 27/12/2026 en Chrome automático: escritorio 1280 × 800, y celular emulado en 812 × 375 y 390 × 844. No se probó en un celular real ni con escritura de una persona.
- [x] Prólogo jugable entero, saltable y para volver a ver sin tocar la partida: llegada, tren, viaje, banco, álbum, pincel, foto y primera gota.
- [x] Tren por capas que frena de a poco, se acomoda y recién ahí abre las puertas. Un solo tren en escena.
- [x] Pincel en la mano izquierda desde que lo toma. Antes, Mugi sin pincel. Nunca espejado.
- [x] Sumi sigue por detrás hacia ambos lados y cruza con un salto. Diez cambios de dirección seguidos sin superponerse, oscilar ni teletransportarse.
- [x] Caja con retrato y texto por pasos. Corazones en pixel art separados de los sellos de Sumimori.
- [x] Escritura con pista hablada, demostración de trazos que conserva el intento, deshacer, borrar y respiro al salir.
- [x] Gota y Sumimori avisan en el piso. Arco, ola y ráfaga se pueden esquivar. Un corazón por golpe. Sin proyectiles tras la derrota.
- [x] Umbrales con puntajes simulados: 30 y 89 estándar, 90 y 100 ulti. Aparte, las cinco vocales reconocidas con trazos automáticos dibujados sobre el lienzo.
- [x] Salida ausente, materializándose y recuperada, con el mismo dibujo en la foto y en la estación. Paso cerrado hasta pasar la tarjeta IC.
- [x] Recarga en cada etapa, derrota, reintento y final. Sin errores de consola ni recursos faltantes.
- [ ] Andy prueba escribir a mano y en un celular real, y revisa ritmo del prólogo y dificultad.
- [ ] Arte provisional: tren, vagón, álbum, salida, valijas y estación de llegada dibujados por código; Mugi sin pincel y Sumi hacia la izquierda derivados de lo aprobado.
- [ ] Los hilos de tinta pintados en el fondo de Gemini siguen a la vista después de restaurar la salida. Falta una placa limpia del andén.

## 2c · Asagao v03 · Claude
Demo: pruebas/asagao-jugable-v03/index.html, puerto 8130, se abre con Abrir-Asagao-v03.cmd. Capítulo 1 completo según storyboard-01, sobre una copia de v02 y con las capas de asagao_storyboard_01. v01 y v02 quedan intactas. Probado el 27/12/2026 en Chrome automático: capítulo entero en escritorio 1280 × 800 y en celular emulado horizontal; en vertical, solo la introducción.
- [x] Viñetas 01 a 08, 17 y 18 animadas por capas, con pausa, salto y repetición. 08B pasa a pantalla completa y 08C entrega el control sin corte.
- [x] Encuentros 09 a 13 con demostración, práctica y descubrimiento en la foto. 14 con líneas por evento, que no se repiten al reanudar.
- [x] 15 solo como ayuda o derrota. Reintentar vuelve al encuentro sin perder frascos.
- [x] Foto restaurada en 16, dos cruces con su propia tarjeta en 17 y cierre con la foto en 18.
- [x] Sumi se aparta en profundidad, sin saltos. Mugi sin pincel hasta 07B y luego siempre zurdo.
- [x] Textos en español neutro, dibujados por código y editables en js/dialogos.js.
- [ ] Andy prueba escribir a mano y en un celular real, y revisa ritmo y dificultad.
- [ ] Falta una placa limpia del andén: los hilos de tinta pintados en el fondo siguen a la vista después de restaurar.

## 2k · Combate contra Karakasa v01 · Claude
Demo: pruebas/karakasa-asagao-v01/index.html, puerto 8134, se abre con Abrir-Karakasa.cmd. Demo aparte: copia lo necesario de asagao-jugable-v05 y las 24 poses y dos fondos de asagao_online_06. v03, v05 y la entrega quedan intactas. Probado el 28/12/2026 en Chrome automático: combate completo en escritorio, celular emulado horizontal y vertical.
- [x] Poses 01 a 24 con el ancla del manifest, una sola escala y sin suavizado. La 07 usa el eje del cuerpo.
- [x] Salto, lengua, tornado y lluvia: avisan antes, golpean si no se esquiva y se pueden esquivar, también con la prisa de la segunda mitad.
- [x] 89 % quita 12 y usa 21. 90 % quita 20 y usa 22 y 23. Al agotarse la vida, 24, regreso del color y 01.
- [x] Escribir nunca cuesta corazones. Pistas, ejemplo, repaso, pausa, derrota, reintento y movimiento reducido.
- [ ] Andy prueba escribir a mano y en un celular real, y revisa ritmo y dificultad (ajustes al inicio de js/combate.js).
- [ ] Sin usar por ser de Historia: Suzuri, portal, accidente, pinceles, otros yokai y fondo del mundo de tinta.

## 3 · Gemini solo para faltantes confirmados
- [ ] Revisar inventario antes de pedir foto del álbum, puerta recuperada, jefe o poses adicionales. Agrupar faltantes en un solo brief con escala y referencias.
- [ ] Revisar un montaje conjunto antes de nuevas generaciones.

## Contexto mínimo
Leer este archivo y solo la sección necesaria del proyecto. No abrir HTML autónomo en el chat porque lleva imágenes incrustadas. Fuente de la prueba en pruebas/mugi-sumi-caminata-v05/encuentro01.html. Actualizar el checklist sin duplicar informes. Resumir cambios, evidencia y pendientes en un mensaje por tanda.
