/* Tipos compartidos del curso, el estado guardado y las sesiones. */
import type { SentenceRow, WordRow } from './extra.ts';

export type Mode = 'kana' | 'vocab' | 'phrase';
export type Script = 'hira' | 'kata' | 'word';
export type RomajiPref = 'visible' | 'demanda' | 'oculto';

/** Elemento de estudio tal como se escribe en content.ts. jp admite furigana: 駅{えき}. */
export interface RawItem {
  jp: string;
  kana: string;
  ro: string;
  es: string;
  ctx?: string;
  alt?: string[];
  legacy?: string[];
  rare?: boolean;
}

export type Level = 'tranquilo' | 'normal' | 'reto';
/** Ficha de una oración: b = bloque al que pertenece; gap = partícula que se puede preguntar. */
export interface Part { t: string; b: number; gap?: { role?: string; not?: string[] } }

export interface Item extends RawItem {
  id: string;
  kind: Mode;
  lesson: string;
  unit: number;
  script: Script;
  /** Oración separada en fichas (lib/extra.ts). */
  parts?: Part[];
  /** Material de práctica extra: no es un ejemplo obligatorio de la lección. */
  extra?: boolean;
}

export interface Unit {
  n: number;
  title: string;
  sub: string;
}

export interface Lesson {
  id: string;
  index: number;
  u: number;
  mode: Mode;
  script?: 'hira' | 'kata' | 'mixed';
  t: string;
  can: string;
  n: string;
  items: RawItem[];
  pairs?: string[][];
  scene?: string;
}

export interface SceneOption {
  t: string;
  ok: boolean;
  fb: string;
  kana?: string;
}
export interface StaffTurn {
  who: 'staff';
  jp: string;
  kana: string;
  es: string;
}
/** who 'you': decidís qué decir; 'ask': comprobás que entendiste lo que dijo el personal. */
export interface DecisionTurn {
  who: 'you' | 'ask';
  prompt: string;
  opts: SceneOption[];
}
export type Turn = StaffTurn | DecisionTurn;
export interface Scene {
  title: string;
  setting: string;
  turns: Turn[];
}

export interface Content {
  units: Unit[];
  lessons: Lesson[];
  scenes: Record<string, Scene>;
  words: Record<string, WordRow[]>;
  sentences: Record<string, SentenceRow[]>;
  mainParts: { dsl: string; role?: string; not?: string[] }[];
}

export interface Index {
  /** Palabras y oraciones de práctica por lección. */
  extras: Record<string, { words: string[]; sentences: string[] }>;
  items: Record<string, Item>;
  byLesson: Record<string, string[]>;
  lookup: Record<string, string>;
  lessons: Lesson[];
  scenes: Record<string, Scene>;
  units: Unit[];
}

export interface SrsRecord {
  box: number;
  due: string;
  seen: number;
  right: number;
  wrong: number;
  lapsed: boolean;
  last: string | null;
}

export interface LessonRecord {
  passed: boolean;
  best: number;
  attempts: number;
  /** Nivel más alto aprobado: 0 ninguno, 1 Tranquilo, 2 Normal, 3 Reto. Decide el sello. */
  top: number;
  last: string | null;
}

export interface Prefs {
  name: string;
  romaji: RomajiPref;
  furigana: boolean;
  rate: number;
  goal: number;
  guide: boolean;
  level: Level;
  motion: 'completo' | 'suave';
  /** Micrófono para los ejercicios hablados: se pregunta la primera vez. */
  mic: 'preguntar' | 'si' | 'no';
}

export type Dir = 'reading' | 'meaning' | 'listen' | 'toJp' | 'toKana' | 'contrast' | 'typed' | 'dictation' | 'recall';

export type Step =
  | { kind: 'mc'; id: string; dir: Dir; opts: string[]; ans: string; listenKana?: boolean; retry?: boolean }
  | { kind: 'type'; id: string; dir: 'typed' | 'dictation' | 'recall'; retry?: boolean }
  /** Armar con fichas: una oración (parts) o una palabra kana por kana (word). */
  | { kind: 'order'; id: string; tiles: string[]; by: 'es' | 'audio'; word?: boolean; retry?: boolean }
  | { kind: 'gap'; id: string; gap: number; opts: string[]; ans: string; retry?: boolean }
  /** Unir parejas: right es el orden de la columna derecha (posiciones de ids). */
  | { kind: 'pairs'; ids: string[]; right: number[]; by: 'reading' | 'meaning' | 'audio'; retry?: boolean; id?: undefined }
  /** Trazar un hiragana de memoria. */
  | { kind: 'trace'; id: string; retry?: boolean }
  /** Escribir en japonés con el teclado: copiando el texto o desde el español. */
  | { kind: 'keys'; id: string; by: 'copy' | 'es'; retry?: boolean }
  /** Decir en voz alta: repitiendo o desde el español. */
  | { kind: 'speak'; id: string; by: 'repeat' | 'es'; retry?: boolean }
  | { kind: 'line'; scene: string; turn: number; retry?: boolean; id?: undefined }
  | { kind: 'scene'; scene: string; turn: number; opts: number[]; picked?: number; retry?: boolean; id?: undefined };

export interface Session {
  type: 'lesson' | 'review';
  lesson?: string;
  mode?: ReviewMode;
  steps: Step[];
  i: number;
  right: number;
  total: number;
  missed: string[];
  retry: boolean;
  level?: Level;
  /** Aciertos seguidos ahora y la mejor serie de la sesión. */
  combo?: number;
  bestCombo?: number;
}

export type ReviewMode = 'due' | 'errors' | 'hira' | 'kata' | 'mix' | 'vocab' | 'frases' | 'trazo' | 'teclado' | 'voz';

export interface State {
  schema: number;
  xp: number;
  days: string[];
  lessons: Record<string, LessonRecord>;
  items: Record<string, SrsRecord>;
  prefs: Prefs;
  activity: Record<string, number>;
  session: Session | null;
  /** Caricaturas vistas: mejor cantidad de aciertos y último día. */
  episodes?: Record<string, { best: number; last: string }>;
  updatedAt: string | null;
  migratedFrom?: string;
}

export type Rng = () => number;
