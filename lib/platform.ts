/* Adaptador opcional para cuando la app corre dentro de Claude (vista previa como Artifact).
 * Ahí existen una copia del progreso en la cuenta, una voz de respaldo y descargas.
 * En Vercel o cualquier hosting normal window.claude no existe y todo esto queda apagado:
 * la app funciona igual, con progreso local y exportación por archivo. */

interface DocSnap { exists: boolean; data(): { json: string; updatedAt?: string }; metadata?: { fromCache?: boolean } }
interface DocRef { get(): Promise<DocSnap>; set(v: { json: string; updatedAt: string | null }): Promise<void> }
interface ClaudeHost {
  use(cap: 'db'): Promise<{ doc(path: string): DocRef } | null>;
  use(cap: 'user'): Promise<{ id(): Promise<string | null> } | null>;
  use(cap: 'tts'): Promise<HostTts | null>;
  use(cap: 'downloads'): Promise<{ save(o: { filename: string; data: string; mimeType: string }): Promise<void> } | null>;
}
export interface HostTts { speak(text: string, o: { language: string; rate: number }): Promise<void>; stop(): void }

const host = (): ClaudeHost | null => {
  if (typeof window === 'undefined') return null;
  const c = (window as unknown as { claude?: ClaudeHost }).claude;
  return c && typeof c.use === 'function' ? c : null;
};
export const inClaude = () => !!host();

/** Copia del progreso en la cuenta (misma ruta que usó Nioli β, para no perder lo guardado). */
export async function accountDoc(): Promise<DocRef | null> {
  const h = host();
  if (!h) return null;
  try {
    const [db, user] = await Promise.all([h.use('db'), h.use('user')]);
    if (!db || !user) return null;
    const uid = await user.id();
    return uid ? db.doc('data/users/' + uid + '/progress') : null;
  } catch {
    return null;
  }
}

export async function hostTts(): Promise<HostTts | null> {
  const h = host();
  if (!h) return null;
  try { return await h.use('tts'); } catch { return null; }
}

/** Descarga un archivo de texto: con la ayuda de Claude si existe; si no, con un enlace normal.
 * Devuelve false si no se pudo; la interfaz ofrece entonces copiar el texto. */
export async function downloadText(name: string, data: string, type = 'application/json'): Promise<boolean> {
  const h = host();
  if (h) {
    const dl = await h.use('downloads').catch(() => null);
    if (!dl) return false;
    try { await dl.save({ filename: name, data, mimeType: type }); return true; } catch { return false; }
  }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([data], { type }));
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  return true;
}
