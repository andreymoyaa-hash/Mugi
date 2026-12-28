# PARA_CLAUDE · Storyboard 01 («Una foto de los dos») · Guía de animación e integración

Carpeta de entrega: `assets/propuestas/asagao_storyboard_01/`.
Cuadrícula de referencia: **480 × 270 (16:9)**, PNG RGBA 32-bit con transparencia real, `imageSmoothingEnabled = false`.
**Ninguna capa ni plano contiene diálogos, interfaz, nombres, horas ni kana horneados** — todas las placas, carteles, etiquetas y lienzos están limpios para que el motor dibuje el texto en vivo.

---

## Estructura de carpetas
- `fuentes/`: 5 maestros originales 16:9 (`1344×756`) generados con el generador de imágenes para los escenarios únicos:
  1. `maestro_01_avion_cabina.png` (cabina de avión al amanecer, ala con punta menta, nubes y cielo)
  2. `maestro_02_vestibulo_llegadas.png` (vestíbulo soleado de llegadas, reloj sin números, repisa de madera y expendedora)
  3. `maestro_04_entrada_aeropuerto.png` (acceso ferroviario de día del aeropuerto — **totalmente distinto** de la pared de Asagao)
  4. `maestro_17_mostrador_perdidos.png` (vestíbulo tras la salida IC al atardecer con mostrador de objetos perdidos y flores de asagao tras el cristal)
  5. `maestro_18_contraplano_vias.png` (contraplano original desde el otro lado de las vías hacia el andén de Asagao, con la maceta rota, la banca y la expendedora)
- `compartidos/`: utilería reutilizable entre escenas (`maceta_asagao_rota.png`, `maquina_expendedora.png`, `tarjeta_sumi_menta.png`, `tarjeta_mugi_lila.png`, `telefono_*.png`, `libreta_*.png`, `pata_izq_mugi_atrapa.png`, `charco_reflejo_verde.png`, `esquina_doblada_hilos.png`, `reflejo_flor_expendedora.png`, etc.).
- `escena_01_avion/` … `escena_18_reverso/`: cada una con `capas/` (capas separadas animables) y `planos/` (`01A.png`..`18C.png` recompuestos desde esas capas).
- `planos/`: índice plano `01A.png`..`18C.png` (`480×270`) listo para previsualización o sustitución directa en `Storyboard.html`.
- `REVISION_STORYBOARD.png`: lámina conjunta de los **54 planos** ordenados de `01A` a `18C`.
- `manifest.json`: inventario validado de todas las escenas, capas, planos, pivotes, reutilizaciones y estado de cuota.

---

## Reglas de continuidad verificadas en las 18 escenas
1. **Mugi zurdo y sin pincel hasta `07B`**: en `01A`–`07A` Mugi usa estrictamente sprites sin pincel (`mugi_idle_sp`, `mugi_walk_sp`, `mugi_habla_sp`, `mugi_happy_sp`). En `07B` el pincel sale del álbum (`album_cerrado.png` en el banco) y pasa a la pata izquierda de Mugi (`detalle_pata_izquierda` + `detalle_pincel_rueda` + `luz_cerdas_unica`). Nunca se espeja a Mugi.
2. **Misma maceta rota en la foto y en el mundo (`06–18`)**: `compartidos/maceta_asagao_rota.png` proviene directamente de `maestro_18_contraplano_vias.png` y se aplica en el andén real (`anden_asagao_grieta`), en la fotografía gris del álbum (`08A`) y en la recuperación progresiva (`09C`, `10C`, `12C`, `16A`).
3. **Teléfono sobre el banco antes del hallazgo (`06C`, `07A`, `07B`, `08B`, `08C`)**: coincide exactamente con `telefono_en_banca_18.png` en el contraplano final `18B`/`18C`.
4. **Dos tarjetas IC diferenciadas (`04`, `16`, `17`)**: Sumi usa `tarjeta_sumi_menta.png` (menta con punto asagao) y Mugi usa `tarjeta_mugi_lila.png` (lila con emblema cálido). En `16A` la tarjeta de Sumi reposa sobre el álbum; en `16C` se ve el intercambio; en `17A` cada uno cruza con la suya.
5. **Parpadeo en `03` vs ojos abiertos en `17`**: `03B` y `17C` comparten el mismo encuadre de foto centrada (`240×144` con marco blanco `8 px`): en `03B` Mugi tiene `parpadeo_cerrado` y en `17C` ambos tienen los ojos abiertos y felices.
6. **Contraplano final `18B`/`18C` sin fotógrafo**: cámara nueva desde el otro lado de las vías con rieles en primer plano (`vias_primer_plano.png`), las cuatro manos visibles alrededor del álbum y el pincel (`mugi_sumi_cuatro_manos.png`), el teléfono en la banca (`telefono_en_banca_18.png`) y la diminuta flor azul reflejada en la expendedora (`reflejo_flor_expendedora.png`).

---

## Instrucciones de animación por bloque para Claude

### Prólogo (`01`–`08`)
- **01 · El asiento de la ventana**: desplazar `nubes_lejos.png` suavemente en `-X` detrás de `cabina_avion.png` (ventana calada en alfa). Fundir `reflejo_mugi.png` (`globalAlpha` `0 → 0.45`) en `01B`. En `01C` encuadrar `libreta_abierta.png` + `boceto_mugi_dormido.png` + `lapiz_apoyado.png` (temblor sutil de cabina `±1 px` opcional) y caer la última línea de diálogo sobre el dibujo.
- **02 · Llegadas**: desplazar `pasajeros_fondo.png` y `pasajeros_frente.png` en paralaje opuesto en `X`. Dibujar el nombre `MUGI` en vivo sobre `cartel_vacio.png` (interior limpio `[4..52, 4..22]`). En `02C` animar un leve tirón de `maleta_mugi.png` antes de que Sumi la libere.
- **03 · Una para el recuerdo**: pulsar `destello_temporizador.png` 3 veces (sin texto `"3-2-1"`), disparo blanco de `80 ms`, revelar `foto_ojos_cerrados.png` (`1 s` de silencio) y cortar al foco del reloj (`luz_reloj_pared.png`, sin hora horneada).
- **04 · El sonido de la entrada**: usar `entrada_aeropuerto_dia.png` (nunca Asagao). Animar `tarjeta_sumi_menta.png` → pitido 1 + `luz_autorizacion.png`. En `04B` acercar `libreta_sobre_lector.png` → pausa silenciosa con `senal_cerrado.png`. En `04C` acercar `tarjeta_mugi_lila.png` → pitido 2 + retracción de aletas → corte por movimiento hacia puertas del tren cerrando.
- **05 · La ventana**: reutilizar `asagao_gemini_03/01_tren_interior` (`ciudad_*_tarde` en loop + `correa.png` oscilando desde `y=26`). Dibujar `あさがお` sobre el espacio superior limpio de `mapa_ruta_vacio.png`. En `05C` subir `luces_vagon_encendidas.png` y animar el trazo libre de `あ` sobre `reflejo_cristal_trazo.png` sin evaluarlo.
- **06 · Último asiento**: deslizar `tren_partiendo.png` saliendo por derecha mientras Mugi y Sumi descienden. En `06B` mostrar `visor_telefono.png` bajando al descubrir `album_en_banco.png`. En `06C` oscilar `cinta_meciendose.png` (`±2°`) con el teléfono ya apoyado a la izquierda del banco.
- **07 · ¿De quién es?**: en `07A` Mugi aún no tiene pincel. En `07B` animar `detalle_pincel_rueda.png` entrando en `detalle_pata_izquierda.png` (con `detalle_dedos_frente.png` encima) y un único pulso rápido de `luz_cerdas_unica.png` (`350 ms`, luego se apaga). En `07C` abrir `portada_interior_gastada.png`.
- **08 · Encuentra la diferencia**: en `08A` pasar brevemente por `foto_viaje_puente_rojo.png` y `foto_viaje_callejon_faroles.png` hasta fijar `album_tres_fotos.png`. Hacer corte por coincidencia sobre `maceta_asagao_rota.png` abriendo a pantalla completa en `08B` (`contorno_tinta_ausente.png` latiendo en la pared vacía mientras Sumi acerca `tarjeta_sumi_en_aire.png` dos veces sin pitido). En `08C` esperar `1 s` de silencio, deslizar `gota_bajo_pie.png` bajo el pie levantado de Mugi y entregar el control sin corte de cámara.

### Exploración (`09`–`13`)
- **09 · あ**: dibujar `あ` editable en `etiqueta_gastada_vacia.png`; al acertar, disparar `disparo_tinta_a.png` y revelar `album_maceta_azul.png`.
- **10 · い**: desplazar `manchas_moviles.png` sobre `maquina_expendedora.png` sin cambiar la iluminación global; al acertar `い`, lanzar `proyectil_doble_i.png` (un solo impacto) y revelar `album_ventanas_amarillas.png`.
- **11 · う**: dejar pausa libre sobre `charco_reflejo_verde.png`; barrer `onda_tinta_u.png` para pasar a `charco_seco.png` y disparar un parpadeo corto de `destello_pared_verde.png` con medio pitido.
- **12 · え**: mantener `segunda_banca.png` junto al cuarto frasco; oscilar ligeramente `esquina_doblada_hilos.png` aunque ambos suelten el álbum; cortar con `corte_tinta_e.png` y mostrar `album_lector_tapado.png` (solo el lector tapado, flores y ventanas conservadas).
- **13 · お**: dibujar `あ` y `お` en `etiquetas_reverso_vacias.png` acercándolas para formar `あお`; girar `espiral_tinta_o.png` y levantar `luz_nucleo_flor.png` sobre `sumimori_revelacion.png` en plano completo.

### Combate, Rama opcional y Desenlace (`14`–`18`)
- **14 · Cinco marcas**: disparar líneas estrictamente por el campo `event` de `Escenas.json`. Usar los 5 sellos independientes (`asagao_gemini_03/06_interfaz/capas/sello_asagao_*`) sobre `sumimori_cuerpo.png`. Pausar proyectiles durante diálogos; mostrar `aviso_onda_suelo.png` antes de la onda baja; en `14C` animar `gotas_regresando.png` hacia `frasco_recogido.png` sin celebración brusca.
- **15 · La pista de Sumi**: reutilizar `lienzo_escritura_limpio.png` + `marco_escritura_9slice.png` dibujando cualquiera de las cinco vocales (`kana-data.js`) sin texto horneado; mantener trazos del jugador intactos y pausar peligros. En derrota, usar `15C` (descanso en la banca con el frasco a salvo).
- **16 · Lo que le falta a la foto**: esperar toque del jugador sobre el lector en `album_abierto_16A.png` (con `tarjeta_sumi_sobre_album.png` visible). Revelar `brillo_revelado_azul.png`, desprender `recorte_salida_emerge.png` y encajar `salida_lejos_restaurada.png` + `salida_cerca_restaurada.png` en `16C` con intercambio visible de tarjetas (`tarjeta_sumi_en_mano_mugi` y `tarjeta_mugi_en_mano_sumi`).
- **17 · Dos pitidos**: en `17A` animar ambos cruces entre `salida_lejos` (detrás) y `salida_cerca` (delante) con dos pitidos. En `17B` cortar a `vestibulo_objetos_perdidos.png` (dibujar `"Objetos perdidos"` en vivo sobre la placa de madera vacía). En `17C` repetir los 3 pulsos de cámara sobre `telefono_en_mostrador.png` y mostrar `foto_ambos_ojos_abiertos.png`.
- **18 · La última página**: en `18A` deslizar `foto_deslizandose_reverso.png` desde abajo de `album_en_mostrador.png` sobre `mostrador_madera_primer_plano.png`. En `18B` presentar `foto_reverso_enmarcada.png` (o componer en vivo con sus 6 capas separadas). En `18C` hacer un acercamiento muy lento (`1.0 → 1.06`) revelando `reflejo_flor_expendedora.png` en el vidrio de la máquina, sostener **2 segundos completos** tras «¿Quién nos tomó esta foto?» y fundir a negro.

---

## Estado de cuota y pendientes opcionales
- Se generaron con éxito los **5 maestros de locación** (`01`, `02/03`, `04`, `17`, `18`) antes de alcanzarse el límite temporal de cuota del generador (`HTTP 429 RESOURCE_EXHAUSTED`, reinicio en ~4 h) al solicitar un 6.º maestro opcional de utilería (`maestro_utileria_capitulo01`).
- Siguiendo las instrucciones, no se reintentó tras el límite y **todas las 18 escenas y los 54 planos fueron completados y verificados** usando los 5 maestros nuevos, `asagao_gemini_03`, los sprites aprobados y utilería pixel art elaborada en `compartidos/`.
- **Pendiente estrictamente opcional tras reinicio de cuota**: si se desea reemplazar las piezas de `compartidos/` (`libreta_abierta_avion.png`, `pata_izq_mugi_atrapa.png`, `foto_viaje_*.png`, `esquina_doblada_hilos.png`) por ilustraciones pintadas por el generador, bastará generar `maestro_utileria_capitulo01` y re-ejecutar el empaquetado sin repetir ninguna de las 5 locaciones ya aprobadas.
