/* Material de práctica por lección: palabras y oraciones que se usan en «Armá», «Completá»,
 * «Uní» y «Dictado». No forma parte de los ejemplos obligatorios de la lección (content.ts),
 * pero cada elemento entra al repaso cuando se practica.
 *
 * WORDS[lección]: [japonés, rōmaji, español, variantes de rōmaji?]
 *   En las lecciones de kana solo se usan kana ya vistos (lo comprueba tests/engine.test.ts).
 * SENTENCES[lección]: [oración, rōmaji, español, opciones?]
 *   En la oración, un espacio separa bloques que en japonés pueden cambiar de lugar antes del
 *   predicado, «|» separa fichas dentro de un bloque y «*» marca una partícula que se puede
 *   preguntar. El último bloque (predicado) siempre va al final.
 *   role: qué función cumple la partícula (para explicar el error).
 *   not: partículas que también serían válidas ahí y por eso nunca se ofrecen como error. */
export type WordRow = [jp: string, ro: string, es: string, alt?: string[]];
export interface SentenceOpts { role?: string; not?: string[]; alt?: string[] }
export type SentenceRow = [dsl: string, ro: string, es: string, opts?: SentenceOpts];

export const WORDS: Record<string, WordRow[]> = {
  L01: [['あお', 'ao', 'azul'], ['いえ', 'ie', 'casa'], ['うえ', 'ue', 'arriba'], ['あい', 'ai', 'amor'], ['いい', 'ii', 'bueno']],
  L02: [['えき', 'eki', 'estación'], ['かさ', 'kasa', 'paraguas'], ['いす', 'isu', 'silla'], ['あさ', 'asa', 'mañana (parte del día)'], ['かお', 'kao', 'cara'],
    ['すいか', 'suika', 'sandía'], ['あき', 'aki', 'otoño'], ['おかし', 'okashi', 'golosinas'], ['うし', 'ushi', 'vaca']],
  L03: [['さかな', 'sakana', 'pescado / pez'], ['つき', 'tsuki', 'luna'], ['くつ', 'kutsu', 'zapatos'], ['にく', 'niku', 'carne'], ['ちかてつ', 'chikatetsu', 'metro (tren)'],
    ['たこ', 'tako', 'pulpo'], ['つくえ', 'tsukue', 'escritorio'], ['なつ', 'natsu', 'verano'], ['おと', 'oto', 'sonido']],
  L04: [['はな', 'hana', 'flor'], ['ほし', 'hoshi', 'estrella'], ['うみ', 'umi', 'mar'], ['ふね', 'fune', 'barco'], ['ひと', 'hito', 'persona'],
    ['はし', 'hashi', 'palillos'], ['なまえ', 'namae', 'nombre'], ['はこ', 'hako', 'caja'], ['まめ', 'mame', 'frijoles']],
  L05: [['ゆき', 'yuki', 'nieve'], ['くるま', 'kuruma', 'auto'], ['ほん', 'hon', 'libro'], ['さくら', 'sakura', 'flor de cerezo'], ['よる', 'yoru', 'noche'],
    ['とり', 'tori', 'pájaro'], ['はる', 'haru', 'primavera'], ['ふゆ', 'fuyu', 'invierno'], ['わたし', 'watashi', 'yo'], ['おまもり', 'omamori', 'amuleto']],
  L06: [['かぎ', 'kagi', 'llave'], ['たまご', 'tamago', 'huevo'], ['りんご', 'ringo', 'manzana'], ['でんわ', 'denwa', 'teléfono'], ['てがみ', 'tegami', 'carta'],
    ['えんぴつ', 'enpitsu', 'lápiz', ['empitsu']], ['ともだち', 'tomodachi', 'amigo / amiga'], ['かぜ', 'kaze', 'viento'], ['さんぽ', 'sanpo', 'paseo', ['sampo']]],
  L07: [['とけい', 'tokei', 'reloj'], ['かばん', 'kaban', 'bolso'], ['き', 'ki', 'árbol'], ['はなび', 'hanabi', 'fuegos artificiales'], ['おにぎり', 'onigiri', 'bola de arroz'],
    ['かわ', 'kawa', 'río'], ['まち', 'machi', 'pueblo / ciudad']],
  L08: [['ココア', 'kokoa', 'chocolate caliente'], ['キウイ', 'kiui', 'kiwi'], ['イカ', 'ika', 'calamar'], ['カカオ', 'kakao', 'cacao'], ['エコ', 'eko', 'ecológico']],
  L09: [['アイス', 'aisu', 'helado'], ['タコス', 'takosu', 'tacos'], ['テスト', 'tesuto', 'examen'], ['サイト', 'saito', 'sitio web'], ['テキスト', 'tekisuto', 'libro de texto'], ['カツ', 'katsu', 'empanizado frito']],
  L10: [['テニス', 'tenisu', 'tenis'], ['ナイフ', 'naifu', 'cuchillo'], ['ネクタイ', 'nekutai', 'corbata'], ['キノコ', 'kinoko', 'hongo'], ['スイス', 'suisu', 'Suiza']],
  L11: [['トイレ', 'toire', 'baño'], ['カメラ', 'kamera', 'cámara'], ['レモン', 'remon', 'limón'], ['トマト', 'tomato', 'tomate'], ['ワイン', 'wain', 'vino'], ['ミルク', 'miruku', 'leche'],
    ['タオル', 'taoru', 'toalla'], ['コスタリカ', 'kosutarika', 'Costa Rica'], ['メキシコ', 'mekishiko', 'México'], ['メロン', 'meron', 'melón']],
  L12: [['パン', 'pan', 'pan'], ['バナナ', 'banana', 'banano'], ['ピザ', 'piza', 'pizza'], ['ビザ', 'biza', 'visa (de viaje)'], ['テレビ', 'terebi', 'televisión'], ['ピアノ', 'piano', 'piano'],
    ['ドア', 'doa', 'puerta'], ['サラダ', 'sarada', 'ensalada'], ['コンビニ', 'konbini', 'tienda de conveniencia', ['kombini']]],
  L13: [['でんしゃ', 'densha', 'tren'], ['しゃしん', 'shashin', 'foto'], ['きょう', 'kyō', 'hoy'], ['りょこう', 'ryokō', 'viaje'], ['りょうり', 'ryōri', 'comida / cocina'],
    ['としょかん', 'toshokan', 'biblioteca'], ['じしょ', 'jisho', 'diccionario'], ['きんぎょ', 'kingyo', 'pez dorado'], ['シャツ', 'shatsu', 'camisa']],
  L14: [['ラーメン', 'rāmen', 'ramen'], ['ケーキ', 'kēki', 'pastel'], ['スーパー', 'sūpā', 'supermercado'], ['ベッド', 'beddo', 'cama'], ['コップ', 'koppu', 'vaso'], ['サッカー', 'sakkā', 'fútbol'],
    ['クッキー', 'kukkī', 'galleta'], ['ノート', 'nōto', 'cuaderno'], ['エレベーター', 'erebētā', 'ascensor'], ['パスポート', 'pasupōto', 'pasaporte'], ['ざっし', 'zasshi', 'revista']],
  L15: [['おやすみなさい', 'oyasuminasai', 'buenas noches (al despedirse)'], ['さようなら', 'sayōnara', 'adiós'], ['いただきます', 'itadakimasu', 'se dice antes de comer'],
    ['ごちそうさまでした', 'gochisōsama deshita', 'se dice al terminar de comer'], ['ごめんなさい', 'gomennasai', 'perdón']],
  L16: [['学生{がくせい}', 'gakusei', 'estudiante'], ['先生{せんせい}', 'sensei', 'profesor / profesora']],
  L17: [['今{いま}', 'ima', 'ahora']],
  L18: [['そこ', 'soko', 'ahí'], ['どこ', 'doko', '¿dónde?']],
  L19: [['百{ひゃく}', 'hyaku', 'cien'], ['千{せん}', 'sen', 'mil'], ['ゼロ', 'zero', 'cero'], ['ひとつ', 'hitotsu', 'una (cosa)'], ['ふたつ', 'futatsu', 'dos (cosas)'], ['みっつ', 'mittsu', 'tres (cosas)']],
  L20: [['毎日{まいにち}', 'mainichi', 'todos los días'], ['明日{あした}', 'ashita', 'mañana (el día siguiente)'], ['昨日{きのう}', 'kinō', 'ayer']],
  L21: [['映画{えいが}', 'eiga', 'película'], ['レストラン', 'resutoran', 'restaurante']],
  L22: [['お酒{さけ}', 'osake', 'bebida alcohólica'], ['食{た}べ物{もの}', 'tabemono', 'comida']],
  L23: [['次{つぎ}', 'tsugi', 'siguiente'], ['改札{かいさつ}', 'kaisatsu', 'torniquetes de entrada']],
  L24: [['メニュー', 'menyū', 'menú'], ['おいしい', 'oishii', 'rico (sabor)', ['oishī']]],
  L25: [['味噌汁{みそしる}', 'misoshiru', 'sopa de miso'], ['野菜{やさい}', 'yasai', 'verduras'], ['果物{くだもの}', 'kudamono', 'frutas'], ['塩{しお}', 'shio', 'sal'], ['辛{から}い', 'karai', 'picante']],
  L26: [['安{やす}い', 'yasui', 'barato'], ['高{たか}い', 'takai', 'caro / alto'], ['大{おお}きい', 'ōkii', 'grande', ['ōkī']], ['小{ちい}さい', 'chiisai', 'pequeño', ['chīsai']]],
  L27: [['前{まえ}', 'mae', 'delante'], ['後{うし}ろ', 'ushiro', 'detrás'], ['角{かど}', 'kado', 'esquina'], ['地図{ちず}', 'chizu', 'mapa']],
  L28: [['部屋{へや}', 'heya', 'habitación'], ['荷物{にもつ}', 'nimotsu', 'equipaje'], ['お風呂{ふろ}', 'ofuro', 'baño (tina)']],
  L29: [['病院{びょういん}', 'byōin', 'hospital'], ['薬{くすり}', 'kusuri', 'medicina'], ['財布{さいふ}', 'saifu', 'billetera'], ['警察{けいさつ}', 'keisatsu', 'policía']],
  L30: [],
};

export const SENTENCES: Record<string, SentenceRow[]> = {
  L15: [
    ['お元気{げんき}|です|か', 'ogenki desu ka', '¿cómo está?'],
    ['はい、|元気{げんき}|です', 'hai genki desu', 'sí, estoy bien'],
    ['じゃあ、|また|明日{あした}', 'jā mata ashita', 'bueno, hasta mañana'],
    ['どうも|ありがとう|ございます', 'dōmo arigatō gozaimasu', 'muchísimas gracias'],
  ],
  L16: [
    ['わたし|*は 学生{がくせい}|です', 'watashi wa gakusei desu', 'soy estudiante'],
    ['わたし|*の|名前{なまえ}|*は アナ|です', 'watashi no namae wa Ana desu', 'mi nombre es Ana'],
    ['出身{しゅっしん}|*は コスタリカ|です', 'shusshin wa Kosutarika desu', 'soy originario de Costa Rica'],
    ['友{とも}だち|*の|マリアさん|です', 'tomodachi no Maria san desu', 'es mi amiga María', { alt: ['tomodachi no Maria-san desu'] }],
    ['わたし|*も 学生{がくせい}|です', 'watashi mo gakusei desu', 'yo también soy estudiante'],
    ['日本人{にほんじん}|では|ありません', 'nihonjin de wa arimasen', 'no soy japonés'],
  ],
  L17: [
    ['これ|*は 何{なん}|ですか', 'kore wa nan desu ka', '¿qué es esto?'],
    ['あの|人{ひと}|*は だれ|ですか', 'ano hito wa dare desu ka', '¿quién es aquella persona?'],
    ['トイレ|*は どこ|ですか', 'toire wa doko desu ka', '¿dónde está el baño?'],
    ['誕生日{たんじょうび}|*は いつ|ですか', 'tanjōbi wa itsu desu ka', '¿cuándo es su cumpleaños?'],
    ['お名前{なまえ}|*は 何{なん}|ですか', 'onamae wa nan desu ka', '¿cómo se llama usted?'],
    ['今{いま} 何時{なんじ}|ですか', 'ima nanji desu ka', '¿qué hora es ahora?'],
    ['どこ|*から 来{き}ましたか', 'doko kara kimashita ka', '¿de dónde viene usted?'],
  ],
  L18: [
    ['これ|*は 本{ほん}|です', 'kore wa hon desu', 'esto es un libro'],
    ['それ|*は わたし|*の|かばん|です', 'sore wa watashi no kaban desu', 'eso es mi bolso'],
    ['あれ|*は 駅{えき}|です', 'are wa eki desu', 'aquello es la estación'],
    ['トイレ|*は あそこ|です', 'toire wa asoko desu', 'el baño está allá'],
    ['この|傘{かさ}|*は いくら|ですか', 'kono kasa wa ikura desu ka', '¿cuánto cuesta este paraguas?'],
    ['わたし|*の|傘{かさ}|*は どれ|ですか', 'watashi no kasa wa dore desu ka', '¿cuál es mi paraguas?'],
  ],
  L19: [
    ['これ|を 二{ふた}つ|ください', 'kore o futatsu kudasai', 'dos de estos, por favor'],
    ['コーヒー|を 一{ひと}つ|ください', 'kōhī o hitotsu kudasai', 'un café, por favor'],
    ['今{いま} 三時{さんじ}|です', 'ima sanji desu', 'ahora son las tres'],
    ['七時{しちじ}|*に 起{お}きます', 'shichiji ni okimasu', 'me levanto a las siete', { role: 'hora' }],
    ['四時{よじ}|*に 行{い}きます', 'yoji ni ikimasu', 'voy a las cuatro', { role: 'hora' }],
    ['電話番号{でんわばんごう}|*は 何番{なんばん}|ですか', 'denwa bangō wa nanban desu ka', '¿cuál es su número de teléfono?', { alt: ['denwa bangō wa namban desu ka'] }],
  ],
  L20: [
    ['パン|*を 食{た}べます', 'pan o tabemasu', 'como pan'],
    ['お茶{ちゃ}|*を 飲{の}みます', 'ocha o nomimasu', 'bebo té'],
    ['テレビ|*を 見{み}ます', 'terebi o mimasu', 'veo televisión'],
    ['本{ほん}|*を 読{よ}みます', 'hon o yomimasu', 'leo un libro'],
    ['毎日{まいにち} コーヒー|*を 飲{の}みます', 'mainichi kōhī o nomimasu', 'bebo café todos los días'],
    ['カメラ|*を 買{か}います', 'kamera o kaimasu', 'voy a comprar una cámara'],
    ['明日{あした} 東京{とうきょう}|に 行{い}きます', 'ashita Tōkyō ni ikimasu', 'mañana voy a Tokio'],
    ['朝{あさ}ご飯{はん}|*を 食{た}べますか', 'asagohan o tabemasu ka', '¿va a desayunar?'],
  ],
  L21: [
    ['バス|*で 行{い}きます', 'basu de ikimasu', 'voy en autobús', { role: 'medio' }],
    ['京都{きょうと}|*に 行{い}きます', 'Kyōto ni ikimasu', 'voy a Kioto', { role: 'destino' }],
    ['ホテル|*で 休{やす}みます', 'hoteru de yasumimasu', 'descanso en el hotel', { role: 'lugar' }],
    ['レストラン|で 寿司{すし}|*を 食{た}べます', 'resutoran de sushi o tabemasu', 'como sushi en un restaurante'],
    ['友{とも}だち|*と 映画{えいが}|を 見{み}ます', 'tomodachi to eiga o mimasu', 'veo una película con un amigo'],
    ['六時{ろくじ}|*に 起{お}きます', 'rokuji ni okimasu', 'me levanto a las seis', { role: 'hora' }],
    ['駅{えき}|*で 切符{きっぷ}|を 買{か}います', 'eki de kippu o kaimasu', 'compro un boleto en la estación', { role: 'lugar' }],
    ['東京{とうきょう}|から 京都{きょうと}|*まで 行{い}きます', 'Tōkyō kara Kyōto made ikimasu', 'voy desde Tokio hasta Kioto', { not: ['に'] }],
    ['電車{でんしゃ}|*で 東京{とうきょう}|に 行{い}きます', 'densha de Tōkyō ni ikimasu', 'voy a Tokio en tren', { role: 'medio' }],
  ],
  L22: [
    ['肉{にく}|*を 食{た}べません', 'niku o tabemasen', 'no como carne'],
    ['お酒{さけ}|*を 飲{の}みません', 'osake o nomimasen', 'no bebo alcohol'],
    ['日本{にほん}|の|食{た}べ物{もの}|*が 好{す}き|です', 'nihon no tabemono ga suki desu', 'me gusta la comida japonesa'],
    ['ラーメン|*が 好{す}き|ですか', 'rāmen ga suki desu ka', '¿le gusta el ramen?'],
    ['日本語{にほんご}|*が 少{すこ}し わかります', 'nihongo ga sukoshi wakarimasu', 'entiendo un poco de japonés', { not: ['を'] }],
    ['何{なに}|*が 好{す}き|ですか', 'nani ga suki desu ka', '¿qué le gusta?'],
    ['今日{きょう}|は 行{い}きません', 'kyō wa ikimasen', 'hoy no voy'],
  ],
  L23: [
    ['次{つぎ}|の|駅{えき}|*は 新宿{しんじゅく}|です', 'tsugi no eki wa Shinjuku desu', 'la próxima estación es Shinjuku'],
    ['京都{きょうと}|*まで 一枚{いちまい}|お願{ねが}いします', 'Kyōto made ichimai onegaishimasu', 'un boleto hasta Kioto, por favor', { not: ['に'] }],
    ['どこ|*で 乗{の}り換{か}えますか', 'doko de norikaemasu ka', '¿dónde hago transbordo?', { role: 'lugar', not: ['に'] }],
    ['この|電車{でんしゃ}|*は 新宿{しんじゅく}|に 止{と}まりますか', 'kono densha wa Shinjuku ni tomarimasu ka', '¿este tren para en Shinjuku?'],
    ['電車{でんしゃ}|*に 乗{の}ります', 'densha ni norimasu', 'me subo al tren', { role: 'subir' }],
    ['切符{きっぷ}|*を なくしました', 'kippu o nakushimashita', 'perdí el boleto'],
  ],
  L24: [
    ['メニュー|*を お願{ねが}いします', 'menyū o onegaishimasu', 'el menú, por favor'],
    ['ビール|*を 二{ふた}つ|ください', 'bīru o futatsu kudasai', 'dos cervezas, por favor'],
    ['これ|は 肉{にく}|*が 入{はい}って|いますか', 'kore wa niku ga haitte imasu ka', '¿esto lleva carne?'],
    ['とても|おいしい|です', 'totemo oishii desu', 'está muy rico'],
    ['カード|*で 払{はら}えますか', 'kādo de haraemasu ka', '¿puedo pagar con tarjeta?', { role: 'medio' }],
    ['英語{えいご}|*の|メニュー|は ありますか', 'eigo no menyū wa arimasu ka', '¿hay menú en inglés?'],
    ['水{みず}|*を もう|一杯{いっぱい}|ください', 'mizu o mō ippai kudasai', 'otro vaso de agua, por favor'],
  ],
  L25: [
    ['わたし|は 焼肉{やきにく}|*が 好{す}き|です', 'watashi wa yakiniku ga suki desu', 'a mí me gusta la carne a la parrilla'],
    ['ご飯{はん}|*と|味噌汁{みそしる}|を ください', 'gohan to misoshiru o kudasai', 'arroz y sopa de miso, por favor', { not: ['に', 'の'] }],
    ['定食{ていしょく}|*を 一{ひと}つ|ください', 'teishoku o hitotsu kudasai', 'un plato completo, por favor'],
    ['この|魚{さかな}|*は おいしい|です', 'kono sakana wa oishii desu', 'este pescado está rico'],
    ['牛{ぎゅう}カツ|*を 食{た}べたい|です', 'gyūkatsu o tabetai desu', 'quiero comer res empanizada', { not: ['が'] }],
    ['この|ラーメン|*は 辛{から}い|ですか', 'kono rāmen wa karai desu ka', '¿este ramen es picante?'],
  ],
  L26: [
    ['この|シャツ|*は いくら|ですか', 'kono shatsu wa ikura desu ka', '¿cuánto cuesta esta camisa?'],
    ['大{おお}きい|サイズ|*は ありますか', 'ōkii saizu wa arimasu ka', '¿hay una talla grande?', { alt: ['ōkī saizu wa arimasu ka'] }],
    ['見{み}て|いる|だけ|です', 'mite iru dake desu', 'solo estoy mirando'],
    ['袋{ふくろ}|*は いりません', 'fukuro wa irimasen', 'no necesito bolsa'],
    ['カード|*で お願{ねが}いします', 'kādo de onegaishimasu', 'con tarjeta, por favor', { role: 'medio' }],
    ['レシート|*を ください', 'reshīto o kudasai', 'el recibo, por favor'],
    ['もう|少{すこ}し|安{やす}い|の|は ありますか', 'mō sukoshi yasui no wa arimasu ka', '¿hay uno un poco más barato?'],
  ],
  L27: [
    ['まっすぐ|行{い}って|ください', 'massugu itte kudasai', 'siga recto, por favor'],
    ['次{つぎ}|の|角{かど}|を 右{みぎ}|*に 曲{ま}がって|ください', 'tsugi no kado o migi ni magatte kudasai', 'doble a la derecha en la próxima esquina', { role: 'destino' }],
    ['トイレ|は 左{ひだり}|*に あります', 'toire wa hidari ni arimasu', 'el baño está a la izquierda', { role: 'existe' }],
    ['ホテル|*は 駅{えき}|の|前{まえ}|に あります', 'hoteru wa eki no mae ni arimasu', 'el hotel está frente a la estación'],
    ['ここ|*から 遠{とお}い|ですか', 'koko kara tōi desu ka', '¿está lejos de aquí?'],
    ['コンビニ|は どこ|*に ありますか', 'konbini wa doko ni arimasu ka', '¿dónde hay una tienda de conveniencia?', { role: 'existe', alt: ['kombini wa doko ni arimasu ka'] }],
  ],
  L28: [
    ['チェックアウト|*は 何時{なんじ}|ですか', 'chekkuauto wa nanji desu ka', '¿a qué hora es el check-out?'],
    ['朝{あさ}ご飯{はん}|は 何時{なんじ}|*から|ですか', 'asagohan wa nanji kara desu ka', '¿desde qué hora es el desayuno?'],
    ['部屋{へや}|*に タオル|が ありません', 'heya ni taoru ga arimasen', 'no hay toallas en la habitación', { role: 'existe' }],
    ['鍵{かぎ}|*を なくしました', 'kagi o nakushimashita', 'perdí la llave'],
    ['エアコン|*が つきません', 'eakon ga tsukimasen', 'el aire acondicionado no enciende'],
    ['アンディ|の|名前{なまえ}|*で 予約{よやく}|しています', 'Andi no namae de yoyaku shite imasu', 'tengo una reserva a nombre de Andy', { role: 'medio' }],
  ],
  L29: [
    ['日本語{にほんご}|*が わかりません', 'nihongo ga wakarimasen', 'no entiendo japonés', { not: ['を'] }],
    ['もう|少{すこ}し|ゆっくり|お願{ねが}いします', 'mō sukoshi yukkuri onegaishimasu', 'un poco más despacio, por favor'],
    ['財布{さいふ}|*を なくしました', 'saifu o nakushimashita', 'perdí la billetera'],
    ['病院{びょういん}|*は どこ|ですか', 'byōin wa doko desu ka', '¿dónde está el hospital?'],
    ['お腹{なか}|*が 痛{いた}い|です', 'onaka ga itai desu', 'me duele el estómago'],
    ['ここ|*に 書{か}いて|ください', 'koko ni kaite kudasai', 'escríbalo aquí, por favor', { role: 'destino', not: ['で'] }],
    ['救急車{きゅうきゅうしゃ}|*を 呼{よ}んで|ください', 'kyūkyūsha o yonde kudasai', 'llame a una ambulancia, por favor'],
  ],
  L30: [
    ['すみません、|この|電車{でんしゃ}|*は 京都{きょうと}|に 行{い}きますか', 'sumimasen kono densha wa Kyōto ni ikimasu ka', 'disculpe, ¿este tren va a Kioto?'],
    ['切符{きっぷ}|*を 二枚{にまい}|ください', 'kippu o nimai kudasai', 'dos boletos, por favor'],
    ['駅{えき}|から ホテル|*まで 歩{ある}きます', 'eki kara hoteru made arukimasu', 'camino desde la estación hasta el hotel', { not: ['に'] }],
    ['写真{しゃしん}|*を 撮{と}って|も|いい|ですか', 'shashin o totte mo ii desu ka', '¿puedo tomar una foto?'],
    ['また 日本{にほん}|*に 来{き}たい|です', 'mata nihon ni kitai desu', 'quiero volver a Japón', { role: 'destino' }],
    ['日本{にほん}|*は 楽{たの}しい|です', 'nihon wa tanoshii desu', 'Japón es divertido'],
  ],
};

/** Frases de content.ts que también se pueden armar o completar: misma notación, sin repetir datos. */
export const MAIN_PARTS: { dsl: string; role?: string; not?: string[] }[] = [
  { dsl: 'わたし|*は アンディ|です' }, { dsl: 'コスタリカ|*から 来{き}ました' }, { dsl: 'よろしく|お願{ねが}いします' },
  { dsl: '水{みず}|*を 飲{の}みます' }, { dsl: '駅{えき}|*に 行{い}きます', role: 'destino' }, { dsl: 'うち|*で 食{た}べます', role: 'lugar' },
  { dsl: '日本語{にほんご}|*を 勉強{べんきょう}|します' }, { dsl: 'ねこ|*が 好{す}き|です' }, { dsl: '日本語{にほんご}|*が 好{す}き|です' },
  { dsl: '駅{えき}|*は どこ|ですか' }, { dsl: '何番線{なんばんせん}|ですか' }, { dsl: 'この|電車{でんしゃ}|*は 東京{とうきょう}|*に 行{い}きますか', role: 'destino' },
  { dsl: 'これ|*を ください' }, { dsl: 'お水{みず}|*を ください' }, { dsl: 'おすすめ|*は 何{なん}|ですか' }, { dsl: 'お会計{かいけい}|*を お願{ねが}いします' },
  { dsl: 'カード|は 使{つか}えますか' }, { dsl: '袋{ふくろ}|*を ください' }, { dsl: 'チェックイン|*を お願{ねが}いします' },
  { dsl: '荷物{にもつ}|*を 預{あず}けたい|です', not: ['が'] }, { dsl: '部屋{へや}|*は どこ|ですか' }, { dsl: 'もう|一度{いちど}|お願{ねが}いします' },
  { dsl: 'ゆっくり|話{はな}して|ください' }, { dsl: '英語{えいご}|*が 話{はな}せますか', not: ['を'] },
];

/** Por qué va esa partícula. Clave: partícula o partícula:función. */
export const PARTICLE_NOTE: Record<string, string> = {
  'は': 'は (wa) presenta el tema: de qué estás hablando.',
  'が': 'が marca lo que gusta, lo que se entiende, lo que hay o lo que duele.',
  'を': 'を (o) marca lo que recibe la acción: lo que comés, comprás o pedís.',
  'の': 'の une dos sustantivos: わたしの本{ほん} es «mi libro».',
  'と': 'と une personas o cosas: «con» o «y».',
  'も': 'も significa «también» y toma el lugar de は.',
  'から': 'から marca el punto de partida: «desde».',
  'まで': 'まで marca el límite: «hasta».',
  'に:hora': 'に marca la hora exacta en que pasa algo.',
  'に:destino': 'に marca hacia dónde va el movimiento.',
  'に:existe': 'に marca dónde está algo, con あります.',
  'に:subir': 'El verbo 乗{の}ります (subirse) lleva に con el vehículo.',
  'で:lugar': 'で marca el lugar donde ocurre la acción.',
  'で:medio': 'で marca el medio: en qué viajás, con qué pagás o a nombre de quién.',
};

/** Formas de kana fáciles de confundir: en Reto son los primeros distractores. */
export const LOOKALIKES: string[] = [
  'あお', 'いり', 'うつら', 'えん', 'きさち', 'くへ', 'けはほ', 'こに', 'しつも', 'すむ', 'せや', 'たなに', 'てそと', 'ぬめね', 'ねれわ', 'のめ', 'ひふ', 'まもほ', 'みな', 'ゆやよ', 'らろる', 'るろ', 'をちと',
  'がか', 'ばぱほ', 'びぴ', 'ぶぷ', 'べぺ', 'ぼぽほ', 'ぎざき', 'じど',
  'アマム', 'イトノ', 'ウワフラ', 'エコユ', 'オホネ', 'カヤセ', 'キサモ', 'クケタワ', 'シツンソ', 'スヌフ', 'チテラ', 'ナメノ', 'ニミコ', 'ハヘル', 'ヒセ', 'マム', 'メナノ', 'ヨヲコ', 'リソイ', 'ルレロ', 'ロコヨ', 'ヌメス', 'ヲフワ',
  'バパハ', 'ビピヒ', 'ブプフ', 'ベペヘ', 'ボポホ', 'ガカ', 'グゲク', 'ジヅシ', 'ズヌ', 'ダグ',
];
