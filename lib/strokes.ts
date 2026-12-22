/* Modelo de trazos del lienzo de escritura. Los puntos se guardan normalizados (0–1) respecto
 * del lado del lienzo, así el dibujo sobrevive a cambios de tamaño, zoom y devicePixelRatio.
 * No hay evaluación de trazos: la práctica es libre y la app no puntúa la escritura. */
export interface Pt { x: number; y: number; p: number }
export type Stroke = Pt[];

const clamp = (n: number) => Math.min(1, Math.max(0, n));
/** Convierte una posición del puntero (px CSS relativos al lienzo) a coordenadas normalizadas. */
export function toNorm(px: number, py: number, sizeCss: number, pressure = 0.5): Pt {
  return { x: clamp(px / sizeCss), y: clamp(py / sizeCss), p: pressure > 0 ? pressure : 0.5 };
}
/** Agrega un punto si se movió lo suficiente (evita miles de puntos casi iguales). */
export function addPoint(s: Stroke, pt: Pt, minDist = 0.002): Stroke {
  const last = s[s.length - 1];
  if (last && Math.hypot(pt.x - last.x, pt.y - last.y) < minDist) return s;
  s.push(pt);
  return s;
}
export const undo = (all: Stroke[]): Stroke[] => all.slice(0, -1);
export const clear = (): Stroke[] => [];
/** Grosor en px de dispositivo: proporcional al lienzo, con un poco de presión para lápices. */
export const lineWidth = (sizeDev: number, p: number) => sizeDev * (0.034 + 0.018 * (p - 0.5));
