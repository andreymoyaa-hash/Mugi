# Conocimiento verificado (resumen de una página)

Marca: **[C]** comprobado por cálculo o prueba automática · **[V]** visto en imágenes renderizadas ·
**[D]** documentado de fuentes, no probado acá.

- [C] Fórmula sin patinaje: v = (px que retrocede el pie apoyado por fotograma) × fps. Para dos
  personajes a la misma v: fps_B = v / p_B. Maqueta a 40 px/s: Mugi 8,8 fps, Sumi 11,7 fps.
- [C] Con la misma cadencia para ambos, el pie de Sumi se aleja hasta ~12 px de su huella; con fase por
  distancia o avance por fotograma, ~2 px (redondeo de píxel).
- [C] El analizador detecta los 5 defectos inyectados (misma pata, cabeza +6 %, 12 = 01, salto en
  el enlace, alturas a mano) sin falsos positivos en maniquí, Mugi y Sumi correctos (15/15 pruebas, con pie sombreado claro y oscuro, pies superpuestos con poco contraste, fotograma vacío y ángulo del pie continuo).
- [C] Arte real de Mugi: cabeza ±2,7 % en `expression_focus`, pies con 1–2 px de deriva vertical.
- [V] La maqueta de 12 fotogramas lee contact/down/passing/up en la hoja de referencia.
- [V] `sumi-writing.png` muestra el puntero en la mano izquierda de Sumi (contradice la identidad pedida).
- [C] Física de plataformas con paso fijo: mismo salto a 30/60/144 Hz; coyote y buffer funcionan.
- [D] Tolerancias de Celeste, trauma² para el temblor, FSRS con retención 0,9.
- [D] PixiJS sería el siguiente paso si los efectos crecen; no migrar sin autorización.
- Decisión de Andy: el puntero de Sumi va en la mano derecha anatómica (26 dic 2026).
- [D] Enseñar cada mecánica como World 1-1: sola y sin peligro → combinada → prueba → giro.
- [D] Competencia y autonomía predicen disfrute y ganas de seguir (Ryan, Rigby y Przybylski, 2006).
- [D] Una mecánica nueva por escena, explicación pegada a lo que explica, ayuda que se retira (carga cognitiva).
- [D] Recompensar dominio y no volumen; sin rachas punitivas ni ligas (caso de estudio de 2022).
- [D] Probar con 3–5 personas en cada etapa; la rebanada vertical es Asagao.
- [D] En ChatGPT, los chats de texto en Instant no gastan cuota; en Claude, los proyectos se cachean y la
  caché vence tras un rato sin uso (guías oficiales, 26 dic 2026).
- [C] Repaso FSRS propio: con «bien» seguidos, intervalos de 3, 11, 35, 101 y 269 días (7 comprobaciones).
- [D] Kenney es CC0 y sirve en proyectos comerciales; en Freesound, CC BY-NC no sirve si el juego se vende.
