# Resultado: animaciones v14 en la demo de prueba

Demo: http://127.0.0.1:8114/ · solo ataques: http://127.0.0.1:8114/ataques.html
Para volver a iniciarla: `python C:\workspace\Mugi-Compartido\pruebas\demo-animaciones-v14\servidor.py`

## Cambios (en `pruebas/demo-animaciones-v14/`)

- `js/game.js`: el de v14, con las posiciones, cámara, escalera, colisiones y selector de fondo del demo actual. `js/fondos.js` no cambió.
- Clips de v14: reposo y caminata en cada dirección, 4 expresiones y 3 ataques base. De ellos salen Empujón, Lateral y la ulti.
- Módulos de v14: ataques, salto, vida/parpadeo/gotas, escritura, luz, retrato, espiral, tinta viva e impacto. No se copiaron `mugi-cinematic.js`, `mugi-joints.js` ni el rig.
- `js/recognizer.js`: el de v14. Solo agrega dos datos al detalle del resultado; el puntaje se calcula igual.
- `ataques.html`: página de prueba con puntuación simulada, a la escala del juego (en v14 abría ampliada).
- Agregados propios: `warmUp()` en `game.js`, que prepara la ulti al cargar para reducir el tirón de la primera, y `servidor.py`, porque `python -m http.server` rechazaba conexiones simultáneas.

## Pruebas ejecutadas sobre esta demo

Chrome sin ventana, teclado, mouse y táctil emulados. Pasaron 31 de 31 comprobaciones:

- Caminata y reposo en ambos sentidos con los pies en y=440; salto completo hacia cada lado; salto y aterrizaje en la escalera, y bajada sin despegarse.
- Un único tamaño de dibujo en los clips usados y ningún reflejo horizontal.
- Empujón, Lateral y 90 %: un proyectil y un daño de 34. 91 %: ulti, un proyectil y un daño de 50.
- Ulti: cinemática 2,62 s y vuelo 0,21 s. Impacto a los 2,91 s; la primera vez en un navegador recién abierto, 3,01 s (3,4–3,8 s antes de `warmUp()`).
- Pausa, Esc, botón de omitir, reinicio a mitad de la ulti y movimiento reducido.
- Escritura con mouse: 99 puntos lanza la ulti y 81 el ataque estándar.
- Recolectar tinta, restaurar la foto, pasar la tarjeta y salir. Fondo anterior con ulti.
- Móvil 844×390 y 390×844. Sin errores ni archivos faltantes (salvo `favicon.ico`, que la demo no tiene).

Aparte se recorrió el inicio: prólogo, estación, descubrimiento (sorpresa), lección y combate. También se miraron las 11 hojas de sprites: el pincel está siempre en la mano izquierda.

Capturas: `pruebas/demo-animaciones-v14/capturas/`.

## Pendiente o por decidir

- No se probó en un celular real. La URL solo abre en este equipo.
- v14 no trae un salto dibujado: su controlador usa poses de caminata.
- `expression_happy`, cuadro 14: mancha blanca en la sudadera, ya presente en el PNG original. No se modificó.
- v14 deja lanzar el ataque estándar con 30–49 puntos si los cruces de la letra están bien; antes el mínimo era 50.
- El fondo trae torniquetes pintados donde la historia dice que falta la puerta.
- En combate, el mensaje de ayuda tapa el nombre y parte de la barra de Borrón. Ya pasaba antes.
- Si los sprites no cargan en 5 s, se ve un momento el Mugi vectorial de respaldo; no se revisó su mano.

## Hashes SHA-256

Los 863 recursos de `assets/animaciones_v14` coinciden con `MANIFIESTO_VERIFICADO.json`. `app/` sigue igual que el respaldo. La última columna indica si el archivo integrado es idéntico al original.

| Archivo | SHA-256 | Idéntico |
| --- | --- | --- |
| `art/mugi/attack_brush/spritesheet.png` | `bc8c77bcdff1e9647cb5b8319274fd7a152e792c4aa59820b81374c59d538217` | sí |
| `art/mugi/attack_charge/spritesheet.png` | `5794c2d2d2b56d2dc2eea530213aae49542140be3a344f02fbe6f5164229eec6` | sí |
| `art/mugi/attack_ultimate/spritesheet.png` | `a8fb135fa14fe208d0c094ddd07d51d498853978cf5b505d29b05608285a3f90` | sí |
| `art/mugi/cinematic/front-closed.png` | `690d53a2edd64a30550cdf0e10de3823cbe8f1617029b3e2b439439c10add7f4` | sí |
| `art/mugi/cinematic/left-brush-stable.png` | `88edaf8abb82a6edf3feb4af548cef9d26913864a06259a4b3027d19a3f75f09` | sí |
| `art/mugi/expression_focus/spritesheet.png` | `e657427beccdb3d12c12840ac7ec7a16f67c5c2379653776735b339d9ef0a32b` | sí |
| `art/mugi/expression_happy/spritesheet.png` | `e369e30d242269aa9366e97083fa773b8688b4ee070d4aedc9ba9c9f16a4caed` | sí |
| `art/mugi/expression_surprised/spritesheet.png` | `06fb9fc66d74c71781b2c770290275e5e75e55f02cb654c2dc5b4d244268acc2` | sí |
| `art/mugi/expression_victory/spritesheet.png` | `e54326e020d64759ea23a78acd44917322fbb77838c26f13913552c7ae3290c8` | sí |
| `art/mugi/idle/spritesheet.png` | `7634de0acc624ef42cba91c76985f46ffac67a91879552e61922c69486f43373` | sí |
| `art/mugi/idle_left/spritesheet.png` | `e119938da3b3e819367c5d18043087f314aa0af3bb9ec726bf76e34124cb1f5f` | sí |
| `art/mugi/walk/spritesheet.png` | `c824b3a93901e2a5a9d489744b759d8ae48244b5994067c7a7cf1fcf99f8002a` | sí |
| `art/mugi/walk_left/spritesheet.png` | `9eef8bd76b04709c540f925d9c9fe6f306cd62cfea1c4252ee0a09fd4d73d83b` | sí |
| `art/fondos/asagao-prueba.jpg` | `8fdc2bd357f80eeee6c75653ca9b710b24c08e31cc25cc2d8dc5cf34e807aae5` | sí |
