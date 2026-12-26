# Pendientes y archivos que faltan

Actualizado: 2026-12-26 (UTC). Ver también `REANUDAR.md`.

## Archivos artísticos que no están en GitHub

Revisé `main`, `claude/project-thread-pm8bco` (rama por defecto), `claude/project-thread-43a4ex`,
`claude/project-thread-otecs1`, `dev/background-art` y la carpeta compartida del proyecto.
Estas carpetas que menciona el encargo **no existen** en ninguno de esos lugares:

| Carpeta pedida | Estado |
| --- | --- |
| `pruebas/demo-animaciones-v14/` | No está. Parece vivir solo en `C:\workspace\Mugi-Compartido`. |
| `pruebas/mugi-sumi-caminata-v01/` | No está. |
| `assets/propuestas/sumi_caminata_12_v01/` | No está (las 12 poses de caminata de Sumi). |
| `assets/propuestas/sumi_pose_caminata_v05/` | No está. |
| `assets/propuestas/sumi_v01/` | No está. |
| `assets/propuestas/sumi_capas_v04/` | No está (capas de Sumi). |
| Carpeta `DEV/` en la raíz | No existe. Solo `app/DEV/README.md` en la rama por defecto, sin recursos. |

Lo que sí hay de los personajes:
- `public/assets/mugi/characters/mugi-welcome.png`, `sumi-writing.png` y la escena `mugi-sumi-bench.png` (ilustraciones de la app).
- Siete clips de Mugi en pixel art (ataques y expresiones, 352 × 352 px por fotograma) en la carpeta compartida del proyecto, `mugi-demo/`. **No incluyen caminata.**

## Para retomar el examen de Sumi con los archivos reales

Subir a la rama `claude/academia-2d-nocturna` (o a cualquier rama) estas carpetas tal cual:
1. `pruebas/demo-animaciones-v14/` con la caminata de Mugi v14 (PNG por fotograma o atlas + JSON).
2. `assets/propuestas/sumi_caminata_12_v01/` con las 12 poses (PNG transparentes, mismo lienzo).
3. Opcional: `sumi_capas_v04/` si las capas están separadas (cuerpo, haori, cola, brazos, libro, puntero).

Después: copiar los PNG a `pruebas/mugi-sumi-laboratorio-v02/entrada/mugi/` y `.../entrada/sumi/`
y correr `python3 academia-2d/herramientas/analizar_ciclo.py` (ver `REANUDAR.md`).

## Tareas abiertas
- (se completa durante la sesión)
