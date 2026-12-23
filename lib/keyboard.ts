/* Escribir japonés con un teclado común: rōmaji → hiragana como en los teclados japoneses, y precisión. */
import { checkBlocks, kanaOf, normKana, plain, toHira } from './engine.ts';
import type { Index, Item } from './types.ts';

const ROWS: [string, string][] = [
  ['', 'あいうえお'], ['k', 'かきくけこ'], ['s', 'さしすせそ'], ['t', 'たちつてと'], ['n', 'なにぬねの'], ['h', 'はひふへほ'], ['m', 'まみむめも'], ['r', 'らりるれろ'],
  ['g', 'がぎぐげご'], ['z', 'ざじずぜぞ'], ['d', 'だぢづでど'], ['b', 'ばびぶべぼ'], ['p', 'ぱぴぷぺぽ'],
];
const T: Record<string, string> = { ya: 'や', yu: 'ゆ', yo: 'よ', wa: 'わ', wo: 'を', shi: 'し', chi: 'ち', tsu: 'つ', fu: 'ふ', ji: 'じ', '-': 'ー', "n'": 'ん', nn: 'ん' };
const MACRON: Record<string, string> = { 'ā': 'aa', 'ī': 'ii', 'ū': 'uu', 'ē': 'ei', 'ō': 'ou' };
ROWS.forEach(([c, k]) => [...k].forEach((x, i) => { T[c + 'aiueo'[i]] = x; }));
const Y: [string, string][] = [['ky', 'き'], ['gy', 'ぎ'], ['ny', 'に'], ['hy', 'ひ'], ['by', 'び'], ['py', 'ぴ'], ['my', 'み'], ['ry', 'り'], ['sh', 'し'], ['sy', 'し'], ['ch', 'ち'], ['ty', 'ち'], ['j', 'じ'], ['jy', 'じ'], ['zy', 'じ']];
Y.forEach(([c, k]) => { T[c + 'a'] = k + 'ゃ'; T[c + 'u'] = k + 'ゅ'; T[c + 'o'] = k + 'ょ'; });
Object.assign(T, { she: 'しぇ', che: 'ちぇ', je: 'じぇ', ti: 'ち', thi: 'てぃ', dhi: 'でぃ', fa: 'ふぁ', fi: 'ふぃ', fe: 'ふぇ', fo: 'ふぉ', xtu: 'っ', ltu: 'っ' });

/** Convierte lo escrito; lo que todavía no forma una sílaba queda en letras. El kana y el kanji pasan igual. */
export function toKana(input: string): string {
  const s = input.normalize('NFC').toLowerCase().replace(/[’`]/g, "'").replace(/[āīūēō]/g, (c) => MACRON[c]);
  let out = '';
  for (let i = 0; i < s.length;) {
    if (/[bcdfghjkmpqrstvwyz]/.test(s[i]) && (s[i] === s[i + 1] || (s[i] === 't' && s.startsWith('ch', i + 1)))) { out += 'っ'; i++; continue; }
    /* «nn» seguida de vocal o y es ん + n…: konnichiwa → こんにちは. */
    if (s[i] === 'n' && s[i + 1] === 'n' && /[aiueoy]/.test(s[i + 2] || '')) { out += 'ん'; i++; continue; }
    let hit = '';
    for (const n of [3, 2, 1]) { const k = s.slice(i, i + n); if (k.length === n && T[k]) { hit = k; break; } }
    if (hit) { out += T[hit]; i += hit.length; continue; }
    if (s[i] === 'n' && i + 1 < s.length && !/[aiueoy]/.test(s[i + 1])) { out += 'ん'; i++; continue; }
    out += s[i++];
  }
  return out;
}

const VOWEL: Record<string, string> = {};
['あかさたなはまやらわがざだばぱゃぁ', 'いきしちにひみりぎじぢびぴぃ', 'うくすつぬふむゆるぐずづぶぷゅぅ', 'えけせてねへめれげぜでべぺぇ', 'おこそとのほもよろをごぞどぼぽょぉ'].forEach((g, i) => [...g].forEach((c) => { VOWEL[c] = 'あいうえお'[i]; }));
/** ー como vocal larga escrita: コーヒー vale こおひい o こうひい. */
function longVowels(k: string): string[] {
  const go = (alt: boolean) => { let o = ''; for (const c of k) { const v = VOWEL[o[o.length - 1]]; o += c === 'ー' && v ? (alt && v === 'お' ? 'う' : alt && v === 'え' ? 'い' : v) : c; } return o; };
  return [...new Set([go(false), go(true)])];
}

const readings = new WeakMap<Index, [string, string][]>();
/** Pasa a hiragana un texto con kanji usando las lecturas (furigana) del propio curso. */
export function toReading(text: string, idx: Index): string {
  let dict = readings.get(idx);
  if (!dict) {
    const m = new Map<string, string>();
    const take = (jp: string) => { for (const x of jp.matchAll(/([^\u3040-\u30ff\s、。？！|*{}]+)\{([^}]+)\}/g)) if (!m.has(x[1])) m.set(x[1], x[2]); };
    Object.values(idx.items).forEach((x) => { if (/\{/.test(x.jp)) { m.set(plain(x.jp), kanaOf(x.jp)); take(x.jp); } });
    Object.values(idx.scenes).forEach((s) => s.turns.forEach((t) => { if (t.who === 'staff') take(t.jp); else t.opts.forEach((o) => take(o.t)); }));
    dict = [...m].sort((a, b) => b[0].length - a[0].length);
    readings.set(idx, dict);
  }
  let t = text.normalize('NFKC');
  for (const [k, v] of dict) if (t.includes(k)) t = t.split(k).join(v);
  return normKana(t);
}

/** Distancia de edición y qué caracteres de `a` sobran o están cambiados. */
function edits(a: string[], b: string[]): { d: number; bad: boolean[] } {
  const D = Array.from({ length: a.length + 1 }, (_, i) => Array.from({ length: b.length + 1 }, (_x, j) => (i ? (j ? 0 : i) : j)));
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) D[i][j] = Math.min(D[i - 1][j] + 1, D[i][j - 1] + 1, D[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  const bad = a.map(() => false);
  for (let i = a.length, j = b.length; i > 0;) {
    if (j > 0 && a[i - 1] === b[j - 1] && D[i][j] === D[i - 1][j - 1]) { i--; j--; }
    else if (j > 0 && D[i][j] === D[i - 1][j - 1] + 1) { bad[--i] = true; j--; }
    else if (D[i][j] === D[i - 1][j] + 1) bad[--i] = true;
    else j--;
  }
  return { d: D[a.length][b.length], bad };
}
export const closeness = (a: string, b: string) => { const x = [...a], y = [...b]; return x.length || y.length ? 1 - edits(x, y).d / Math.max(x.length, y.length) : 0; };

export interface KeysScore { precision: number; typed: { c: string; bad: boolean }[]; short: number; particle: boolean }
/** Precisión en kana: 100 menos el porcentaje de caracteres que sobran, faltan o cambian. */
export function scoreKeys(it: Item, input: string, idx: Index): KeysScore {
  /* Al final, una n suelta es ん. */
  const kana = toHira(toReading(toKana(input.trim().replace(/([^n])n$/i, '$1nn')), idx));
  const own = it.parts ? checkBlocks(it.parts).map((p) => kanaOf(p)) : [it.kana];
  const mine = longVowels(kana)[0], a = [...mine];
  let best = { d: Infinity, bad: [] as boolean[], n: 1 };
  for (const o of own) for (const t of longVowels(normKana(o))) { const b = [...t], e = edits(a, b); if (e.d < best.d) best = { ...e, n: b.length }; }
  const worst = Math.max(a.length, best.n);
  return {
    precision: a.length ? Math.round(100 * Math.max(0, 1 - best.d / worst)) : 0,
    typed: a.map((c, i) => ({ c, bad: best.bad[i] })), short: Math.max(0, best.n - a.length),
    particle: a.some((c, i) => best.bad[i] && (c === 'わ' || c === 'お')) && /[はを]/.test(it.kana),
  };
}

/** Qué tan parecido es lo que entendió el navegador a lo esperado (0–1), por escrito o por sonido. */
export function matchSpeech(target: { jp: string; kana: string }, heard: string[], idx: Index): { score: number; text: string } {
  const goal = longVowels(normKana(target.kana))[0], raw = normKana(plain(target.jp));
  let best = { score: 0, text: heard[0] || '' };
  heard.forEach((h) => { const s = Math.max(closeness(normKana(h), raw), closeness(longVowels(toReading(h, idx))[0], goal)); if (s > best.score) best = { score: s, text: h }; });
  return best;
}
/** Parecido mínimo para dar por dicha una frase. No es una nota de pronunciación. */
export const HEARD = 0.75;
