// Pruebas de regresión del motor y del currículo: npm test
import test from 'node:test';
import assert from 'node:assert/strict';
import { content as C } from '../lib/content.ts';
import * as E from '../lib/engine.ts';
import { matchSpeech, scoreKeys, toKana, HEARD } from '../lib/keyboard.ts';
import { createCheer, follow, plan, target } from '../lib/cheer.ts';
import { PARTICLE_NOTE } from '../lib/extra.ts';
import { EPISODES, span } from '../lib/episodes.ts';
import { _test } from '../lib/toon.ts';

const idx = E.indexContent(C);
const T = '2026-12-20';
const rng = E.seededRng(1);

test('currículo: 4 unidades, 30 lecciones (7/7/8/8), ids estables', () => {
  assert.equal(C.lessons.length, 30);
  assert.deepEqual([1, 2, 3, 4].map((u) => C.lessons.filter((l) => l.u === u).length), [7, 7, 8, 8]);
  assert.equal(C.lessons[0].id, 'L01'); assert.equal(C.lessons[29].id, 'L30');
  C.lessons.forEach((l) => { assert.ok(l.can && l.n && l.items.length, l.id); l.items.forEach((it) => assert.ok(it.ro && it.kana, l.id + ' ' + it.jp)); });
  assert.ok(idx.items['k:シ'] && idx.items['k:ツ'] && idx.items['v:えきはどこですか']);
});

test('contenido: escenas válidas, una opción correcta por decisión, pares resolubles', () => {
  for (const l of C.lessons) {
    if (l.scene) assert.ok(C.scenes[l.scene], l.id + ' escena');
    (l.pairs || []).forEach((g) => g.forEach((k) => assert.ok(idx.lookup[k], l.id + ' par ' + k)));
  }
  for (const [k, s] of Object.entries(C.scenes)) s.turns.forEach((t, i) => {
    if (t.who !== 'staff') assert.equal(t.opts.filter((o) => o.ok).length, 1, k + ' ' + i);
    if (t.who !== 'staff') t.opts.forEach((o) => assert.ok(o.fb, k + ' fb ' + i));
  });
  // furigana bien formado
  for (const l of C.lessons) l.items.forEach((it) => assert.ok(!/\{[^}]*$|^[^{]*\}/.test(it.jp), it.jp));
});

test('rōmaji: variantes equivalentes aceptadas', () => {
  const tokyo = idx.items['v:このでんしゃはとうきょうにいきますか'];
  for (const a of ['kono densha wa Tōkyō ni ikimasu ka', 'kono densha wa toukyou ni ikimasu ka', 'Kono densha wa Tookyoo ni ikimasu ka?', 'kono densha wa tôkyô ni ikimasu ka', 'このでんしゃはとうきょうにいきますか'])
    assert.equal(E.checkTyped(tokyo, a).ok, true, a);
  assert.equal(E.checkTyped(idx.items['v:コーヒー'], 'ko-hi-').ok, true);
  assert.equal(E.checkTyped(idx.items['v:コーヒー'], 'koohii').ok, true);
  assert.equal(E.checkTyped(idx.items['v:コーヒー'], 'コーヒー').ok, true);
  assert.equal(E.checkTyped(idx.items['v:コーヒー'], 'こーひー').ok, true);
  assert.equal(E.checkTyped(idx.items['k:を'], 'wo').ok, true);
  assert.equal(E.checkTyped(idx.items['k:し'], 'shi').ok, true);
  assert.equal(E.checkTyped(idx.items['v:よん'], 'shi').ok, true);
});

test('rōmaji: no convierte respuestas distintas en correctas', () => {
  assert.deepEqual(E.checkTyped(idx.items['v:ビール'], 'biru'), { ok: false, hint: 'long' });
  assert.equal(E.checkTyped(idx.items['v:ビル'], 'biiru').ok, false);
  assert.deepEqual(E.checkTyped(idx.items['v:チケット'], 'chiketo'), { ok: false, hint: 'sokuon' });
  assert.equal(E.checkTyped(idx.items['k:し'], 'si').ok, false);
  assert.equal(E.checkTyped(idx.items['k:ふ'], 'hu').ok, false);
  assert.equal(E.checkTyped(idx.items['k:つ'], 'tu').ok, false);
  assert.deepEqual(E.checkTyped(idx.items['v:こんにちは'], 'konnichiha'), { ok: false, hint: 'particle' });
  assert.equal(E.checkTyped(idx.items['k:し'], '').ok, false);
  assert.equal(E.checkTyped(idx.items['v:おばあさん'], 'obasan').ok, false);
});

test('repaso: acierto sube de caja y programa; fallo vuelve a hoy y a Errores', () => {
  let r = E.srsUpdate(null, true, T);
  assert.equal(r.box, 1); assert.equal(r.due, '2026-12-21'); assert.equal(r.lapsed, false);
  r = E.srsUpdate(r, true, T); // mismo día, no vencido: no salta de caja
  assert.equal(r.box, 1); assert.equal(r.due, '2026-12-21');
  r = E.srsUpdate(r, true, '2026-12-21'); assert.equal(r.box, 2); assert.equal(r.due, '2026-12-24');
  r = E.srsUpdate(r, false, '2026-12-24'); assert.equal(r.box, 0); assert.equal(r.due, '2026-12-24'); assert.equal(r.lapsed, true);
  r = E.srsUpdate(r, true, '2026-12-24'); assert.equal(r.box, 1); assert.equal(r.lapsed, false); assert.equal(r.due, '2026-12-25');
  const h = E.srsUpdate({ box: 2, due: T }, true, T, true); assert.equal(h.box, 2); assert.equal(h.due, '2026-12-21');
});

test('fechas: cambio de mes/año y racha', () => {
  assert.equal(E.addDays('2026-12-31', 1), '2027-01-01');
  assert.equal(E.addDays('2027-03-01', -1), '2027-02-28');
  assert.equal(E.streak(['2026-12-18', '2026-12-19', '2026-12-20'], T), 3);
  assert.equal(E.streak(['2026-12-18', '2026-12-19'], T), 2);
  assert.equal(E.streak(['2026-12-17'], T), 0);
});

test('XP: 20 en la primera aprobación, sin duplicar al repetir; 80 % para aprobar', () => {
  const s = E.emptyState();
  assert.deepEqual(E.finishLesson(s, 'L01', 7, 10, T), { passed: false, ratio: 0.7, xp: 0, newStamp: false });
  assert.equal(E.finishLesson(s, 'L01', 8, 10, T).xp, 20);
  assert.equal(E.finishLesson(s, 'L01', 10, 10, T).xp, 0);
  assert.equal(s.xp, 20); assert.equal(s.lessons.L01.passed, true); assert.equal(s.lessons.L01.attempts, 3); assert.equal(s.lessons.L01.best, 1);
  assert.deepEqual(s.days, [T]);
  assert.equal(E.nextLesson(s, idx)!.id, 'L02');
});

test('migración de la alfa: done, xp, days y missed', () => {
  const alpha = { done: { 0: true, 1: true, 22: true }, xp: 60, days: ['2026-12-01', '2026-12-02', 'malo'], missed: ['シ', 'えきはどこですか', 'よやくがあります', '二', 'zzz'] };
  const r = E.parseImport(JSON.stringify(alpha), idx, T);
  assert.equal(r.from, 'alpha');
  assert.deepEqual(Object.keys(r.state.lessons).sort(), ['L01', 'L02', 'L23']);
  assert.equal(r.state.xp, 60);
  assert.deepEqual(r.state.days, ['2026-12-01', '2026-12-02']);
  assert.ok(r.state.items['k:シ'].lapsed && r.state.items['v:えきはどこですか'].lapsed && r.state.items['v:よやくしています'] && r.state.items['v:に']);
  assert.deepEqual(r.unknown, ['zzz']);
  assert.deepEqual(E.errorIds(r.state).length, 4);
  // vuelve a validar como estado propio
  assert.deepEqual(E.validateState(JSON.parse(JSON.stringify(r.state))).lessons, r.state.lessons);
});

test('importación inválida lanza error con mensaje y no devuelve estado', () => {
  for (const bad of ['no json', '[]', '{}', JSON.stringify({ schema: 2, xp: -1, days: [], lessons: {}, items: {} }), JSON.stringify({ schema: 9 })])
    assert.throws(() => E.parseImport(bad, idx, T), (e: unknown) => typeof (e as { userMessage?: unknown }).userMessage === 'string');
});

test('exportar → importar conserva el progreso', () => {
  const s = E.emptyState(); E.finishLesson(s, 'L03', 10, 10, T); s.items['k:ち'] = E.srsUpdate(null, false, T); s.prefs.romaji = 'oculto';
  const back = E.parseImport(JSON.stringify(s), idx, T).state;
  assert.equal(back.xp, 20); assert.equal(back.lessons.L03.passed, true); assert.equal(back.items['k:ち'].lapsed, true); assert.equal(back.prefs.romaji, 'oculto');
});

test('sesiones: sin distractores duplicados ni ambiguos', () => {
  for (const l of C.lessons) for (let k = 0; k < 5; k++) {
    const s = E.lessonSession(l, idx, rng);
    assert.ok(s.total >= 8, l.id);
    s.steps.filter((q) => q.kind === 'mc').forEach((q) => {
      assert.equal(new Set(q.opts).size, q.opts.length, l.id + ' dup ' + q.opts);
      assert.ok(q.opts.includes(q.ans), l.id + ' falta respuesta');
      assert.ok(q.opts.length >= 2, l.id + ' pocas opciones ' + q.id);
      if (q.dir === 'reading' || q.dir === 'listen' || q.dir === 'toJp') {
        const it = idx.items[q.id];
        const others = q.opts.filter((o) => o !== q.ans).map((o) => Object.values(idx.items).find((x) => (q.dir === 'reading' ? x.ro : q.dir === 'toJp' || q.listenKana ? x.jp : x.es) === o));
        others.forEach((x) => x && assert.notEqual(E.normRomaji(x.ro), E.normRomaji(it.ro), l.id + ' misma lectura ' + q.opts));
      }
    });
  }
});

test('repaso: pendientes primero, errores y práctica manual', () => {
  const s = E.emptyState();
  s.items['k:あ'] = { box: 1, due: '2026-12-19', seen: 1, right: 1, wrong: 0, lapsed: false, last: null };
  s.items['k:い'] = { box: 0, due: T, seen: 1, right: 0, wrong: 1, lapsed: true, last: null };
  s.items['k:う'] = { box: 2, due: '2026-12-25', seen: 2, right: 2, wrong: 0, lapsed: false, last: null };
  assert.deepEqual(E.dueIds(s, T), ['k:あ', 'k:い']);
  const r = E.reviewSession('errors', s, idx, T, rng);
  assert.equal(r.total, 1);
  E.answerStep(s, r, idx, false, T); assert.equal(r.steps.length, 2); assert.equal(r.steps[1].retry, true);
  r.i = 1; E.answerStep(s, r, idx, true, T); assert.equal(s.items['k:い'].lapsed, true, 'reintento inmediato no borra el error');
  const r2 = E.reviewSession('errors', s, idx, T, rng); E.answerStep(s, r2, idx, true, T);
  assert.equal(s.items['k:い'].lapsed, false); assert.equal(s.items['k:い'].due, '2026-12-21');
  assert.equal(E.reviewSession('kata', s, idx, T, rng).total, 0, 'sin katakana aprendido');
  assert.ok(E.reviewSession('hira', s, idx, T, rng).total >= 3);
});

test('meta diaria y logros', () => {
  const s = E.emptyState();
  const r = E.reviewSession('hira', s, idx, T, rng);
  assert.equal(r.total, 0);
  const ls = E.lessonSession(C.lessons[0], idx, rng);
  E.answerStep(s, ls, idx, true, T); E.answerStep(s, ls, idx, true, T);
  assert.equal(s.activity[T], 2);
  s.activity['2026-01-01'] = 5; E.countActivity(s, T); assert.equal(s.activity['2026-01-01'], undefined);
  assert.deepEqual(E.earned(s, T), []);
  E.finishLesson(s, 'L01', 10, 10, T); assert.deepEqual(E.earned(s, T), ['first']);
  const back = E.validateState(JSON.parse(JSON.stringify(s)));
  assert.equal(back.activity[T], 3); assert.equal(back.prefs.goal, 20);
  assert.equal(E.validateState(Object.assign({}, JSON.parse(JSON.stringify(s)), { activity: { malo: 3 } })).activity.malo, undefined);
});

// ───────── Niveles y ejercicios nuevos ─────────
const all = (f: (s: ReturnType<typeof E.lessonSession>, l: (typeof C.lessons)[number], lv: (typeof E.LEVELS)[number]) => void) => {
  for (const l of C.lessons) for (const lv of E.LEVELS) for (let k = 0; k < 8; k++) f(E.lessonSession(l, idx, rng, lv), l, lv);
};

test('material extra: sin ids repetidos, furigana y kana consistentes', () => {
  const seen = new Set<string>(C.lessons.flatMap((l) => idx.byLesson[l.id]));
  for (const l of C.lessons) for (const id of [...idx.extras[l.id].words, ...idx.extras[l.id].sentences]) {
    assert.ok(!seen.has(id), l.id + ' repetido ' + id); seen.add(id);
    const it = idx.items[id];
    assert.match(it.kana, /^[\u3040-\u30ff]+$/, id);
    assert.ok(it.ro && it.es, id);
  }
  C.mainParts.forEach((m) => assert.ok(idx.items['v:' + E.parseSentence(m.dsl).kana]?.parts, 'frase base ' + m.dsl));
  C.mainParts.forEach((m) => { const p = E.parseSentence(m.dsl); assert.equal(p.jp, idx.items['v:' + p.kana].jp); });
});

test('rōmaji y kana del material extra dicen lo mismo', () => {
  const base: Record<string, string> = {};
  Object.values(idx.items).filter((x) => x.kind === 'kana').forEach((x) => { base[E.toHira(x.kana)] = x.ro; });
  Object.assign(base, { 'じゃ': 'ja', 'ぎょ': 'gyo', 'ぎゅ': 'gyu', 'ひゃ': 'hya', 'びょ': 'byo', 'きゅ': 'kyu', 'ちぇ': 'che', 'じょ': 'jo', 'じゅ': 'ju', 'にゅ': 'nyu', 'ぢ': 'ji', 'づ': 'zu' });
  for (const l of C.lessons) for (const id of [...idx.extras[l.id].words, ...idx.extras[l.id].sentences]) {
    const it = idx.items[id];
    /* Letra por letra, con は/を/へ como partícula cuando la ficha es exactamente esa. */
    const chunks = it.parts ? it.parts.map((p) => (p.t === 'は' ? 'わ' : p.t === 'では' ? 'でわ' : p.t === 'を' ? 'お' : E.kanaOf(p.t))) : [it.kana];
    let out = '', dbl = false;
    for (const m of E.morae(E.toHira(chunks.join('')))) {
      if (m === 'っ') { dbl = true; continue; }
      if (m === 'ぃ') { out = out.slice(0, -1) + 'i'; continue; } // ディ
      if (m === 'ー') { out += out[out.length - 1]; continue; }
      const r = base[m]; assert.ok(r, id + ' sin lectura para ' + m);
      out += dbl ? (r.startsWith('ch') ? 't' : r[0]) + r : r; dbl = false;
    }
    assert.ok([...E.romajiVariants(it.ro)].includes(out), `${id}: ${it.ro} ≠ ${out}`);
  }
});

test('palabras de las lecciones de kana: solo usan kana ya vistos', () => {
  const known = new Set<string>();
  for (const l of C.lessons.slice(0, 13)) {
    if (l.mode === 'kana') l.items.forEach((x) => [...x.kana].forEach((c) => known.add(c)));
    idx.extras[l.id].words.forEach((id) => [...idx.items[id].kana].forEach((c) => assert.ok(known.has(c), `${l.id} ${id} usa ${c}`)));
  }
});

test('armar: las fichas contienen la respuesta; se acepta otro orden de bloques pero no cualquiera', () => {
  all((s, l) => s.steps.forEach((q) => {
    if (q.kind !== 'order') return;
    const it = idx.items[q.id], own = it.parts ? it.parts.map((p) => p.t) : E.morae(it.kana), left = q.tiles.slice();
    own.forEach((t) => { const i = left.indexOf(t); assert.ok(i >= 0, l.id + ' falta ' + t); left.splice(i, 1); });
    left.forEach((t) => assert.ok(!own.includes(t) && (q.word || !['は', 'が', 'を', 'に', 'で', 'も', 'の', 'と'].includes(t)), l.id + ' sobra ' + t));
  }));
  const p = E.parseSentence('レストラン|で 寿司{すし}|を 食{た}べます').parts;
  assert.equal(E.checkOrder(p, ['レストラン', 'で', '寿司{すし}', 'を', '食{た}べます']), 'exacto');
  assert.equal(E.checkOrder(p, ['寿司{すし}', 'を', 'レストラン', 'で', '食{た}べます']), 'orden');
  assert.equal(E.checkOrder(p, ['食{た}べます', 'レストラン', 'で', '寿司{すし}', 'を']), null);
  assert.equal(E.checkOrder(p, ['レストラン', 'を', '寿司{すし}', 'で', '食{た}べます']), null);
});

test('partículas: una sola respuesta, sin alternativas que también serían válidas', () => {
  all((s) => s.steps.forEach((q) => {
    if (q.kind !== 'gap') return;
    const it = idx.items[q.id], g = it.parts![q.gap];
    assert.equal(g.t, q.ans); assert.equal(q.opts.filter((o) => o === q.ans).length, 1); assert.ok(q.opts.length >= 3, q.id);
    (g.gap!.not || []).forEach((x) => assert.ok(!q.opts.includes(x)));
    if (['は', 'が', 'を'].includes(q.ans)) assert.ok(!q.opts.some((o) => o !== q.ans && (o === 'は' || o === 'も')));
    assert.ok(PARTICLE_NOTE[q.ans + (g.gap!.role ? ':' + g.gap!.role : '')], q.id + ' sin explicación');
  }));
});

test('niveles: todo elemento de la lección se practica y Reto exige más', () => {
  const typed: Record<string, number> = { tranquilo: 0, normal: 0, reto: 0 };
  all((s, l, lv) => {
    const seen = new Set(s.steps.flatMap((q) => (q.kind === 'pairs' ? q.ids : q.id ? [q.id] : [])));
    idx.byLesson[l.id].forEach((id) => assert.ok(seen.has(id), `${l.id} ${lv} sin ${id}`));
    typed[lv] += s.steps.filter((q) => q.kind === 'type').length;
    s.steps.forEach((q) => {
      if (q.kind === 'mc' && q.dir !== 'contrast') assert.ok(q.opts.length >= 3 && q.opts.length <= (lv === 'tranquilo' ? 3 : 4), l.id + q.id);
      if (q.kind === 'pairs') {
        assert.ok(q.ids.length >= 4 && new Set(q.ids).size === q.ids.length);
        const key = q.ids.map((id) => (q.by === 'reading' ? idx.items[id].ro : idx.items[id].es));
        assert.equal(new Set(key).size, key.length, 'pareja ambigua ' + key);
      }
    });
    const n = s.steps.filter((q) => q.kind !== 'line' && q.kind !== 'scene').length;
    assert.ok(n >= 8 && n <= 32, `${l.id} ${lv}: ${n} pasos`);
  });
  assert.ok(typed.tranquilo < typed.normal && typed.normal < typed.reto, JSON.stringify(typed));
  // En Reto, los distractores de ぬ salen primero de los parecidos
  const q = E.makeQ(idx.items['k:ぬ'], 'reading', idx, rng, ['L05'], 'reto');
  assert.ok(q.kind === 'mc' && q.opts.includes('me') && q.opts.includes('ne'), JSON.stringify(q));
});

test('sellos: guardan el nivel más alto; Reto da 10 XP una sola vez; lo anterior equivale a Normal', () => {
  const s = E.emptyState();
  assert.equal(E.finishLesson(s, 'L01', 9, 10, T, 'tranquilo').xp, 20); assert.equal(s.lessons.L01.top, 1);
  assert.equal(E.finishLesson(s, 'L01', 9, 10, T, 'reto').xp, 10); assert.equal(s.lessons.L01.top, 3);
  const again = E.finishLesson(s, 'L01', 9, 10, T, 'reto'); assert.equal(again.xp, 0); assert.equal(again.newStamp, false);
  E.finishLesson(s, 'L01', 9, 10, T, 'normal'); assert.equal(s.lessons.L01.top, 3);
  const old = JSON.parse(JSON.stringify(s)); delete old.lessons.L01.top; delete old.prefs.level; delete old.prefs.motion;
  const back = E.validateState(old); assert.equal(back.lessons.L01.top, 2); assert.equal(back.prefs.level, 'normal'); assert.equal(back.prefs.motion, 'completo');
});

test('parejas y serie de aciertos: cada elemento va al repaso por separado', () => {
  const s = E.emptyState(), ids = ['v:あお', 'v:いえ', 'v:うえ', 'v:あい'];
  const sess = { type: 'lesson' as const, lesson: 'L01', steps: [E.pairsQ(ids, 'meaning', rng)], i: 0, right: 0, total: 1, missed: [] as string[], retry: false };
  E.answerStep(s, sess, idx, true, T, false, ['v:いえ']);
  assert.equal(s.items['v:いえ'].lapsed, true); assert.equal(s.items['v:あお'].box, 1); assert.deepEqual(sess.missed, ['v:いえ']);
  assert.equal(sess.steps.length, 1, 'las parejas no se repiten al final');
  assert.equal((sess as { bestCombo?: number }).bestCombo, 1);
});

test('dictado: acepta rōmaji, kana y kanji', () => {
  const it = idx.items['v:えいごのめにゅーはありますか'] || idx.items['v:えいごのメニューはありますか'];
  for (const a of ['eigo no menyuu wa arimasu ka', 'えいごのメニューはありますか', '英語のメニューはありますか']) assert.equal(E.checkTyped(it, a).ok, true, a);
  assert.equal(E.checkTyped(idx.items['v:パンをたべます'], 'pan wo tabemasu').ok, true);
  assert.equal(E.checkTyped(it, '日本語のメニューはありますか').ok, false);
});

test('Mugi festeja a las 3, 5 y 10 seguidas, y luego cada cinco', () => {
  assert.deepEqual(Array.from({ length: 21 }, (_, n) => E.cheerFor(n)), [0, 0, 0, 1, 0, 2, 0, 0, 0, 0, 3, 0, 0, 0, 0, 3, 0, 0, 0, 0, 3]);
});

test('la coreografía de Mugi aterriza, no da tirones y siempre termina asomado', () => {
  for (const tier of [1, 2, 3] as const) {
    const P = plan(tier), step = createCheer(tier), again = createCheer(tier);
    assert.ok(Math.abs(target(P.land, tier).y) < 1, 'cae de pie');
    let prev = step(0);
    for (let t = 1 / 60; t < P.hide + 8; t += 1 / 60) {
      const p = step(t);
      for (const [k, v] of Object.entries(p)) assert.ok(Number.isFinite(v), `${k} en ${t}`);
      assert.ok(Math.abs(p.y - prev.y) < 130, `salto de posición en ${t.toFixed(2)} (nivel ${tier})`);
      assert.ok(Math.abs(p.armL - prev.armL) < 25 && Math.abs(p.headR - prev.headR) < 0.07 && Math.abs(p.lean - prev.lean) < 0.06 && Math.abs(p.x - prev.x) < 20 && Math.abs(p.squash - prev.squash) < 0.16, `tirón en ${t.toFixed(2)} (nivel ${tier})`);
      prev = p;
    }
    assert.ok(prev.grip === 1 && prev.y < -600 && prev.joy === 0);
    assert.deepEqual(again(P.hide + 1), createCheer(tier)(P.hide + 1));
  }
});

test('teclado: rōmaji a hiragana como en un teclado japonés', () => {
  const t: Record<string, string> = { konnichiwa: 'こんにちわ', konnnichiha: 'こんにちは', kitte: 'きって', matcha: 'まっちゃ', "kin'enn": 'きんえん', 'ro-ma': 'ろーま', kyou: 'きょう', nn: 'ん', えき: 'えき' };
  for (const [a, b] of Object.entries(t)) assert.equal(toKana(a), b);
});

test('teclado: lo correcto llega a 90 y un error en una respuesta corta no', () => {
  for (const it of Object.values(idx.items).filter(E.keyable)) {
    assert.equal(scoreKeys(it, it.kana, idx).precision, 100, it.jp);
    assert.equal(scoreKeys(it, E.plain(it.jp), idx).precision, 100, it.jp + ' con kanji');
    assert.equal(scoreKeys(it, '', idx).precision, 0);
    if (it.kana.length < 10) assert.ok(scoreKeys(it, it.kana.slice(0, -1) + 'ぬ', idx).precision < 90 || it.kana.endsWith('ぬ'), it.jp);
  }
  const nihon = Object.values(idx.items).find((x) => x.kana.endsWith('ん') && E.keyable(x) && x.kana.length < 6)!;
  assert.equal(scoreKeys(nihon, nihon.ro, idx).precision, 100, nihon.ro);
  const s = idx.items['v:みずをのみます'];
  assert.equal(scoreKeys(s, 'mizuwonomimasu', idx).precision, 100);
  assert.equal(scoreKeys(s, 'mizuonomimasu', idx).particle, true);
});

test('voz: entiende kanji, katakana y alternativas, y distingue frases', () => {
  const it = idx.items['v:えきはどこですか'];
  for (const h of ['駅はどこですか', 'えきはどこですか', '駅はどこですか？']) assert.ok(matchSpeech(it, [h], idx).score > 0.95, h);
  assert.ok(matchSpeech(it, ['ええと', '駅はどこですか'], idx).score > 0.95);
  assert.ok(matchSpeech(it, ['水をください'], idx).score < HEARD);
});

test('producir: cada lección suma teclado, y trazo si enseña hiragana; hablar solo si se puede y sin costo al saltar', () => {
  const mute = new Set<string>();
  for (const l of C.lessons) for (const lv of E.LEVELS) {
    const quiet = E.lessonSession(l, idx, rng, lv), loud = E.lessonSession(l, idx, rng, lv, true);
    assert.ok(quiet.steps.some((q) => q.kind === 'keys'), l.id);
    assert.ok(!quiet.steps.some((q) => q.kind === 'speak'));
    if (!loud.steps.some((q) => q.kind === 'speak')) { mute.add(l.id); continue; }
    if (idx.byLesson[l.id].some((id) => E.traceable(idx.items[id]))) assert.ok(quiet.steps.some((q) => q.kind === 'trace'), l.id + ' sin trazo');
    loud.i = loud.steps.findIndex((q) => q.kind === 'speak');
    const n = loud.total, len = loud.steps.length; E.skipStep(loud);
    assert.equal(loud.total, n - 1); assert.equal(loud.steps.length, len - 1); assert.equal(loud.right, 0);
  }
  /* Solo las lecciones de letras sueltas se quedan sin hablar. */
  for (const id of mute) assert.equal(C.lessons.find((l) => l.id === id)!.mode, 'kana', id);
  const s = E.emptyState(), sess = E.lessonSession(C.lessons[0], idx, rng);
  sess.i = sess.steps.findIndex((q) => q.kind === 'trace');
  const len = sess.steps.length, id = sess.steps[sess.i].id!;
  E.answerStep(s, sess, idx, false, T);
  assert.equal(sess.steps.length, len, 'pendiente no se repite'); assert.equal(s.items[id].lapsed, true);
});

test('caricaturas: tiempos, preguntas y XP una sola vez', () => {
  for (const ep of EPISODES) {
    ep.lines.forEach((l, i) => {
      assert.ok(l.end > l.at && l.end < ep.duration, ep.id + ' ' + l.id);
      if (i) assert.ok(l.at > ep.lines[i - 1].end, 'las frases no se pisan: ' + l.id);
      l.sounds.forEach(([at, c, v]) => assert.ok(at + c + v <= l.end - l.at + 0.05, 'sonido dentro de la frase ' + l.id));
    });
    ep.questions.forEach((q) => {
      assert.equal(q.opts.filter((o) => o.ok).length, 1, q.prompt);
      const [a, b] = span(ep, q.from, q.to); assert.ok(a < b);
      const jp = /[\u3040-\u30ff\u4e00-\u9fff]/; q.opts.forEach((o) => { assert.ok(o.fb); assert.equal(jp.test(o.t), !!q.jp); });
    });
  }
  const s = E.emptyState();
  assert.equal(E.finishEpisode(s, 'e1', 3, 5, T), 0);
  assert.equal(E.finishEpisode(s, 'e1', 4, 5, T), E.XP_EPISODE);
  assert.equal(E.finishEpisode(s, 'e1', 5, 5, T), 0);
  assert.equal(s.xp, E.XP_EPISODE); assert.deepEqual(s.days, [T]);
  const back = E.validateState(JSON.parse(JSON.stringify(s)));
  assert.deepEqual(back.episodes, { e1: { best: 5, last: T } });
  assert.equal(E.validateState(JSON.parse(JSON.stringify(E.emptyState()))).episodes, undefined);
});

test('caricatura: Mugi y Sumi se mueven sin saltos y hablan solo en su turno', () => {
  const { mugiGoal, sumiGoal, mouthAt, MUGI, SUMI } = _test, ep = EPISODES[0];
  for (const goal of [mugiGoal, sumiGoal]) {
    const step = follow(goal); let prev = step(0);
    for (let t = 1 / 60; t < ep.duration; t += 1 / 60) {
      const p = step(t);
      for (const [k, v] of Object.entries(p)) assert.ok(Number.isFinite(v), k + ' en ' + t);
      assert.ok(Math.abs(p.y - prev.y) < 60 && Math.abs(p.armR - prev.armR) < 25 && Math.abs(p.armL - prev.armL) < 25, 'salto brusco en ' + t.toFixed(2));
      prev = p;
    }
  }
  for (const l of ep.lines) {
    const mine = l.who === 'mugi' ? MUGI : SUMI, other = l.who === 'mugi' ? SUMI : MUGI;
    let top = 0; for (let t = l.at; t < l.end; t += 0.02) { top = Math.max(top, mouthAt(t, mine)[0]); assert.ok(mouthAt(t, other)[0] < 0.1, l.id); }
    assert.ok(top > 0.6, 'abre la boca en ' + l.id);
  }
});
