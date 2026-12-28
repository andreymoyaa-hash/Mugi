# PARA_CLAUDE · Asagao Actuación v05 (`assets/propuestas/asagao_actuacion_05/`)

Entrega real generada con `image-generator` (6 maestros de alta fidelidad) en PNG RGBA sin texto, sin extremidades sueltas, con objetos sujetos integrados en la pose, pies anclados exactamente a la cuadrícula original (`384×384`: Mugi `[192, 361]`, Sumi `[192, 362]`; dúos `512×384`: `[256, 362]`; planos `480×270`), y validados sobre fondo contrastante mitad oscuro (`#161F2B`) / mitad crema (`#F4F1E9`) en `REVISION_V05.png`.

---

## Lotes completados y listos para integrar

### Lote 1 · `lote_01_mugi_y_planos/` (100 % completado)
1. **Escena `05C` (`plano_05C_cristal/`)**:
   - `05C_base_completa.png`, `05C_anticipacion.png`, `05C_contacto.png`, `05C_recuperacion.png` (`480×270`), más capas separadas `05C_efecto_condensacion_dedo.png` y `05C_iluminacion_cabina.png`.
   - Mugi aparece en **plano completo desde el hombro izquierdo** trazando con su **dedo índice izquierdo** sobre el cristal del tren al atardecer con su reflejo visible en el vidrio y sin texto/kana horneado. *(Nota técnica: la cámara sobre el hombro del maestro se espejó horizontalmente en una toma simétrica sin pincel ni texto para garantizar que el brazo en primer plano sea anatómicamente el izquierdo).*
   - Punto de contacto del dedo índice izquierdo en `480×270`: **`[224, 148]`** (en `960×540` de `vinetas.js`: **`[448, 296]`**). Claude puede anclar allí el trazo animado de `あ` en reemplazo del viejo código `pata`.
2. **Escena `01C` (`plano_01C_libreta/`)**:
   - `01C_libreta_completa.png` (`480×270`), `01C_lapiz_libre.png` y `01C_luz_amanecer.png`.
   - Reemplaza `art/v03/libreta_abierta_avion.png` + `boceto_mugi_dormido.png` + `lapiz_libreta.png` por ilustración pixel art real al amanecer con renglones tachados abstractos (sin texto), dibujo dormido de Mugi y lápiz amarillo.
3. **Mugi cuerpo completo `384×384` sin pincel + `07B` (`mugi_384/`, 15 PNGs, 3 fases c/u: `anticipacion`, `contacto`, `recuperacion`)**:
   - `mugi_relajado_sp_*` (manos relajadas naturales, escenas `01`–`07A`).
   - `mugi_maleta_libreta_sp_*` (maleta lila + libreta integradas en la pose, `02A`–`02C`).
   - `mugi_saludo_zurdo_sp_*` (saludo alegre con mano izquierda, `02B`).
   - `mugi_telefono_sp_*` (sosteniendo teléfono con mano izquierda, `03A` / `06B`).
   - `mugi_recoger_pincel_07B_*` (`anticipacion` lanzándose a alcanzar el pincel con la izquierda → `contacto` atrapando el pincel con destello en la punta → `recuperacion` asentado, `07B`).

### Lote 2 · `lote_02_sumi_y_duo/` (100 % completado)
1. **Sumi cuerpo completo `384×384` (`sumi_384/`, 18 PNGs, 3 fases c/u, cola de tanuki sin anillos)**:
   - `sumi_cartel_vacio_*` (`02A`/`02B`, cartel blanco vacío integrado en ambas manos; escribir `"MUGI"` en vivo).
   - `sumi_mostrar_ic_*` (`04A`/`08B`, tarjeta IC menta integrada).
   - `sumi_entregar_ic_*` (`16C`, gesto amable entregando la tarjeta hacia Mugi).
   - `sumi_sostener_frasco_*` (`14C`/`15C`, acunando el frasco azul con ambas manos).
   - `sumi_abrir_album_*` (`07C`/`08A`/`10C`, abriendo el álbum azul noche con ambas manos).
   - `sumi_inclinar_album_*` (`14B`, inclinando el álbum abierto hacia adelante para reflejar el último sello).
2. **Dúo y lector IC (`duo_y_lector/`, 12 PNGs + preview integrado)**:
   - `mugi_lector_ic_lila_*` (`384×384`, Mugi acercando su tarjeta lila con la izquierda, `04C`/`17A`).
   - `sumi_lector_ic_menta_*` (`384×384`, Sumi acercando su tarjeta menta hacia la derecha, `04A`/`17A`).
   - `duo_tomar_foto_juntos_*` (`512×384`, Mugi y Sumi posando juntos para la autofoto, `03A`/`17C`).
   - `duo_album_cuatro_manos_18B_*` (`512×384`, pose heroica del contraplano final con **las cuatro manos visibles** sosteniendo el álbum mientras Mugi atrapa el pincel con la izquierda) + `plano_18B_cuatro_manos_integrado.png` (`480×270`) listo para reemplazar `art/v03/mugi_sumi_cuatro_manos.png` en `vinetas.js`.

### Lote 3 (Parte A: FX y fases de puerta) · `lote_03_fx_y_fases/` (completado)
- `sombra_robando_azul.png`: estela sinuosa de sombra índigo arrancando pigmento azul violáceo (`08C`, `10A`, `12C`).
- `lazo_tinta.png`: lazo/látigo de tinta con brillo cian-menta (`12A`, `12B`, `14A`).
- `marca_sumimori_01_flor.png`, `marca_sumimori_02_anillo.png`, `marca_sumimori_03_sello_completo.png`: tres sellos geométricos de asagao sin texto (`13C`, `14A`–`14C`).
- `puerta_restaurada_fase1_contorno.png`, `puerta_restaurada_fase2_materializando.png`, `puerta_restaurada_fase3_completa.png` (`180×120`, ancla `[90, 112]`): las 3 fases reales de materialización del acceso IC (`08B`, `16B`, `16C`, `17A`).

---

## Pendientes reales por límite de cuota (`HTTP 429 RESOURCE_EXHAUSTED`)
El generador de imágenes agotó su ventana de 5 horas tras completar los 6 maestros anteriores (sin reintentar ni inventar reemplazos artificiales). Quedan **exactamente 2 hojas por generar al reanudar** (no repetir Lote 1, Lote 2 ni `lote_03_fx_y_fases`):
1. **`L3_reacciones_mugi_sumi_sheet`** (`lote_03`): poses de cuerpo completo `384×384` de Mugi y Sumi para *extrañeza ante la pared, susto, retroceso, protegerse y alivio* (puente temporal ya válido en v04: `art/mugi/expression_surprised`, `expression_focus`, `expression_happy`).
2. **`L3_gota_actuacion_sheet`** (`lote_03`): poses de cuerpo completo de Gota *hablando feliz, asustada, atrapada y liberada* (puente temporal ya válido en v04: `art/v04/gota-gestos.png`).
