# Seguimiento de Sumi y caminata: integración posterior a aprobación del arte

El ciclo nuevo está encargado en GEMINI_SUMI_CAMINATA.md. No inventar una caminata con la pose de reposo ni declarar integrada una animación que aún no existe. Usar únicamente el ciclo que Andy y ChatGPT aprueben.

Al integrarlo, trabajar en una copia nueva de pruebas/demo-animaciones-v14, conservando app y las demos independientes. Mantener a Mugi y su zurdera intactos.

Consultar Graphify para ubicar moveSumi y sus llamadas antes de leer código adicional. Tomar la lógica y las bocas corregidas de pruebas/sumi-animado-v03 como referencia para Sumi, sin confundir esa demo independiente con el juego.

Seguimiento esperado: Sumi persigue una posición detrás de Mugi en la dirección de avance; al cambiar de dirección usar una zona de tolerancia para evitar oscilaciones o teletransportes. Acelerar y frenar suavemente, detenerse al recuperar distancia y no empujar ni tapar a Mugi. Mantener física y colisiones coherentes: no atravesar maletas, banco, escalera o paredes. Si no hay todavía un salto dibujado de Sumi, documentarlo y mantener una solución provisional explícita sin deformar el personaje; no fingir que hay arte de salto aprobado.

Durante desplazamiento usar caminata acorde con la velocidad y zancada; con velocidad casi cero pasar a reposo sin patinar. Conservar escala y punto de pies entre clips y direcciones. Parpadeo/boca/cola independientes solo si el ciclo aprobado permite su composición correcta. Evitar aplicar dos respiraciones o dos rebotes a la vez.

En diálogo y lección, Sumi se detiene y mira hacia la acción; durante combate conserva su posición de guía y no atraviesa al monstruo. Preservar restauración del álbum, puerta e IC Card.

Probar: avance a ambos lados; giros rápidos; frenado y reposo; separación variable; obstáculos y escalera; diálogo mientras camina; pausa/reinicio; móvil; movimiento reducido. Comprobar sin huecos, cambios de tamaño, deslizamiento de pies o intercambio de accesorios. Entregar URL local, capturas y resultados reproducibles. No reemplazar app antes de la revisión.
