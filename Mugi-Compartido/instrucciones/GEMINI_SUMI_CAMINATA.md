# Sumi camina siguiendo a Mugi: primer ciclo dibujado

Referencia de identidad inmutable: `assets/propuestas/sumi_v01/sumi_pose_maestra_v03.png`. Capas: `sumi_capas_v02/`; bocas vigentes: manifiesto de `sumi_capas_v04/`. Todo bajo assets/propuestas.

## Primera entrega para revisión

Genera cuatro poses clave de caminata hacia la derecha: contacto A, paso A, contacto B y paso B. Son claves del mismo ciclo, no cuatro personajes distintos. Después de aprobarlas se dibujarán las transiciones hasta completar ocho fotogramas. No producir la vista izquierda ni integrar código todavía.

Conserva exactamente la identidad de la v03: tanuki compacto pardo, orejas pequeñas, máscara y hocico, chaqueta verde, ropa crema, libro cerrado, puntero y cola corta sin anillos. No adelgazarlo ni estirarlo al levantar una pata. Usa generación de imágenes reales para las zonas que requieran dibujo; no sustituir el ciclo por figuras programadas ni rotar la imagen entera y llamarlo caminar.

Reutiliza los píxeles aprobados de cabeza y rostro siempre que sea posible. Mantén un rostro neutral de ojos abiertos y boca cerrada v04 como referencia, sin parpadeo o habla incorporados. La animación facial seguirá independiente. No rediseñar las orejas, ojos o nariz entre poses.

Las patas alternan apoyo y avance con rodillas discretas, conservando longitud y volumen. Las mangas y manos mantienen grosor; nada de brazos espagueti o articulaciones separadas. Sumi lleva el libro cerrado en su mano izquierda anatómica y el puntero en la derecha, bajo y recogido para caminar; cambiar esa postura es parte del movimiento autorizado, no autoriza cambiar de mano. No alternar accesorios entre lados. No producir una marcha con el puntero rígido levantado como en la pose de enseñanza.

Mantén cabeza, torso, cola y accesorios tan estables como sea posible entre claves. Movimiento corporal pequeño, sin squash/stretch. La cola tendrá seguimiento discreto independiente, no cambios de volumen horneados en cada fotograma.

## Formato

- PNG separados con alfa real, lienzo 1024 x 1024, mismo origen y escala que la v03.
- Suelo de contacto y=979; anclaje general x=511. Es el punto del personaje, no obliga a que cada pata esté siempre apoyada.
- Sin traslación acumulada horizontal dentro del lienzo: el motor mueve a Sumi por el mundo.
- No recentrar automáticamente cada fotograma por su caja opaca. No recortar cola o accesorios.
- Guardar propuestas en `assets/propuestas/sumi_caminata_v01/`, conservando todas las versiones anteriores.
- Entregar las cuatro claves completas para inspección y una comparativa con la v03 a la misma escala. No basta un spritesheet como sustituto de los archivos individuales.
- Documentar anclaje, orden del ciclo, archivos, dimensiones reales y cualquier parte que cambió o no pudo conservarse.

No afirmar que el ciclo es fluido con solo cuatro poses: son un piloto. Detenerse aquí para revisión antes de producir las intermedias, capas finales y dirección izquierda.

## Continuación tras aprobar las claves

Completar ocho fotogramas y conservar registro/volumen entre todos. Preparar piezas separadas compatibles con cabeza, ojos, boca y cola independientes, con solapes completos. La recomposición de cada fotograma debe coincidir con su pose completa correspondiente, sin miembros duplicados ni huecos. Si las piezas no se pueden separar fielmente, indicar la limitación; no presentar un rig incompleto como listo.

Crear después la dirección izquierda dibujada expresamente: no reflejar globalmente el personaje cambiando las manos de los accesorios. Claude calibrará la frecuencia del ciclo según la distancia real de la zancada y la velocidad del juego.

No modificar app, pruebas, assets aprobados ni Mugi. No generar audio o voz.
