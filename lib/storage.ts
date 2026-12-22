/* Persistencia local versionada y migración.
 *
 * Claves leídas (nunca se borran ni se sobrescriben las antiguas):
 *   mugi.japones.v1        estado actual (schema 3)
 *   nioli.nihongo.v2       Nioli no Nihongo β 0.2–0.4 (schema 2): se lee si no hay estado de Mugi
 *   nioli.nihongo.alpha.v1 alfa {done, xp, days, missed}: se migra si no hay nada más nuevo
 * localStorage no sincroniza dispositivos: para pasar de PC a celular se exporta/importa,
 * o se usa la copia en la cuenta cuando la app corre dentro de Claude (lib/platform.ts). */
import { emptyState, isAlpha, migrateAlpha, validateState } from './engine.ts';
import type { Index, State } from './types.ts';

export const KEY = 'mugi.japones.v1';
export const LEGACY_BETA_KEY = 'nioli.nihongo.v2';
export const ALPHA_KEY = 'nioli.nihongo.alpha.v1';

export interface Loaded {
  state: State;
  from: 'mugi' | 'nioli-beta' | 'alpha' | 'new';
  storage: boolean;
  /** Mensaje para la persona si algo guardado no se pudo leer (se conserva intacto). */
  warning?: string;
  unknown?: string[];
}

function storageOk(): boolean {
  try {
    const k = '__mugi_test__';
    localStorage.setItem(k, '1');
    localStorage.removeItem(k);
    return true;
  } catch {
    return false;
  }
}

export function load(idx: Index, today: string): Loaded {
  if (typeof window === 'undefined' || !storageOk()) return { state: emptyState(), from: 'new', storage: false };
  const read = (k: string) => { try { return localStorage.getItem(k); } catch { return null; } };
  const cur = read(KEY);
  if (cur) {
    try { return { state: validateState(JSON.parse(cur)), from: 'mugi', storage: true }; }
    catch {
      /* No se pisa lo que no se entiende: se guarda una copia aparte y se empieza de cero. */
      try { localStorage.setItem(KEY + '.ilegible.' + Date.now(), cur); } catch { /* sin espacio */ }
      return { state: emptyState(), from: 'new', storage: true, warning: 'No pude leer el progreso guardado. Guardé una copia aparte y empecé de cero.' };
    }
  }
  const beta = read(LEGACY_BETA_KEY);
  if (beta) {
    try { const s = validateState(JSON.parse(beta)); s.session = null; return { state: s, from: 'nioli-beta', storage: true }; }
    catch { /* se intenta la alfa */ }
  }
  const alpha = read(ALPHA_KEY);
  if (alpha) {
    try {
      const raw = JSON.parse(alpha);
      if (isAlpha(raw)) { const m = migrateAlpha(raw, idx, today); return { state: m.state, from: 'alpha', storage: true, unknown: m.unknown }; }
    } catch { /* formato desconocido: se ignora sin tocarlo */ }
  }
  return { state: emptyState(), from: 'new', storage: true };
}

export function save(state: State): boolean {
  try { localStorage.setItem(KEY, JSON.stringify(state)); return true; } catch { return false; }
}

/** Archivo de exportación: el mismo estado validable más datos de procedencia. */
export function exportText(state: State): string {
  return JSON.stringify({ ...state, session: null, app: 'Mugi Aprende Japonés', exportedAt: new Date().toISOString() }, null, 2);
}
