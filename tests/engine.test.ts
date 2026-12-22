// Pruebas de regresión del motor y del currículo: npm test
import test from 'node:test';
import assert from 'node:assert/strict';
import { content as C } from '../lib/content.ts';
import * as E from '../lib/engine.ts';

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
  assert.deepEqual(E.finishLesson(s, 'L01', 7, 10, T), { passed: false, ratio: 0.7, xp: 0 });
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
    assert.ok(s.total >= l.items.length, l.id);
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
