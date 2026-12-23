# Mugi Aprende Japonés

App web de japonés en español para principiantes: 4 unidades, 30 lecciones, repaso espaciado,
escenas de viaje y práctica de escritura con Sumi. Dirección visual «Tokio al anochecer»,
pensada primero para computadora y adaptada al celular.

## Requisitos
Node 22.18 o más nuevo (las pruebas usan TypeScript directo en Node).

## Uso
```bash
npm install
npm run dev        # http://localhost:3000
npm test           # motor, currículo y trazos (node:test)
npm run typecheck  # tipos
npm run build      # exportación estática en out/
```
Prueba de navegador (necesita Playwright y Chrome instalados aparte):
```bash
npx serve out -l 8766 &
node tests/e2e/journey.cjs        # VOZ=1 simula voz japonesa y micrófono
```

## Despliegue en Vercel (no publicado todavía)
El proyecto es una exportación estática (`output: 'export'` en next.config.ts); no usa servidor.
1. Subir esta carpeta a un repositorio de GitHub.
2. En Vercel: Add New → Project → importar el repositorio. Vercel detecta Next.js; no hace falta
   cambiar comandos ni variables.
3. Deploy. Cada push a la rama principal publica una versión nueva.

`node scripts/relative-export.mjs` genera `out-preview/` con rutas relativas (para abrirla desde
una subcarpeta o como vista previa en Claude).

## Estructura
- `lib/content.ts`: currículo y escenas (datos tipados). `lib/engine.ts`: respuestas, repaso,
  XP, migración e importación. `lib/storage.ts`: guardado local versionado. `lib/audio.ts`: voz ja-JP.
  `lib/strokes.ts`: modelo de trazos. `lib/platform.ts`: extras cuando corre dentro de Claude.
- `lib/kanaStrokes.ts` y `lib/trace.ts`: trazos modelo del hiragana y su evaluación. `lib/keyboard.ts`: rōmaji a hiragana y precisión al escribir. `lib/speech.ts`: reconocimiento de voz del navegador. `components/Produce.tsx`: los tres ejercicios.
- `lib/extra.ts`: palabras y oraciones de práctica, con su notación. `lib/mugi.ts` y `lib/cheer.ts`: Mugi articulado y su coreografía de rachas. `lib/pics.ts` y `lib/scenery.ts`: dibujos y paisajes SVG.
- `components/`: Exercises (armar, partículas, parejas), Scenery (tren, sellos, fondos), AppShell (sidebar, riel, drawer y barra móvil), Home (HeroLesson, ReviewCard,
  WritingCard, UnitCard, ProgressSummary…), Course, Practice (ejercicios y resultado), Review,
  Write + WritingCanvas, Progress + Settings, Japanese (JapaneseText/Furigana, AudioButton).
- `public/assets/mugi/`: arte y marca del paquete de diseño (PNG originales + WebP en `web/`,
  generados con `npm run images`). `public/fonts/`: Inter y Noto Sans JP con sus licencias OFL.
- `docs/DECISIONES.md`: decisiones de implementación. `docs/design/`: paquete visual original.

## Datos
El progreso se guarda en el navegador (`mugi.japones.v1`). Al abrir por primera vez, se lee el
progreso de Nioli no Nihongo β (`nioli.nihongo.v2`) o de la alfa (`nioli.nihongo.alpha.v1`) si
existen en el mismo navegador; las claves antiguas no se borran. Entre dispositivos u orígenes
distintos (por ejemplo, de la vista previa a Vercel) se pasa con Ajustes → Exportar / Importar.
