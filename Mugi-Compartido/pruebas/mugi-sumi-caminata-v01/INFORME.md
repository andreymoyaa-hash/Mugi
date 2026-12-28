# Mugi y Sumi: caminata conjunta v01

Estado: la demo funciona; **la caminata de Sumi todavía no se puede aprobar**. El problema está en los dibujos 07 a 12, no en la reproducción.

**Para abrirla:** doble clic en `abrir-demo.cmd`, o http://127.0.0.1:8122/ con el servidor en marcha.

## Qué debe corregir ChatGPT
La comparación cuadro a cuadro con Mugi está en `capturas/comparativa-12-cuadros.png`.

**Error principal:** la pata derecha (la más cercana) da dos pasos seguidos y la izquierda nunca pasa adelante. En 03 y 04 avanza la derecha, y está bien. En 07, 08 y 09 debería avanzar la izquierda, pero vuelve a avanzar la derecha: el muslo levantado está dibujado por delante del otro.

| Cuadro | Qué se ve | Qué corregir | Prioridad |
|---|---|---|---|
| 07 | La derecha, que apoyaba en 06, aparece levantada | Derecha apoyada, un poco más atrás que en 06. La izquierda pasa **por detrás** de ella, con el pie bajo | Alta |
| 08 | Casi repite el 04 | Derecha apoyada atrás, completa y delante. La izquierda, levantada hacia adelante, sale **por detrás** del muslo derecho | Alta |
| 09 | Igual que el 08, con el pie más bajo | Izquierda adelante, por detrás de la derecha, con el talón por tocar el suelo | Alta |
| 10 | El muslo derecho está levantado y adelantado | Izquierda apoyada adelante; derecha atrás, en puntas, sin levantar el muslo | Alta |
| 11 | La derecha sigue adelantada y doblada | Como el 10, acercándose a la pose 01 | Alta |
| 12 | El pie izquierdo apoyado se corre 19 px hacia adelante al pasar al 01 | Pie izquierdo en el mismo lugar que en el 01 (x de 214 a 274); derecho atrás, bajando al suelo | Media |

Los pies izquierdos de 10 y 11 también están atrasados: el borde delantero cae en x=249 y 243, contra 274 en el 01. Conviene llevarlos a ese lugar.

**Del 01 al 06 los dejaría como están.** El 03 se lee bien pese al cruce.

**Bordes, en los 12 cuadros:** Sumi tiene contornos semitransparentes y restos casi invisibles alrededor; Mugi tiene bordes duros. Conviene exportar cada píxel totalmente opaco o totalmente transparente. A simple vista, el contorno de Sumi también es algo más fino.

## Revisión de las poses
| Punto | Resultado |
|---|---|
| Cabeza | Estable de costado (1 px). De alto baja a saltos: 8 px en el 04 y 7 en el 09 |
| Ojos | Distancia estable (57 a 59 px) |
| Volumen, cola, puntero y libro | Consistentes; no vi cambios de tamaño ni accesorios que salten |
| Tamaño junto a Mugi | Coherente con la misma escala; Sumi es un 6 % más alto |
| Alternancia de patas | **Falla del 07 al 12** |
| Enlace 12 a 01 | El cuerpo enlaza bien; el pie izquierdo resbala hacia adelante |

## Cómo está hecha
- `js/sprites.js` es el reproductor de Mugi en v14, convertido para admitir más de un personaje. Mugi se dibuja idéntico al original, píxel por píxel, en los 12 cuadros de caminata y 12 de reposo.
- Fondo, reposo y efectos del pincel usan copias sin cambios de v14.
- Los dibujos de los dos son copias exactas. Ambos usan 80 ms por cuadro y la escala del juego (0.44).
- **Ajustes de altura de Sumi** (`art/sumi/ajustes.json`), en px de la celda: 02 y 05, +1; 04, −3; 08, +1; 09, −2. Suavizan la cabeza. La casilla del panel los apaga y muestra el dibujo original.

## Limitaciones
- **Velocidad:** en el juego Mugi avanza a 270 px/s, demasiado para el largo de estos pasos, y patina. La demo usa 110, que lo reduce bastante; 270 se puede elegir en el panel.
- **Patinaje que queda:** del 10 al 01 los pies de Mugi casi no se mueven dentro del dibujo, así que a velocidad constante resbala un poco en ese tramo. Sumi, más, por los cuadros 10 a 12.
- El fondo no es un bucle: al llegar a la escalera se oscurece un instante y vuelve al comienzo del andén.
- Sumi no tiene dibujo de reposo en esta vista. Al detenerse queda en el cuadro 01, con las patas abiertas.
- Solo camina hacia la derecha.

## Verificación
- Miré los 12 cuadros de ambos, ampliados y en la estación a tamaño de juego. **No miré el movimiento con mis ojos:** a 1× y 0.25× medí la reproducción en Chrome. No hubo cuadros salteados, retrocesos ni cambios de distancia, y los ciclos siguieron sincronizados.
- Modo manual, simulado: tras 3 s de caminata, Sumi se detuvo 0,3 s después que Mugi, a la distancia elegida, sin pasarse ni vibrar.
- Datos en `verificacion/resultados.json`. No se modificaron `app`, v14 ni los originales.

## Archivos
`index.html`, `css/`, `js/demo.js` (modos y panel), `js/seguidor.js` (seguimiento), `js/sprites.js`, `art/`, `capturas/`, `verificacion/`, `servidor.py`.
