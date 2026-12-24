# Dirección artística de fondos · Mugi Aprende Japonés
Versión 1 · 24 de diciembre de 2026 · Claude (sobre la base de ChatGPT)

## Qué se conserva (aprobado antes)
- Dirección «Tokio al anochecer» del paquete visual: fondo #161F2B, paneles #223143, texto #F4F1E9, acción/menta #8ED9CB, acento cálido #EAA078, lavanda de la sudadera #AEA0C9 (`docs/design/DIRECCION_VISUAL.md`).
- Mugi: mapache gris, antifaz carbón, sudadera lavanda, cola con anillos, pincel, zurdo. Sprites de 352/312 px escalados a 0,44 en el lienzo lógico de 960×540.
- Sumi: tanuki café/canela, chaqueta verde salvia, cola sin anillos, tablilla y lápiz (ilustración de la app).
- Mecánica: álbum mágico, tinta perdida, foto descolorida que recupera el color y se convierte en la salida.

## Formato técnico de los fondos
- Pixel art dibujado a resolución base 640×270 (niveles de exploración D: 1000×270) y exportado 2× con vecino más cercano → 1280×540 (alto del lienzo lógico del juego).
- Suelo transitable en y = 220 base (440 lógico, igual que `GROUND` en el demo).
- 11 capas PNG con transparencia (cielo → efectos atmosféricos) + tiras de animación `12_anim_*.png`.
- Degradados con tramado Bayer 4×4. Sin antialias ni desenfoque. Luz con desplazamiento de tono (sombras frías, luces cálidas).
- Cada propuesta trae: `original_1x.png`, `optimizada_2x.webp` (sin pérdida), `layers/`, `preview/con_mugi.webp`, `preview/mapa_funcional.webp`, `preview/capas.webp`, `variants/sin_tinta.webp`, `variants/restaurada.webp`, `metadata.json` (paleta, zonas, puntaje).

## Las cinco propuestas
- **A Autenticidad:** el lugar real, su arquitectura y señalización, luz natural.
- **B Cinematográfica:** otra hora, clima o perspectiva, luz dramática.
- **C Aventura mágica:** tinta, kana brillando, el objeto perdido a medio borrar.
- **D Exploración RPG:** nivel ancho con plataformas, gotas de tinta, zona de combate, cartel educativo y salida.
- **E Premium:** la versión más cuidada; suele combinar estación del año, luz y animación.

## Paletas por región (del mapa del viaje)
- Osaka: azul nocturno, rojo cálido, ámbar, turquesa, verde jade.
- Kioto: bermellón, verde musgo, dorado, crema, madera.
- Nara: verde bosque, ocre, marrón, gris piedra, naranja suave.
- Fuji y Hakone: celeste, blanco, esmeralda, gris volcánico, rosa suave.
- Tokio: azul profundo, cian, rojo, blanco cálido, gris urbano.

## Japonés en pantalla
Solo palabras reales: nombres de lugar (大阪, 道頓堀, 大阪城, 通天閣, 海遊館…), comida (たこ焼き, 串カツ, 寿司…), señalización (出口, 中央口…) y vocabulario del mapa (駅, 電車, 山, 水, 森, 鹿, 寺, 神社, 入口, 出口). Sin marcas registradas (Glico, Kani Doraku, Billiken, etc.).

## Lo que se evita
Fondos vacíos, exceso de morado, saturación alta, reutilizar el mismo fondo entre lugares, mezclar arquitectura china o coreana, desenfoque.
