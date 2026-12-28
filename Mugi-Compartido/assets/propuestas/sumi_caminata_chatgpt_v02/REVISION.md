# Comparación con las poses de Gemini

Los originales se conservaron. Se ajustaron contacto B borrador 01 y paso B borrador 02 desde 1254 x 1254 a 1024 x 1024 mediante reducción uniforme por vecino más cercano, sin enfoque ni regeneración. Después se trasladó el dibujo entero +1 y +4 px verticalmente, respectivamente. No hubo escalado independiente de partes del cuerpo.

Ambos apoyan ahora en y=979 y conservan el origen horizontal del lienzo; no se recentraron según la silueta. Los PNG mantienen canal alfa.

Comparados con contacto A y paso A de Gemini, la parte superior de la cabeza queda 2 px más baja en contacto B y 4 px más baja en paso B. Los archivos generados no son copias exactas de los píxeles aprobados: normalizar el tamaño no elimina esas diferencias.

El paso B alterna el apoyo, pero levanta bastante más la pata que paso A. Al reproducir el ciclo puede parecer un paso exagerado. Contacto B necesita confirmar la lectura anatómica de la zancada opuesta respecto de contacto A; no basta con que se vean patas distintas.

Estado: piloto de comparación, NO aprobado para integrar a la demo. Faltan corregir la continuidad de cabeza/cuerpo y la amplitud de las patas, confirmar la alternancia de contacto B y dibujar las intermedias. No hay ciclo fluido de ocho fotogramas todavía.

Para conservar la identidad con mayor fidelidad conviene reutilizar la cabeza y el torso aprobados de cada fase cuando se prepare la siguiente versión, sin volver a regenerar todo Sumi. Las partes nuevas deben ajustarse bajo esas piezas y validarse en recomposición.

No se modificó Mugi, app, las demos ni las poses originales de Gemini.
