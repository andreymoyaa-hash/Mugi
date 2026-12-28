# Sumi animado v03 (correcciones de boca): informe

Fecha: 26 de diciembre de 2026. Copia nueva basada en `sumi-animado-v02`; las demos anteriores quedan intactas. No toca `app`, al Sumi del juego ni a Mugi.

## Cómo abrirla

- Con el servidor activo: http://127.0.0.1:8117/
- Si el servidor se detuvo: doble clic en `abrir-demo.cmd` (dejá esa ventana abierta).
- Sin servidor: doble clic en `index.html`. Funciona igual.

## Qué cambió

Según el manifest de `sumi_capas_v04`:

- `boca_cerrada_amable_sin_conexion` reemplaza a la cerrada anterior, en el diálogo y en Reposo y Descanso.
- `boca_redondeada_centrada` reemplaza a la redondeada anterior.

Las otras 10 capas son las mismas. Ninguna boca se recentra por código.

También hay un botón nuevo, **Tamaño de juego**, que muestra a Sumi con el alto que tiene hoy en el juego para esa pantalla.

## Transiciones a tamaño real de juego

El Sumi actual ocupa 118 de las 540 unidades de alto de la escena, medido en `demo-animaciones-v14`. Con ese alto:

| Pantalla | Alto de Sumi | Salto mediana → redondeada, antes | Ahora |
|---|---|---|---|
| 1920×1080 | 203 px | 1,9 px | 0,04 px |
| 1280×720 | 124 px | 1,2 px | 0 px |
| Celular acostado | 170 px | 1,5 px | 0,03 px |
| Celular parado | 92 px | 0,9 px | 0,03 px |

- La nariz no cambia ningún píxel al alternar bocas y nada se mueve fuera de la boca.
- Las cuatro bocas se distinguen en las cuatro pantallas. En celular parado la sonrisa cerrada es tenue.
- La respiración equivale a cerca de 1 px o menos: a ese tamaño casi no se nota.

## Verificación

`python verificacion/ejecutar.py` pasó 60 de 60 comprobaciones en Chrome. Entre ellas:

- Ritmo: 60.000 cuadros con el mismo azar coinciden con la v02 en diálogo, parpadeo, respiración y cola.
- Las cuatro bocas del diálogo coinciden con las recomposiciones de referencia de v04.
- Neutral sigue coincidiendo con la pose maestra v03, sin huecos nuevos.
- Los 12 PNG son copias idénticas de los originales.

Los tamaños de celular son emulados en Chrome, no en un teléfono real.

## Para cuando se integre al juego

El juego dibuja sin suavizar. A tamaño de celular parado, así se pierde parte de la línea de la sonrisa cerrada. Esta demo achica la imagen por mitades y la línea queda completa; conviene hacer lo mismo con Sumi en el juego.

## Pendientes

- Aprobación de Andy antes de llevarlo al juego.
- Boca de alegría, boca de preocupación, y ojos y cejas de las expresiones.

## Capturas

En `capturas/`: `tamano-de-juego` (las cuatro bocas en tamaño real y ampliadas), `juego-1080`, `juego-720`, `juego-celular`, `bocas`, `dialogo`, los estados, `movil` y `extremos`.
