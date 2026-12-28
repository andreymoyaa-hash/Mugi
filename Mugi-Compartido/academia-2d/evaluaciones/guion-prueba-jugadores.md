# Guion de la primera prueba con jugadores: estación Asagao

Objetivo: saber si se entiende qué hacer, si escribir あ se siente justo y si el jugador recuerda el kana.
Se basa en `investigacion/11-produccion-y-pruebas.md` (prueba uno a uno en la etapa de rebanada vertical).

## Preparación (Andy)
- 3 a 5 personas que no conozcan el juego. Idealmente una zurda y una que no sepa nada de japonés.
- El teléfono con la demo de Asagao abierta, con sonido.
- Esta hoja impresa o abierta para anotar. Pedir permiso si se graba la pantalla.

## Qué decirle a la persona (leer tal cual)
«Estoy probando el juego, no a vos. Pensá en voz alta: decí lo que ves, lo que creés que tenés que hacer
y lo que te confunde. No te voy a ayudar mientras jugás; al final te pregunto todo.»

## Durante la prueba: observar sin ayudar
| Momento | Qué mirar | Anotación |
| --- | --- | --- |
| Primer minuto | ¿Sabe cómo moverse sin que le digan? | |
| Banco y maletas | ¿Salta sin dudar? ¿Cuántos intentos? | |
| La salida no está | ¿Entiende que falta algo? | |
| La foto descolorida | ¿Relaciona la foto con la puerta antes de que Sumi lo diga? | |
| Lección de あ | ¿Mira la animación completa? ¿Se impacienta? | |
| Combate | ¿Escribe de memoria? ¿Cuántos intentos? ¿Qué trazo falla? | |
| Pistas de Sumi | ¿Le sirven? ¿Las lee? | |
| Color que vuelve | Reacción (sonrisa, comentario, nada) | |

Después de cada intento de escritura: tocar **«Copiar mis trazos»** y pegar el texto en un archivo
`trazos-persona-N.txt`, un intento por línea.

## Al final (5 minutos)
1. «Contame con tus palabras qué pasó en la estación.»
2. «¿Qué fue lo más confuso?»
3. «¿Alguna vez sentiste que el juego no te entendía la letra?»
4. Sin aviso: «¿Podés escribir あ en este papel?» (recuerdo inmediato).
5. Al día siguiente, si se puede: el mismo pedido (recuerdo a las 24 horas).

## Después (Claude)
- Correr el evaluador de la demo sobre los trazos:
  `node pruebas/evaluar-trazos.js trazos-persona-N.txt` (carpeta `mugi-demo`).
- Meta para calibrar el reconocedor en «suave»: aceptar al menos 9 de cada 10 あ bien formadas según
  quien observa, y rechazar las que tienen trazos de menos o fuera de lugar.
- Juntar todas las notas en `evaluaciones/prueba-asagao-1.md`: qué se repitió en 2 o más personas,
  y el cambio propuesto para cada cosa.
- No cambiar nada por lo que dijo una sola persona, salvo un error que impida seguir.
