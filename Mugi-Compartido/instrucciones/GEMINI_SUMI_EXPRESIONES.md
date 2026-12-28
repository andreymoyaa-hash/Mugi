# Sumi: expresiones sobre la v03 aprobada

Andy aprobó `assets/propuestas/sumi_v01/sumi_pose_maestra_v03.png` como referencia maestra. Esta aprobación no autoriza rediseñar ni sustituir el original. Usa esa imagen, no v01 ni v02.

## Alcance

Genera imágenes reales con tu herramienta de imagen. Conserva la cabeza, silueta, ojos base, pelaje pardo, máscara, orejas, ropa, libro, puntero, manos, cola, postura y proporciones. Modifica únicamente ojos, cejas y boca para expresar emociones. No cambies la forma de las mejillas, el hocico, la nariz ni el volumen del personaje. No agregues dientes enormes, lágrimas, corazones, sudor u otros símbolos en esta primera prueba.

Mantén el acabado pixel art de la imagen aprobada, con píxeles y contornos definidos. No introducir alisado, borrosidad, texturas nuevas o colores ajenos. Las miradas deben conservar tamaño aparente y separación de los ojos: no hacer ojos gigantes en alegría o sorpresa.

## Primera entrega: solo tres expresiones

1. `alegria`: mirada cálida y sonrisa, sutilmente más alegre que la pose maestra; conservar la expresión propia de Sumi.
2. `concentracion`: boca cerrada, cejas ligeramente recogidas y mirada atenta. Es un maestro paciente, no un personaje enojado.
3. `sorpresa`: ojos moderadamente abiertos, cejas levantadas y boca pequeña en forma de o. No modificar la mandíbula ni la silueta.

Genera cada variante como PNG separado, manteniendo exactamente el lienzo 1024 x 1024, la escala, la orientación y el punto de apoyo del maestro. Conservar transparencia alfa real; no simularla con damero. No entregar una lámina como sustituto de archivos individuales.

Esta primera entrega sirve para aprobar el lenguaje expresivo y comprobar fidelidad. No regeneres todo el personaje para cada emoción si eso cambia zonas no autorizadas. Usa edición localizada si está disponible. Si tu herramienta solo permite regeneración y no puede conservarlo suficientemente, informa esa limitación; no declares que los archivos están listos para intercambiar en la animación.

Guarda en `assets/propuestas/sumi_expresiones_v01/` sin sobrescribir originales. Informa ruta, dimensiones y transparencia comprobada de cada archivo. Entrega una comparación adicional solo si es útil; no reemplaza los PNG individuales. Detente tras estas tres expresiones para revisión.

## Segunda entrega, solo después de aprobar la primera

Completar reposo amable con boca cerrada, parpadeo (abierto, intermedio y cerrado), hablar (cerrado y dos aperturas pequeñas), ánimo/celebración y preocupación leve. Evitar expresiones exageradas que modifiquen el cráneo.

Preparar ojos/cejas y bocas como capas separadas con transparencia, sobre el mismo lienzo y origen. Necesitan una cara base limpia sin rasgos duplicados y un orden de composición documentado. No pegar ojos nuevos encima de los abiertos ni presentar una colección de caras enteras como si fueran capas faciales independientes. Si no puedes reconstruir fielmente la base debajo de ojos y boca, conserva las variantes completas y documenta el trabajo pendiente.

Adjuntar una recomposición de la cara base con cada expresión y verificar que no aparecen ojos dobles, bordes, huecos ni desplazamientos. Claude calibrará los tiempos y alineación final en el motor; no inventar validaciones de animación que no se hayan ejecutado.

Orientación inicial: pausas naturales entre parpadeos y apertura de boca discreta durante diálogo, sin ciclos mecánicos continuos. Las expresiones no cambian de golpe el tamaño ni la posición de la cabeza. Un acierto normal recibe ánimo; un fallo recibe concentración o preocupación suave, nunca burla.

## Límites

No modificar `app/`, `pruebas/`, `assets/aprobados/`, recursos de Mugi ni el maestro v03. No producir movimiento corporal, música, voces o nuevas poses para este encargo. Mugi permanece intacto y zurdo. No avanzar a capas corporales hasta comprobar la consistencia de las expresiones.
