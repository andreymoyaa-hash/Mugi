# Resultados de las pruebas

2026-12-24 12:18 · **115 de 115** comprobaciones pasaron · 74 s

Repetir: `python verificacion\ejecutar.py` desde la carpeta de la demo. Capturas en `verificacion/capturas/`.

## prueba_ataques

| | Comprobación | Medido |
|---|---|---|
| ✓ | caminar y reposo en ambos sentidos | ["walk", "idle", "walk_left", "idle_left"] |
| ✓ | pies en el andén al caminar |  |
| ✓ | salto derecha | [["takeoff", "rise", "apex", "fall", "reach", "land", "ground"], ["walk"]] |
| ✓ | salto izquierda | [["takeoff", "rise", "apex", "fall", "reach", "land", "ground"], ["walk_left"]] |
| ✓ | attack_standard_a | {"shots": 1, "hits": 1, "dmg": 34, "impact": 0.9970999999985106, "flight": 0.5273000000000011, "maxP": 1, "cin": 0, "clips": ["attack_standard_a", null, "idle"]} |
| ✓ | attack_standard_b | {"shots": 1, "hits": 1, "dmg": 34, "impact": 0.8927000000000007, "flight": 0.5212000000000008, "maxP": 1, "cin": 0, "clips": ["attack_standard_b", null, "idle"]} |
| ✓ | 90% sigue siendo estándar | {"shots": 1, "hits": 1, "dmg": 34, "impact": 0.9928999999999997, "flight": 0.5211999999999989, "maxP": 1, "cin": 0, "clips": ["idle", "attack_standard_a", null]} |
| ✓ | 91% lanza la ulti; impacto < 3 s aprox. | {"shots": 1, "hits": 1, "dmg": 50, "impact": 2.996099999997019, "flight": 0.21229999999999927, "maxP": 1, "cin": 2.62, "clips": ["idle", "attack_perfect", null]} |
| ✓ | ulti: último cuadro cerca de 2,62 s y vuelo 0,21 s | [2.62, 0.21229999999999927] |
| ✓ | ulti pausada 5 veces: un disparo, un daño |  |
| ✓ | pausa congela la ulti | [0.8000000000000003, 0.8000000000000003] |
| ✓ | Esc omite y conserva un disparo y un daño | {"shots": 1, "hits": 1, "dmg": 50, "impact": 1.6864999999992578, "flight": 0.21220000000000436, "maxP": 1, "cin": 0.8000000000000003, "clips": ["idle", "attack_perfect", null]} |
| ✓ | botón Saltar cinemática | {"shots": 1, "hits": 1, "dmg": 50, "impact": 0.783799999997762, "flight": 0.21219999999999709, "maxP": 1, "cin": 0.5030000000000003, "clips": ["idle", "attack_perfect", null]} |
| ✓ | reinicio durante la ulti: sin disparo ni daño colgado |  |
| ✓ | movimiento reducido | [[4, 0, 0], 1.0820999999970227] |
| ✓ | mismo tamaño dibujado en todos los clips y ningún reflejo | [{"1262:222x222": ["idle", "walk", "walk_left", "idle_left", "attack_charge", "expression_focus", "attack_brush", "attack_ultimate"]}, 0] |
| ✓ | nunca se dibuja el Mugi vectorial de respaldo | [] |
| ✓ | sin errores ni recursos faltantes | [] |

## prueba_historia

| | Comprobación | Medido |
|---|---|---|
| ✓ | escritura con mouse >90 lanza ulti | [[true, 99], 50] |
| ✓ | escritura con mouse irregular ≤90 lanza estándar | [[true, 81], 34, ["expression_focus", "attack_standard_a", null, "idle"]] |
| ✓ | monstruo vencido, tinta en el andén |  |
| ✓ | recolectó 6/6 de tinta | "restore" |
| ✓ | foto restaurada y puerta presente |  |
| ✓ | salta y aterriza en la escalera | [2126.696999999991, 358.9201880119216, true, "idle"] |
| ✓ | baja la escalera sin despegarse | [true, ["walk_left"]] |
| ✓ | pasa la IC Card y sale |  |
| ✓ | mismo tamaño dibujado en todos los clips y ningún reflejo | [{"1262:222x222": ["idle", "expression_focus", "attack_ultimate", "attack_charge", "expression_happy", "walk", "expression_victory", "walk_left", "idle_left"]}, 0] |
| ✓ | selector: fondo anterior funciona con ulti |  |
| ✓ | ataques.html: ulti |  |
| ✓ | 22-movil-horizontal táctil y ulti | [[true, true, 1.7778356504667654], 2.9058999999999995] |
| ✓ | 23-movil-vertical táctil y ulti | [[true, true, 1.7777777777777777], 2.9057] |
| ✓ | nunca se dibuja el Mugi vectorial de respaldo | [] |
| ✓ | sin errores ni recursos faltantes | [] |

## prueba_hud

| | Comprobación | Medido |
|---|---|---|
| ✓ | escritorio: combate con ayuda | {"vistos": ["boss", "hint", "dev-toggle", "corazones"], "choques": [], "fuera": [], "cortado": [], "tapaMugi": []} |
| ✓ | escritorio: combate con ayuda y aviso | {"vistos": ["boss", "hint", "toast", "dev-toggle", "corazones"], "choques": [], "fuera": [], "cortado": [], "tapaMugi": []} |
| ✓ | escritorio: la barra muestra 50% | 0.5 |
| ✓ | escritorio: contador de tinta con ayuda y aviso | {"vistos": ["ink", "hint", "toast", "dev-toggle", "corazones"], "choques": [], "fuera": [], "cortado": [], "tapaMugi": []} |
| ✓ | escritorio-chico: combate con ayuda | {"vistos": ["boss", "hint", "dev-toggle", "corazones"], "choques": [], "fuera": [], "cortado": [], "tapaMugi": []} |
| ✓ | escritorio-chico: combate con ayuda y aviso | {"vistos": ["boss", "hint", "toast", "dev-toggle", "corazones"], "choques": [], "fuera": [], "cortado": [], "tapaMugi": []} |
| ✓ | escritorio-chico: la barra muestra 50% | 0.5 |
| ✓ | escritorio-chico: contador de tinta con ayuda y aviso | {"vistos": ["ink", "hint", "toast", "dev-toggle", "corazones"], "choques": [], "fuera": [], "cortado": [], "tapaMugi": []} |
| ✓ | movil-horizontal: combate con ayuda | {"vistos": ["boss", "hint", "dev-toggle", "corazones"], "choques": [], "fuera": [], "cortado": [], "tapaMugi": []} |
| ✓ | movil-horizontal: combate con ayuda y aviso | {"vistos": ["boss", "hint", "toast", "dev-toggle", "corazones"], "choques": [], "fuera": [], "cortado": [], "tapaMugi": []} |
| ✓ | movil-horizontal: la barra muestra 50% | 0.5 |
| ✓ | movil-horizontal: contador de tinta con ayuda y aviso | {"vistos": ["ink", "hint", "toast", "dev-toggle", "corazones"], "choques": [], "fuera": [], "cortado": [], "tapaMugi": []} |
| ✓ | movil-horizontal-chico: combate con ayuda | {"vistos": ["boss", "hint", "dev-toggle", "corazones"], "choques": [], "fuera": [], "cortado": [], "tapaMugi": []} |
| ✓ | movil-horizontal-chico: combate con ayuda y aviso | {"vistos": ["boss", "hint", "toast", "dev-toggle", "corazones"], "choques": [], "fuera": [], "cortado": [], "tapaMugi": []} |
| ✓ | movil-horizontal-chico: la barra muestra 50% | 0.5 |
| ✓ | movil-horizontal-chico: contador de tinta con ayuda y aviso | {"vistos": ["ink", "hint", "toast", "dev-toggle", "corazones"], "choques": [], "fuera": [], "cortado": [], "tapaMugi": []} |
| ✓ | movil-vertical: combate con ayuda | {"vistos": ["boss", "hint", "dev-toggle", "corazones"], "choques": [], "fuera": [], "cortado": [], "tapaMugi": []} |
| ✓ | movil-vertical: combate con ayuda y aviso | {"vistos": ["boss", "toast", "dev-toggle", "corazones"], "choques": [], "fuera": [], "cortado": [], "tapaMugi": []} |
| ✓ | movil-vertical: la barra muestra 50% | 0.5 |
| ✓ | movil-vertical: contador de tinta con ayuda y aviso | {"vistos": ["ink", "toast", "dev-toggle", "corazones"], "choques": [], "fuera": [], "cortado": [], "tapaMugi": []} |
| ✓ | movil-vertical-chico: combate con ayuda | {"vistos": ["boss", "hint", "dev-toggle", "corazones"], "choques": [], "fuera": [], "cortado": [], "tapaMugi": []} |
| ✓ | movil-vertical-chico: combate con ayuda y aviso | {"vistos": ["boss", "toast", "dev-toggle", "corazones"], "choques": [], "fuera": [], "cortado": [], "tapaMugi": []} |
| ✓ | movil-vertical-chico: la barra muestra 50% | 0.5 |
| ✓ | movil-vertical-chico: contador de tinta con ayuda y aviso | {"vistos": ["ink", "toast", "dev-toggle", "corazones"], "choques": [], "fuera": [], "cortado": [], "tapaMugi": []} |
| ✓ | la ulti oculta el HUD y después vuelve | ["hidden", "visible"] |
| ✓ | el prólogo no arrastra la barra del combate |  |
| ✓ | nunca se dibuja el Mugi vectorial de respaldo | [] |
| ✓ | sin errores ni recursos faltantes | [] |

## prueba_carga

| | Comprobación | Medido |
|---|---|---|
| ✓ | mientras carga: aviso y nada para tocar | {"cargando": true, "texto": "Cargando a Mugi…", "boton": false, "empezo": false, "titulo": true} |
| ✓ | a los 6,5 s sigue esperando, sin empezar | {"cargando": true, "texto": "Cargando a Mugi…", "boton": false, "empezo": false, "titulo": true} |
| ✓ | a los 8 s ofrece reintentar |  |
| ✓ | al llegar los dibujos empieza sola | 10.7 |
| ✓ | el título queda habilitado |  |
| ✓ | carga lenta: sin errores | [] |
| ✓ | si falla un spritesheet: avisa y ofrece reintentar |  |
| ✓ | si falla un spritesheet: no empieza | {"cargando": true, "texto": "No se pudieron cargar los dibujos de Mugi. Revisá la conexión o que el servidor siga encendido.", "boton": true, "empezo": false, "titulo": true} |
| ✓ | si vuelve a fallar: sigue avisando |  |
| ✓ | al reintentar con el archivo disponible: empieza |  |
| ✓ | si falla la imagen de la ulti: avisa y ofrece reintentar |  |
| ✓ | si falla la imagen de la ulti: no empieza | {"cargando": true, "texto": "No se pudieron cargar los dibujos de Mugi. Revisá la conexión o que el servidor siga encendido.", "boton": true, "empezo": false, "titulo": true} |
| ✓ | si vuelve a fallar: sigue avisando |  |
| ✓ | al reintentar con el archivo disponible: empieza |  |
| ✓ | después de reintentar, la ulti funciona | {"shots": 1, "hits": 1, "dmg": 50, "impact": 3.0035000000014898, "flight": 0.2121999999999998, "maxP": 1, "cin": 2.62, "clips": ["idle", "attack_perfect", null]} |
| ✓ | nunca se dibuja el Mugi vectorial de respaldo | [] |

## prueba_inicio

| | Comprobación | Medido |
|---|---|---|
| ✓ | recorre prólogo, estación, descubrimiento, lección y combate | ["title", "prologue", "explore", "discover", "lesson", "combat"] |
| ✓ | nunca se dibuja el Mugi vectorial de respaldo | [] |
| ✓ | sin errores ni recursos faltantes | [] |

## prueba_nitidez

| | Comprobación | Medido |
|---|---|---|
| ✓ | escritorio: Nítido apaga el suavizado del fondo, sin filtros | {"escala en pantalla": 0.868} |
| ✓ | escritorio: mismo tamaño y lugar del fondo, cámara, distribución y partida | [-1528.1013, -103.2489, 2500, 675.1055] |
| ✓ | escritorio: Mugi se dibuja igual | [false, "none", [1152, 768, 384, 384, 207, 371, 222, 222]] |
| ✓ | escritorio: el selector entra y no tapa los controles | [[], true] |
| ✓ | escritorio: el fondo no parpadea al mover la cámara | {"diferencia máxima (0-255)": {"suavizado": 5, "nitido": 0}} |
| ✓ | movil-vertical: Nítido apaga el suavizado del fondo, sin filtros | {"escala en pantalla": 0.514} |
| ✓ | movil-vertical: mismo tamaño y lugar del fondo, cámara, distribución y partida | [-1528.5561, -103.2489, 2500, 675.1055] |
| ✓ | movil-vertical: Mugi se dibuja igual | [false, "none", [1152, 768, 384, 384, 122, 219, 132, 132]] |
| ✓ | movil-vertical: el selector entra y no tapa los controles | [[], true] |
| ✓ | movil-vertical: el fondo no parpadea al mover la cámara | {"diferencia máxima (0-255)": {"suavizado": 0, "nitido": 0}} |
| ✓ | movil-horizontal: Nítido apaga el suavizado del fondo, sin filtros | {"escala en pantalla": 0.953} |
| ✓ | movil-horizontal: mismo tamaño y lugar del fondo, cámara, distribución y partida | [-1528.248, -103.2489, 2500, 675.1055] |
| ✓ | movil-horizontal: Mugi se dibuja igual | [false, "none", [1152, 768, 384, 384, 227, 407, 244, 244]] |
| ✓ | movil-horizontal: el selector entra y no tapa los controles | [[], true] |
| ✓ | movil-horizontal: el fondo no parpadea al mover la cámara | {"diferencia máxima (0-255)": {"suavizado": 3, "nitido": 0}} |
| ✓ | recuerda la opción al recargar |  |
| ✓ | sin errores | [] |

## prueba_fondo2x

| | Comprobación | Medido |
|---|---|---|
| ✓ | usa la imagen de 3792 x 1024 | ["asagao-prueba-2x.jpg", 3792, 1024] |
| ✓ | mismo tamaño y lugar en el mundo que el anterior | [0, -103.24894514767936, 2500, 675.1054852320675] |
| ✓ | puerta, monstruo, cámara, rampa y colisiones sin cambios | {"d": ["asagao-prueba-2x.jpg", 3792, 1024, 0, -103.24894514767936, 2500, 675.1054852320675], "gate": [2352, 289.6835443037975], "monstruo": 2320, "cam": 1528, "rampa": {"x0": 2035, "x1": 2205}, "solidos": [[670, 137, 45], [1190, 74, 84]]} |
| ✓ | banca: en su lugar (corrimiento en px del mundo) | {"parecido": 0.86, "dx": 0, "dy": 0} |
| ✓ | columna central: en su lugar (corrimiento en px del mundo) | {"parecido": 0.9, "dx": 0, "dy": 0} |
| ✓ | flores y macetero: en su lugar (corrimiento en px del mundo) | {"parecido": 0.72, "dx": 0, "dy": 0} |
| ✓ | columna derecha: en su lugar (corrimiento en px del mundo) | {"parecido": 0.9, "dx": 0, "dy": 0} |
| ✓ | pie de la escalera: en su lugar (corrimiento en px del mundo) | {"parecido": 0.91, "dx": 0, "dy": 0} |
| ✓ | escalones: en su lugar (corrimiento en px del mundo) | {"parecido": 0.94, "dx": 0, "dy": 0} |
| ✓ | borde del descanso: en su lugar (corrimiento en px del mundo) | {"parecido": 0.93, "dx": 0, "dy": 0} |
| ✓ | torniquetes: en su lugar (corrimiento en px del mundo) | {"parecido": 0.88, "dx": 0, "dy": 0} |
| ✓ | borde del andén: en su lugar (corrimiento en px del mundo) | {"parecido": 0.9, "dx": 0, "dy": 0} |
| ✓ | cartel de salida: en su lugar (corrimiento en px del mundo) | {"parecido": 0.96, "dx": 0, "dy": 0} |
| ✓ | sin errores | [] |

## originales

| | Comprobación | Medido |
|---|---|---|
| ✓ | Mugi: los dibujos y datos son idénticos a v14 | {"png": 13, "distintos": []} |
| ✓ | el fondo anterior se conserva, idéntico al de app |  |
| ✓ | el fondo nuevo es idéntico al original de Gemini |  |

## copia

| | Comprobación | Medido |
|---|---|---|
| ✓ | los archivos no cambiaron durante las pruebas |  |

## Copia exacta que se probó (SHA-256)

| Archivo | SHA-256 |
|---|---|
| `art/art.js` | `601ecc33c096f3fe5ccd6a7954ac1e9dd04843b8bc4c609b01ccf4722bc8272d` |
| `art/fondos/asagao-prueba-2x.jpg` | `cec071f65bbfb4503cb0980423dc88b582bf1ed5af8e319641dec11717211307` |
| `art/fondos/asagao-prueba.jpg` | `8fdc2bd357f80eeee6c75653ca9b710b24c08e31cc25cc2d8dc5cf34e807aae5` |
| `art/mugi/attack_brush/animation.json` | `e78b87dca6f16b5411d42c53e3f71c569f11e1926bb8859de947d0de5aff2d57` |
| `art/mugi/attack_brush/spritesheet.png` | `bc8c77bcdff1e9647cb5b8319274fd7a152e792c4aa59820b81374c59d538217` |
| `art/mugi/attack_charge/animation.json` | `997f6cd02e9abda34149b3c8838557568ba4b9e4ff2300c98a6622a02dd30dc5` |
| `art/mugi/attack_charge/spritesheet.png` | `5794c2d2d2b56d2dc2eea530213aae49542140be3a344f02fbe6f5164229eec6` |
| `art/mugi/attack_ultimate/animation.json` | `9b3343b9e2d80f80516af64eb4254d081b11ede8b894c971b95c370fc4371ced` |
| `art/mugi/attack_ultimate/spritesheet.png` | `a8fb135fa14fe208d0c094ddd07d51d498853978cf5b505d29b05608285a3f90` |
| `art/mugi/brush-tracks.js` | `c8be6a33f45fd3d6281f041de1b23444a160cc91cce454bf3f436284b78165a2` |
| `art/mugi/brush-tracks.json` | `d5a13cb3d7a756607048dd815cffc967aa3fa861af5464e67c69bdfb23f1968c` |
| `art/mugi/calibracion.json` | `93dfcd3bb2ef6e6903aae9b0e43f10522d2df0ff4fd90b5418daa08c85751b80` |
| `art/mugi/cinematic/front-closed.png` | `690d53a2edd64a30550cdf0e10de3823cbe8f1617029b3e2b439439c10add7f4` |
| `art/mugi/cinematic/left-brush-stable.png` | `88edaf8abb82a6edf3feb4af548cef9d26913864a06259a4b3027d19a3f75f09` |
| `art/mugi/expression_focus/animation.json` | `00d10152c381e6727e02130765408a18938c27af3b314bf7ae03109f3798ad93` |
| `art/mugi/expression_focus/spritesheet.png` | `e657427beccdb3d12c12840ac7ec7a16f67c5c2379653776735b339d9ef0a32b` |
| `art/mugi/expression_happy/animation.json` | `2d40013c0672d353d1e4cc061628ff6695f62d3fe76bb94716498dc011239bdc` |
| `art/mugi/expression_happy/spritesheet.png` | `e369e30d242269aa9366e97083fa773b8688b4ee070d4aedc9ba9c9f16a4caed` |
| `art/mugi/expression_surprised/animation.json` | `3865b19abd46b184b35118cf367dff481df98cb6fc3a288e1bc88f31c610aeb4` |
| `art/mugi/expression_surprised/spritesheet.png` | `06fb9fc66d74c71781b2c770290275e5e75e55f02cb654c2dc5b4d244268acc2` |
| `art/mugi/expression_victory/animation.json` | `6328678834ae25dd18144030330a751f54ea02d5545dc3c69ea37e3b0bd9f0e5` |
| `art/mugi/expression_victory/spritesheet.png` | `e54326e020d64759ea23a78acd44917322fbb77838c26f13913552c7ae3290c8` |
| `art/mugi/eye-overlay.js` | `9a363c9f44c59d035c5820c0a3e4db3eef5082568688ececa8bcb4316ba891ef` |
| `art/mugi/eye-overlay.json` | `d5d0cf999e51209d080c93038548570affff92969726f80661672e83d521ca96` |
| `art/mugi/idle/animation.json` | `6880f632a570f12b317547bd161c884e179f1bfcfaa9941c2d73aed001dbd185` |
| `art/mugi/idle/spritesheet.png` | `7634de0acc624ef42cba91c76985f46ffac67a91879552e61922c69486f43373` |
| `art/mugi/idle_left/animation.json` | `654c1f3f9d5604ba50bcd763849e5d1c7803fb86ebe1c252b557ceea6a30510b` |
| `art/mugi/idle_left/spritesheet.png` | `e119938da3b3e819367c5d18043087f314aa0af3bb9ec726bf76e34124cb1f5f` |
| `art/mugi/mugi-sprites-data.js` | `d68ef85a040a35d556ef36c2afcb362a65236bccb95b2ad35c26b7cb9e17cb27` |
| `art/mugi/walk/animation.json` | `b530a43c7b827d6358e659578b25931d648e3143bf546b023ec105e2573f007a` |
| `art/mugi/walk/spritesheet.png` | `c824b3a93901e2a5a9d489744b759d8ae48244b5994067c7a7cf1fcf99f8002a` |
| `art/mugi/walk_left/animation.json` | `8497b1c3134a8c61763cd1e69dd49f8f7a84c1279c89b63da2193a3ccce179b1` |
| `art/mugi/walk_left/spritesheet.png` | `9eef8bd76b04709c540f925d9c9fe6f306cd62cfea1c4252ee0a09fd4d73d83b` |
| `ataques.html` | `a10297f75d10ab24c6971c52673df56032f3302be608e52ab782f47250ef375d` |
| `CREDITOS.txt` | `6feb7ca2d7254aa5650893159dd538404a8707e69e672f064d1fff1e1247af01` |
| `css/attack-preview.css` | `91c66cf07a99a0874144efd0390ac21368808a33e07d35f08dcddd3011f2277a` |
| `css/style.css` | `433f95d6786b49587c5637010cdcf72c35c43e7df2790d5e7a73fa06eb9b7e55` |
| `index.html` | `92a01bb48d0b0db34843a77e96318c079b1a7b4ab3fc45b436a59cfc20cc463f` |
| `js/attack-preview.js` | `447d687bf983d649a1bdd776a18ef706a2f3b45afd8d171e0ece0d3d3070cdc7` |
| `js/devpanel.js` | `f7e05c3040d8b8df5ecc20e18035f6b59b7d0b81bb1bd6c7f6e47b63079dd134` |
| `js/fondos.js` | `154beadbec6dfba6e6aba62b2b3b6dd71f8c611b2fabc4223ac6379ae2cd5c74` |
| `js/game.js` | `e3eb220c4b5221a72636ade94a147c87463905b67e5f7ce143775180d41b36ff` |
| `js/kana-data.js` | `4adbfd634e32eb1ba693f92ca5a372fe5228140ade5c882daa9762df499d0db1` |
| `js/mugi-attacks.js` | `e410edc28f071c9aa907042b96c1c2adf326d3426da5c09d773095fe283d964d` |
| `js/mugi-cine-light.js` | `f01de0b3adc3de0673ae6830ec78fbe3d5c26faf23a33f5aba81f1e75807908b` |
| `js/mugi-ink-ribbon.js` | `375c03b4cfcaad58eed2d73a63e8f8a34504061103a7d67a40fd48c4d61c1e13` |
| `js/mugi-jump.js` | `b287982dfa7dd76d36ede93a3e9884d4587f9d83b12c40aafa2dfe49249408cd` |
| `js/mugi-life.js` | `9f11368dc02a2a61280f2dc13ad6031c0d8292d699e417d1c81aaa482b389c21` |
| `js/mugi-living-ink.js` | `81335c4de3d9290177bc6ddbf6b2559ddc83f7c6fb0e927546e4e7f018ebcaf7` |
| `js/mugi-portrait-life.js` | `a12186a8ccc867ac96b3dbfb2d258bae32641e02cb729bb084b5342eca3521ec` |
| `js/mugi-spell-impact.js` | `688f01bc5121d90d0a8b78e221987df9dabd20aa9257cf1582c41bc99a99b003` |
| `js/mugi-writing.js` | `42e532731452316fe2c33c44ac7d94a76602b51e6d74d3b92df07996e7022a0d` |
| `js/recognizer.js` | `c511bad6e115ab6135a88a1d2bf36f1cf416789cf57e4edacd01ec6a809194fd` |
| `js/sprites.js` | `423d8ba45f92061ec900daa7c494de4d47aebd2bd29e95493b42b7052b542dc9` |
| `LEEME.md` | `93ec5535084ba4559da6461cf40a65aab3891cbeb3e0e5b98878ac841a803f0a` |
| `servidor.py` | `79500d78e4e8e5902716d2f65df9d3a5aa048e4c9184ad2d6f3fdd6c40e93eeb` |
