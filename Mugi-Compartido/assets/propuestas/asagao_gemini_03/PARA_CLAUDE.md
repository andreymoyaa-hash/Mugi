# PARA_CLAUDE · Asagao 03 · Guía de montaje e integración

Carpeta raíz de esta entrega: `assets/propuestas/asagao_gemini_03/`.
Todas las coordenadas usan origen `[0, 0]` en la esquina superior izquierda, `X` hacia la derecha e `Y` hacia abajo. Todas las capas y archivos compatibles son **PNG RGBA 32-bit con transparencia real**, verificados sin fugas magenta (`fugas_magenta = 0`), sin damero y sin sombras horneadas en piezas móviles. Usar `imageSmoothingEnabled = false` al dibujar.

---

## Verificación crítica de `correa.png`
- En `pruebas/asagao-jugable-v02/js/escena.js` (línea 117, `drawVagon`), `correa.png` (`17×58`) se usa como la **agarradera colgante (tsurikawa)** del interior del vagón, NO como correa del álbum.
- Por eso `correa.png` (`17×58`, pivote superior `[8, 0]`) se entregó en `01_tren_interior/compat/correa.png` (y `01_tren_interior/capas/agarradera.png`).
- La cinta de cuero del lomo del álbum va aparte en `03_album/capas/cinta_sujecion.png` y no ocupa el nombre `correa.png`.

---

## Compatibilidad directa con v02 (`compat/`)

| Archivo v02 (`pruebas/asagao-jugable-v02/art/v02/`) | Archivo compatible en esta entrega | Dimensiones | Estado |
|---|---|---|---|
| `vagon.png` | `01_tren_interior/compat/vagon.png` | `912×512` | Reemplazo directo (sin correas fijas; ventanas transparentes; caja LED alineada en `x=637..792, y=76..98`) |
| `correa.png` | `01_tren_interior/compat/correa.png` | `17×58` | Reemplazo directo (pivote `[8, 0]`) |
| `ciudad_lejos_dia.png` / `ciudad_cerca_dia.png` / `ciudad_lejos_tarde.png` / `ciudad_cerca_tarde.png` | `01_tren_interior/compat/ciudad_*.png` | `760×170` / `700×100` | Reutilizadas de v02 (loop continuo verificado) |
| `tren_cuerpo.png` | `02_tren_exterior/compat/tren_cuerpo.png` | `1744×250` | Reemplazo directo (6 vanos de puerta y 5 ventanales calados en alfa) |
| `tren_interior.png` | `02_tren_exterior/compat/tren_interior.png` | `1744×250` | Reemplazo directo (interior cálido completo detrás de todas las puertas y ventanas; mantiene paleta compatible con `deDia()` en `escena.js`) |
| `tren_hoja.png` | `02_tren_exterior/compat/tren_hoja.png` | `52×172` | Reemplazo directo (hoja izquierda; espejable para derecha o usar `capas/hoja_izq.png` + `capas/hoja_der.png`) |
| `album_cerrado.png` | `03_album/compat/album_cerrado.png` | `54×42` | Reemplazo directo (azul noche, esquinas de latón, flor de asagao, sin pincel) |
| `album_con_pincel.png` | `03_album/compat/album_con_pincel.png` | `54×42` | Reemplazo directo (mismo álbum con pincel sujeto al lomo) |
| `album_abierto.png` | `03_album/compat/album_abierto.png` | `320×184` | Reemplazo directo (tapas azul noche, latón, páginas crema, marcos vacíos, sin texto) |
| `pincel.png` | `03_album/compat/pincel.png` | `9×36` | Reemplazo directo |
| `anden_limpio.png` | `04_salida_ic/compat/anden_limpio.png` | `1344×756` | Reutilizada de v02 (verificada sin torniquetes fantasma) |
| `salida_lejos.png` | `04_salida_ic/compat/salida_lejos.png` | `150×104` | Reemplazo directo (mueble lejano detrás de Mugi con cajera de bisagra limpia) |
| `salida_cerca.png` | `04_salida_ic/compat/salida_cerca.png` | `150×104` | Reemplazo directo (mueble cercano delante de Mugi) |
| `salida_lector.png` | `04_salida_ic/compat/salida_lector.png` | `40×26` | Reemplazo directo (lector IC activo con símbolo de ondas, sin texto ilegible) |
| `salida_aleta.png` | `04_salida_ic/compat/salida_aleta.png` | `30×58` | Reemplazo directo (aleta coral con franja crema, lista para recorte progresivo) |
| `corazon.png` / `corazon_vacio.png` | `06_interfaz/compat/corazon.png` / `corazon_vacio.png` | `19×17` | Reemplazo directo (borde crema + contorno `#161F2B`) |

---

## Montaje por capas, movimientos y máscaras por grupo

### 01 · `01_tren_interior` (lienzo común `912×512`)
- **Orden de dibujo (fondo → frente)**:
  1. Degradado de cielo (día → atardecer) en `x=50..810, y=110..320`.
  2. `fondo_urbano_lejos_*` (loop horizontal, `y=115`) y `fondo_urbano_cerca_*` (loop horizontal más rápido, `y=196`).
  3. `puerta_interior_fondo.png` (`[0, 0]`, respaldo de puerta + plataforma exterior al abrir).
  4. Con clip al vano de puerta `[639, 117, 150, 253]`: `puerta_hoja_izq.png` + `puerta_hoja_izq_reflejo.png` (`offset [639 - dx, 117]`) y `puerta_hoja_der.png` + `puerta_hoja_der_reflejo.png` (`offset [714 + dx, 117]`), con recorrido `dx ∈ [0, 50]`.
  5. `pared_posterior.png` → `marcos_ventanas.png` → `reflejos_vidrio.png`.
  6. `asientos.png` → `suelo.png` → `luces_suelo.png` (modular alfa según hora).
  7. `pasamanos.png` → `luces_techo.png` → texto deslizante LED en clip `[639, 78, 151, 18]` (en coordenadas de `vagon.png`).
  8. **Actores (Mugi y Sumi)** en el suelo (`y_piso ≈ 438` lógico / `375..468` en `vagon.png`).
  9. 9 instancias de `agarradera.png` (`17×58`, pivote `[8, 0]`) colgadas de `y=49` en `x = [52, 125, 199, 272, 345, 418, 492, 565, 858]`, oscilando por cizalla o giro `[-14°, +14°]`. Las correas fijas del maestro fueron eliminadas de `pared_posterior.png` para evitar fantasmas.
  10. `primer_plano.png` (`[0, 0]`, borde inferior y cornisa superior).

### 02 · `02_tren_exterior` (lienzo común `1744×250`, umbral de piso en `y=246`)
- **Puertas y recorrido**: 6 vanos centrados en `PUERTAS = [165, 465, 765, 979, 1279, 1579]` (ancho de vano `104`, `y=71..243`, alto `172`). Cada hoja (`52×172`) se desliza hasta `dx = 50 px` hacia afuera.
- **Orden de dibujo (fondo → frente)**:
  1. `sombra_anden.png` (`offset [0, 238]`) y opcional `bajos.png` (`offset [0, 242]` si las vías son visibles).
  2. `interior_iluminado.png` (`[0, 0]`).
  3. **Actores dentro del vagón** (antes de bajar).
  4. `hoja_izq.png` + `hoja_izq_reflejo.png` (`[p - 52 - dx, 71]`) y `hoja_der.png` + `hoja_der_reflejo.png` (`[p + dx, 71]`), recortadas con `mascara_deslizamiento.png` (blanco opaco solo en los 6 vanos).
  5. `carcasa.png` → `cristales.png` → `reflejos.png` → `sellos_indicadores.png` → `luces.png`.
  6. En modo aditivo (`lighter`): `luces_haz_faros.png` (`offset [1736, 148]`) + derrame cálido de puerta abierta sobre el piso.
  7. Primer plano del andén (`tramo_frente.png` / columnas). Nunca superponer al tren pintado de `panorama.jpg`.

### 03 · `03_album`
- **En el banco**: `compat/album_con_pincel.png` (`54×42`) antes de recoger el pincel → al retirarlo, cambiar a `compat/album_cerrado.png` (`54×42`, sin pincel duplicado) y animar `compat/pincel.png` (`9×36`) + `capas/gota_luminosa.png` (`20×35`). Para planos más grandes usar `tapa_cerrada_base.png` + `pincel_removible.png` + `cinta_sujecion.png` (`128×128`).
- **Apertura**: pasar por `pose_intermedia_apertura.png` (`160×171`) + `brillo_apertura.png` (alfa/aditivo separado) → `album_abierto` (`320×184`).
- **Montaje abierto (`320×184`)**: `lomo_y_esquinas.png` → `bloque_paginas.png` → fotos en los recuadros (`[51, 27]` izq. y `[177, 27]` der., tamaño sugerido `66×50` o escalado con `drawFoto`) → `marcos_foto_vacios.png` (encima de las esquinas de las fotos) → `pagina_girando.png` (pivote `[4, 86]` en el pliegue central `x=160`, escalado en X de `1 → -1` para pasar hoja).
- **Foto de la estación y revelado (`210×156`)**:
  - `foto_estacion_gris_incompleta.png` y `foto_estacion_restaurada.png` salen del **mismo encuadre exacto** `e = {x:762, y:128, w:396, h:294}` de `04_salida_ic`.
  - Usar `mascara_revelado_tinta.png` (valor de alfa/luminancia `255 → 0` desde el centro de la gota `[105, 112]`) para expandir el color.
  - Al completarse, desprender `recorte_salida_emerge.png` (`210×156`, contiene únicamente el acceso IC restaurado) y trasladarlo al punto exacto del acceso en el andén.

### 04 · `04_salida_ic` (acceso IC en andén, distinto a las puertas del tren)
- **Encuadre y ausencia**: usar `plano_limpio_sin_acceso.png` (`1344×756`, sin torniquetes). Con `forma = 0`, dibujar solo `contorno_tinta.png` (charco y contorno discontinuo) y atenuar el cartel amarillo `出口`.
- **Orden de dibujo con paso de Mugi (oclusión real entre planos)**:
  1. `plano_limpio_sin_acceso.png`
  2. `sombra_piso.png`
  3. `modulo_lejano.png` (`150×104`, detrás del pasillo; en escala de `anden_limpio` `1.2x` va en `[l + 22, piso - h - 42]`).
  4. `aleta_lejana.png` (`30×58`, bisagra `[0, 38]`) y `aleta_cercana.png` (`30×58`, bisagra `[29, 20]`). Al abrir (`abre: 0 → 1`), retraer horizontalmente hacia cada mueble manteniendo la bisagra fija.
  5. **Cuerpo de Mugi y Sumi** (cruzan libremente por el pasillo cuando `abre == 1`).
  6. `modulo_cercano.png` (`150×104`, delante de los personajes).
  7. `lector_apagado.png` o `lector_activo.png` (`40×26`) + `senal_cerrado.png` o `senal_autorizado.png` (`24×32`).
  8. `tarjeta_ic.png` (`42×34`) durante el gesto de apoyo + capas de brillo separadas `luz_lector.png` y `luz_autorizacion.png` (modo `lighter`).

### 05 · `05_retratos` (`192×192`, escala entera 1:1 desde arte aprobado, línea de ojos constante `y = 102`)
- **Mugi** (`05_retratos/mugi/`): mira hacia el centro desde la izquierda, **sin pincel**.
- **Sumi** (`05_retratos/sumi/`): mira hacia el centro desde la derecha, haori verde, **sin libro ni puntero**.
- **Orden de montaje por retrato**: `base_limpia.png` (hocico y nariz fijos) → `ojos_*.png` → `cejas_*.png` → `boca_*.png`.
- **Verificaciones cumplidas**: sin salto de hocico ni nariz entre ninguna combinación; sin línea vertical intermitente nariz–boca en Sumi; boca redondeada centrada con boca abierta; legibilidad comprobada a `192 px` y `96 px` en `05_retratos/preview_05_retratos.png`.
- **Atajos listos**: combinaciones precompuestas en `mugi/combinaciones/`, `sumi/combinaciones/` y `05_retratos/compat/`.

### 06 · `06_interfaz` (paleta `#161F2B`, `#223143`, `#F4F1E9`, `#8ED9CB`, `#EAA078`, `#7C6BE0`)
- **Vidas de Mugi (3 corazones `19×17`, dibujar a `2x = 38×34` o `3x`)**: orden `corazon_silueta_borde` → `corazon_relleno_lleno` / `corazon_relleno_vacio` → `corazon_destello`. Para transición puntual en el único corazón afectado: `corazon_dano.png` (grieta + destello) y `corazon_recuperacion.png` (borde menta + chispas doradas).
- **5 Sellos de Sumimori (`24×24`, claramente distintos de los corazones)**: `sello_asagao_cerrado.png` (botón violáceo oscuro) → al liberar un sello, cambiar a `sello_asagao_liberado.png` (flor de asagao abierta con estrella menta) + pulso con `sello_asagao_brillo.png`.
- **Paneles escalables en 9 partes (sin suavizado)**:
  - `panel_dialogo_9slice.png` (`64×64`): cortes `[10, 10, 10, 10]`, margen interior seguro para texto `[12, 10, 12, 10]`.
  - `panel_escritura_9slice.png` (`64×64`): cortes `[10, 10, 10, 10]`, interior 100 % transparente para el lienzo `#F4F1E9` + `lienzo_escritura_guia.png` (`128×128`).
  - `placa_nombre_*_9slice.png` (`48×24`): cortes `[8, 6, 8, 6]`, margen interior `[10, 4, 10, 4]`.
  - `boton_*_9slice.png` y `boton_primario_*_9slice.png` (`48×36`): cortes `[8, 8, 8, 8]`, estados `normal`, `pulsado` (desplazamiento visual `+2 px` hacia abajo) y `desactivado`. Altura mínima táctil recomendada: `44 px`.
- **Marco de retrato e indicador**: `fondo_retrato_*.png` (`96×96` en offset `[6, 6]`) → retrato escalado a `96×96` → `marco_retrato_*.png` (`108×108`, ventana transparente `[6..102, 6..102]`; admite escala `2x = 216×216`). Indicador de avance: alternar `indicador_avance.png` e `indicador_avance_activo.png` (`16×14`) en la esquina inferior derecha.
- **Iconos sueltos (`20×20`, dibujar a `20–28 px`)**: `icono_pista`, `icono_repetir_demo`, `icono_deshacer`, `icono_borrar`, `icono_lanzar`, `icono_cerrar`.

---

## Problemas comprobados y notas de calibración
1. **Calibración de coordenadas en motor**: los offsets de `04_salida_ic` (`aleta_lejana`, `aleta_cercana`, `modulo_lejano`) están medidos sobre la escala `1.2x` respecto a `anden_limpio.png` (`1344×756`). Al integrarlos en `escena.js` (`salidaLejos` / `salidaCerca` con `A = 2*U`), ajustar el desplazamiento vertical de `salida_lejos` (`-28..-42 px` lógicos según perspectiva deseada) para que las aletas coral queden claramente visibles en el pasillo cerrado sin quedar ocultas detrás del borde superior de `salida_cerca`.
2. **Bocas y cejas nuevas en `05_retratos`**: `ojos_abiertos`, `ojos_medio`, `ojos_cerrados`, `boca_cerrada`, `boca_abierta` (Mugi y Sumi) y `ojos/boca` de alegría, sorpresa y concentración de Sumi provienen directamente de los sprites aprobados; las cejas expresivas y las variantes de `preocupacion` + `boca_entreabierta` se crearon en cuadrícula pixelada a juego porque no existían en los sprites base. Conviene validarlas en diálogo animado real.
3. **Brillos separados**: `reflejos_vidrio.png`, `luces_suelo.png`, `luces_techo.png`, `luces_haz_faros.png`, `brillo_apertura.png`, `luz_lector.png`, `luz_autorizacion.png`, `corazon_destello.png` y `sello_asagao_brillo.png` están entregados en capas independientes; aplicarles `globalCompositeOperation = "lighter"` o modulación de `globalAlpha` según iluminación del escenario.
4. **Reutilizaciones documentadas**: `anden_limpio.png` y las cuatro tiras de ciudad (`ciudad_*_dia/tarde.png`) se reutilizan de `pruebas/asagao-jugable-v02/art/v02/` porque ya cumplen dimensiones, bucle sin costura y limpieza verificada.
5. **No se modificó código ni assets de `pruebas/` ni `app/`**: toda la entrega vive exclusivamente en `assets/propuestas/asagao_gemini_03/`.
