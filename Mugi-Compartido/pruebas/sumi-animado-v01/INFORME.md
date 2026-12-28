# Sumi animado v01: informe

Fecha: 25 de diciembre de 2026. Demo independiente: no reemplaza al Sumi del juego ni toca a Mugi.

## Cómo abrirla

- Con el servidor activo: http://127.0.0.1:8115/
- Si el servidor se detuvo: doble clic en `abrir-demo.cmd` (lo inicia y abre el navegador; dejá esa ventana abierta).
- Sin servidor: doble clic en `index.html`. Funciona igual.

## Qué hace

| Pedido | Resultado |
|---|---|
| Parpadeo | Cada 2,8 a 5,5 s, con alguno doble. Cambio duro entre los cuatro dibujos de ojos. |
| Respiración | Torso y cabeza bajan hasta 5 px de 1024 y vuelven. Las piezas no se escalan y los pies no se mueven. |
| Cola | Uno o dos vaivenes y luego una pausa. Gira entre −4° y +2°; más arriba tocaría la manga. |
| Cabeza | Inclinación ocasional de hasta 1°. Con 1,2° aparecía un hueco de 8 px junto al hombro, por eso quedó en 1°. |
| Botones | Pausar, reducir movimiento y cuatro estados: Reposo, Contento, Descanso y Neutral v03. |

Reducir movimiento detiene todo, también el parpadeo, y respeta la preferencia del sistema.

## Verificación

`python verificacion/ejecutar.py` pasó 32 de 32 comprobaciones en Chrome:

- Neutral contra `sumi_pose_maestra_v03.png`: 0 píxeles distintos de 1.048.576, también con el botón Neutral v03.
- 420 combinaciones de respiración, cola y cabeza: ningún hueco nuevo en cuello, cola ni ruedo.
- 10 minutos simulados por estado: ritmos y topes correctos.
- Botones, encuadre completo en escritorio y en 390 px, y apertura sin servidor: correctos.
- Las 9 capas de `art/` son copias idénticas de `sumi_capas_v02`.

Las pruebas no juzgan si el movimiento se siente natural: eso falta que lo mire Andy.

## Ajustes al dibujar

Los PNG no se modificaron. Al armar las piezas en memoria:

- `cuerpo_base` se separa por el ruedo de la chaqueta; al exhalar, el torso tapa unos píxeles de los muslos.
- `cuerpo_base` trae dos motas que son contorno de la cabeza y de la cola: ahora acompañan a esas piezas.
- `cola_neutral` trae un filo del contorno de la chaqueta y del muslo: queda quieto y la cola se completa con su propio pelaje.

Conviene corregir esos detalles en una próxima versión de las capas.

## Pendientes

- Aperturas de boca pequeña, mediana, redondeada y de alegría. No hay sincronización de diálogo.
- Ojos y cejas de alegría, concentración y sorpresa. «Contento» usa los ojos y la boca abierta de la v03; no es la expresión final de alegría.
- Aprobación de Andy antes de llevarlo al juego.

## Capturas

En `capturas/`: `reposo`, `contento`, `descanso`, `neutral`, `movimiento-reducido`, `movil` y `extremos` (cada movimiento en su tope).
