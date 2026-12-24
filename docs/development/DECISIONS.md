# Decisiones · desarrollo de fondos (24 dic 2026)

1. **Fuente de lugares.** No existen en el repositorio ni en la carpeta compartida las 25 historias ni una versión v14. Se usa el mapa del viaje que envió Andy (5 regiones × 5 capítulos) y se conserva la estación ficticia Asagao del demo como prólogo (capítulo 0).
2. **Repositorio.** `andreymoyaa-hash/Mugi` contiene la app de lecciones (Next.js). Su rama por defecto es `claude/project-thread-pm8bco`; no hay `main`. El trabajo va en `dev/background-art`, creada desde esa rama.
3. **Carpeta DEV.** Solo existe `app/DEV/README.md` (vacía de recursos). Se crea `DEV/` en la raíz con `inventory/`; los ZIP y extracciones no se versionan.
4. **Sin generador de imágenes.** No hay herramienta de generación de imágenes ni APIs de pago. Todo el arte se dibuja por código (Python, Pillow, numpy) a baja resolución, con escalado por vecino más cercano. Esto limita el detalle frente a pixel art hecho a mano; los puntajes lo reflejan.
5. **Formato.** 640×270 base → 1280×540, suelo en y=220 base, perspectiva lateral como el demo.
6. **Puntajes honestos.** Ninguna propuesta llega a 85; la mayoría está entre 61 y 78. Se recomiendan como base para pintar encima, no como arte final.
7. **Sumi en las vistas previas.** No hay sprite pixel de Sumi; las vistas previas usan solo a Mugi (fotograma 1 de `expression_focus`, copia).
8. **Animaciones.** Se entregan tiras simples (tablero de salidas, palomas, reflejo de agua, pétalos, luces) como recursos independientes.
