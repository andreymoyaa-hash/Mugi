# Pendientes y archivos que faltan

Actualizado: 2026-12-26 (UTC). Ver también `REANUDAR.md`.

## Archivos artísticos que no estaban en GitHub

**Actualización 28 dic**: Andy subió todo esto en la rama `respaldo/asagao-karakasa`, bajo `Mugi-Compartido/`.
Examen de la caminata de Sumi y de Mugi v14: `evaluaciones/sumi-real-12-v01/LEEME.md`. Falta: un ciclo de Sumi
con dos pasos (la pierna lejana adelante en 07).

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

## Arte que hace falta dibujar o decidir

1. **Decidido por Andy (2026-12-26): el puntero va en la mano derecha anatómica de Sumi.**
   `public/assets/mugi/characters/sumi-writing.png` (y su versión de la escena del banco, si la usa)
   **no coincide**: lo muestra en la mano izquierda. No usarla como referencia de manos; corregirla
   más adelante si se decide.
2. **Poses 07–12 de Sumi** (o las 12) con la otra pierna adelante, siguiendo
   `animacion/guia-sumi-caminata/GUIA.md`. Pierna lejana 15–20 % más oscura.
3. **Idle de Sumi** (4–6 fotogramas) y **transición idle → caminata** (2–3 fotogramas).
4. Opcional: capas separadas de Sumi (cola, haori, libro, puntero) para movimiento secundario.
5. Mugi v14: no hay que dibujar nada, solo subir la caminata al repositorio.

## Tareas abiertas
- [ ] Correr `analizar-carpeta.cjs` con la caminata v14 de Mugi y las 12 poses de Sumi y completar el
      diagnóstico (`evaluaciones/diagnostico-mugi-sumi.md`, sección de hipótesis).
- [ ] Revisar el Animation Studio y el laboratorio v02 en un navegador real (acá solo se probó con jsdom).
- [ ] Calibrar los umbrales del analizador con animaciones reales (hoy calibrados con maquetas).
- [ ] Medir rendimiento en el teléfono Android.
- [ ] Decidir si se integra la elección de kana por FSRS en el combate (propuesta, sin tocar la app).
- [ ] Las páginas HTML no se ven renderizadas en GitHub: abrirlas después de `git pull` (doble clic)
      o con `npx serve` en la raíz del repositorio.
- [x] Vestuario de Sumi: el arte de Andy confirma haori, puntero y libro (28 dic): ver `narrativa/CANON.md`.
- [ ] Armar el GPT de ChatGPT y el Gem de Gemini con `relevo/README.md` (lo hace Andy, sin costo extra).
- [ ] Primera prueba con 3–5 jugadores en la estación Asagao (guion: `evaluaciones/guion-prueba-jugadores.md`).
- [ ] Seguir `MAPA-DE-ESTUDIO.md` en orden.
