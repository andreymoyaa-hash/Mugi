# Mugi: ataques y expresiones

Primera propuesta animada para el demo de Mugi Aprende Japonés. Conserva el mapache gris, la sudadera lavanda, el antifaz oscuro, la cola con anillos y el pincel japonés de la propuesta aprobada.

## Revisar

Abre `preview.html` en el navegador. No necesita instalación, servidor ni conexión. Cada tarjeta permite reproducir, pausar, revisar fotogramas y reducir la velocidad.

Cada carpeta en `animations/` contiene su GIF de referencia, sus PNG transparentes individuales, un atlas PNG y su propio `animation.json`. El archivo `manifest.json` reúne los tamaños y tiempos reales: no asumas que todos los clips tienen las mismas dimensiones.

## Acciones y uso propuesto

| Identificador | Uso | Reproducción en juego |
| --- | --- | --- |
| `attack_brush` | Pincelada tras acertar un hiragana | Una vez |
| `attack_charge` | Disparo con carga acumulada | Una vez |
| `attack_ultimate` | Gran pincelada especial | Una vez |
| `expression_happy` | Celebrar una respuesta correcta | Bucle breve, hasta cambiar de estado |
| `expression_surprised` | Reaccionar a la puerta desaparecida | Una vez |
| `expression_focus` | Esperar mientras el jugador escribe | Bucle |
| `expression_victory` | Celebrar al colorear la fotografía | Una vez |

## Instrucción de integración

Integra estos clips en el demo existente sin cambiar su historia ni su sistema de reconocimiento de escritura. Mugi usa el pincel; Sumi sigue siendo quien acompaña el aprendizaje.

1. Usa los PNG o atlas como sprites del personaje. Los GIF son referencias visuales y se repiten aunque una acción deba reproducirse una sola vez en el juego.
2. Lee las dimensiones, coordenadas y duraciones de cada `animation.json`. Los atlas están ordenados por filas, de izquierda a derecha. No tienen margen ni separación entre celdas.
3. Conserva un origen constante por clip y el lienzo completo de sus fotogramas. No recortes ni centres cada pose individualmente. Revisa y ajusta un desplazamiento común por clip para que los pies coincidan con el suelo del demo al pasar entre acciones; son animaciones generadas de forma independiente.
4. No permitas que la caja de colisión cambie con la cola, los efectos o el pincel. Define una caja de cuerpo estable y mueve el personaje mediante la lógica del juego.
5. Desactiva el suavizado de Canvas (`ctx.imageSmoothingEnabled = false`) y usa `image-rendering: pixelated` en CSS. Mantén la escala uniforme y evita el desenfoque y posiciones fraccionarias de cámara.
6. Para ataques y reacciones de una sola ejecución, reproduce todos los fotogramas una vez y vuelve al estado de reposo existente. Alegría y concentración pueden repetirse mientras el estado siga activo. Elimina el bucle automático de los ataques.
7. Revisa la fase del golpe en la vista previa y fija un evento de lanzamiento en el fotograma adecuado. `releaseEvent.frame` queda deliberadamente en `null`: no se verificó ese instante dentro del demo. Genera un solo proyectil por ataque, no uno por fotograma.
8. La tinta o los destellos pequeños visibles forman parte de la imagen del personaje. Programa por separado los proyectiles, el impacto, el daño, la barra de carga y los efectos grandes; no están entregados como capas independientes.
9. Mientras el jugador dibuja, conserva la ralentización del mundo y el lienzo sin guía que ya funcionan en el demo. Usa la concentración como estado de espera. Una letra válida puede activar la pincelada y el proyectil; el recurso visual no implementa el reconocimiento.
10. No uses los fotogramas del ataque como movimiento de desplazamiento. No añadas daño extra por la repetición visual del GIF. Impide que una animación pendiente dispare después de pausar, cancelar o salir del combate.

## Alcance

Estos son fotogramas renderizados de cuerpo completo y una dirección principal, no un rig con ojos, boca, brazos y cola por capas. Son una propuesta visual para revisar e integrar: aún se debe comprobar el tamaño, la alineación al suelo y la sincronización del disparo dentro del demo real. No incluye a Sumi ni modifica archivos del juego.
