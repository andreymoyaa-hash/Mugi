# Sumi: diseño aprobado por etapas y piezas para animación

Usa estas dos imágenes como referencias visuales:
- assets/propuestas/sumi_referencias/01_Sumi_identidad.png
- assets/propuestas/sumi_referencias/02_Mugi_acabado.png

Tu tarea es producir imágenes reales con tu herramienta de generación de imágenes. Claude programará las animaciones; ChatGPT revisará el arte. No dibujes los personajes con SVG, Canvas ni código. Las herramientas de archivos pueden organizar y verificar dimensiones, transparencia y metadatos de los recursos.

## Dirección artística

Sumi es el amigo tanuki de Mugi y su guía de escritura japonesa. Conserva la identidad de la primera referencia: cuerpo chibi compacto y regordete, cabeza grande, orejas redondeadas, pelaje caramelo y marrón, máscara café, mejillas y hocico crema, ojos café expresivos y cola ancha marrón sin anillos de mapache. Lleva chaqueta verde salvia sobre ropa crema, patas oscuras, libro pequeño de escritura y puntero claro. Personalidad paciente, alegre y curiosa. No convertirlo en un oso, zorro o copia marrón de Mugi.

La segunda referencia determina el acabado: pixel art definido, contorno oscuro consistente, agrupaciones de píxeles limpias y volumen suave pero legible. Coincidir en densidad aparente de píxel al tamaño de juego, complejidad del sombreado y proporciones generales; no imponer el mismo número de píxeles de origen si eso cambia la escala visual. Mugi es referencia inmutable, no un personaje a regenerar. Evitar desenfoque, antialias gris en el contorno, textura de pelo fotográfica y detalles diminutos. El verde de Sumi debe acompañar la lavanda de Mugi sin competir con ella.

## Fase 1: ahora, una propuesta para aprobar

Genera únicamente una pose maestra completa de Sumi, de tres cuartos mirando hacia la derecha, con patas visibles y expresión cálida. Libro y puntero cómodamente sujetos, sin ocultar toda la silueta del torso. Preferencia para Sumi: puntero en mano derecha anatómica, libro sostenido por la izquierda; conservar esa asignación después. Esta decisión corresponde a Sumi, NO cambia la zurdera de Mugi.

Objetivo: lienzo cuadrado 1024 x 1024, personaje entero con margen suficiente para cola y accesorios, transparencia alfa real y sin sombra de suelo incorporada. Si la herramienta entrega otra medida o no admite transparencia real, indica la limitación. Nunca dibujes una cuadrícula para simular transparencia. No añadas texto, etiquetas, interfaz, escenarios ni a Mugi. Entrega también una vista sobre fondo liso solo si hace falta mostrar la silueta; no confundirla con el PNG transparente.

Guarda con nombre nuevo en assets/propuestas/sumi_v01/. Informa ruta, dimensiones reales y presencia real de canal alfa. DETENTE después de esta propuesta: no produzcas aún todos los recursos. El diseño debe aprobarse antes de gastar en capas y direcciones.

## Fase 2: ejecutar solo tras aprobar la pose maestra

Parte del diseño aprobado, manteniendo volumen, ropa, paleta y proporciones. Prepara assets separados en PNG con alfa real. No entregues una lámina de piezas como sustituto de archivos independientes.

Piezas: cola, piernas/patas izquierda y derecha, torso con ropa, cabeza base sin ojos ni boca, ojos abiertos, ojos cerrados, boca neutral, sonrisa y boca de hablar; brazos delantero y posterior con manga y mano completas; libro cerrado y libro abierto; puntero. Distingue frente/detrás de izquierda/derecha anatómica en los nombres y el manifiesto.

Las capas de una pose comparten lienzo, escala, origen y punto de apoyo de pies. Referencia objetivo del apoyo: centro x=512, y=920 en el lienzo 1024; ajustar antes de separar si la pose lo requiere y documentar el valor real. No recortar cada pieza a un tamaño diferente sin registrar su desplazamiento. Sin sombras incorporadas ni objetos duplicados entre capas.

Completa las superficies ocultas donde una pieza girará: parte de torso bajo brazos, cuello bajo cabeza y raíz de cola. Usa solapes para que no aparezcan huecos. No confundas recortes de una imagen plana con piezas completas listas para articular. No certifiques un rig si al recomponerlo no coincide con el diseño aprobado.

No generar brazos delgados, codos de goma, manos estiradas o segmentos que se separen de la manga. Claude podrá trasladar y rotar ligeramente piezas completas para respiración y movimientos discretos. Para levantar el libro o enseñar con el puntero, producir poses completas del brazo con su manga/mano, en lugar de deformar articulaciones.

Prepara una vista izquierda dibujada coherentemente, conservando la mano de cada accesorio. No reflejes automáticamente todos los elementos. Las expresiones pueden superponerse en la cara, con alineación constante y sin cambiar el tamaño de la cabeza.

Para caminar: planificar un ciclo de 8 poses dibujadas por dirección con contactos, descenso, paso y elevación; no repetir la misma imagen trasladándola y llamarlo caminata. Mantener punto de apoyo, longitud de piernas y volumen. Hacer primero una sola dirección para revisión antes de producir la segunda.

Entrega una vista recompuesta para comparar, archivos individuales y manifest.json con dimensiones reales, orden de dibujo, desplazamientos, pivotes, mano de accesorios y estado de cada recurso. No inventar pivotes certificados ni tiempos probados: indicar qué necesita calibrar Claude. Los puntos y tiempos se verifican en la demo antes de aprobarlos.

## Límites del proyecto

Trabaja solo dentro de assets/propuestas/sumi_v01/ y sus versiones nuevas. No modifiques app, pruebas, assets/animaciones_v14 ni assets/aprobados. No reemplaces al Sumi actual todavía. No generes música ni voz. Si tu herramienta no conserva suficientemente el personaje entre capas o poses, entrega la pose maestra y reporta la limitación antes de producir un conjunto inconsistente.
