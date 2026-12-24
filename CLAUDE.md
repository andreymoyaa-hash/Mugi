# CLAUDE.md · Mugi Aprende Japonés

Guía corta para cualquier agente (Claude, ChatGPT u otro) que continúe el proyecto.

## Qué hay en este repositorio
- `app/`, `components/`, `lib/`: app web de lecciones (Next.js, exportación estática). No tocar al trabajar en arte.
- `art-development/`: propuestas de fondos del juego de plataformas/RPG (rama `dev/background-art`). Nada de aquí está integrado al juego.
- `docs/development/`: estado del proyecto y continuidad. **Leer primero `docs/development/RESUME.md`**, luego `PROJECT_STATE.md` y `FINAL_REPORT.md`.
- `DEV/`: intercambio de recursos. `DEV/inventory/` se versiona; `DEV/archivos-originales/` y `DEV/extracted/` no (ver `.gitignore`).

## Reglas que no se negocian
- No rediseñar a Mugi ni a Sumi. Mugi es zurdo; no alterar brazos, proporciones, orientación ni pincel.
- No modificar sprites ni animaciones originales; usar copias solo para comprobar escala.
- No integrar fondos al juego hasta que Andy elija sus favoritos en la galería.
- No trabajar en `main` ni en la rama por defecto; no hacer merge, force push ni despliegues.
- Texto japonés en el arte: solo palabras reales y verificadas. Sin marcas registradas.

## Cómo regenerar el arte
```bash
cd art-development/tools
ART_OUT=../backgrounds python3 render.py reg_osaka          # una región
ART_OUT=../backgrounds python3 scores.py                    # puntajes tras revisar
python3 gallery.py ../                                      # galería local
```
Requiere Python 3 con Pillow y numpy. Las fuentes japonesas (Unifont JP, IPAGothic) son del sistema.
