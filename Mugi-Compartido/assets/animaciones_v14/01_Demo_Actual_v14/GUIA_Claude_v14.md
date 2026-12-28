# Mugi Aprende Japonés · Salida e impacto de tinta · v14

Integrá esta versión conservando a Mugi tal cual. Se pulen la salida del carácter de la ulti, su vuelo y la salpicadura sobre Borrón. La cinemática y el disparo son más rápidos.

## Conservación obligatoria

Los **200 PNG/GIF anteriores siguen idénticos byte por byte**. No hay imágenes nuevas ni regeneradas. También se conservan exactamente `mugi-portrait-life.js`, `sprites.js`, `mugi-life.js`, el código de tinta líquida `mugi-ink-ribbon.js`, la función de encuadre, los clips y el dibujo de Mugi en el juego. No sustituir sus imágenes o animaciones.

Mugi sigue siendo **zurdo**. La mano, el pincel y el brazo permanecen dentro de la pose completa original. No añadir IK, deformaciones, estiramiento, rotaciones de segmentos ni espejado horizontal. El parpadeo y la respiración mantienen su forma y velocidad anteriores. Conservar la nitidez del pixel art y las escalas proporcionales.

## Flujo visual

El carácter termina de escribirse, brilla en dorado y se concentra hacia el punto de lanzamiento mientras la vista frontal revela el escenario. La letra conserva su forma y se hace compacta, sin desvanecerse y reaparecer con otro diseño.

Al terminar el corte frontal se dibuja un **carácter de enlace** durante los aproximadamente 70 ms del gesto de disparo existente. Es solo visual: no hace daño ni crea un proyectil. Después, el evento de liberación del clip original lanza exactamente un proyectil desde esa misma posición.

El vuelo acelera hacia el monstruo y dura **0,21 s**, frente a 0,42 s antes. El carácter permanece derecho y legible, con una cola de tinta líquida y pocos trazos de velocidad detrás. No rotar o reconstruir la letra con una fuente tipográfica: reutilizar los trazos preparados del jugador.

En el impacto se aplica el daño una sola vez, aparece una mancha de tinta con lóbulos redondeados y salen **14 gotas gruesas**, principalmente hacia atrás del monstruo. Hay una onda dorada breve, una pausa de impacto de 45 ms y un pequeño retroceso del monstruo. No deformar a Mugi. La salpicadura desaparece en 0,42 s; no acumula manchas permanentes. El golpe usa luz localizada, sin destello blanco de pantalla completa.

## Tiempos

| Fase | Tiempo |
| --- | --- |
| Emisión y espiral de tinta aprobada | Hasta 0,86 s |
| Escritura del carácter | 0,86–2,02 s |
| Cierre y salida hacia el escenario | 2,02–2,62 s |
| Gesto de liberación existente | Aproximadamente 0,07 s |
| Vuelo acelerado | 0,21 s |
| Inicio del golpe, medido en el demo a 60 pasos/s | Aproximadamente 2,93 s desde el inicio |
| Salpicadura después del golpe | 0,42 s |

La cinemática baja de 3,05 a **2,62 segundos**. Usar velocidad 1× como valor normal. No acelerar la física, la respiración, los ataques estándar o el resto del juego para conseguirlo.

## Integración

Orden de carga, antes de `game.js`:

```html
<script src="js/mugi-writing.js"></script>
<script src="js/mugi-cine-light.js"></script>
<script src="js/mugi-portrait-life.js"></script>
<script src="js/mugi-ink-ribbon.js"></script>
<script src="js/mugi-living-ink.js"></script>
<script src="js/mugi-spell-impact.js"></script>
<script src="js/game.js"></script>
```

- `mugi-living-ink.js`: tiempos nuevos, `exitTarget` y salida del carácter. La letra se dibuja por encima de la disolución del retrato para conservar la continuidad. El controlador mantiene su API anterior.
- `mugi-spell-impact.js`: estela del proyectil, pulso de salida, mancha, gotas y onda. **Solo dibuja efectos**, sin modificar salud o crear disparos.
- `game.js`: calcula un anclaje de salida a partir del punto de liberación del clip existente, muestra el carácter de enlace y conserva ese mismo punto al lanzar. `paintPerfectGlyph` reutiliza `drawInk` con el glifo preparado completo, tanto en el enlace como en vuelo.
- `mugi-attacks.js`: solo cambia la duración y el arco del proyectil especial. Las definiciones de los clips permanecen iguales.

Conservar `exec.shots` y `combatId`: la salida del corte frontal inicia el clip, y **solo su evento de liberación** llama a `fireProjectile`. No disparar además desde el callback de la cinemática. El daño se aplica únicamente al completar la trayectoria en `updateProjectiles`.

Pausar congela el vuelo y la salpicadura. Reiniciar, cambiar de escena o cancelar limpia el carácter de enlace, proyectiles, efectos y pausa de impacto. Esc omite el corte frontal y conserva un único lanzamiento. El movimiento reducido omite la transferencia rápida, estela, retroceso, temblor y pausa de impacto, y usa cuatro gotas pequeñas.

Mantener el umbral: más de 90 activa el especial si el reconocedor admite el intento; 90 o menos conserva el estándar. Los botones de prueba simulan la puntuación. No cambiar daño, reconocimiento, trazos, Sumi, sonido, escenario, controles, caminata, salto o ataques estándar.

Paleta de efectos: tinta `#091D2D` y `#123C4C`, volumen `#236870` y `#3AAF9F`, menta `#8ED9CB` y `#B4F4DF`, dorado `#F2C46D`. Los gradientes pertenecen a la tinta, no a Mugi. No reactivar los antiguos scripts de articulaciones o el rig del brazo.

## Revisión

Abrí `ataques.html` y pulsá **Ulti frontal · 95%**. El video muestra una pasada normal y otra a 0,5× para observar la salida y el golpe. La velocidad real del juego es la primera. `index.html` abre la demo completa.

Se comprueba la continuidad exacta del anclaje entre cinemática y mundo, conservación de los trazos durante el vuelo, un solo proyectil y daño, impacto antes de tres segundos, pausa, reinicio durante la transferencia, limpieza de efectos y movimiento reducido. Las verificaciones de cinemática y del juego también están incluidas.
