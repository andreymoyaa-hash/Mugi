# Dirección visual cerrada — Mugi Aprende Japonés
Versión 1 · 22 de diciembre de 2026

## Decisiones aprobadas
Nombre: **Mugi Aprende Japonés**. Dirección: **Tokio al anochecer**.
Producto: web usada principalmente en computadora, con adaptación completa al celular.
Referencias principales: desktop-home.png y desktop-writing.png.
Icono: silueta marfil de la cabeza de Mugi sobre azul tinta, sin rasgos interiores.
Personajes: Mugi (mapache gris, compañero) y Sumi (tanuki café, escritura).

## Paleta y tipografía
Los valores fuente están en tokens.css y en el prompt maestro. Inter para interfaz; Noto Sans JP para japonés. Tipos locales y licencias en public/fonts/.
Fondo #161F2B; tarjetas #223143; texto #F4F1E9; acción #8ED9CB; acento #EAA078; detalle de sudadera #AEA0C9.
Texto normal y sus fondos deben contrastar al menos 4,5:1. Menta con azul tinta y marfil con azul tinta superan ese umbral. Verificar componentes y estados, no afirmar accesibilidad global por una sola pareja.

## Composición
Escritorio: sidebar 240px, contenido flexible y resumen lateral de 300–340px. Separaciones 20–24px. No desperdiciar la mitad del monitor ni usar una columna móvil estirada.
Inicio: lección principal > repaso/escritura > unidades; progreso secundario a la derecha.
Escritura: lienzo crema amplio > controles > acompañamiento de Sumi.
Móvil: una columna, navegación compacta, ilustración más pequeña, lienzo al ancho disponible y ayuda de Sumi debajo.
La guía responsive detallada y los criterios de verificación están en el prompt.

## Uso del arte
Las dos capturas son maquetas de referencia, no interfaces exportadas para pegar como fondo.
Los PNG de producción son ilustraciones nuevas separadas y coherentes con ellas. No reproducen cada píxel de las capturas, pero conservan personajes, vestuario, paleta y estilo.
No hay información lingüística evaluable rasterizada en los recursos: libros y tablillas están vacíos para que el japonés sea texto o canvas real.
Preservar proporción y transparencias; no agregar cuadros blancos detrás de los personajes.
Usar la ciudad una vez en el héroe o zonas puntuales, no como textura repetida de toda la página.
Las referencias muestran varios fondos de estación; se pueden reducir las repeticiones para que el resultado funcional respire.

## Marca
mugi-icon.svg: icono con fondo, borde fino y silueta.
mugi-silhouette.svg: la misma forma sin fondo, para composición.
mugi-mask.svg: forma negra para máscaras monocromas.
Son una realización vectorial nativa del contorno aprobado, no una vectorización de las ilustraciones de cuerpo completo.
El wordmark usa texto HTML en Inter junto al icono; ejemplo en MugiBrand.tsx.

## Personajes
Mugi: gris, antifaz carbón, hocico crema, ojos café, colmillito, sudadera lavanda lisa, cola con anillos.
Sumi: café/canela, chaqueta verde salvia, hocico crema, cola sin anillos, lápiz óptico y tablilla.
Mugi anima y acompaña. Sumi enseña a practicar escritura con paciencia.
Los personajes no hacen afirmaciones de corrección si la actividad no fue evaluada.

## Estados
Acierto: menta más mensaje e icono.
Error: rosa suave más explicación y siguiente paso.
Sin progreso: invitar a la primera lección.
Sin repasos: distinguir entre día al día y falta de elementos aprendidos.
Sin audio: conservar un camino de lectura.
Movimiento: discreto y opcional; nunca una mascota saltando en bucle.

## Alcance de la entrega
Incluye prompt, guía, recursos gráficos, fuentes, SVG funcionales, tokens y pequeños ejemplos de integración.
No es todavía el proyecto funcional completo, ni incluye voces grabadas, un sistema de evaluación de trazos o un rig animado.

