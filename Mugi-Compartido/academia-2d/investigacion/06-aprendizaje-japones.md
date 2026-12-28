# Aprender japonés jugando (P6)

## Lo que dice la evidencia (resumen)
- **Recuperación activa** (efecto de la evaluación): recordar sin ver la respuesta fija mejor que
  releer (Roediger y Karpicke, 2006; revisión de Karpicke, 2025).
- **Espaciado**: repasar con intervalos crecientes rinde más que concentrar (Cepeda et al., 2006).
- **FSRS** (open-spaced-repetition, consultada vía resumen): cada tarjeta tiene dificultad D (1–10),
  estabilidad S y probabilidad de recuerdo R = (1 + F·t/S)^−0,5. El intervalo se elige para que R
  llegue a la retención objetivo (0,9 por defecto). Calificaciones: otra vez, difícil, bien, fácil.
- **Intercalado**: mezclar kana parecidos (あ/お, ぬ/め, さ/ち) una vez dominados por separado.
- **Orden de trazos**: KanjiVG (CC BY-SA 3.0) da trazos y orden; ya se usa en la demo.

## Propuestas para el combate y la escritura (sin modificar nada)
1. **Elegir el kana del combate por FSRS**: el monstruo «pide» el kana visto con menor R. El combate
   se vuelve el repaso.
2. **La precisión modula, no bloquea**: ≥ 90 % golpe cargado, 60–90 % golpe normal, < 60 % Sumi
   muestra el trazo y se reintenta sin perder (encaja con «sin derrota» de la demo).
3. **Calificación implícita para FSRS**: acierto a la primera = «bien»; acierto tras pista =
   «difícil»; fallo = «otra vez»; acierto rápido y preciso = «fácil».
4. **Ayudas decrecientes**: lección con guía animada → combate sin guía (ya existe) → más adelante,
   el kana solo por sonido o por imagen.
5. **Jefes con pares confusos**: un jefe que alterna あ y お obliga a distinguir.
6. **Narrativa**: cada estación se desbloquea con kana del nombre (Asagao: あ・さ・が・お).
7. **Calibrar con escritura real**: el botón «Copiar mis trazos» ya permite juntar casos; el
   reconocedor necesita esos datos antes de aflojar más los umbrales.

## Fuentes
- Roediger y Karpicke (2006), *Psychological Science* — efecto de la evaluación.
- Cepeda et al. (2006), *Psychological Bulletin* — meta-análisis del espaciado.
- Karpicke (2025), revisión de aprendizaje basado en recuperación (PDF del Learning Lab de Purdue; resultado de búsqueda).
- open-spaced-repetition / py-fsrs (DeepWiki, consultada) · Benchmark de algoritmos (expertium.github.io).
- mugi-demo/notas/investigacion.md y decisiones-y-bloqueos.md (leídas).
