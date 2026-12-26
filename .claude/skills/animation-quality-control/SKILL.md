---
name: animation-quality-control
description: "Control de calidad objetivo de animaciones de sprites: alternancia, escala de la cabeza, enlace del bucle, contacto con el suelo, patinaje y rebote, con informe exportable."
---

# animation-quality-control

**Propósito.** Control de calidad objetivo de animaciones de sprites: alternancia, escala de la cabeza, enlace del bucle, contacto con el suelo, patinaje y rebote, con informe exportable.

**Cuándo usarla.** Antes de aprobar o integrar cualquier animación nueva, al recibir poses generadas por IA, o cuando algo «se ve raro» y no se sabe por qué.

## Procedimiento
1. Confirmá que todos los fotogramas comparten lienzo y origen (no recortados por pose).
2. Corré `node cli/analizar-carpeta.cjs <carpeta> --informe <salida>` o el botón «Analizar» del Studio.
3. Leé el informe: cada ✗ dice qué medir mirando. «–» significa que la prueba no aplica (por ejemplo, un idle).
4. Revisá visualmente: velocidad real, 0,25×, onion skin ±1 y superposición con la versión aprobada.
5. Separá correcciones sin redibujo (Δy al suelo, escala ≤ 6 %) de las que necesitan redibujo (alternancia, manos, accesorios).
6. Exportá el informe (JSON o Markdown) y adjuntalo a la revisión.

## Errores frecuentes
- Aprobar porque «el código corre»
- Corregir con partículas, desenfoque o cámara lo que es un error de pose
- Recortar cada fotograma por separado (rompe el origen)
- Decir «lo vi en movimiento» cuando solo se miraron imágenes fijas

## Criterios de calidad
- Todas las comprobaciones aplicables en ✓
- Diferencia clara entre lo medido y lo visto
- Copias corregidas en carpeta aparte; originales intactos

## Ejemplo práctico
Los clips reales de Mugi `expression_focus` y `expression_happy` muestran ±2,7 % de variación en el ancho de la cabeza: aceptable en un idle, no en una caminata.

## Herramientas
- Animation Studio
- analizar-carpeta.cjs (--corregir para copias)
- smoke-ui.cjs para probar páginas sin navegador

## Código
```js
const rep = MugiAnalysis.analyzeCycle(frames, { fps: 12, facing: 1 });
rep.summary.forEach(s => console.log(s.check, s.ok, s.verdict));
const fixes = MugiAnalysis.proposeFixes(rep); // Δy y escala por fotograma
```

## Profundización (investigación del 26 de diciembre)
- Revisá primero las poses clave sin intermedios: si la idea no se entiende con las claves solas, los intermedios no la salvan (Slynyrd).
- Un píxel huérfano en un bucle se nota en cada repetición: pasá el ojo fotograma a fotograma buscando clusters rotos.
- Comparar convenciones: si la animación usa el punto bajo en contact (Slynyrd) en vez de down (Williams), no es un error; sí lo es que la convención cambie entre la primera y la segunda mitad.

## Validación
Las 10 pruebas de `test/analisis.test.cjs` cubren cada defecto con un maniquí que lo tiene a propósito.

## Limitaciones conocidas
Supone perfil, suelo abajo y lienzo común. Umbrales calibrados con maquetas, no con muchas animaciones reales: revisarlos con las poses de Sumi.

## Fuentes
- academia-2d/evaluaciones/diagnostico-mugi-sumi.md
- academia-2d/investigacion/01-animacion-y-caminata.md (tabla de errores)
- Raymond Schlitter, «Pixelblog 8 – Intro to Animation» (consultada)
