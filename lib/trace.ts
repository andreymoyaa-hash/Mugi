/* Precisión de un hiragana trazado a mano. Compara cada trazo con el modelo en forma, orden y dirección.
 * Tolera que el carácter entero esté algo corrido o sea un poco más grande o más chico. */
import { strokesOf, type Model, type XY } from './kanaStrokes.ts';
import type { Stroke } from './strokes.ts';

/** Mínimo para aceptar un trazo o un ejercicio de teclado. */
export const MIN_PRECISION = 90;
export type Issue = 'orden' | 'reves' | 'forma' | null;
export interface StrokeScore { score: number; issue: Issue }
export interface TraceScore { precision: number; strokes: StrokeScore[]; missing: number; extra: number }

const N = 36;
const dist = (a: XY, b: XY) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const len = (l: XY[]) => l.reduce((s, p, i) => (i ? s + dist(p, l[i - 1]) : 0), 0);
export function resample(l: XY[], n = N): XY[] {
  const total = len(l);
  if (l.length < 2 || total < 1e-6) return Array.from({ length: n }, () => l[0]);
  const out: XY[] = [l[0]];
  let i = 1, prev = l[0], acc = 0;
  for (let k = 1; k < n - 1; k++) {
    const want = (total * k) / (n - 1);
    while (i < l.length && acc + dist(prev, l[i]) < want) { acc += dist(prev, l[i]); prev = l[i]; i++; }
    const d = i < l.length ? dist(prev, l[i]) : 0, u = d ? (want - acc) / d : 0, q = l[Math.min(i, l.length - 1)];
    out.push([prev[0] + (q[0] - prev[0]) * u, prev[1] + (q[1] - prev[1]) * u]);
  }
  out.push(l[l.length - 1]);
  return out;
}
/** Distancia media entre dos líneas recorridas en el mismo sentido (alineación con holgura corta). */
function gap(a: XY[], b: XY[]): number {
  const W = 5, prev = new Array(N).fill(Infinity), cur = new Array(N).fill(Infinity);
  for (let i = 0; i < N; i++) {
    cur.fill(Infinity);
    for (let j = Math.max(0, i - W); j <= Math.min(N - 1, i + W); j++) {
      const best = i || j ? Math.min(prev[j], j ? cur[j - 1] : Infinity, j ? prev[j - 1] : Infinity) : 0;
      cur[j] = best + dist(a[i], b[j]) * (i && j && best === prev[j - 1] ? 1 : 0.75);
    }
    for (let j = 0; j < N; j++) prev[j] = cur[j];
  }
  return prev[N - 1] / N;
}
const variants = (m: Model): XY[][] => {
  const v = [m.line];
  if (m.hook !== undefined) v.push(m.line.slice(0, m.hook + 1));
  if (m.ring) for (const s of [6, 12, 18]) { const o = m.line.slice(0, -1), r = [...o.slice(s), ...o.slice(0, s)]; v.push([...r, r[0]]); }
  return v.map((x) => resample(x));
};
function fit(line: XY[], m: Model): { d: number; rev: number } {
  /* Un trazo puede quedar un poco corrido respecto de los otros sin que la letra esté mal. */
  const raw = resample(line), ref = resample(m.line), mid = (l: XY[], j: 0 | 1) => l.reduce((t, p) => t + p[j], 0) / N;
  const sx = clamp(mid(ref, 0) - mid(raw, 0), 3), sy = clamp(mid(ref, 1) - mid(raw, 1), 3);
  const a = raw.map(([x, y]): XY => [x + sx, y + sy]), b = [...a].reverse(), vs = variants(m);
  const d = Math.min(...vs.map((v) => gap(a, v))), rev = Math.min(...vs.map((v) => gap(b, v)));
  return m.ring ? { d: Math.min(d, rev), rev: Infinity } : { d, rev };
}
/** De distancia media (en % del lado del cuadro) a puntos: hasta 1 es perfecto y 3,5 da 90. */
const points = (d: number) => Math.max(0, Math.min(100, 100 - Math.max(0, d - 1) * 4));

const clamp = (v: number, m: number) => Math.max(-m, Math.min(m, v));
/** Corrige posición y tamaño del conjunto dentro de un margen; lo que se pase, resta. */
function align(user: XY[][], model: XY[][]): XY[][] {
  const stat = (g: XY[][]) => {
    const p = g.flatMap((l) => resample(l)), x = p.reduce((s, q) => s + q[0], 0) / p.length, y = p.reduce((s, q) => s + q[1], 0) / p.length;
    return { x, y, r: Math.sqrt(p.reduce((s, q) => s + (q[0] - x) ** 2 + (q[1] - y) ** 2, 0) / p.length) || 1 };
  };
  const u = stat(user), m = stat(model), k = Math.max(0.8, Math.min(1.25, m.r / u.r)), dx = clamp(m.x - u.x, 9), dy = clamp(m.y - u.y, 9);
  return user.map((l) => l.map(([x, y]): XY => [u.x + (x - u.x) * k + dx, u.y + (y - u.y) * k + dy]));
}

export function scoreTrace(char: string, drawn: Stroke[]): TraceScore {
  const model = strokesOf(char), user = drawn.filter((s) => s.length).map((s) => s.map((p): XY => [p.x * 100, p.y * 100]));
  if (!model || !user.length) return { precision: 0, strokes: [], missing: model?.length ?? 0, extra: 0 };
  const n = Math.min(user.length, model.length);
  const lines = align(user, model.slice(0, n).map((m) => m.line));
  const strokes = lines.slice(0, n).map((l, i): StrokeScore => {
    const own = fit(l, model[i]), score = points(own.d);
    if (score >= MIN_PRECISION) return { score, issue: null };
    if (own.rev < own.d * 0.6 && points(own.rev) > 60) return { score: Math.min(50, score), issue: 'reves' };
    const other = model.findIndex((m, j) => j !== i && fit(l, m).d < own.d * 0.5 && points(fit(l, m).d) > 70);
    return other >= 0 ? { score: Math.min(50, score), issue: 'orden' } : { score, issue: 'forma' };
  });
  const w = model.slice(0, n).map((m) => Math.sqrt(len(m.line))), sum = w.reduce((a, b) => a + b, 0);
  let precision = strokes.reduce((s, x, i) => s + x.score * w[i], 0) / sum;
  /* Un trazo malo no se esconde detrás de los demás. */
  precision = Math.min(precision, Math.min(...strokes.map((s) => s.score)) + 12);
  const missing = model.length - n, extra = Math.max(0, user.length - model.length);
  precision *= n / Math.max(user.length, model.length);
  return { precision: Math.round(precision), strokes, missing, extra };
}
