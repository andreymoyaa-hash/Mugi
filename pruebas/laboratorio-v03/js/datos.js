// Datos del laboratorio v03. Escala: cuánto se agranda cada hoja para que Mugi y Sumi
// tengan el mismo tamaño de cabeza que la caminata v14 (medido a ojo en una hoja comparativa).
window.MUGI = window.MUGI || {};
MUGI.clips = {
  mugi_walk_v14:      { archivo: 'assets/mugi_walk_v14.webp',      n: 12, suelo: 361, escala: 1.00, pasos: 2, quien: 'mugi' },
  mugi_idle_v14:      { archivo: 'assets/mugi_idle_v14.webp',      n: 16, suelo: 361, escala: 1.00, quien: 'mugi' },
  mugi_walk_sinpincel:{ archivo: 'assets/mugi_walk_sinpincel.webp',n: 8,  suelo: 334, escala: 1.12, pasos: 2, quien: 'mugi',
                        ordenClaude: '1,2,3,4,1t,2t,3t,4t', nota: 'Los cuadros 5–8 repiten 1–4: es un solo paso.' },
  sumi_walk_v01:      { archivo: 'assets/sumi_walk_v01.webp',      n: 12, suelo: 366, escala: 0.98, pasos: 2, quien: 'sumi',
                        nota: 'Poses 01 y 09 iguales: falta el paso con la otra pierna.' },
  sumi_walk_nueva:    { archivo: 'assets/sumi_walk_nueva.webp',    n: 8,  suelo: 362, escala: 1.13, pasos: 1, quien: 'sumi',
                        ordenClaude: '1,2,3,4,5,6,7,8,1t,2t,3t,4t,5t,6t,7t,8t', nota: 'El pie delantero llega adelante una vez por vuelta: un solo paso.' },
  mugi_reacciones:    { archivo: 'assets/mugi_reacciones.webp',    n: 4,  suelo: 362, escala: 1.10, quien: 'mugi' },
  mugi_victoria:      { archivo: 'assets/mugi_victoria.webp',      n: 4,  suelo: 362, escala: 1.10, quien: 'mugi' },
  sumi_cartel:        { archivo: 'assets/sumi_cartel.webp',        n: 4,  suelo: 362, escala: 1.15, quien: 'sumi' }
};

// Fondo: estación de Osaka, propuesta A, en capas (640×270). Factor de paralaje por capa.
MUGI.fondo = {
  ancho: 640, alto: 270, sueloY: 226,
  capas: [
    ['assets/osaka/01_cielo.webp', 0.05], ['assets/osaka/02_paisaje_lejano.webp', 0.15],
    ['assets/osaka/03_arquitectura_lejana.webp', 0.35], ['assets/osaka/04_arquitectura_principal.webp', 0.6],
    ['assets/osaka/06_elementos_intermedios.webp', 0.8], ['assets/osaka/07_superficie.webp', 1.0],
    ['assets/osaka/10_iluminacion.webp', 0.6], ['assets/osaka/09_primer_plano.webp', 1.25]
  ]
};

// Emociones: qué dibujo usar (clip, cuadro) y cómo acentuarlo.
MUGI.emociones = {
  mugi: {
    alegria:       { clip: 'mugi_victoria',   cuadros: [0, 1, 2, 3], globo: '♪', mov: 'salto' },
    sorpresa:      { clip: 'mugi_reacciones', cuadros: [2, 3],       globo: '!', mov: 'pop' },
    concentracion: { clip: 'mugi_reacciones', cuadros: [0, 1],       globo: '…', mov: 'quieto' },
    miedo:         { clip: 'mugi_reacciones', cuadros: [3],          globo: '💧', mov: 'temblor', falta: 'No hay dibujo de miedo: uso la sorpresa con temblor.' },
    tristeza:      { clip: 'mugi_reacciones', cuadros: [0],          globo: '☁', mov: 'lento', falta: 'No hay dibujo de tristeza: hace falta una hoja.' },
    orgullo:       { clip: 'mugi_victoria',   cuadros: [3],          globo: '✦', mov: 'respira' },
    reposo:        { clip: 'mugi_idle_v14',   cuadros: 'anim',       globo: '',  mov: 'respira' }
  },
  sumi: {
    alegria:       { clip: 'sumi_cartel', cuadros: [1],    globo: '♪', mov: 'salto' },
    sorpresa:      { clip: 'sumi_cartel', cuadros: [0],    globo: '!', mov: 'pop', falta: 'Sumi no tiene hoja de sorpresa en 12_Pruebas.' },
    concentracion: { clip: 'sumi_cartel', cuadros: [2],    globo: '…', mov: 'quieto' },
    miedo:         { clip: 'sumi_cartel', cuadros: [0],    globo: '💧', mov: 'temblor', falta: 'Sin dibujo de miedo.' },
    tristeza:      { clip: 'sumi_cartel', cuadros: [2],    globo: '☁', mov: 'lento', falta: 'Sin dibujo de tristeza.' },
    orgullo:       { clip: 'sumi_cartel', cuadros: [3],    globo: '✦', mov: 'respira' },
    reposo:        { clip: 'sumi_cartel', cuadros: [0],    globo: '',  mov: 'respira' }
  }
};

// Escena de prueba para emociones (storyboard v2, escenas 39–42, trasladada a Osaka).
MUGI.escenaEmociones = [
  { t: 0,    quien: 'mugi', e: 'reposo' },
  { t: 1200, quien: 'mugi', e: 'sorpresa',      texto: 'El reloj del andén gira al revés.' },
  { t: 2600, quien: 'mugi', e: 'miedo',         texto: 'La línea naranja se apaga.' },
  { t: 4200, quien: 'mugi', e: 'concentracion', texto: 'Mugi aprieta el pincel.' },
  { t: 6000, quien: 'mugi', e: 'alegria',       texto: '¡El color vuelve!' },
  { t: 8200, quien: 'mugi', e: 'reposo' }
];

// Diálogo de prueba: llegada a Osaka (storyboard Osaka, escenas O1-02 a O1-05).
MUGI.dialogo = [
  { quien: 'sumi', kana: 'ついたよ。ここが おおさか！', romaji: 'Tsuita yo. Koko ga Ōsaka!', es: 'Llegamos. ¡Esto es Osaka!' },
  { quien: 'mugi', kana: 'おおきい えき だね！', romaji: 'Ōkii eki da ne!', es: '¡Qué estación tan grande!' },
  { quien: 'sumi', kana: 'えき は「eki」。かんじ で 駅。', romaji: 'Eki wa “eki”. Kanji de 駅.', es: 'Estación se dice «eki».' },
  { quien: 'mugi', kana: 'あれ？ とけい が…', romaji: 'Are? Tokei ga…', es: '¿Eh? El reloj…' },
  { quien: 'sumi', kana: 'はり が うしろ に まわってる！', romaji: 'Hari ga ushiro ni mawatteru!', es: '¡Las agujas giran hacia atrás!' },
  { quien: 'mugi', kana: 'オレンジ の せん が きえた…', romaji: 'Orenji no sen ga kieta…', es: 'La línea naranja desapareció…' },
  { quien: 'sumi', kana: 'きっと ようかい だ。きっぷ を みて！', romaji: 'Kitto yōkai da. Kippu o mite!', es: 'Seguro es un yokai. ¡Mirá el boleto!' }
];

MUGI.jefeDemo = { kana: 'ぞりがみ', romaji: 'Zorigami', es: 'El reloj sin dueño', color: 'だいだい', colorEs: 'naranja', hex: '#f08a24', fila: 'か き く け こ' };

MUGI.quiz = { pregunta: '¿Cuál es «ki»?', opciones: ['さ', 'き', 'ち'], correcta: 1, palabra: 'きっぷ · boleto' };

MUGI.lugaresOsaka = [
  ['おおさかえき', 'Estación de Osaka', 'か'], ['どうとんぼり', 'Dōtonbori', 'さ'], ['くろもんいちば', 'Mercado Kuromon', 'た'],
  ['なかのしま', 'Nakanoshima', 'な'], ['してんのうじ', 'Shitennō-ji', 'は'], ['うめだ', 'Umeda Sky Building', 'ま'],
  ['しんせかい', 'Shinsekai y Tsūtenkaku', 'や'], ['すみよし', 'Sumiyoshi Taisha', 'ら'], ['かいゆうかん', 'Kaiyūkan', 'わ'],
  ['おおさかじょう', 'Castillo de Osaka', '゛゜']
];
