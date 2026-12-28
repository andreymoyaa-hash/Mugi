# Sumi animado v02 (bocas de diálogo): informe

Fecha: 26 de diciembre de 2026. Copia nueva de `sumi-animado-v01`, que queda intacta. No toca al Sumi del juego ni a Mugi.

## Cómo abrirla

- Con el servidor activo: http://127.0.0.1:8116/
- Si el servidor se detuvo: doble clic en `abrir-demo.cmd` (dejá esa ventana abierta).
- Sin servidor: doble clic en `index.html`. Funciona igual.

## Qué se agregó

- Las tres bocas de `sumi_capas_v03`: pequeña, mediana y redondeada. El resto son las capas v02 que indica su manifest.
- Botón **Diálogo de prueba**: 3 o 4 frases (entre 3,6 y 7,1 s en total) que alternan cerrada, pequeña y mediana, con pausas de 0,4 a 0,8 s. La redondeada aparece una vez por diálogo. Al terminar queda la boca cerrada.
- Otro toque lo detiene; Pausar también lo congela. Desde otro estado, Sumi pasa primero a Reposo.
- Parpadeo, respiración y cola siguen durante el diálogo. La inclinación de cabeza se suspende para que la nariz no gire.
- Con movimiento reducido solo cambia la boca.

Es un ritmo aproximado, sin voz ni sincronización fonética.

## Verificación

`python verificacion/ejecutar.py` pasó 50 de 50 comprobaciones en Chrome:

- Hocico: al cambiar de boca, 0 píxeles distintos fuera de la zona de la boca, con los cuatro párpados y a tres alturas de respiración.
- Nariz: 0 píxeles distintos con todas las bocas, también en el lienzo visible durante un diálogo completo. En pantalla solo sube y baja con la respiración, junto con toda la cabeza.
- Cada boca nueva coincide con su recomposición de referencia (0 píxeles distintos).
- 300 diálogos simulados: todos terminan con la boca cerrada.
- Neutral sigue coincidiendo con la v03, y no hay huecos nuevos en 420 combinaciones de movimiento.
- Los 12 PNG son copias idénticas de los originales.

## Para mirar en el dibujo

- La boca cerrada incluye la línea que baja de la nariz; las abiertas no la tienen, así que esa línea aparece y desaparece al hablar.
- La redondeada está centrada unos 8 px (una celda) a la derecha de la mediana.

No corregí ninguna de las dos porque habría que cambiar los PNG.

## Pendientes

- Que Andy apruebe el ritmo y las bocas antes de llevarlas al juego.
- Etapa 2 del manifest: sonrisa de alegría, preocupación suave, y ojos y cejas de las expresiones.

## Capturas

En `capturas/`: `bocas` (las cuatro juntas), `dialogo`, los estados, `movil` y `extremos`.
