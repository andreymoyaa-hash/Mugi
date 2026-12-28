# Asagao | Importación de Gemini Online v06

Usar manifest.json. Las rutas path parten de esta carpeta. Cada rect es [x,y,ancho,alto] en el original de entregas/Gemini-Online-Asagao-v06. bounds marca el contenido visible en la celda. Los PNG conservan la cuadrícula original. Los tres fondos son copias JPEG exactas. Karakasa.png e Historia.png son vistas previas. Excluir archivo/ de la demo.

## Combate
Mantener una escala uniforme y dibujar la celda completa con suavizado desactivado. Para Karakasa, anchor indica [x,y] en píxeles desde la esquina superior izquierda. Dibujar en (X - anchor[0]*escala, suelo - altura - anchor[1]*escala). En 01 usar el centro del objeto. En 24 el apoyo es el mango. En vuelo controlar la altura con una sola trayectoria y evitar que la sandalia inclinada desplace el eje del cuerpo. Comprobar especialmente 07, 11, 18 y 22. La pose 11 ataca hacia la izquierda.

- 01 a 04 para la transformación. 05 en reposo.
- 06 a 08 salto, 09 a 12 lengua, 13 a 16 tornado, 17 a 20 lluvia. Avisar antes de activar daño. El giro solo tiene una vista abierta. Sugerir velocidad con estelas independientes. Las gotas dibujadas son decorativas. Crear los proyectiles aparte.
- Trazo válido por debajo del 90 % usa 21 y vuelve rápido a 05. Desde 90 % usar 22 con retroceso y pausa de impacto, seguido de 23 para el aturdimiento. Reservar 24 para vida agotada, devolver los colores a la estación y terminar en 01.
- Reutilizar las animaciones del proyecto de Mugi y Sumi. Mugi sostiene el pincel con la izquierda. Evitar estirar partes del cuerpo o cambiar los diseños.

## Historia
Suzuri 01 a 13 son viñetas con diferentes encuadres. Usar la piedra como referencia de escala. En accidente/02 el pincel y los dos personajes comparten imagen. Cortar a un plano del pincel 02 separado para la caída. Mostrar mundo_humano por el hueco del portal sobre mundo_tinta. El álbum ya está en el fondo de la banca.

## Reproducir
Desde la raíz del proyecto ejecutar node assets/propuestas/asagao_online_06/importar.cjs con @napi-rs/canvas disponible. Requiere los mismos 22 originales en el mismo orden. Las estampas archivadas ocupan el cuadro completo.
