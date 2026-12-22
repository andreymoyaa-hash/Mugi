/* Tipos compartidos del curso, el estado guardado y las sesiones. */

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

export interface Item extends RawItem {
  id: string;
  kind: Mode;
  lesson: string;
  unit: number;
  script: Script;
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
}

export interface Index {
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
  last: string | null;
}

export interface Prefs {
  name: string;
  romaji: RomajiPref;
  furigana: boolean;
  rate: number;
  goal: number;
  guide: boolean;
}

export type Dir = 'reading' | 'meaning' | 'listen' | 'toJp' | 'toKana' | 'contrast' | 'typed';

export type Step =
  | { kind: 'mc'; id: string; dir: Dir; opts: string[]; ans: string; listenKana?: boolean; retry?: boolean }
  | { kind: 'type'; id: string; dir: 'typed'; retry?: boolean }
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
}

export type ReviewMode = 'due' | 'errors' | 'hira' | 'kata' | 'mix' | 'vocab';

export interface State {
  schema: number;
  xp: number;
  days: string[];
  lessons: Record<string, LessonRecord>;
  items: Record<string, SrsRecord>;
  prefs: Prefs;
  activity: Record<string, number>;
  session: Session | null;
  updatedAt: string | null;
  migratedFrom?: string;
}

export type Rng = () => number;
