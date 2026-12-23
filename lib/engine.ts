/* Mugi Aprende Japonés: motor sin interfaz.
 * Respuestas, repaso espaciado, progreso, migración (alfa y β de Nioli), validación de
 * importaciones y generación de sesiones. Funciones puras salvo rng; se prueban con
 * `npm test` (tests/engine.test.ts). */
import { LOOKALIKES } from './extra.ts';
import { strokesOf } from './kanaStrokes.ts';
import type {
  Content, Dir, Index, Item, Lesson, LessonRecord, Level, Part, Prefs, RawItem, ReviewMode, Rng, Session, SrsRecord, State, Step,
} from './types.ts';

export const SCHEMA = 3;
/** Esquemas anteriores que se pueden leer sin pérdida: 2 = Nioli no Nihongo β 0.2–0.4. */
const READABLE_SCHEMAS = [2, 3];
export const XP_PER_LESSON = 20;
/** Extra por aprobar una lección en Reto por primera vez. */
export const XP_RETO = 10;
/** La primera vez que se entiende una caricatura (80 % o más). */
export const XP_EPISODE = 10;
export const PASS = 0.8;
export const LEVELS: Level[] = ['tranquilo', 'normal', 'reto'];
/** Intervalos en días por caja (0 = hoy). Ver docs/DECISIONES.md, repaso espaciado. */
export const INTERVALS = [0, 1, 3, 7, 14, 30, 60];
const MAX_BOX = INTERVALS.length - 1;

// ───────── Texto japonés ─────────
export const plain = (jp: string) => String(jp).replace(/\{[^}]*\}/g, '');
export const toHira = (s: string) => String(s).replace(/[\u30a1-\u30f6]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60));
export const hasKanji = (jp: string) => /\{/.test(jp);

// ───────── Fechas locales (YYYY-MM-DD, nunca UTC) ─────────
const pad = (n: number) => String(n).padStart(2, '0');
export function dayStr(d: Date = new Date()): string {
  return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
}
/** Mediodía local: evita saltos por cambio de horario al sumar días. */
export function parseDay(s: string): Date {
  const [y, m, d] = s.split('-').map(Number);
  return new Date(y, m - 1, d, 12);
}
export function addDays(s: string, n: number): string {
  const d = parseDay(s);
  d.setDate(d.getDate() + n);
  return dayStr(d);
}
export function diffDays(a: string, b: string): number {
  return Math.round((parseDay(b).getTime() - parseDay(a).getTime()) / 864e5);
}
export const isDay = (s: unknown): s is string => typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s) && dayStr(parseDay(s)) === s;

// ───────── Rōmaji ─────────
const MACRON: Record<string, string> = { 'â': 'ā', 'î': 'ī', 'û': 'ū', 'ê': 'ē', 'ô': 'ō' };
const LONG: Record<string, string[]> = { 'ā': ['ā', 'aa'], 'ī': ['ī', 'ii'], 'ū': ['ū', 'uu'], 'ē': ['ē', 'ee', 'ei'], 'ō': ['ō', 'oo', 'ou'] };
const SHORT: Record<string, string> = { 'ā': 'a', 'ī': 'i', 'ū': 'u', 'ē': 'e', 'ō': 'o' };
const LONG_OF: Record<string, string> = { a: 'ā', i: 'ī', u: 'ū', e: 'ē', o: 'ō' };

/** Normaliza lo escrito: minúsculas, circunflejo → macrón, guion tras vocal → vocal larga,
 * sin espacios ni puntuación. No cambia letras: "o" nunca se vuelve "ō". */
export function normRomaji(s: string): string {
  let t = String(s).normalize('NFC').toLowerCase().trim();
  t = t.replace(/[âîûêô]/g, (c) => MACRON[c]);
  t = t.replace(/([aiueo])[-ー‐−–]/g, (_m, vw: string) => LONG_OF[vw]);
  t = t.replace(/[\s'’.,!?¿¡、。？！・「」-]/g, '');
  return t;
}
export const normKana = (s: string) => toHira(String(s).normalize('NFC')).replace(/[\s、。？！?!.,・「」]/g, '');

/** Variantes aceptadas a partir del Hepburn canónico: macrón, vocal doble y ou/ei. */
export function romajiVariants(ro: string, alt?: string[]): Set<string> {
  const out = new Set<string>();
  for (const base of [ro].concat(alt || [])) {
    let acc = [''];
    for (const ch of normRomaji(base)) {
      const opts = LONG[ch] || [ch];
      const next: string[] = [];
      for (const a of acc) for (const x of opts) next.push(a + x);
      acc = next.slice(0, 64);
    }
    acc.forEach((x) => out.add(x));
  }
  return out;
}

export type TypedHint = 'empty' | 'kana' | 'long' | 'sokuon' | 'particle' | null;
/** Revisa una respuesta escrita: rōmaji equivalente o lectura en kana.
 * hint explica un casi acierto sin aceptarlo. */
export function checkTyped(item: Pick<Item, 'kana' | 'ro' | 'alt'> & { jp?: string }, input: string): { ok: boolean; hint: TypedHint } {
  const raw = String(input || '').trim();
  if (!raw) return { ok: false, hint: 'empty' };
  if (/[\u3040-\u30ff\u4e00-\u9fff]/.test(raw)) {
    const ok = normKana(raw) === normKana(item.kana) || (!!item.jp && normKana(raw) === normKana(plain(item.jp)));
    return { ok, hint: ok ? null : 'kana' };
  }
  const n = normRomaji(raw);
  if (romajiVariants(item.ro, item.alt).has(n)) return { ok: true, hint: null };
  const canon = normRomaji(item.ro);
  const shortCanon = canon.replace(/[āīūēō]/g, (c) => SHORT[c]);
  if (shortCanon !== canon && n === shortCanon) return { ok: false, hint: 'long' };
  const single = canon.replace(/([kstpc])\1/g, '$1').replace(/tch/g, 'ch');
  if (single !== canon && n === single) return { ok: false, hint: 'sokuon' };
  if (/wa/.test(canon) && n === canon.replace(/wa/g, 'ha')) return { ok: false, hint: 'particle' };
  return { ok: false, hint: null };
}

// ───────── Oraciones en fichas ─────────
/** Lectura en kana de un texto con furigana: 駅{えき}に → えきに (sin puntuación). */
export const kanaOf = (jp: string) => String(jp).replace(/[^\u3040-\u30ff\s、。？|*]+\{([^}]+)\}/g, '$1').replace(/[\s、。？|*]/g, '');
/** Notación de lib/extra.ts: espacio = bloque, | = ficha, * = partícula que se puede preguntar. */
export function parseSentence(dsl: string, opts?: { role?: string; not?: string[] }): { jp: string; kana: string; parts: Part[] } {
  const parts: Part[] = [];
  dsl.split(' ').forEach((block, b) => block.split('|').forEach((t) => {
    if (t.startsWith('*')) {
      const p = t.slice(1);
      /* La función (role) solo aplica a に y で, que tienen varias; las demás se explican solas. */
      parts.push({ t: p, b, gap: { role: p === 'に' || p === 'で' ? opts?.role : undefined, not: opts?.not } });
    } else parts.push({ t, b });
  }));
  const jp = parts.map((p) => p.t).join('');
  return { jp, kana: kanaOf(jp), parts };
}
const perms = (a: string[]): string[][] => (a.length <= 1 ? [a] : a.flatMap((x, i) => perms([...a.slice(0, i), ...a.slice(i + 1)]).map((q) => [x, ...q])));
/** Todos los órdenes de bloques gramaticales de una oración, con furigana; el predicado siempre al final. */
export function checkBlocks(parts: Part[]): string[] {
  const blocks: string[] = [];
  parts.forEach((p) => { blocks[p.b] = (blocks[p.b] || '') + p.t; });
  return perms(blocks.slice(0, -1)).map((q) => q.join('') + blocks[blocks.length - 1]);
}
/** Revisa una oración armada. 'orden' = otro orden de bloques también gramatical (el predicado sigue al final). */
export function checkOrder(parts: Part[], placed: string[]): 'exacto' | 'orden' | null {
  const txt = placed.map(plain).join('');
  const i = checkBlocks(parts).findIndex((q) => plain(q) === txt);
  return i === 0 ? 'exacto' : i > 0 ? 'orden' : null;
}
/** Una palabra en kana separada en sílabas: きょう → きょ・う. */
export const morae = (kana: string): string[] => kana.match(/.[ゃゅょャュョぇェ]?/gu) || [];
/** Texto para la voz: con kanji si es una oración (mejor entonación y partículas); si no, kana. */
export const spoken = (it: Pick<Item, 'jp' | 'kana' | 'parts'>) => (it.parts ? plain(it.jp) : it.kana);

// ───────── Contenido indexado ─────────
export function indexContent(content: Content): Index {
  const items: Record<string, Item> = {}, byLesson: Record<string, string[]> = {}, lookup: Record<string, string> = {}, extras: Index['extras'] = {};
  const add = (it: RawItem & { parts?: Part[]; extra?: boolean }, l: Lesson, kind: Item['kind']) => {
    const id = (kind === 'kana' ? 'k:' : 'v:') + it.kana;
    if (!items[id]) {
      items[id] = { ...it, id, kind, lesson: l.id, unit: l.u, script: kind === 'kana' ? (/[\u30a0-\u30ff]/.test(it.kana) ? 'kata' : 'hira') : 'word' };
    }
    [it.kana, plain(it.jp)].concat(it.legacy || []).forEach((k) => { if (!lookup[k]) lookup[k] = id; });
    return id;
  };
  content.lessons.forEach((l) => { byLesson[l.id] = l.items.map((it) => add(it, l, l.mode)); });
  content.mainParts.forEach((m) => {
    const p = parseSentence(m.dsl, m), it = items['v:' + p.kana];
    if (it) it.parts = p.parts;
  });
  content.lessons.forEach((l) => {
    extras[l.id] = {
      words: (content.words[l.id] || []).map(([jp, ro, es, alt]) => add({ jp, kana: kanaOf(jp), ro, es, alt, extra: true }, l, 'vocab')),
      sentences: (content.sentences[l.id] || []).map(([dsl, ro, es, o]) => {
        const alt = [ro, ...(o?.alt || [])].flatMap((x) => (/ o /.test(x) ? [x, x.replace(/ o /g, ' wo ')] : [x]));
        return add({ ...parseSentence(dsl, o), ro, es, alt, extra: true }, l, 'phrase');
      }),
    };
  });
  return { items, byLesson, extras, lookup, lessons: content.lessons, scenes: content.scenes, units: content.units };
}

// ───────── Estado ─────────
export const defaultPrefs = (): Prefs => ({ name: '', romaji: 'visible', furigana: true, rate: 0.85, goal: 20, guide: true, level: 'normal', motion: 'completo', mic: 'preguntar' });
export function emptyState(): State {
  return { schema: SCHEMA, xp: 0, days: [], lessons: {}, items: {}, prefs: defaultPrefs(), activity: {}, session: null, updatedAt: null };
}
export function touchDay(state: State, today: string): State {
  if (!state.days.includes(today)) state.days.push(today);
  state.days.sort();
  return state;
}
/** Días seguidos con práctica. Si hoy aún no practicaste, cuenta hasta ayer: la racha no se pierde a medianoche. */
export function streak(days: string[], today: string): number {
  const set = new Set(days);
  let d = set.has(today) ? today : addDays(today, -1), n = 0;
  while (set.has(d)) { n++; d = addDays(d, -1); }
  return n;
}

// ───────── Repaso espaciado (cajas de Leitner con fechas) ─────────
export function newRecord(today: string): SrsRecord {
  return { box: 0, due: today, seen: 0, right: 0, wrong: 0, lapsed: false, last: null };
}
/** correct: acierto al primer intento. hinted: acertó con pista (no sube de caja). */
export function srsUpdate(rec: Partial<SrsRecord> | null | undefined, correct: boolean, today: string, hinted?: boolean): SrsRecord {
  const r: SrsRecord = { ...newRecord(today), ...(rec || {}) };
  r.seen++;
  if (correct) {
    r.right++;
    const wasDue = r.box === 0 || r.due <= today;
    if (hinted) { r.box = Math.max(1, Math.min(r.box, MAX_BOX)); if (wasDue) r.due = addDays(today, 1); }
    else if (wasDue) { r.box = Math.min(MAX_BOX, r.box + 1); r.due = addDays(today, INTERVALS[r.box]); }
    r.lapsed = false;
  } else {
    r.wrong++; r.box = 0; r.due = today; r.lapsed = true;
  }
  r.last = today;
  return r;
}
export const dueIds = (state: State, today: string) => Object.keys(state.items).filter((id) => state.items[id].due <= today)
  .sort((a, b) => (state.items[a].due < state.items[b].due ? -1 : state.items[a].due > state.items[b].due ? 1 : state.items[a].box - state.items[b].box));
export const errorIds = (state: State) => Object.keys(state.items).filter((id) => state.items[id].lapsed);
export function learnedIds(state: State, idx: Index): string[] {
  const s = new Set(Object.keys(state.items).filter((id) => idx.items[id]));
  Object.keys(state.lessons).forEach((lid) => { if (state.lessons[lid].passed) (idx.byLesson[lid] || []).forEach((id) => s.add(id)); });
  return [...s];
}
/** Cuántos repasos vencen cada día desde hoy (los atrasados cuentan hoy). */
export function upcoming(state: State, today: string, days = 7): { d: string; c: number }[] {
  return [...Array(days)].map((_, i) => {
    const d = addDays(today, i);
    return { d, c: Object.values(state.items).filter((r) => (i === 0 ? r.due <= d : r.due === d)).length };
  });
}

// ───────── Lecciones y XP ─────────
export function finishLesson(state: State, lessonId: string, right: number, total: number, today: string, level: Level = 'normal') {
  const ratio = total ? right / total : 0, passed = ratio >= PASS;
  const prev: LessonRecord = state.lessons[lessonId] || { passed: false, best: 0, attempts: 0, top: 0, last: null };
  const rank = LEVELS.indexOf(level) + 1, newTop = passed && rank > (prev.top || 0);
  const rec: LessonRecord = { passed: prev.passed || passed, best: Math.max(prev.best || 0, ratio), attempts: (prev.attempts || 0) + 1, top: newTop ? rank : prev.top || 0, last: today };
  let xp = 0;
  if (passed && !prev.passed) xp += XP_PER_LESSON;
  if (newTop && level === 'reto') xp += XP_RETO;
  state.xp += xp;
  state.lessons[lessonId] = rec;
  touchDay(state, today);
  return { passed, ratio, xp, newStamp: newTop };
}
export const isPassed = (state: State, id: string) => !!(state.lessons[id] && state.lessons[id].passed);
export function nextLesson(state: State, idx: Index): Lesson | null {
  return idx.lessons.find((x) => !isPassed(state, x.id)) || null;
}
export function unitProgress(state: State, idx: Index, u: number) {
  const ls = idx.lessons.filter((l) => l.u === u);
  const done = ls.filter((l) => isPassed(state, l.id)).length;
  return { done, total: ls.length, pct: ls.length ? done / ls.length : 0 };
}

/** Palabra del día: vocabulario local con kanji, elegido por la fecha (igual para todo el día). */
export function wordOfDay(idx: Index, today: string): Item {
  const pool = Object.values(idx.items).filter((it) => it.kind === 'vocab' && !it.extra && hasKanji(it.jp) && plain(it.jp).length <= 3);
  let h = 0;
  for (const ch of today) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return pool[h % pool.length];
}

// ───────── Validación, importación y migración ─────────
export class UserError extends Error {
  userMessage: string;
  constructor(msg: string) { super(msg); this.userMessage = msg; }
}
function fail(msg: string): never { throw new UserError(msg); }
type Obj = Record<string, unknown>;
const isObj = (o: unknown): o is Obj => !!o && typeof o === 'object' && !Array.isArray(o);

export function validateState(input: unknown): State {
  if (!isObj(input)) fail('El archivo no contiene un progreso de Mugi.');
  const o = input;
  if (!('schema' in o)) fail('No reconozco este archivo como progreso de Mugi.');
  if (!READABLE_SCHEMAS.includes(o.schema as number)) fail('Este progreso viene de una versión que no reconozco.');
  const s = emptyState();
  if (typeof o.xp !== 'number' || !isFinite(o.xp) || o.xp < 0) fail('El XP del archivo no es válido.');
  s.xp = Math.round(o.xp);
  if (!Array.isArray(o.days)) fail('La lista de días del archivo no es válida.');
  s.days = [...new Set(o.days.filter(isDay))].sort();
  if (!isObj(o.lessons)) fail('Las lecciones del archivo no son válidas.');
  for (const [k, v] of Object.entries(o.lessons)) {
    if (!/^L(0[1-9]|[12]\d|30)$/.test(k) || !isObj(v)) continue;
    s.lessons[k] = { passed: v.passed === true, best: Math.min(1, Math.max(0, +(v.best as number) || 0)), attempts: Math.max(0, Math.round(+(v.attempts as number) || 0)), last: isDay(v.last) ? v.last : null,
      /* Lo aprobado antes de que hubiera niveles equivale a Normal. */
      top: typeof v.top === 'number' && isFinite(v.top) ? Math.min(3, Math.max(0, Math.round(v.top))) : v.passed === true ? 2 : 0 };
  }
  if (!isObj(o.items)) fail('El repaso del archivo no es válido.');
  for (const [k, v] of Object.entries(o.items)) {
    if (!/^[kv]:/.test(k) || !isObj(v) || !isDay(v.due)) continue;
    s.items[k] = { box: Math.min(MAX_BOX, Math.max(0, Math.round(+(v.box as number) || 0))), due: v.due, seen: +(v.seen as number) || 0, right: +(v.right as number) || 0, wrong: +(v.wrong as number) || 0, lapsed: v.lapsed === true, last: isDay(v.last) ? v.last : null };
  }
  const p: Obj = isObj(o.prefs) ? o.prefs : {};
  const d = defaultPrefs();
  s.prefs = {
    name: typeof p.name === 'string' ? p.name.trim().slice(0, 40) : d.name,
    romaji: (['visible', 'demanda', 'oculto'] as const).find((x) => x === p.romaji) || d.romaji,
    furigana: p.furigana !== false,
    rate: [0.6, 0.85, 1].includes(p.rate as number) ? (p.rate as number) : d.rate,
    goal: [10, 20, 40].includes(p.goal as number) ? (p.goal as number) : d.goal,
    guide: p.guide !== false,
    level: LEVELS.find((x) => x === p.level) || d.level,
    motion: p.motion === 'suave' ? 'suave' : 'completo',
    mic: p.mic === 'si' || p.mic === 'no' ? p.mic : 'preguntar',
  };
  if (isObj(o.activity)) for (const [k, v] of Object.entries(o.activity)) if (isDay(k) && Number.isFinite(+(v as number)) && +(v as number) > 0) s.activity[k] = Math.round(+(v as number));
  if (isObj(o.episodes)) for (const [k, v] of Object.entries(o.episodes)) if (/^e\d+$/.test(k) && isObj(v) && isDay(v.last) && Number.isFinite(v.best)) (s.episodes = s.episodes || {})[k] = { best: Math.max(0, Math.round(v.best as number)), last: v.last };
  s.session = isObj(o.session) && Array.isArray(o.session.steps) ? (o.session as unknown as Session) : null;
  s.updatedAt = typeof o.updatedAt === 'string' ? o.updatedAt : null;
  if (o.migratedFrom) s.migratedFrom = String(o.migratedFrom);
  else if (o.schema === 2) s.migratedFrom = 'nioli-beta';
  return s;
}

interface AlphaState { done: Record<string, unknown>; xp?: unknown; days: unknown[]; missed: unknown[] }
/** Formato de la alfa (clave nioli.nihongo.alpha.v1): {done:{índice:true}, xp, days, missed}. */
export const isAlpha = (o: unknown): o is AlphaState => isObj(o) && !('schema' in o) && isObj(o.done) && Array.isArray(o.days) && Array.isArray(o.missed);
export function migrateAlpha(raw: unknown, idx: Index, today: string): { state: State; unknown: string[] } {
  if (!isAlpha(raw)) fail('No reconozco este formato de la alfa.');
  const s = emptyState();
  Object.keys(raw.done).forEach((k) => {
    const i = Number(k);
    if (raw.done[k] && Number.isInteger(i) && i >= 0 && i < idx.lessons.length) s.lessons[idx.lessons[i].id] = { passed: true, best: PASS, attempts: 1, top: 2, last: null };
  });
  s.xp = typeof raw.xp === 'number' && raw.xp >= 0 ? Math.round(raw.xp) : Object.keys(s.lessons).length * XP_PER_LESSON;
  s.days = [...new Set(raw.days.filter(isDay))].sort();
  const unknown: string[] = [];
  raw.missed.forEach((m) => {
    const id = typeof m === 'string' ? idx.lookup[m] : undefined;
    if (id) s.items[id] = { ...newRecord(today), wrong: 1, seen: 1, lapsed: true };
    else unknown.push(String(m));
  });
  s.migratedFrom = 'alpha';
  s.updatedAt = new Date().toISOString();
  return { state: s, unknown };
}
export type ImportResult = { from: 'alpha' | 'nioli-beta' | 'mugi'; state: State; unknown: string[] };
/** Lee un JSON exportado (de esta app, de la β de Nioli o de la alfa). Lanza UserError con un mensaje claro. */
export function parseImport(text: string, idx: Index, today: string): ImportResult {
  let o: unknown;
  try { o = JSON.parse(text); } catch { fail('El archivo no es un JSON válido.'); }
  if (isAlpha(o)) return { from: 'alpha', ...migrateAlpha(o, idx, today) };
  const state = validateState(o);
  return { from: (o as Obj).schema === 2 ? 'nioli-beta' : 'mugi', state, unknown: [] };
}

// ───────── Sesiones ─────────
export function shuffle<T>(a: T[], rng: Rng): T[] {
  a = a.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
const answerOf = (it: Item, dir: Dir) => (dir === 'reading' ? it.ro : dir === 'meaning' || dir === 'listen' ? it.es : it.jp);

/** Distractores sin repetir la respuesta ni otro ítem con la misma lectura o significado (evita preguntas ambiguas). */
export function options(it: Item, dir: Dir, pool: string[], idx: Index, rng: Rng, n = 4, ordered = false): string[] {
  const chosen = [answerOf(it, dir)], seenRo = new Set([normRomaji(it.ro)]), seenEs = new Set([it.es]), seenKana = new Set([normKana(it.kana)]);
  for (const id of ordered ? pool : shuffle(pool, rng)) {
    if (chosen.length >= n) break;
    const o = idx.items[id];
    if (!o || o.id === it.id) continue;
    const a = answerOf(o, dir);
    if (!a || chosen.includes(a) || seenRo.has(normRomaji(o.ro)) || (o.es && seenEs.has(o.es)) || seenKana.has(normKana(o.kana))) continue;
    chosen.push(a); seenRo.add(normRomaji(o.ro)); if (o.es) seenEs.add(o.es); seenKana.add(normKana(o.kana));
  }
  return shuffle(chosen, rng);
}
/** Parecido entre dos lecturas: kana en común y largo similar. Sirve para elegir distractores difíciles. */
function similarity(a: Item, b: Item): number {
  if (a.kind === 'kana') {
    const twin = LOOKALIKES.some((g) => g.includes(a.kana) && g.includes(b.kana));
    const x = normRomaji(a.ro), y = normRomaji(b.ro);
    return (twin ? 4 : 0) + (x[x.length - 1] === y[y.length - 1] ? 1 : 0) + (x[0] === y[0] ? 1 : 0);
  }
  const A = [...toHira(a.kana)], B = [...toHira(b.kana)], common = A.filter((c) => B.includes(c)).length;
  return (2 * common) / (A.length + B.length) * 4 - Math.abs(A.length - B.length) / Math.max(A.length, B.length) * 2;
}
/** Orden de candidatos: en Reto, los más parecidos primero; en los demás, los de largo similar. */
function ranked(it: Item, ids: string[], idx: Index, level: Level, rng: Rng): string[] {
  const score = (o: Item) => (level === 'reto' ? similarity(it, o) + rng() * 0.8 : it.kind === 'kana' ? rng() : rng() * 6 - Math.abs(o.kana.length - it.kana.length));
  return ids.filter((id) => id !== it.id).map((id) => ({ id, s: score(idx.items[id]) })).sort((a, b) => b.s - a.s).map((x) => x.id);
}
function poolFor(it: Item, idx: Index, lessonIds: string[]) {
  const near: string[] = [];
  lessonIds.forEach((lid) => { near.push(...(idx.byLesson[lid] || [])); if (it.parts) near.push(...(idx.extras[lid]?.sentences || [])); });
  const same = Object.keys(idx.items).filter((id) => {
    const o = idx.items[id];
    return it.kind === 'kana' ? o.kind === 'kana' && o.script === it.script : o.kind !== 'kana' && Math.abs(o.unit - it.unit) <= 1;
  });
  return { near, same };
}
export function makeQ(it: Item, dir: Dir, idx: Index, rng: Rng, lessonIds?: string[], level: Level = 'normal'): Step {
  if (dir === 'typed' || dir === 'dictation' || dir === 'recall') return { kind: 'type', id: it.id, dir };
  const n = level === 'tranquilo' ? 3 : 4;
  const { near, same } = poolFor(it, idx, lessonIds || [it.lesson]);
  const ok = (id: string) => !(dir !== 'reading' && idx.items[id].rare);
  const nearOnly = near.filter(ok);
  let opts: string[] = [];
  if (level !== 'reto') opts = options(it, dir, shuffle(nearOnly, rng), idx, rng, n);
  if (opts.length < n) {
    const upTo = idx.lessons.find((l) => l.id === (lessonIds?.[0] || it.lesson))?.index ?? 0;
    const known = (id: string) => (idx.lessons.find((l) => l.id === idx.items[id].lesson)?.index ?? 0) <= upTo;
    /* Primero lo ya visto; si no alcanza (primeras lecciones), se completa con lo cercano. */
    const wide = ranked(it, [...new Set([...nearOnly, ...same.filter(ok)])], idx, level, rng);
    const pool = level === 'reto' ? [...wide.filter(known), ...wide.filter((x) => !known(x))] : [...shuffle(nearOnly, rng), ...wide.filter((x) => !nearOnly.includes(x))];
    opts = options(it, dir, pool, idx, rng, n, true);
  }
  return { kind: 'mc', id: it.id, dir, opts, ans: answerOf(it, dir) };
}
function contrastQ(group: string[], idx: Index, rng: Rng): Step | null {
  const its = group.map((k) => idx.items[idx.lookup[k]]).filter(Boolean);
  if (its.length < 2) return null;
  const target = its[Math.floor(rng() * its.length)];
  return { kind: 'mc', id: target.id, dir: 'contrast', opts: shuffle(its.map((x) => x.jp), rng), ans: target.jp };
}
export const typable = (it: Item, max = 14) => !it.rare && normRomaji(it.ro).length <= max;
/** を suena igual que お: al dictado no se puede distinguir. */
const dictable = (it: Item) => typable(it, 24) && !/^[をヲ]$/.test(it.kana);
const asListen = (s: Step): Step => (s.kind === 'mc' ? { ...s, dir: 'listen' as const, listenKana: true } : s);

export const traceable = (it: Item) => it.kind === 'kana' && !it.rare && !!strokesOf(it.kana);
/** Palabras u oraciones cómodas de escribir enteras. */
export const keyable = (it: Item) => it.kind !== 'kana' && !it.rare && it.kana.length >= 2 && it.kana.length <= 18 && !/[\s〜~…0-9ァィェォ]/.test(it.kana);
/** Los navegadores entienden mal las sílabas sueltas: solo palabras de tres sonidos o más. */
export const sayable = (it: Item) => keyable(it) && morae(it.kana).length >= 3;

/** Armar con fichas. Las que sobran nunca son partículas: una partícula de más podría dar otra oración válida. */
export function orderQ(it: Item, idx: Index, rng: Rng, level: Level, by: 'es' | 'audio' = 'es'): Step {
  const extra = level === 'tranquilo' ? 0 : level === 'normal' ? 1 : 3;
  if (it.parts) {
    const own = it.parts.map((p) => p.t);
    const from = [...(idx.extras[it.lesson]?.sentences || []), ...(idx.byLesson[it.lesson] || [])].flatMap((id) => idx.items[id].parts || [])
      .map((p) => p.t).filter((t) => plain(t).length > 1 && !/^(です|ですか|から|まで|では|だけ|もう|とても|わたし|今日.*|今\{.*|また|少.*)$/.test(t) && !own.includes(t));
    return { kind: 'order', id: it.id, by, tiles: shuffle(own.concat(shuffle([...new Set(from)], rng).slice(0, extra)), rng) };
  }
  const own = morae(it.kana);
  const lookalike = own.flatMap((c) => LOOKALIKES.filter((g) => g.includes(c)).flatMap((g) => [...g]));
  const kana = Object.values(idx.items).filter((o) => o.kind === 'kana' && !o.rare && o.script === (/[\u30a0-\u30ff]/.test(it.kana) ? 'kata' : 'hira') && o.lesson <= it.lesson).map((o) => o.kana);
  const spare = [...new Set([...(level === 'reto' ? shuffle(lookalike, rng) : []), ...shuffle(kana, rng)])].filter((c) => kana.includes(c) && !own.includes(c));
  return { kind: 'order', id: it.id, by, word: true, tiles: shuffle(own.concat(spare.slice(0, extra ? extra + 1 : 0)), rng) };
}
const GAP_POOL: Record<string, string[]> = {
  'は': ['を', 'に', 'で'], 'が': ['を', 'に', 'で'], 'を': ['に', 'で', 'が'], 'に': ['を', 'で', 'が'], 'で': ['を', 'に', 'が'], 'の': ['を', 'に', 'で'],
  'と': ['を', 'で', 'に', 'が'], 'も': ['を', 'に', 'で'], 'から': ['を', 'で', 'が'], 'まで': ['を', 'で', 'が'],
};
/** Completar la partícula. Solo se ofrecen como error las que ahí no funcionan con ese significado. */
export function gapQ(it: Item, rng: Rng, level: Level): Step | null {
  const gaps = (it.parts || []).flatMap((p, i) => (p.gap ? [i] : []));
  if (!gaps.length) return null;
  const gap = gaps[Math.floor(rng() * gaps.length)], p = it.parts![gap];
  const wrong = (GAP_POOL[p.t] || []).filter((x) => !p.gap!.not?.includes(x)).slice(0, level === 'tranquilo' ? 2 : 3);
  return { kind: 'gap', id: it.id, gap, ans: p.t, opts: shuffle([p.t, ...wrong], rng) };
}
export function pairsQ(ids: string[], by: 'reading' | 'meaning' | 'audio', rng: Rng): Step {
  return { kind: 'pairs', ids, by, right: shuffle(ids.map((_x, i) => i), rng) };
}
/** Hasta n elementos sin lecturas ni significados repetidos entre sí. */
function distinct(ids: string[], idx: Index, n: number): string[] {
  const out: string[] = [], seen = new Set<string>();
  for (const id of ids) {
    const it = idx.items[id], ks = [normRomaji(it.ro), 'es:' + it.es].filter((k) => k !== 'es:');
    if (out.length >= n || it.rare || ks.some((k) => seen.has(k))) continue;
    ks.forEach((k) => seen.add(k)); out.push(id);
  }
  return out;
}

/** Sesión de lección. Reconocer, unir, armar y recordar; la escena va al final.
 *  Tranquilo: 3 opciones, fichas exactas, casi sin escribir. Normal: 4 opciones, fichas de más, partículas y dictado.
 *  Reto: distractores parecidos, más escritura y oraciones de oído (la interfaz además quita rōmaji y furigana). */
export function lessonSession(lesson: Lesson, idx: Index, rng: Rng, level: Level = 'normal', speak = false): Session {
  const kanaMode = lesson.mode === 'kana', reto = level === 'reto', calm = level === 'tranquilo';
  const main = shuffle(idx.byLesson[lesson.id], rng), ex = idx.extras[lesson.id];
  const words = shuffle(ex.words, rng).map((id) => idx.items[id]);
  const sentences = shuffle([...new Set([...ex.sentences, ...main.filter((id) => idx.items[id].parts)])], rng).map((id) => idx.items[id]);
  const ctx = [lesson.id];
  if (lesson.index > 0 && idx.lessons[lesson.index - 1].mode === lesson.mode) ctx.push(idx.lessons[lesson.index - 1].id);

  /* Unir parejas: en lecciones largas cubre parte de los elementos; en las cortas usa palabras extra. */
  const groups: string[][] = [];
  let rest = main;
  for (let g = 0; g < (main.length >= 20 ? 3 : main.length >= 9 ? 1 : 0); g++) {
    const set = distinct(rest, idx, 5);
    groups.push(set); rest = rest.filter((id) => !set.includes(id));
  }
  if (!groups.length || kanaMode) {
    const set = distinct([...words.map((w) => w.id), ...(kanaMode ? [] : main)], idx, 5);
    if (set.length >= 4) groups.push(set);
  }

  const a: Step[] = [], b: Step[] = [], c: Step[] = [];
  rest.map((id) => idx.items[id]).forEach((it, i) => {
    if (reto && i % 3 === 1 && typable(it)) { a.push(makeQ(it, i % 2 && dictable(it) ? 'dictation' : 'typed', idx, rng)); return; }
    if (kanaMode) {
      if (i % 3 === 2 && !it.rare) a.push(asListen(makeQ(it, 'toJp', idx, rng, ctx, level)));
      else a.push(makeQ(it, 'reading', idx, rng, ctx, level));
    } else a.push(makeQ(it, i % 3 === 1 ? 'listen' : i % 3 === 2 ? 'toJp' : 'meaning', idx, rng, ctx, level));
  });
  (lesson.pairs || []).forEach((g) => { const q = contrastQ(g, idx, rng); if (q) a.splice(Math.min(a.length, 2 + Math.floor(rng() * a.length)), 0, q); });
  groups.forEach((g) => { const isKana = idx.items[g[0]].kind === 'kana'; b.push(pairsQ(g, reto && !isKana ? 'audio' : isKana ? 'reading' : 'meaning', rng)); });

  if (sentences.length) {
    const nOrder = calm ? 2 : 3, nGap = calm ? 1 : reto ? 3 : 2;
    const long = sentences.filter((x) => x.parts!.length >= 2);
    long.slice(0, nOrder).forEach((it, i) => c.push(orderQ(it, idx, rng, level, reto && i === 1 ? 'audio' : 'es')));
    /* Mejor una oración que no se haya armado ya en esta misma sesión. */
    const built = new Set(c.map((s) => s.id));
    shuffle(sentences.filter((x) => x.parts!.some((p) => p.gap)), rng).sort((x, y) => Number(built.has(x.id)) - Number(built.has(y.id))).slice(0, nGap).forEach((it) => { const q = gapQ(it, rng, level); if (q) c.push(q); });
  } else {
    /* Lecciones sin oraciones: se arman palabras kana por kana. */
    words.slice(0, calm ? 2 : 3).forEach((it, i) => c.push(orderQ(it, idx, rng, level, reto && i !== 1 ? 'audio' : 'es')));
  }
  const used = new Set(c.map((s) => s.id));
  const fresh = [...words, ...(kanaMode ? [] : sentences)].filter((x) => !used.has(x.id));
  const dict = fresh.filter(dictable).slice(0, calm ? 0 : reto ? 2 : 1);
  dict.forEach((it) => c.push(makeQ(it, 'dictation', idx, rng)));
  if (!calm) words.filter((x) => typable(x) && !used.has(x.id) && !dict.includes(x)).slice(0, reto ? 2 : 1).forEach((it) => c.push(makeQ(it, 'recall', idx, rng)));
  shuffle(main.map((id) => idx.items[id]).filter((x) => typable(x)), rng).slice(0, reto ? 2 : 1).forEach((it) => c.push(makeQ(it, 'typed', idx, rng)));

  /* Producir: teclado, voz y trazo. Se prefieren palabras y oraciones que no salieron ya en esta sesión. */
  const seen = new Set(c.map((s) => s.id));
  const make = shuffle([...new Set([...sentences, ...words, ...(kanaMode ? [] : main.map((id) => idx.items[id]))])], rng).sort((x, y) => Number(seen.has(x.id)) - Number(seen.has(y.id)));
  const keyed = make.filter(keyable).slice(0, calm ? 1 : 2);
  keyed.forEach((it, i) => c.push({ kind: 'keys', id: it.id, by: reto || (!calm && i === 1) ? 'es' : 'copy' }));
  if (speak) make.filter((x) => sayable(x) && !keyed.includes(x)).slice(0, calm ? 1 : 2).forEach((it, i) => c.push({ kind: 'speak', id: it.id, by: reto || (!calm && i === 1) ? 'es' : 'repeat' }));
  if (kanaMode) shuffle(main.filter((id) => traceable(idx.items[id])), rng).slice(0, calm ? 2 : 3).forEach((id) => c.push({ kind: 'trace', id }));

  const steps: Step[] = [...a, ...b, ...shuffle(c, rng)];
  const scene = lesson.scene ? idx.scenes[lesson.scene] : undefined;
  if (lesson.scene && scene) {
    const sc = lesson.scene;
    scene.turns.forEach((t, i) => steps.push(t.who === 'staff' ? { kind: 'line', scene: sc, turn: i } : { kind: 'scene', scene: sc, turn: i, opts: shuffle(t.opts.map((_x, j) => j), rng) }));
  }
  return { type: 'lesson', lesson: lesson.id, level, steps, i: 0, right: 0, total: steps.filter((s) => s.kind !== 'line').length, missed: [], retry: false, combo: 0, bestCombo: 0 };
}

/** Sesión de repaso: el formato depende de la caja (reconocer → armar o escuchar → escribir) y del nivel. */
export function reviewSession(mode: ReviewMode, state: State, idx: Index, today: string, rng: Rng, max = 15, level: Level = state.prefs.level): Session {
  let ids: string[];
  const learned = learnedIds(state, idx);
  if (mode === 'due') ids = dueIds(state, today);
  else if (mode === 'errors') ids = errorIds(state);
  else if (mode === 'hira' || mode === 'kata') ids = shuffle(learned.filter((id) => idx.items[id] && idx.items[id].script === mode && !idx.items[id].rare), rng);
  else if (mode === 'mix') ids = shuffle(learned.filter((id) => idx.items[id] && idx.items[id].kind === 'kana' && !idx.items[id].rare), rng);
  else if (mode === 'trazo') ids = shuffle(learned.filter((id) => idx.items[id] && traceable(idx.items[id])), rng).slice(0, 10);
  else if (mode === 'teclado' || mode === 'voz') ids = shuffle(producible(state, idx, mode), rng).slice(0, 10);
  else if (mode === 'frases') ids = shuffle(practicable(state, idx), rng);
  else ids = shuffle(learned.filter((id) => idx.items[id] && idx.items[id].kind !== 'kana'), rng)
    .sort((a, b) => ((state.items[a] || { box: 0 }).box - (state.items[b] || { box: 0 }).box));
  ids = ids.filter((id) => idx.items[id]).slice(0, max);
  if (mode !== 'due' && mode !== 'errors') ids = shuffle(ids, rng);
  const shift = level === 'reto' ? 2 : level === 'tranquilo' ? -1 : 0;
  const steps = ids.map((id, i): Step => {
    if (mode === 'trazo') return { kind: 'trace', id };
    if (mode === 'teclado') return { kind: 'keys', id, by: level === 'reto' || (level === 'normal' && i % 2) ? 'es' : 'copy' };
    if (mode === 'voz') return { kind: 'speak', id, by: level === 'reto' || (level === 'normal' && i % 2) ? 'es' : 'repeat' };
    const it = idx.items[id], box = (state.items[id] || { box: 0 }).box + shift, kana = it.kind === 'kana';
    if (it.parts && (box >= 1 || mode === 'frases')) {
      const gap = i % 2 ? gapQ(it, rng, level) : null;
      if (gap) return gap;
      if (box >= 3 && dictable(it) && i % 4 === 0) return makeQ(it, 'dictation', idx, rng);
      if (it.parts.length >= 2) return orderQ(it, idx, rng, level, level === 'reto' && i % 4 === 2 ? 'audio' : 'es');
    }
    let dir: Dir;
    if (box >= 3 && typable(it)) dir = i % 2 && dictable(it) ? 'dictation' : it.kind === 'vocab' && i % 4 === 2 ? 'recall' : 'typed';
    else if (box >= 2) {
      if (it.kind === 'vocab' && !hasKanji(it.jp) && it.kana.length > 1 && i % 3 === 0) return orderQ(it, idx, rng, level);
      dir = i % 2 ? 'listen' : 'toJp';
    } else dir = kana ? 'reading' : 'meaning';
    if (kana && dir === 'listen') return asListen(makeQ(it, 'toJp', idx, rng, undefined, level));
    if (kana && dir === 'toJp') { const q = makeQ(it, 'toJp', idx, rng, undefined, level); return q.kind === 'mc' ? { ...q, dir: 'toKana' as const } : q; }
    return makeQ(it, dir, idx, rng, undefined, level);
  });
  return { type: 'review', mode, level, steps, i: 0, right: 0, total: steps.length, missed: [], retry: false, combo: 0, bestCombo: 0 };
}
/** Oraciones de las lecciones aprobadas (y las que ya practicaste). */
export function practicable(state: State, idx: Index): string[] {
  const s = new Set(learnedIds(state, idx).filter((id) => idx.items[id].parts));
  idx.lessons.forEach((l) => { if (isPassed(state, l.id)) idx.extras[l.id].sentences.forEach((id) => s.add(id)); });
  return [...s];
}

/** Palabras y oraciones de lo aprendido que sirven para escribir o decir enteras. */
export function producible(state: State, idx: Index, mode: 'teclado' | 'voz'): string[] {
  const ids = new Set([...learnedIds(state, idx), ...practicable(state, idx)]);
  idx.lessons.forEach((l) => { if (isPassed(state, l.id)) idx.extras[l.id].words.forEach((id) => ids.add(id)); });
  return [...ids].filter((id) => idx.items[id] && (mode === 'voz' ? sayable : keyable)(idx.items[id]));
}
/** Salta el paso actual sin que cuente a favor ni en contra (voz no disponible o en un lugar donde no se puede hablar). */
export function skipStep(sess: Session) {
  if (!sess.steps[sess.i].retry) sess.total--;
  sess.steps.splice(sess.i, 1);
}

/** Registra una respuesta en la sesión y en el repaso. Un fallo vuelve una vez al final, sin puntuar,
 * y no cambia el repaso: el ítem sigue en «Errores» hasta acertarlo en otra pasada. */
/** Festejo de Mugi por aciertos seguidos: 1 a las 3, 2 a las 5 y 3 cada cinco desde las 10. 0 = sin festejo. */
export const cheerFor = (combo: number): 0 | 1 | 2 | 3 => (combo === 3 ? 1 : combo === 5 ? 2 : combo >= 10 && combo % 5 === 0 ? 3 : 0);

export function answerStep(state: State, sess: Session, idx: Index, correct: boolean, today: string, hinted?: boolean, failedIds: string[] = []): State {
  const step = sess.steps[sess.i];
  if (!step.retry && step.kind !== 'line' && correct) sess.right++;
  if (!step.retry && step.kind !== 'line') {
    sess.combo = correct ? (sess.combo || 0) + 1 : 0;
    sess.bestCombo = Math.max(sess.bestCombo || 0, sess.combo);
  }
  /* Parejas: cada elemento cuenta por separado. Unir es más fácil que recordar, así que no sube de caja 1. */
  if (step.kind === 'pairs') {
    step.ids.forEach((id) => {
      const bad = failedIds.includes(id);
      state.items[id] = srsUpdate(state.items[id], !bad, today, true);
      if (bad) sess.missed.push(id);
    });
  }
  if (step.id && idx.items[step.id] && !step.retry) state.items[step.id] = srsUpdate(state.items[step.id], correct, today, hinted);
  if (!correct && !step.retry && step.kind !== 'scene' && step.kind !== 'pairs') {
    /* Trazo y teclado ya se repiten dentro del ejercicio: si se dejan pendientes, van a Errores. */
    if (step.kind !== 'trace' && step.kind !== 'keys') sess.steps.push({ ...step, retry: true } as Step);
    if (step.id) sess.missed.push(step.id);
  }
  touchDay(state, today);
  countActivity(state, today);
  return state;
}
/** Cierra las preguntas de una caricatura. Devuelve el XP ganado: solo la primera vez que se llega al 80 %. */
export function finishEpisode(state: State, id: string, right: number, total: number, today: string): number {
  const all = (state.episodes = state.episodes || {}), before = all[id]?.best || 0, need = PASS * total;
  all[id] = { best: Math.max(before, right), last: today };
  const xp = right >= need && before < need ? XP_EPISODE : 0;
  state.xp += xp;
  touchDay(state, today);
  return xp;
}
/** Respuestas por día para la meta diaria; se guardan los últimos 60 días. */
export function countActivity(state: State, today: string) {
  state.activity = state.activity || {};
  state.activity[today] = (state.activity[today] || 0) + 1;
  const keep = addDays(today, -60);
  Object.keys(state.activity).forEach((d) => { if (d < keep) delete state.activity[d]; });
}

/** Logros: se calculan del estado, no se guardan aparte. */
const allPassed = (state: State, ids: string[]) => ids.every((id) => isPassed(state, id));
const range = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => 'L' + String(a + i).padStart(2, '0'));
export interface Achievement { id: string; t: string; d: string; k: string; ok: (s: State, today: string) => boolean }
export const ACHIEVEMENTS: Achievement[] = [
  { id: 'first', t: 'Primer paso', d: 'Aprobar la primera lección', k: 'あ', ok: (s) => Object.values(s.lessons).some((l) => l.passed) },
  { id: 'hira', t: 'Hiragana', d: 'Aprobar las lecciones 1 a 6', k: 'ひ', ok: (s) => allPassed(s, range(1, 6)) },
  { id: 'kata', t: 'Katakana', d: 'Aprobar las lecciones 8 a 12', k: 'カ', ok: (s) => allPassed(s, range(8, 12)) },
  { id: 'u3', t: 'Ya conversás', d: 'Completar la unidad 3', k: '話', ok: (s) => allPassed(s, range(15, 22)) },
  { id: 'scene', t: 'Viajero', d: 'Aprobar una lección con escena', k: '駅', ok: (s) => range(23, 30).some((id) => isPassed(s, id)) },
  { id: 'all', t: 'Listo para Japón', d: 'Aprobar las 30 lecciones', k: '旅', ok: (s) => allPassed(s, range(1, 30)) },
  { id: 'reto1', t: 'Sin rueditas', d: 'Aprobar una lección en Reto', k: '挑', ok: (s) => Object.values(s.lessons).some((l) => l.top === 3) },
  { id: 'reto10', t: 'Coleccionista', d: '10 sellos de Reto', k: '印', ok: (s) => Object.values(s.lessons).filter((l) => l.top === 3).length >= 10 },
  { id: 's3', t: 'Racha de 3', d: '3 días seguidos', k: '三', ok: (s, t) => streak(s.days, t) >= 3 },
  { id: 's7', t: 'Racha de 7', d: '7 días seguidos', k: '七', ok: (s, t) => streak(s.days, t) >= 7 },
  { id: 'xp100', t: '100 XP', d: 'Llegar a 100 XP', k: '百', ok: (s) => s.xp >= 100 },
];
export const earned = (state: State, today: string) => ACHIEVEMENTS.filter((a) => a.ok(state, today)).map((a) => a.id);

/** Generador reproducible para pruebas (mulberry32). */
export function seededRng(seed: number): Rng {
  return () => {
    seed = (seed + 0x6d2b79f5) >>> 0;
    let t = seed;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
