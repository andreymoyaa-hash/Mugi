'use client';
import { useCallback, useEffect, useImperativeHandle, useRef, type Ref } from 'react';
import { addPoint, lineWidth, toNorm, type Stroke } from '@/lib/strokes';

export interface CanvasApi { undo: () => void; clear: () => void }

/** Lienzo de papel con cuadrícula suave y guía opcional (una fuente impresa, no un orden de trazos).
 * Pointer Events con captura: mouse, lápiz y tacto. touch-action:none solo aquí. */
export function WritingCanvas({ char, guide, strokes, onChange, apiRef, label, locked, tone, overlay }: {
  char: string; guide: boolean; strokes: Stroke[]; onChange: (s: Stroke[]) => void; apiRef: Ref<CanvasApi>; label: string;
  /** No admite trazos nuevos. */
  locked?: boolean;
  /** Color de cada trazo ya hecho (para marcar cuáles revisar). */
  tone?: (i: number) => string | undefined;
  /** Dibujo por debajo de la tinta, en píxeles del lienzo. */
  overlay?: (g: CanvasRenderingContext2D, size: number) => void;
}) {
  const wrap = useRef<HTMLDivElement>(null);
  const cv = useRef<HTMLCanvasElement>(null);
  const cur = useRef<{ id: number; s: Stroke } | null>(null);
  const strokesRef = useRef(strokes);
  strokesRef.current = strokes;

  const draw = useCallback(() => {
    const c = cv.current, w = wrap.current;
    if (!c || !w) return;
    const css = w.clientWidth, dpr = window.devicePixelRatio || 1, size = Math.round(css * dpr);
    if (c.width !== size) { c.width = size; c.height = size; }
    const g = c.getContext('2d')!;
    g.clearRect(0, 0, size, size);
    /* Cuadrícula: cruz punteada al centro */
    g.save();
    g.strokeStyle = '#A8A49D'; g.lineWidth = Math.max(1, dpr); g.setLineDash([6 * dpr, 6 * dpr]);
    g.beginPath(); g.moveTo(size / 2, 0); g.lineTo(size / 2, size); g.moveTo(0, size / 2); g.lineTo(size, size / 2); g.stroke();
    g.restore();
    if (guide) {
      g.save();
      g.fillStyle = 'rgba(22,31,43,.16)';
      g.font = `400 ${Math.round(size * 0.78)}px "Noto Sans JP Variable", "Yu Gothic", "Hiragino Kaku Gothic ProN", sans-serif`;
      g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText(char, size / 2, size * 0.53);
      g.restore();
    }
    if (overlay) { g.save(); overlay(g, size); g.restore(); }
    g.lineCap = 'round'; g.lineJoin = 'round';
    const all = cur.current ? [...strokesRef.current, cur.current.s] : strokesRef.current;
    for (const [i, s] of all.entries()) {
      if (!s.length) continue;
      g.strokeStyle = tone?.(i) || '#161F2B';
      if (s.length === 1) { g.fillStyle = g.strokeStyle; g.beginPath(); g.arc(s[0].x * size, s[0].y * size, lineWidth(size, s[0].p) / 2, 0, Math.PI * 2); g.fill(); continue; }
      for (let j = 1; j < s.length; j++) {
        g.lineWidth = lineWidth(size, s[j].p);
        g.beginPath(); g.moveTo(s[j - 1].x * size, s[j - 1].y * size); g.lineTo(s[j].x * size, s[j].y * size); g.stroke();
      }
    }
  }, [char, guide, tone, overlay]);

  useEffect(() => { draw(); }, [draw, strokes]);
  /* Redibuja al cambiar de tamaño o de zoom (devicePixelRatio); los puntos normalizados se conservan. */
  useEffect(() => {
    const ro = new ResizeObserver(() => draw());
    if (wrap.current) ro.observe(wrap.current);
    let mq: MediaQueryList | null = null;
    const onDpr = () => { draw(); listen(); };
    const listen = () => { mq?.removeEventListener('change', onDpr); mq = matchMedia(`(resolution: ${window.devicePixelRatio}dppx)`); mq.addEventListener('change', onDpr); };
    listen();
    document.fonts?.ready.then(() => draw());
    return () => { ro.disconnect(); mq?.removeEventListener('change', onDpr); };
  }, [draw]);

  useImperativeHandle(apiRef, () => ({
    undo: () => onChange(strokesRef.current.slice(0, -1)),
    clear: () => onChange([]),
  }), [onChange]);

  const pos = (e: React.PointerEvent) => {
    const r = cv.current!.getBoundingClientRect();
    return toNorm(e.clientX - r.left, e.clientY - r.top, r.width, e.pointerType === 'pen' ? e.pressure : 0.5);
  };
  return (
    <div className="canvas-wrap" ref={wrap}>
      <canvas ref={cv} role="img" aria-label={label}
        onPointerDown={(e) => {
          if (e.button !== 0 && e.pointerType === 'mouse') return;
          if (locked || cur.current) return; /* un solo dedo a la vez */
          e.currentTarget.setPointerCapture(e.pointerId);
          cur.current = { id: e.pointerId, s: [pos(e)] };
          draw();
        }}
        onPointerMove={(e) => {
          if (!cur.current || cur.current.id !== e.pointerId) return;
          const evs = (e.nativeEvent as PointerEvent).getCoalescedEvents?.() || [];
          const r = cv.current!.getBoundingClientRect();
          if (evs.length) evs.forEach((ev) => addPoint(cur.current!.s, toNorm(ev.clientX - r.left, ev.clientY - r.top, r.width, ev.pointerType === 'pen' ? ev.pressure : 0.5)));
          else addPoint(cur.current.s, pos(e));
          draw();
        }}
        onPointerUp={(e) => {
          if (!cur.current || cur.current.id !== e.pointerId) return;
          const s = cur.current.s; cur.current = null;
          onChange([...strokesRef.current, s]);
        }}
        onPointerCancel={(e) => {
          /* El sistema interrumpió el gesto (llamada, desplazamiento): se descarta ese trazo. */
          if (cur.current && cur.current.id === e.pointerId) { cur.current = null; draw(); }
        }}
      />
    </div>
  );
}
