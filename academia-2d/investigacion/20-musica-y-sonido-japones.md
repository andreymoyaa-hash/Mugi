# 20 · Música y sonido japonés para Mugi (investigación del 2 ene 2027)

Pedido de Andy: música y efectos sin copyright, japonesa, con instrumentos propios de la cultura, que cambie
según el lugar; y ver si conviene un plugin, agente o extensión.

Marcas: **[V]** leído en la página de la propia fuente hoy; **[DUDOSO]** la página es ambigua, se contradice o
solo lo dice prensa o un tercero; **[NV]** no se pudo abrir. Esto no es asesoría legal.

## 1. Resumen y recomendación

1. **Para empezar ya y gratis**: el juego puede usar como marcadores los bocetos que hice hoy (11 temas en
   3 capas y 14 efectos, sintetizados por código, sin grabaciones de terceros). Están en `academia-2d/sonido/`
   y en la página «Mugi · Música y sonido de Osaka». Sirven para decidir ánimo, tempo e instrumentos. No son la
   música final: el koto y el shamisen sintetizados suenan a imitación.
2. **Efectos finales, gratis**: Kenney (CC0, sin crédito) para interfaz, pasos y jingles; Sound Effect Lab
   (効果音ラボ) para taiko, tsuzumi, hyoshigi, shakuhachi y mokugyo; Taira Komori para campanas de templo y suzu.
   Los dos japoneses piden que los sonidos no se distribuyan sueltos (ver sección 7).
3. **Música final**: hay tres caminos, y el primero es el que sugiero para un juego web con capas.
   - **A · Componer con Claude y mejorar los instrumentos (0 USD).** Claude escribe las partes (como hoy) y las
     renderiza con mejores timbres. El plugin «Music Generator» de MegaScenes del directorio de Claude convierte
     notas MIDI en audio con el instrumento que se elija, pero **no verifiqué sus términos ni qué instrumentos
     japoneses trae [NV]**. Ventaja: capas separadas exactas, loops perfectos y música 100 % del proyecto.
   - **B · IA de música con licencia comercial (cuesta dinero, decisión tuya).** La opción más barata y clara es
     **ElevenLabs Starter: 1 USD el primer mes y luego 6 USD al mes** [V precio según el agente de precios;
     términos de música V]. Permite juegos indie (menos de 500.000 USD de ingresos del juego y menos de
     1 millón de la empresa), el output es tuyo y se usa desde Claude con su conector MCP oficial. Alternativa:
     Suno Pro, cerca de 10 USD al mes y 20 descargas [precio DUDOSO; uso comercial solo con suscripción V].
     Con IA casi nunca salen loops perfectos ni capas separadas: hay que cortarlos a mano.
   - **C · Pistas gratis de sitios japoneses.** OpenTracks (antes DOVA-SYNDROME) tiene 766 pistas de estilo
     japonés con crédito opcional. Problema: son pistas enteras (no se pueden separar en capas por color) y la
     licencia prohíbe que el audio quede fácil de copiar, cosa difícil en un juego web [V, aplicación DUDOSA].
4. **Lo que ya pagás** (ChatGPT y Gemini) también genera sonido: ChatGPT genera efectos y música instrumental
   desde el 24 dic 2026 en planes pagos [prensa], y Gemini trae Lyria 3.5 [prensa]. **Sus términos de uso
   comercial no están claros [DUDOSO]**: úsenlos para bocetos y para probar timbres, no para el juego final
   hasta revisar sus términos.
5. **Evitar**: Udio (ya no deja descargar), MusicGen de Meta (pesos no comerciales), Mubert (juegos solo desde
   89 USD al mes), pistas CC BY-NC de Freesound, la biblioteca de audio de YouTube, On-Jin sin permiso escrito,
   y los conectores no oficiales de Suno.

## 2. Música japonesa gratis: fuentes y licencias

| Fuente | Licencia | Crédito | Juego comercial | Límites clave | Cuenta | Japonés |
| --- | --- | --- | --- | --- | --- | --- |
| [OpenTracks](https://opentracks.com/en/help/articles/license/) (antes DOVA-SYNDROME, cambió de nombre el 15 sep 2026) | Propia [V] | No obligatorio en juegos normales; sí en juegos de música o ritmo desde el 1 ene 2027 [V, por el agente] | Sí, como música de fondo [V] | El audio no debe poder copiarse fácil; no registrar en Content ID; prohibido entrenar IA; cada compositor puede poner reglas extra [V] | La licencia dice que no cambia con o sin cuenta; la categoría japonesa dice que hay que registrarse [DUDOSO] | [766 pistas 和風](https://opentracks.com/bgm/category/japanese/), p. ej. [新年の風](https://opentracks.com/bgm/detail/22975) (shamisen y koto) y [春の海](https://opentracks.com/bgm/detail/5593) (koto) |
| [Maou Damashii 魔王魂](https://maou.audio/rule/) | Propia, renovada el 19 nov 2026 [V]. **No es CC BY** | Japonés: opcional; inglés: obligatorio [DUDOSO] → acreditar siempre | Sí, también en juegos en venta [V] | No decir que es tuya, no revender suelta, **prohibido arreglarla con IA** o entrenar IA [V] | Sin cuenta: 5 pistas al día [V] | [8 pistas 和風](https://maou.audio/tag/和風/), p. ej. [和の輪](https://maou.audio/bgm_ethnic27/) (shamisen) |
| [Amacha 甘茶の音楽工房](https://amachamusic.chagasi.com/terms.html) | Propia [V] | Opcional [V] | Sí [V] | No revender ni redistribuir; no Content ID; solo MP3 de 128 kbps [V] | No se menciona | [8 pistas asiáticas](https://amachamusic.chagasi.com/genre_asia2.html) (instrumentos no indicados) |
| [PeriTune](https://peritune.com/about/) | Pistas anteriores a mar 2026: CC BY 4.0; las nuevas: términos propios [V] | Opcional («PeriTune») [V] | Sí, salvo pistas de pago [V] | En obras de pago exige cifrar los archivos [DUDOSO]; en ago 2026 hubo reclamos de Content ID por error del autor ([aviso](https://peritune.com/blog/2026/08/24/content-id/)) [V] | — | [estilo japonés](https://peritune.com/blog/tag/japanese_style/) |
| [Incompetech (Kevin MacLeod)](https://incompetech.com/music/royalty-free/faq.html) | CC BY 4.0 [V] | **Obligatorio** con su texto [V] | «Probablemente», dice su FAQ [DUDOSO] | — | No | Lista de pistas no cargó [NV] |
| [OpenGameArt](https://opengameart.org/content/faq) | Depende de cada obra (CC0, CC BY, OGA-BY, GPL) [V] | Según la obra | Según la obra; CC BY y CC BY-SA no admiten DRM, OGA-BY sí [V] | — | No para descargar | [Koto Booth](https://opengameart.org/content/koto-booth), CC0, sin crédito [V] |
| [Pixabay](https://pixabay.com/es/service/terms/) | Content License [V] | No obligatorio [V] | Se permite dentro de una obra nueva [V]; los juegos no se nombran | No revender el archivo suelto; Pixabay no garantiza derechos de terceros [V]; reclamos de Content ID conocidos [DUDOSO] | — | — |
| [YouTube Audio Library](https://support.google.com/youtube/answer/3376882) | — | — | **No usar**: no aclara uso fuera de YouTube [DUDOSO] | — | — | — |

**Instrumentos sueltos para componer** (no son temas): en Freesound hay grabaciones CC0 de
[koto](https://freesound.org/people/--DeletedUser--/sounds/200423/) (una nota), [taiko en loop a 120 bpm](https://freesound.org/people/Xinematix/sounds/491277/),
[campana del templo Daitokuji](https://freesound.org/people/nahmandub/sounds/131348/), [bonshō de Takayama](https://freesound.org/people/Vurca/sounds/397352/)
y [suzu](https://freesound.org/people/DiSK/sounds/519190/) [V]. Freesound pide cuenta para descargar [V],
así que no bajé nada. Trampas: [Koto Theme](https://freesound.org/people/zagi2/sounds/391828/) es CC BY-NC (no sirve si se vende).

## 3. Efectos de sonido gratis: fuentes y licencias

| Fuente | Licencia | Crédito | Límites | Qué trae para Mugi |
| --- | --- | --- | --- | --- |
| Kenney: [Interface Sounds](https://kenney.nl/assets/interface-sounds), [UI Audio](https://kenney.nl/assets/ui-audio), [RPG Audio](https://kenney.nl/assets/rpg-audio), [Music Jingles](https://kenney.nl/assets/music-jingles), [Digital Audio](https://kenney.nl/assets/digital-audio) | CC0 [V] | No | No usar su logo | Interfaz, pasos, jingles de acierto y premio |
| [Sound Effect Lab 効果音ラボ](https://soundeffect-lab.info/agreement/) | Propia, gratis comercial [V] | Opcional [V] | No revender ni meter en packs; no Content ID; prohibido entrenar IA [V] | 和太鼓, 小鼓, 拍子木, 尺八, ほら貝, 木魚 ([buscar 楽器](https://soundeffect-lab.info/sound/search.php?s=楽器)); no tiene koto ni shamisen [V] |
| [Taira Komori 小森平](https://taira-komori.net/welcome.html) | Propia, comercial sin aviso [V] | Opcional [V] | No revender suelto; no Scratch [V] | [Época samurái](https://taira-komori.net/jidaigeki01.html): campana de templo, 拍子木, おりん, 鈴, 風鈴, palmas del santuario [V] |
| [Sonniss GDC Bundle](https://sonniss.com/gdc-bundle-license/) | Royalty-free, sin crédito [V] | No | No revender suelto; prohibido entrenar IA [V] | 7,47 GB de efectos profesionales, sin cuenta [V] |
| [On-Jin 音人](https://on-jin.com/kiyaku.php) | Pide permiso escrito para productos en venta [V] | — | — | No usar sin ese permiso |

## 4. Herramientas de IA, plugins y conectores

| Herramienta | Uso comercial | Costo | Con Claude, ChatGPT o Gemini | Veredicto |
| --- | --- | --- | --- | --- |
| **ElevenLabs Music y Sound Effects** | [Términos de música](https://elevenlabs.io/eleven-music-model-specific-terms): todos los planes permiten uso comercial en juegos indie (menos de 500.000 USD del juego, menos de 1 millón de la empresa); el plan gratis exige crédito «Eleven Music» [V]. Agente de precios: el plan gratis no deja descargar música [DUDOSO] | Starter 6 USD al mes, 1 USD el primero [precio del agente, V] | Conector MCP oficial alojado (`api.elevenlabs.io/v1/mcp`) para Claude y ChatGPT [V según el agente]. La ficha del directorio de Claude solo muestra agentes de voz [V hoy] | **Recomendado si hay presupuesto** |
| **Suno** | Solo lo descargado con suscripción; nombra los videojuegos ([ayuda](https://help.suno.com/en/articles/9601665)) [V] | Pro cerca de 10 USD al mes, 20 descargas [DUDOSO] | Sin conector oficial; los MCP de Suno son no oficiales | Alternativa |
| **Google Lyria** (app Gemini, Flow Music, API) | API: Google no reclama la propiedad [V según el agente]; app y Flow: sin cláusula clara [DUDOSO]. Marca de agua SynthID | Incluido en Gemini; API por canción [DUDOSO] | Integrado en la app Gemini; no hay Gem ni extensión de música | Bocetos |
| **ChatGPT: generación de sonido** (desde el 24 dic 2026) | No encontré términos [DUDOSO] | Incluido en planes pagos [prensa] | Modo Work, web y escritorio | Bocetos |
| **Stable Audio** | Output tuyo; pesos abiertos gratis si facturás menos de 1 millón al año ([licencia](https://stability.ai/license)) [V según el agente] | Solo 12 USD al mes | Sin conector | Posible |
| **ACE-Step 1.5** | MIT, uso comercial [V según el agente] | 0 USD, pero se instala en una PC con GPU | No | Futuro, si alguien tiene GPU |
| Udio, MusicGen, Mubert, AIVA gratis | No sirven para vender (ver sección 1) | — | — | Evitar |

**Plugins del directorio de Claude** (los vi en el catálogo hoy; no instalé ninguno ni leí sus términos [NV]):

- **Music Generator (MegaScenes, socio)**: convierte notas MIDI que escribe Claude en audio con el instrumento
  elegido. Encaja con el camino A. Falta ver sus instrumentos y términos.
- **Audiorective**: dos skills para escribir audio web (Web Audio): sirve para programar el motor del juego.
- **AudioPod**: separa canciones en stems y convierte a MIDI; útil para sacar capas de una pista hecha con IA.
- **MusicTheoryJS**: teoría musical y pistas MIDI de acompañamiento.
- **Abracadabrax** (música con IA por créditos): términos sin verificar.

**Conectores de la comunidad** (según el agente, [guía](https://dev.to/grove_chatforest/music-audio-production-mcp-servers-ableton-live-reaper-fl-studio-supercollider-spotify-4ig7)):
Ableton MCP (MIT, telemetría activada por defecto), REAPER MCP, MIDI MCP, Sonic Pi y Strudel MCP. Todos
corren en tu computadora y algunos necesitan programas de pago. No los recomiendo por ahora.

## 5. Derechos de autor y tiendas

- **EE. UU.**: la música hecha solo con prompts no tiene autor humano y no se protege; sí se protege lo que una
  persona arregla, corta o combina ([Copyright Office](https://www.copyright.gov/ai/)) [V según el agente].
  Consecuencia: la música 100 % IA se puede usar, pero otros podrían copiarla. Editarla (cortes, capas, mezcla)
  ayuda.
- **Costa Rica**: no encontré ley específica; un informe de PROSIC-UCR (dic 2025) dice que la IA no puede ser
  autora ([nota](https://semanariouniversidad.com/universitarias/se-puede-considerar-a-la-inteligencia-artificial-como-autora-de-las-obras-que-genera-esto-dice-informe-de-la-ucr/)) [prensa].
- **Steam**: hay que declarar el contenido hecho con IA que consume el jugador, sonido incluido
  ([Content Survey](https://partner.steamgames.com/doc/gettingstarted/contentsurvey)) [V según el agente].

## 6. Plan de música por lugar de Osaka

Los lugares y jefes salen de `narrativa/osaka/JEFES-OSAKA.md` (propuesta sin aprobar). Cada lugar tiene tres
capas del mismo largo que se suman con el color recuperado: **sin color** solo la base (gris, casi en silencio),
**a medio color** entra el ritmo, **con todo el color** entra la melodía. Así el progreso se oye.

| # | Lugar y jefe | Escala | Tempo | Base | Ritmo | Melodía | Ánimo y por qué |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | Estación de Osaka · Zorigami (reloj) | yo (re) | 132 | koto en ostinato, pad | mokugyo tic-tac de reloj, shime-daiko, atarigane | shamisen ágil | Bullicio de andén; el tic-tac anuncia al reloj |
| 2 | Dōtonbori · Seto Taishō (vajilla) | min'yō (sol), con swing | 120 | shamisen grave | tambor y gong de chindon-ya, shime | clarinete | Fiesta cómica; el chindon-ya, banda callejera de publicidad, nació en Osaka en el siglo XIX ([Wikipedia](https://en.wikipedia.org/wiki/Chindon%27ya)) |
| 3 | Mercado Kuromon · Yamaoroshi (rallador) | yo (la) | 112 | koto staccato | mokugyo, palmas, borde del taiko | koto saltarín y shinobue | Prisa alegre de mercado |
| 4 | Nakanoshima · Ittan-momen (tela) | yo (fa), 3/4 | 92 | arpegios de koto, pad | suzu, shime suave | shinobue | Vals sobre el río; la flauta vuela como la tela |
| 5 | Shitennō-ji · Shōgorō (gong) | in (mi) | 66 | shō y bonshō | mokugyo lento, orin | shakuhachi con notas que entran desde abajo | Calma de templo, «hablar bajo». El templo conserva gagaku hace unos 1.400 años ([Osaka Info](https://osaka-info.jp/en/event/shitennoji-shoryoebugakudaihoyo/)) |
| 6 | Umeda Sky Building · Byōbu-nozoki (biombo) | kumoi (do) | 100 | arpegios chiptune, pad | borde del taiko, shime, orin agudo | koto con eco | Cielo de vidrio; lo moderno se mezcla con lo tradicional |
| 7 | Shinsekai y Tsūtenkaku · Kutsutsura (zapatos) | min'yō (la) | 140 | bajo chiptune y shamisen | nagadō, shime, atarigane | chiptune | Barrio retro de neón y persecución |
| 8 | Sumiyoshi Taisha · Koto-furunushi (koto) | in (re) | 72 | shō y koto grave | kagura suzu, taiko suave | koto solo con oshide | Melancolía del santuario; el koto de la música es el jefe |
| 9 | Kaiyūkan y Tempōzan · Furu-utsubo (aljaba) | yo (mi bemol) | 84 | pad y burbujas | koto en armónicos, borde del taiko | koto con eco largo | Bajo el agua, lento y tranquilo |
| 10 | Castillo de Osaka · Menreiki (máscaras) | in (la) | 104 | biwa grave | ōdaiko, nagadō, borde del taiko | nōkan (flauta del teatro Noh) | Cierre épico; las máscaras remiten al Noh |
| — | Tema de jefe (1 a 9) | hirajoshi (mi) | 150 | shamisen que empuja, ōdaiko | shime en semicorcheas, atarigane | shinobue | Combate sin miedo; cada jefe puede sumar un sonido de su objeto (reloj, platos, gong) |

**Escalas** (semitonos desde la tónica): yo 0-2-5-7-9 (brillante, folclórica), in o miyako-bushi 0-1-5-7-8
(melancólica, de koto y templo), min'yō 0-3-5-7-10 (festiva urbana), kumoi 0-2-3-7-9 (suave),
hirajoshi 0-2-3-7-8 (tensa) ([Wikipedia: escalas japonesas](https://en.wikipedia.org/wiki/Japanese_musical_scales),
[In](https://en.wikipedia.org/wiki/In_scale), [Yo](https://en.wikipedia.org/wiki/Yo_scale)).

**Transiciones**
- Cambio de lugar: fundido cruzado de 1,5 s que arranca en el siguiente inicio de compás.
- Entrada al jefe: stinger de hyoshigi de kabuki que acelera y ōdaiko (1,5 s), luego el tema de jefe.
- Victoria: campana de templo, glissando de koto y vuelta al lugar con todo el color.
- Diálogo: la música baja a la mitad mientras suena una voz (ducking).
- Recuperar color: cada capa entra con un fundido de 0,8 s.

## 7. Cómo implementarlo en el juego (web)

- `academia-2d/sonido/motor/director-musical.js`: módulo listo (Web Audio, sin dependencias) con capas por
  color, cambio en el límite de compás, tema de jefe, victoria, ducking, tres canales de volumen (música,
  efectos, voz) y tono variable en efectos repetidos. No toca la app principal; se integra cuando lo decidás.
- Arrancar el audio en el primer toque del jugador (iPhone y Android lo exigen) y pausarlo al salir de la pestaña.
- Formatos: OGG Opus con MP3 de respaldo. Los loops usan `loopStart` y `loopEnd` exactos; el módulo salta el
  silencio que el MP3 agrega al principio.
- Precargar el lugar siguiente mientras el jugador camina hacia él; liberar lugares lejanos para ahorrar memoria.
- Licencias: registrar cada archivo en `referencias/LICENCIAS.md`. Para OpenTracks, Maou, Amacha, Sound Effect
  Lab y PeriTune, no dejar los archivos sueltos en `public/`: empaquetarlos en un solo archivo o cifrarlos y
  decir en los términos del juego que no se pueden extraer [requisito V; si basta en un juego web, DUDOSO].
  Por eso, para un juego web es más simple usar CC0, música propia o IA con licencia.
- Accesibilidad: nada importante solo en el sonido (el gong de Shōgorō ya tiene ondas en pantalla).

## 8. Efectos que necesita el juego

| Momento | Sonido | Fuente |
| --- | --- | --- |
| Pasos de Mugi | madera corta, sincronizada con el contacto del pie | Kenney RPG Audio (CC0) |
| Pasos de Sumi | paso más blando, otra cadencia | Kenney RPG Audio o Sonniss |
| Salto y caída | impulso corto y golpe suave | Kenney Impact Sounds [NV] o Sonniss |
| Letra del diálogo | pulsación corta de koto, tono al azar por personaje | sintetizado (boceto de hoy) |
| Abrir y cerrar diálogo | roce de papel | Sonniss |
| Acierto del quiz | dos notas de koto que suben y suzu | Kenney Music Jingles o boceto |
| Error del quiz | madera grave y suave, nunca un zumbador | Sound Effect Lab 木魚 |
| Racha de aciertos | acierto con una nota más alta cada vez | boceto (tono variable) |
| Trazo de pincel | roce breve, tono que sube por trazo | Sonniss o grabación propia |
| Kana completo | arpegio de koto | boceto o Kenney Music Jingles |
| Kana nuevo aprendido | campanita de templo (orin) | Taira Komori おりん |
| Interfaz: mover, confirmar, volver, pausa | clics discretos | Kenney Interface Sounds y UI Audio |
| Abrir el álbum mágico | hojas y brillo | Kenney o Sonniss |
| Color que vuelve | glissando de koto y suzu | boceto + Taira Komori 鈴 |
| Jefe aparece | hyoshigi de kabuki que acelera y ōdaiko | Sound Effect Lab 拍子木 y 和太鼓 |
| Telegrafía del ataque del jefe | golpe de kotsuzumi o «ka» del taiko | Sound Effect Lab 小鼓 |
| Golpe de tinta (acierto contra el jefe) | taiko medio y salpicadura | Sound Effect Lab 和太鼓 |
| Jefe recibe daño | crujido de su objeto (loza, reloj, tela) | Sonniss |
| Jefe vencido | campana de templo | Taira Komori |
| Entrar al templo o santuario | palmas del santuario, campana | Taira Komori 二拍手 |
| Ambiente de la estación | anuncios sin palabras, trenes | Sonniss |
| Ambiente del canal y el acuario | agua, burbujas | Sonniss o Freesound CC0 |
| Ambiente del templo | cigarras, campana a lo lejos | Taira Komori o Freesound CC0 |
| Voz de los kana | persona nativa | grabación propia (ver skill game-audio) |

## 9. Bocetos de hoy

- `academia-2d/sonido/herramientas/instrumentos.py`: koto, shamisen, biwa, shakuhachi, shinobue, nōkan,
  taiko (ōdaiko, nagadō, shime, ka), atarigane, bonshō, orin, mokugyo, hyoshigi, suzu, shō, chiptune.
- `academia-2d/sonido/herramientas/bocetos.py`: compone los 11 temas y 14 efectos
  (`python3 bocetos.py ../pagina/audio`, necesita numpy y ffmpeg; tarda cerca de 2 minutos).
- `academia-2d/sonido/pagina/`: la página de escucha y los audios (MP3 y OGG).
- Son del proyecto Mugi (los hizo Claude por código); se registraron en `referencias/LICENCIAS.md`.
- **No los escuché**: no tengo oídos. Revisé niveles, largo de loop y espectrogramas, nada más. Tampoco probé la
  página en un teléfono ni en un navegador real (no hay navegador en este entorno).

## 10. Lo que quedó sin verificar

- Si Gemini (app) y ChatGPT permiten vender lo que generan: términos no encontrados.
- Términos e instrumentos de los plugins MegaScenes Music Generator y Abracadabrax.
- Si hace falta cuenta en OpenTracks para usar su categoría japonesa (su licencia y su página se contradicen).
- Si empaquetar o cifrar el audio en un juego web cumple lo que piden los sitios japoneses.
- Precio exacto de Suno Pro; el plan gratis de Stable Audio.
- Cómo suenan el koto y el shamisen en cada IA: nadie lo publica; hay que probar el mismo prompt en 2 o 3.

## Fuentes consultadas hoy

Licencias: opentracks.com/en/help/articles/license/ · maou.audio/rule/ · amachamusic.chagasi.com/terms.html ·
soundeffect-lab.info/agreement/ · taira-komori.net/welcome.html · peritune.com/about/ ·
incompetech.com/music/royalty-free/faq.html · opengameart.org/content/faq · pixabay.com/es/service/terms/ ·
freesound.org/help/faq/ · kenney.nl/assets · sonniss.com/gdc-bundle-license/ · on-jin.com/kiyaku.php ·
support.google.com/youtube/answer/3376882.
IA: elevenlabs.io/eleven-music-model-specific-terms · elevenlabs.io/pricing · help.suno.com/en/articles/9601665 ·
suno.com/blog/introducing-v6 · ai.google.dev/gemini-api/terms · stability.ai/license ·
github.com/ACE-Step/ACE-Step-1.5 · huggingface.co/facebook/musicgen-small · mubert.com/render/pricing ·
androidheadlines.com (sonido en ChatGPT, 24 dic 2026) · copyright.gov/ai/ ·
partner.steamgames.com/doc/gettingstarted/contentsurvey. Catálogo de plugins y conectores de Claude (búsqueda de hoy).
Cultura: en.wikipedia.org/wiki/Chindon'ya · osaka-info.jp (Shitennō-ji, Shōryōe) · escalas japonesas en Wikipedia.
