# Decisiones de implementación — Mugi Aprende Japonés
22 de diciembre de 2026 · versión 0.5

## Arquitectura
- No había repositorio: se usó Next.js 16 (App Router) + React 19 + TypeScript, como pide el
  prompt. Se reutilizó el motor y el currículo ya probados de Nioli no Nihongo β 0.4, portados a
  TypeScript sin cambiar las reglas.
- Exportación estática y rutas en el hash (`#/curso`, `#/leccion/L05`, `#/escribir/か`): funciona en
  Vercel sin servidor y también como vista previa. Sin dependencias extra además de Next/React.
- Una sola fuente de datos (components/store.tsx). Progreso, repasos, racha y logros se calculan.

## Identidad
- Tokens, fuentes, icono y arte del paquete «Tokio al anochecer» sin recolorear ni estirar.
  La ciudad aparece una vez por pantalla (héroe de Inicio). Los PNG se sirven como WebP
  (≈ 5 MB → ≈ 200 KB); los originales se conservan.
- Tratamiento de «vos», como en las maquetas aprobadas (Seguí, Reforzá, Escribí). El texto del
  curso se pasó de «usted» a «vos». Lo que dice el personal en las escenas sigue en «usted»,
  porque traduce japonés formal.

## Aprendizaje (sin cambios de método)
- 30 lecciones (7/7/8/8) con ids L01–L30; 80 % para aprobar; 20 XP solo la primera vez.
- Repaso de cajas de Leitner con fechas: 0, 1, 3, 7, 14, 30 y 60 días. Un fallo vuelve a hoy
  y a «Errores»; el reintento al final de la sesión no cambia el repaso ni el puntaje.
- Base: recuperación activa (Roediger y Karpicke 2006) y práctica espaciada (Cepeda et al. 2008).
  El calendario exacto es una decisión de implementación, no un resultado de esos estudios.
- Correcciones respecto de la alfa (heredadas de la β): ぢ/づ marcadas poco frecuentes; L13
  agrega シャ チョ ジュ; L14 contrasta ビル/ビール y おばさん/おばあさん; L18 agrega ここ/あそこ;
  L23 usa この電車は東京に行きますか; 予約しています; 英語が話せますか.
- (Hasta 0.6; ver 0.7.) Escritura: práctica libre, sin evaluación. No hay datos de orden de trazos incluidos
  (KanjiVG es CC BY-SA y no se integró), así que se ofrece «Mostrar guía» con la forma impresa.

## Datos
- Clave nueva `mugi.japones.v1` (schema 3). Lee schema 2 (β) y el formato de la alfa
  {done, xp, days, missed}. Nunca borra ni sobrescribe claves antiguas; un estado ilegible se
  guarda aparte antes de empezar de cero. Importación inválida: no cambia nada y explica.
- Dentro de Claude, una copia en la cuenta (misma ruta que la β). En Vercel no hay
  sincronización: se usa exportar/importar.

## Pendiente o fuera de alcance
- Probar en un celular real: voz japonesa, dibujo con el dedo, teclado virtual.
- Trazos modelo para katakana (el hiragana los tiene desde 0.7).
- Sincronización entre dispositivos fuera de Claude (se dejó lib/platform.ts como adaptador).

# Versión 0.6 — más difícil, más interactiva (23 de diciembre de 2026)
Pedido de Andy: más dificultad, contenido, gráficos y movimiento, sin parecerse a Duolingo.

## Niveles
- Tranquilo, Normal y Reto cambian los ejercicios, no el contenido. Reto quita rōmaji y furigana, usa
  distractores parecidos (`LOOKALIKES` y similitud de lectura) y pide más escritura. Pedir la pista de
  lectura cuenta como acierto con ayuda: no sube de caja.
- Cambio de regla: el rōmaji en preguntas solo sale solo en Tranquilo; en Normal hay que pedirlo.
- 20 XP por la primera aprobación, como antes, y 10 XP más la primera vez que se aprueba en Reto.
  `lessons[id].top` guarda el nivel más alto; lo aprobado antes de 0.6 cuenta como Normal.

## Ejercicios y contenido (lib/extra.ts)
- Armar: se acepta otro orden de bloques antes del predicado, porque en japonés también es válido.
- Partículas: nunca se ofrece como error una que ahí también funcionaría (は/も, に/へ, が/を con ciertos verbos).
- Parejas: un tropiezo no resta; con dos o más no cuenta como acierto. Cada elemento va al repaso.
- Dictado: sin voz japonesa se convierte en lectura.
- Palabras de lecciones de kana: solo con kana ya vistos. El rōmaji se comprueba contra el kana en las pruebas.
- El japonés nuevo lo escribió Claude; falta la revisión de una persona nativa.

## Identidad
- La práctica es un viaje en tren, el curso son líneas y estaciones, la respuesta es un boleto y el
  premio es un sello de estación. Sin vidas, ligas ni camino de burbujas.
- Los dibujos, paisajes y sellos son SVG hechos en código. No hay personajes nuevos: Mugi y Sumi siguen
  siendo los del paquete de diseño.
- Movimiento continuo solo en el paisaje; los personajes entran una vez. «Ajustes → Movimiento: Suaves»
  y la preferencia del sistema lo apagan.
- Mugi se asoma tras el boleto y festeja a las 3, 5 y 10 aciertos seguidos, y luego cada cinco (`cheerFor`).
  Mugi es un personaje articulado en canvas (`lib/mugi.ts`): cada pieza está calcada de la ilustración
  original, sin rediseñarlo. `lib/cheer.ts` lleva la coreografía; cola, orejas, cabeza y cordones siguen al
  cuerpo con resortes. Reemplaza la primera versión, que solo giraba el brazo y a Andy le pareció tiesa.
  No tapa botones ni frena el avance. Con animaciones suaves queda asomado y quieto.

# Versión 0.7 — trazar, escribir y hablar (23 de diciembre de 2026)
Pedido de Andy: ejercicios hablados con el reconocimiento gratuito del navegador, escritura con teclado y
trazo de hiragana con el dedo; sin 90 % de precisión no se acepta; en el trazo no hay guía a la vista y la
ayuda aparece solo después de tres intentos fallidos.

## Trazo (lib/kanaStrokes.ts, lib/trace.ts, components/Produce.tsx)
- Reemplaza lo dicho en 0.5: el hiragana ya se evalúa en forma, orden, dirección y cantidad de trazos.
  Los trazos modelo son propios, escritos a mano como puntos; no se usa ni se distribuye KanjiVG.
- Se tolera que la letra quede algo corrida, más chica o con pulso. Un trazo al revés, fuera de orden, de
  más o de menos nunca llega a 90. Las pruebas comprueban que ninguna letra pase por otra.
- El enunciado da el sonido, no la letra. お y を suenan igual, así que se aclara cuál es. Tampoco se avisa
  cuántos trazos lleva. Tras un fallo se marca qué trazo revisar, sin mostrar el modelo.
- Pasar con ayuda o después de varios fallos cuenta como acierto con ayuda: no sube de caja.
- «Dejarlo pendiente» permite seguir la lección sin aceptar el ejercicio: cuenta como error y va a Errores.
- En «Escribir», el hiragana ofrece «Con precisión» y «Libre». El katakana sigue libre: aún no tiene modelos.

## Teclado (lib/keyboard.ts)
- Acepta teclado japonés (kana o kanji) y letras, que se convierten como en un teclado japonés: を es «wo»
  y la partícula は es «ha». La precisión es la parte correcta del texto; en respuestas cortas, 90 % exige
  escribirlas perfectas.

## Voz (lib/speech.ts)
- Usa SpeechRecognition del navegador: gratis y sin cuenta. No está en todos los navegadores; donde falta,
  los ejercicios hablados no aparecen. Saltarlos nunca resta.
- Compara lo entendido con lo esperado (75 % de parecido). No califica la pronunciación, por eso no se le
  aplica el 90 %. El navegador puede enviar el audio a los servidores de su fabricante: se avisa antes de
  usar el micrófono por primera vez y se puede apagar en Ajustes.
- Falta probar con micrófono y voces reales.

# Caricaturas para afinar el oído (23 de diciembre de 2026)
Pedido de Andy: un video corto de Mugi hablando con Sumi, tipo caricatura, para afinar el oído.

- No es un archivo de video: el audio está grabado y el dibujo se hace en canvas con su reloj (`lib/toon.ts`).
  Pesa unos 400 KB, se ve nítido en cualquier pantalla y se puede pausar, frenar al 75 % o repetir frase por frase.
- Sumi ahora también es articulada (`lib/sumi.ts`), calcada de su ilustración, con las mismas poses que Mugi.
- Las bocas siguen los tiempos reales de cada sonido (`lib/e1-voz.ts`), que salen del mismo sintetizador que las voces.
- Orden: ver sin subtítulos, responder solo de oído con la imagen tapada y después leer el guion. Al responder se
  destapa la escena con subtítulos. El título no adelanta ninguna respuesta.
- 10 XP la primera vez que se llega a 4 de 5. Se guarda en `episodes`, opcional: el progreso anterior sigue valiendo.
- Voces: VOICEVOX, gratis también para uso comercial si se da crédito («VOICEVOX:白上虎太郎» y «VOICEVOX:四国めたん»).
  El crédito está al pie de cada caricatura y no se debe quitar. Se graban con `scripts/episodio-audio.py`.
- El guion lo escribió Claude; falta la revisión de una persona nativa.
