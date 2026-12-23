/* Audio japonés: voz ja-JP del dispositivo; dentro de Claude, voz de respaldo.
 * Espera a que carguen las voces (voiceschanged), detiene el audio anterior. El micrófono va aparte (lib/speech.ts).
 * Si no hay voz, la app cambia la escucha por una lectura equivalente: un fallo de audio no es un error. */
import { hostTts, type HostTts } from './platform.ts';

type Listener = () => void;
const st: { voice: SpeechSynthesisVoice | null; tts: HostTts | null; checked: boolean; listeners: Set<Listener> } = {
  voice: null, tts: null, checked: false, listeners: new Set(),
};
const notify = () => st.listeners.forEach((f) => f());

function pickVoice() {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  const vs = speechSynthesis.getVoices();
  st.voice = vs.find((v) => /^ja[-_]JP/i.test(v.lang)) || vs.find((v) => /^ja/i.test(v.lang)) || null;
}

let started = false;
export function initAudio() {
  if (started || typeof window === 'undefined') return;
  started = true;
  if ('speechSynthesis' in window) {
    pickVoice();
    speechSynthesis.addEventListener?.('voiceschanged', () => { pickVoice(); st.checked = true; notify(); });
  }
  /* Algunas plataformas nunca disparan voiceschanged: se decide tras una espera corta. */
  setTimeout(() => { pickVoice(); st.checked = true; notify(); }, 1500);
  hostTts().then((t) => { st.tts = t; if (t) { st.checked = true; notify(); } });
}
export const audioState = () => ({ available: !!st.voice || !!st.tts, checked: st.checked, voiceName: st.voice?.name || (st.tts ? 'Voz de Claude' : null) });
export function subscribeAudio(f: Listener) { st.listeners.add(f); return () => { st.listeners.delete(f); }; }

export function stopAudio() {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) speechSynthesis.cancel();
  try { st.tts?.stop(); } catch { /* nada que detener */ }
}

/** Reproduce texto en japonés. Resuelve false si no se pudo (sin voz o error), nunca lanza. */
export function speak(text: string, rate = 0.85): Promise<boolean> {
  stopAudio();
  return new Promise((resolve) => {
    if (st.voice) {
      try {
        const u = new SpeechSynthesisUtterance(text);
        u.lang = 'ja-JP'; u.voice = st.voice; u.rate = rate;
        u.onend = () => resolve(true);
        u.onerror = () => resolve(false);
        speechSynthesis.speak(u);
        return;
      } catch { /* se intenta la voz de respaldo */ }
    }
    if (st.tts) {
      st.tts.speak(text, { language: 'ja', rate: Math.max(0.7, rate) }).then(() => resolve(true)).catch((e: { code?: string }) => {
        if (e && e.code === 'not_granted') { st.tts = null; notify(); }
        resolve(false);
      });
      return;
    }
    resolve(false);
  });
}
