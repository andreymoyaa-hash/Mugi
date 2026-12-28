# Repaso espaciado (FSRS) para elegir el kana del monstruo

- `fsrs.js`: implementación propia de las fórmulas públicas de FSRS con los 19 parámetros por defecto
  (fórmulas tomadas de «Implementing FSRS in 100 Lines», F. Borretti, consultada). Retención objetivo 0,9.
- `notaDeIntento()`: traduce la escritura a nota. Falló → olvido; acertó con pista → difícil; acertó → bien;
  acertó en menos de 1,2 s por trazo → fácil. Umbral de rapidez a calibrar con jugadores.
- `elegir()`: vencido con menor recuerdo → kana nuevo (máximo 3 por día) → práctica libre con el más olvidado.
- `prueba.cjs`: 7 comprobaciones (`node prueba.cjs`). Con «bien» seguidos, los intervalos salen 3, 11, 35, 101 y
  269 días.
- `index.html`: simulador para probar a mano.

No está conectado a la app. Para integrarlo, el combate llamaría a `elegir()` al crear el monstruo y a
`repasar()` al terminar el ataque, guardando el mazo en `localStorage`. Los parámetros por defecto vienen de
usuarios de tarjetas, no de escritura a mano: conviene recalibrar con datos de jugadores.
