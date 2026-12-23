'use client';
/* Única fuente de datos de la app. El estado vive en un ref mutable (el motor modifica en sitio)
 * y `update` guarda, sincroniza y vuelve a dibujar. Todo lo que se muestra (progreso, repasos,
 * racha, logros) se calcula a partir de este estado; ningún componente guarda copias. */
import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useRef, useState, type ReactNode } from 'react';
import { content } from '@/lib/content';
import * as E from '@/lib/engine';
import { audioState, initAudio, speak, stopAudio, subscribeAudio } from '@/lib/audio';
import { accountDoc, inClaude } from '@/lib/platform';
import { canListen } from '@/lib/speech';
import { load, save } from '@/lib/storage';
import type { Index, Level, ReviewMode, Session, State } from '@/lib/types';

export type Page = 'inicio' | 'curso' | 'leccion' | 'practica' | 'resultado' | 'repasar' | 'escribir' | 'progreso' | 'ajustes' | 'episodio';
export interface Route { page: Page; id?: string }
export interface Result {
  kind: 'lesson' | 'review';
  lesson?: string;
  mode?: ReviewMode;
  passed: boolean;
  ratio: number;
  xp: number;
  right: number;
  total: number;
  missed: string[];
  newAch: string[];
  level: Level;
  newStamp: boolean;
  bestCombo: number;
}
export type SyncStatus = 'local' | 'cuenta' | 'sin-almacenamiento';

interface Ctx {
  idx: Index;
  state: State;
  today: string;
  route: Route;
  go: (r: Route | Page) => void;
  update: (fn: (s: State) => void, opts?: { now?: boolean }) => void;
  replaceState: (s: State) => void;
  startLesson: (id: string, level?: Level) => void;
  startReview: (mode: ReviewMode) => void;
  resume: () => void;
  exitSession: () => void;
  finish: () => void;
  result: Result | null;
  audio: { available: boolean; checked: boolean; voiceName: string | null };
  say: (kana: string, rate?: number) => Promise<boolean>;
  toast: (msg: string) => void;
  toastMsg: string | null;
  sync: SyncStatus;
  loadInfo: { from: string; warning?: string; unknown?: string[] } | null;
}
const AppCtx = createContext<Ctx | null>(null);
export const useApp = () => {
  const c = useContext(AppCtx);
  if (!c) throw new Error('useApp fuera de AppProvider');
  return c;
};

const PAGES: Page[] = ['inicio', 'curso', 'leccion', 'practica', 'resultado', 'repasar', 'escribir', 'progreso', 'ajustes', 'episodio'];
function parseHash(h: string): Route {
  const [p, raw] = h.replace(/^#\/?/, '').split('/');
  let id = raw;
  try { id = raw ? decodeURIComponent(raw) : raw; } catch { /* id tal cual */ }
  const page = (PAGES as string[]).includes(p) ? (p as Page) : 'inicio';
  return { page, id: id || undefined };
}
const toHash = (r: Route) => '#/' + r.page + (r.id ? '/' + encodeURIComponent(r.id) : '');
const rng = () => Math.random();

export function AppProvider({ children }: { children: ReactNode }) {
  const idx = useMemo(() => E.indexContent(content), []);
  const stateRef = useRef<State>(E.emptyState());
  const [, force] = useReducer((x: number) => x + 1, 0);
  const [ready, setReady] = useState(false);
  const [route, setRoute] = useState<Route>({ page: 'inicio' });
  const [result, setResult] = useState<Result | null>(null);
  const [audio, setAudio] = useState(audioState());
  const [toastMsg, setToast] = useState<string | null>(null);
  const [sync, setSync] = useState<SyncStatus>('local');
  const [loadInfo, setLoadInfo] = useState<Ctx['loadInfo']>(null);
  const [today, setToday] = useState(() => E.dayStr());
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const remote = useRef<{ ref: Awaited<ReturnType<typeof accountDoc>>; writing: boolean; pending: boolean }>({ ref: null, writing: false, pending: false });
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const toast = useCallback((msg: string) => {
    setToast(msg);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 3800);
  }, []);

  const pushRemote = useCallback(() => {
    const r = remote.current;
    if (!r.ref) return;
    if (r.writing) { r.pending = true; return; }
    r.writing = true;
    const s = stateRef.current;
    r.ref.set({ json: JSON.stringify(s), updatedAt: s.updatedAt }).catch(() => setSync('local')).finally(() => {
      r.writing = false;
      if (r.pending) { r.pending = false; setTimeout(pushRemote, 1500); }
    });
  }, []);

  const persist = useCallback((now?: boolean) => {
    if (saveTimer.current) clearTimeout(saveTimer.current);
    const run = () => { if (!save(stateRef.current)) setSync('sin-almacenamiento'); pushRemote(); };
    if (now) run(); else saveTimer.current = setTimeout(run, 250);
  }, [pushRemote]);

  const update = useCallback((fn: (s: State) => void, opts?: { now?: boolean }) => {
    fn(stateRef.current);
    stateRef.current.updatedAt = new Date().toISOString();
    persist(opts?.now);
    force();
  }, [persist]);

  const replaceState = useCallback((s: State) => {
    stateRef.current = s;
    s.updatedAt = new Date().toISOString();
    persist(true);
    force();
  }, [persist]);

  /* Carga inicial: local (con migración), después la copia en la cuenta si la app corre en Claude. */
  useEffect(() => {
    const t = E.dayStr();
    const l = load(idx, t);
    stateRef.current = l.state;
    if (!l.storage) setSync('sin-almacenamiento');
    if (l.from === 'nioli-beta' || l.from === 'alpha') { save(l.state); }
    setLoadInfo({ from: l.from, warning: l.warning, unknown: l.unknown });
    setRoute(parseHash(location.hash));
    setReady(true);
    initAudio();
    const off = subscribeAudio(() => setAudio(audioState()));
    const onHash = () => { setRoute(parseHash(location.hash)); window.scrollTo(0, 0); };
    addEventListener('hashchange', onHash);
    /* Cambio de día con la app abierta (medianoche): se recalculan repasos y racha. */
    const tick = setInterval(() => setToday((d) => (E.dayStr() !== d ? E.dayStr() : d)), 60_000);
    (async () => {
      if (!inClaude()) return;
      const ref = await accountDoc();
      if (!ref) return;
      try {
        const snap = await ref.get();
        if (snap.metadata?.fromCache) return;
        remote.current.ref = ref;
        setSync('cuenta');
        const cur = stateRef.current;
        if (snap.exists) {
          const r = E.validateState(JSON.parse(snap.data().json));
          if (r.updatedAt && (!cur.updatedAt || r.updatedAt > cur.updatedAt)) {
            stateRef.current = r; save(r); force();
          } else if (cur.updatedAt && cur.updatedAt !== r.updatedAt) pushRemote();
        } else if (cur.updatedAt) pushRemote();
      } catch { /* sin copia en la cuenta: la app sigue con lo local */ }
    })();
    return () => { off(); removeEventListener('hashchange', onHash); clearInterval(tick); };
  }, [idx, pushRemote]);

  const go = useCallback((r: Route | Page) => {
    const next = typeof r === 'string' ? { page: r } : r;
    stopAudio();
    if (location.hash !== toHash(next) && decodeURIComponent(location.hash) !== decodeURIComponent(toHash(next))) location.hash = toHash(next);
    else setRoute(next);
  }, []);

  const startSession = useCallback((s: Session) => {
    update((st) => { st.session = s; }, { now: true });
    go('practica');
  }, [update, go]);

  const startLesson = useCallback((id: string, level?: Level) => {
    const l = idx.lessons.find((x) => x.id === id);
    if (l) startSession(E.lessonSession(l, idx, rng, level || stateRef.current.prefs.level, canListen() && stateRef.current.prefs.mic !== 'no'));
  }, [idx, startSession]);

  const startReview = useCallback((mode: ReviewMode) => {
    const s = E.reviewSession(mode, stateRef.current, idx, E.dayStr(), rng);
    if (!s.steps.length) { toast(mode === 'errors' ? 'No tenés errores pendientes.' : 'Todavía no hay elementos para este repaso.'); return; }
    startSession(s);
  }, [idx, startSession, toast]);

  const resume = useCallback(() => { if (stateRef.current.session) go('practica'); }, [go]);

  const exitSession = useCallback(() => {
    const s = stateRef.current.session;
    persist(true);
    toast('Tu avance quedó guardado. Podés retomarlo desde Inicio.');
    if (s?.type === 'lesson' && s.lesson) go({ page: 'leccion', id: s.lesson });
    else go('repasar');
  }, [go, persist, toast]);

  const finish = useCallback(() => {
    const st = stateRef.current, s = st.session;
    if (!s) return;
    const t = E.dayStr(), before = E.earned(st, t);
    const level = s.level || 'normal', bestCombo = s.bestCombo || 0;
    let res: Result;
    if (s.type === 'lesson' && s.lesson) {
      const f = E.finishLesson(st, s.lesson, s.right, s.total, t, level);
      res = { kind: 'lesson', lesson: s.lesson, ...f, right: s.right, total: s.total, missed: [...new Set(s.missed)], newAch: [], level, bestCombo };
    } else {
      E.touchDay(st, t);
      res = { kind: 'review', mode: s.mode, passed: true, ratio: s.total ? s.right / s.total : 0, xp: 0, right: s.right, total: s.total, missed: [...new Set(s.missed)], newAch: [], level, bestCombo, newStamp: false };
    }
    res.newAch = E.earned(st, t).filter((id) => !before.includes(id));
    st.session = null;
    st.updatedAt = new Date().toISOString();
    persist(true);
    setResult(res);
    go('resultado');
  }, [go, persist]);

  const say = useCallback((kana: string, rate?: number) => speak(kana, rate ?? stateRef.current.prefs.rate).then((ok) => {
    if (!ok && audioState().available) toast('No se pudo reproducir el audio.');
    return ok;
  }), [toast]);

  /* «Movimiento: Suave» apaga las animaciones continuas (globals.css); la preferencia del sistema también. */
  const motion = stateRef.current.prefs.motion;
  useEffect(() => { document.documentElement.dataset.motion = motion; }, [motion]);

  /* Gancho de solo lectura para las pruebas de navegador (tests/e2e): el índice del curso. */
  useEffect(() => { (window as unknown as { __mugiIdx?: Index }).__mugiIdx = idx; }, [idx]);
  const value: Ctx = {
    idx, state: stateRef.current, today, route, go, update, replaceState, startLesson, startReview, resume, exitSession, finish,
    result, audio, say, toast, toastMsg, sync, loadInfo,
  };
  if (!ready) return <div className="boot" aria-busy="true" />;
  return <AppCtx.Provider value={value}>{children}</AppCtx.Provider>;
}
