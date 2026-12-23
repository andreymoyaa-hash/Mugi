/* Reconocimiento de voz del navegador (Web Speech API), sin servicios propios ni de pago.
 * Según el navegador, el audio puede procesarse en los servidores de su fabricante: por eso se avisa antes
 * de usarlo y se puede apagar en Ajustes. La app no graba ni guarda audio. */
interface Alt { transcript: string }
interface Rec {
  lang: string; interimResults: boolean; maxAlternatives: number; continuous: boolean;
  start(): void; stop(): void; abort(): void;
  onresult: ((e: { results: ArrayLike<ArrayLike<Alt> & { isFinal: boolean }> }) => void) | null;
  onerror: ((e: { error: string }) => void) | null; onend: (() => void) | null;
}
type RecClass = new () => Rec;
const cls = (): RecClass | null => {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as { SpeechRecognition?: RecClass; webkitSpeechRecognition?: RecClass };
  return w.SpeechRecognition || w.webkitSpeechRecognition || null;
};
/* Algunos navegadores traen la función pero su servicio no responde: se descubre al primer intento. */
let broken = false;
export const canListen = () => !broken && !!cls();

export type ListenError = 'permiso' | 'silencio' | 'red' | 'no-disponible';
export interface Listening { stop: () => void; abort: () => void }
/** Escucha una frase en japonés. Llama una sola vez a onDone (con alternativas) o a onError. */
export function listen(o: { onInterim: (t: string) => void; onDone: (alts: string[]) => void; onError: (e: ListenError) => void }): Listening | null {
  const C = cls();
  if (!C) { o.onError('no-disponible'); return null; }
  const r = new C();
  r.lang = 'ja-JP'; r.interimResults = true; r.maxAlternatives = 5; r.continuous = false;
  let over = false, last = '';
  const finish = (f: () => void) => { if (over) return; over = true; clearTimeout(timer); f(); };
  const timer = setTimeout(() => { try { r.stop(); } catch { /* ya terminó */ } setTimeout(() => finish(() => (last ? o.onDone([last]) : o.onError('silencio'))), 1500); }, 10_000);
  r.onresult = (e) => {
    const all = Array.from(e.results), end = all[all.length - 1];
    last = all.map((x) => x[0].transcript).join('');
    if (!end?.isFinal) { o.onInterim(last); return; }
    const head = all.slice(0, -1).map((x) => x[0].transcript).join('');
    finish(() => o.onDone([last, ...Array.from(end).map((a) => head + a.transcript)]));
    try { r.stop(); } catch { /* ya terminó */ }
  };
  r.onerror = (e) => finish(() => {
    if (e.error === 'not-allowed') o.onError('permiso');
    else if (e.error === 'no-speech' || e.error === 'aborted') o.onError('silencio');
    else if (e.error === 'network') o.onError('red');
    else { broken = true; o.onError('no-disponible'); }
  });
  r.onend = () => finish(() => (last ? o.onDone([last]) : o.onError('silencio')));
  try { r.start(); } catch { finish(() => o.onError('no-disponible')); return null; }
  return { stop: () => { try { r.stop(); } catch { /* ya terminó */ } }, abort: () => { over = true; clearTimeout(timer); try { r.abort(); } catch { /* ya terminó */ } } };
}
