# Manifiesto · Entrega `asagao_gemini_02`

Fecha: 2026-12-27  
Brief ejecutado: `instrucciones/01_GEMINI_ASAGAO.md`  
Checklist consultado: `instrucciones/CHECKLIST_ASAGAO.md`  
Presupuesto usado: **2 generaciones reales efectivas** (1 `jefe_asagao.png` + 1 `frasco_tinta.png`, sin reintentos de pago ni instalaciones).

---

## 1 · Inventario previo y reutilizaciones confirmadas

Antes de generar se revisaron `assets/propuestas`, `assets/aprobados` y las funciones de `pruebas/demo-animaciones-v14/art/art.js` (vía Graphify + inspección acotada de funciones, sin abrir atlas ni HTML incrustados):

- **Arte existente que se reutiliza (NO regenerado):**
  - `assets/propuestas/asagao_gemini_01/anden.png` (`1344 × 756`) — fondo panorámico del andén hacia torniquetes.
  - `assets/propuestas/asagao_gemini_01/gota.png` (`1024 × 1024`, original sobre magenta) y recorte transparente aprobado para pruebas en `pruebas/mugi-sumi-caminata-v05/gota.png` (`680 × 728`).
  - Poses/capas de Mugi y Sumi, álbum, puerta y captura `pruebas/demo-animaciones-v14/capturas/18-puerta.png` (solo referencia de escena).
- **Verificación de faltantes:**
  - `assets/aprobados`: sin archivos.
  - `assets/propuestas`: solo contenía `asagao_gemini_01` y carpetas `sumi_*` (ningún jefe de tinta ni frasco de tinta).
  - `pruebas/demo-animaciones-v14/art/art.js`: `monster()` (L137) y `inkDrop()` (L180) son formas vectoriales procedurales en Canvas 2D (no sprites pixel art ni equivalentes a Sumimori o al frasco japonés de vidrio con corcho). Por eso ambos objetos se confirmaron como faltantes.

---

## 2 · Archivos generados en `assets/propuestas/asagao_gemini_02/`

| Archivo (ruta relativa) | Personaje / Objeto | Dimensiones reales | Peso aprox. | Fondo | Caja útil (`bbox`) | Márgenes libres | Punto de apoyo sugerido | Escala objetivo en juego |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `assets/propuestas/asagao_gemini_02/jefe_asagao.png` | **Sumimori** (propuesta de nombre), guardián de tinta de Asagao | `1024 × 1024` px (PNG) | ~1.10 MB | Magenta uniforme opaco (`~#FC01FC`, equivalente `#FF00FF` sin alfa nativo) | `x: 79..944`, `y: 79..952` (`866 × 874` px) | Izq `7.7%`, Der `7.7%`, Sup `7.7%`, Inf `6.9%` | En lienzo `1024×1024`: base apoyada en `y = 946..952` (`0.924..0.930`), centro de base `x = 548` (`0.535`), centro visual del torso `x = 504` (`0.492`). Tras recortar al `bbox` (`866×874`): `(0.542, 0.993)` en base o `(0.491, 0.993)` alineado al torso. | ~`160 px` de alto |
| `assets/propuestas/asagao_gemini_02/frasco_tinta.png` | **Frasco de tinta japonés** (reutilizable para las 5 recogidas) | `1024 × 1024` px (PNG) | ~871 KB | Magenta uniforme opaco (`~#FD02FD`, equivalente `#FF00FF` sin alfa nativo) | `x: 255..768`, `y: 95..928` (`514 × 834` px) | Izq `24.9%`, Der `24.9%`, Sup `9.3%`, Inf `9.3%` | En lienzo `1024×1024`: `(511, 928)` → norm `(0.499, 0.906)`. Tras recortar al `bbox` (`514×834`): `(0.50, 1.00)` (base plana centrada) o `(0.50, 0.50)` si flota como coleccionable. | ~`40 px` de alto |

---

## 3 · Notas de transparencia, revisión a escala de juego y defectos

- **Transparencia / chroma-key:** La herramienta de imagen real (`Nano Banana` / `generate_image`) no genera canal alfa nativo (emite JPEG opaco convertido sin pérdida a PNG). Siguiendo las instrucciones, se generó sobre fondo magenta puro uniforme sin damero, sin suelo y sin sombra proyectada. Al recortar con chroma-key usar tolerancia alrededor de `#FF00FF` (`R > 215, G < 55, B > 215`, ya que las esquinas miden `rgb(252,1,252)` y `rgb(253,2,253)`) y un paso suave de despill de borde, igual que el recorte probado en `pruebas/mugi-sumi-caminata-v05/gota.png`.
- **Revisión a tamaño de juego (probado reduciendo copias temporales fuera del repo):**
  - **`jefe_asagao.png` a `160 px`:** Legible y reconocible de inmediato; se distinguen claramente el parentesco con la Gota, la cresta de pincel, los ojos menta mirando a la izquierda, los brazos en remolino, la flor de asagao azul violácea luminosa en el pecho, el brillo cálido de atardecer en el perfil izquierdo y la base ancha apoyada.
  - **`frasco_tinta.png` a `40 px`:** Muy nítido y legible; se distinguen el tapón de corcho, el vidrio grueso, la tinta azul noche con brillo menta y la etiqueta crema vacía centrada.
- **Defectos menores / avisos para integración:**
  1. `jefe_asagao.png` tiene márgenes libres de `6.9%–7.7%` (un poco por debajo del `10%` ideal pedido), pero ninguna parte de la silueta ni de las gotas toca los bordes del lienzo.
  2. `jefe_asagao.png` incluye 5 gotas pequeñas suspendidas con contorno oscuro alrededor del cuerpo; en el recorte por chroma-key conviene evitar filtros de eliminación de islas pequeñas para conservarlas intactas.
  3. En ambos archivos, como la salida original del generador pasa por compresión JPEG antes de guardarse como PNG, puede haber 1 px de transición magenta junto al contorno oscuro externo; aplicar despill en el borde al generar las versiones recortadas transparentes para `pruebas/`.

---

## 4 · Incidencia técnica registrada

- Al solicitar `jefe_asagao` especificando `AspectRatio: "1:1"`, el servidor devolvió `HTTP 503 UNAVAILABLE: No capacity available for model gemini-nano-banana-3` (sin generar imagen ni consumir resultado). Al omitir `AspectRatio` (usando el cuadrado `1024×1024` predeterminado), tanto `frasco_tinta.png` como `jefe_asagao.png` se generaron al primer intento real, completando el total exacto de **2 imágenes generadas**.
