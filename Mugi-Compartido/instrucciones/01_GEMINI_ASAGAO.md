Gemini, sos el ilustrador de Mugi Aprende Japonés. Prepará primero el arte faltante de Asagao, en una sola entrega local. Trabajá desde C:\workspace\Mugi-Compartido. Leé instrucciones/CHECKLIST_ASAGAO.md y mirá solo estas referencias:
- assets/propuestas/asagao_gemini_01/anden.png y gota.png para luz, silueta y color.
- pruebas/mugi-sumi-caminata-v05/gota.png para el recorte final.
- pruebas/demo-animaciones-v14/capturas/18-puerta.png para entender la escena. Es una captura, nunca la uses como sprite.

La salida de la estación desapareció. Su foto sigue en el álbum, descolorida. La tinta cobra vida frente a los torniquetes. Al vencer al guardián, la tinta restaura la foto y la salida vuelve a existir. Nadie robó el torniquete.

Primero verificá si hay arte reutilizable para estos dos pedidos en assets/propuestas, assets/aprobados y las funciones de pruebas/demo-animaciones-v14/art/art.js. Evitá leer archivos incrustados o atlas completos. Si ya existe un equivalente adecuado, registrá la ruta y omití esa generación.

1. Prioridad principal: jefe_asagao.png. Diseñá a Sumimori, guardián de tinta de Asagao. Es una propuesta de nombre. Una criatura original, pariente de la Gota, más ancha y pesada, con dos ojos menta expresivos mirando hacia la izquierda, cresta de pincel, dos brazos cortos como remolinos de tinta, pequeñas gotas suspendidas cerca del cuerpo y una flor de asagao azul violácea en el pecho como núcleo luminoso. Actitud desafiante y tierna. Silueta legible a 160 px. Una sola pose de combate en tres cuartos lateral, cuerpo completo, base apoyada, sin objetos de estación incrustados. Lienzo cuadrado, idealmente 1024 × 1024, margen libre del 10 %.

2. Solo si hace falta: frasco_tinta.png. Un frasquito japonés pequeño de vidrio grueso, tapón de corcho, tinta azul noche, reflejo menta y etiqueta crema vacía. Legible a 40 px. Un único frasco vertical y centrado. Claude reutilizará el mismo dibujo para cinco recogidas.

Pixel art definido como la Gota, grupos de píxeles limpios, contorno oscuro, sombras azul noche, luz cálida del atardecer, reflejos menta. Sin aspecto 3D, desenfoque, suelo, sombra proyectada, texto, firmas, interfaz ni personajes adicionales. Usá generación real de imagen. PNG separados con transparencia real. Si el generador no admite alfa, fondo magenta puro #FF00FF uniforme y dejá constancia en el manifiesto. Nunca dibujes un damero. No generes letras, fotogramas, fondos adicionales ni nuevas versiones de Mugi, Sumi, la Gota, el álbum o la puerta.

Guardá solo en assets/propuestas/asagao_gemini_02/ sin sobrescribir originales. Máximo una generación por objeto faltante, dos en total. Revisá los resultados a tamaño de juego. Registrá en MANIFIESTO.md las rutas relativas, dimensiones reales, fondo, punto de apoyo, reutilizaciones y cualquier defecto. Si la herramienta falla o falta cuota, dejá la incidencia y seguí con el inventario. Sin reintentos de pago ni instalaciones. Cerrá con un resumen breve para Claude.
