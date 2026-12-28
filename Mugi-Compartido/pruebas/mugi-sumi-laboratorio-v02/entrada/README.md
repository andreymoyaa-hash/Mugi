# Entrada para el laboratorio

Poné acá los fotogramas reales cuando estén en el repositorio (no se cargan solos: la página
usa los botones de la sección 3 porque abrirla con doble clic no permite leer carpetas).

- `mugi/`: caminata de Mugi v14, un PNG por fotograma, mismo lienzo, nombres en orden (`01.png` … `12.png`).
- `sumi/`: las 12 poses de `assets/propuestas/sumi_caminata_12_v01/`, mismo criterio.

Análisis por línea de comandos (sin navegador):

```bash
cd academia-2d/herramientas && npm install @napi-rs/canvas   # solo la primera vez
node cli/analizar-carpeta.cjs ../../pruebas/mugi-sumi-laboratorio-v02/entrada/sumi --fps 12
```
