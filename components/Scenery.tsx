'use client';
import { useEffect, useRef } from 'react';
import { PICS, PIC_OF } from '@/lib/pics';
import { SCENERY, skyline, stars, trainSide, type SceneryName } from '@/lib/scenery';
import type { Item, Level } from '@/lib/types';

/* Los SVG son constantes del propio código (lib/pics.ts y lib/scenery.ts), nunca texto de la persona. */
const html = (s: string) => ({ __html: s });

export const hasPic = (x: Pick<Item, 'kana'>) => !!PIC_OF[x.kana];
/** Dibujo de una palabra o frase; no muestra nada si no hay uno. */
export function Pic({ x, size = 64, className }: { x: Pick<Item, 'kana'>; size?: number; className?: string }) {
  const n = PIC_OF[x.kana];
  if (!n) return null;
  return <svg className={'pic ' + (className || '')} width={size} height={size} viewBox="0 0 64 64" aria-hidden="true" focusable="false" dangerouslySetInnerHTML={html(`<rect width="64" height="64" rx="14" fill="#293D51"/>${PICS[n]}`)} />;
}

/** Paisaje panorámico (estación, restaurante, calle…). */
export function Backdrop({ name, className }: { name: SceneryName; className?: string }) {
  return <svg className={'backdrop ' + (className || '')} viewBox="0 0 800 220" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false" dangerouslySetInnerHTML={html(SCENERY[name])} />;
}

const FAR = stars(7, 1500, 46, 40) + skyline({ seed: 70, w: 1500, base: 78, min: 14, max: 46, color: '#22344A', win: '#BBC7D3', lit: 0.1, unit: 10 });
const NEAR = skyline({ seed: 71, w: 2000, base: 82, min: 10, max: 38, color: '#304860', win: '#E9C46A', lit: 0.3 });
const TRAIN = trainSide(118);

/** El viaje: cada respuesta mueve el tren hacia la próxima estación. También es la barra de avance.
 *  Los faroles se encienden con los aciertos seguidos; el semáforo dice cómo fue la última respuesta. */
export function Journey({ i, total, answered, correct, combo }: { i: number; total: number; answered: boolean; correct?: boolean; combo: number }) {
  const p = Math.min(1, (i + (answered ? 1 : 0)) / Math.max(1, total));
  const lit = Math.min(5, combo);
  return (
    <div className="journey" role="progressbar" aria-label="Avance del viaje" aria-valuemin={0} aria-valuemax={total} aria-valuenow={i}>
      <svg className="j-far" width="1500" height="96" viewBox="0 0 1500 96" style={{ transform: `translateX(${-p * 220}px)` }} aria-hidden="true" dangerouslySetInnerHTML={html(FAR)} />
      <svg className="j-near" width="2000" height="96" viewBox="0 0 2000 96" style={{ transform: `translateX(${-p * 700}px)` }} aria-hidden="true" dangerouslySetInnerHTML={html(NEAR)} />
      <div className="j-lamps" aria-hidden="true">
        {[0, 1, 2, 3, 4].map((k) => <span key={k} className={'lamp' + (k < lit ? ' on' : '')}><i /></span>)}
        {combo > 1 && <b key={combo} className="j-combo">{combo} seguidas</b>}
      </div>
      <div className={'j-signal' + (answered ? (correct ? ' go' : ' halt') : '')} aria-hidden="true"><i /><i /></div>
      <div className="j-track" aria-hidden="true">
        <i className="j-done" style={{ width: p * 100 + '%' }} />
        {Array.from({ length: total + 1 }, (_, k) => <span key={k} className={'tie' + (k / total <= p ? ' past' : '') + (k === total ? ' end' : '')} style={{ left: (k / total) * 100 + '%' }} />)}
      </div>
      <svg className="j-train" width="128" height="40" viewBox="0 0 128 40" style={{ left: `calc(${p * 100}% - ${p * 128}px)` }} aria-hidden="true" dangerouslySetInnerHTML={html(TRAIN)} />
    </div>
  );
}

/** Partículas del héroe según la estación del año en Japón: nieve, pétalos, luciérnagas u hojas. */
export function Season({ month }: { month: number }) {
  const kind = month === 12 || month <= 2 ? 'nieve' : month <= 5 ? 'petalo' : month <= 8 ? 'luz' : 'hoja';
  return <div className={'season ' + kind} aria-hidden="true">{Array.from({ length: 16 }, (_, k) => <i key={k} style={{ left: ((k * 37) % 100) + '%', animationDelay: `-${(k * 1.7) % 13}s`, animationDuration: 9 + (k % 5) * 2 + 's', ['--s' as string]: 0.6 + (k % 4) * 0.25 }} />)}</div>;
}

/** Profundidad suave del héroe: las capas siguen al puntero. Escribe variables CSS, sin volver a dibujar React. */
export function useParallax<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || !matchMedia('(hover: hover) and (prefers-reduced-motion: no-preference)').matches) return;
    const move = (e: PointerEvent) => {
      const b = el.getBoundingClientRect();
      el.style.setProperty('--px', String(((e.clientX - b.left) / b.width - 0.5).toFixed(3)));
      el.style.setProperty('--py', String(((e.clientY - b.top) / b.height - 0.5).toFixed(3)));
    };
    const out = () => { el.style.setProperty('--px', '0'); el.style.setProperty('--py', '0'); };
    el.addEventListener('pointermove', move); el.addEventListener('pointerleave', out);
    return () => { el.removeEventListener('pointermove', move); el.removeEventListener('pointerleave', out); };
  }, []);
  return ref;
}

// ───────── Sellos de estación (駅スタンプ) ─────────
const GLYPH = ['あ', 'か', 'た', 'は', 'や', 'が', '猫', 'ア', 'サ', 'ナ', 'マ', 'ガ', 'ゃ', 'ッ', '朝', '名', '何', '此', '数', '食', 'を', '好', '駅', '店', '丼', '円', '右', '宿', '助', '旅'];
const INK = ['#8C949B', '#3E6E99', '#2B7566', '#B8402C'];
export const LEVEL_NAME: Record<Level, string> = { tranquilo: 'Tranquilo', normal: 'Normal', reto: 'Reto' };
/** Sello de una lección. Cada nivel tiene su forma y su tinta: círculo azul, octágono verde, flor bermellón. */
export function Stamp({ index, top, size = 96, className }: { index: number; top: number; size?: number; className?: string }) {
  const k = INK[top] || INK[0], code = String(index + 1).padStart(2, '0');
  const poly = (n: number, a: number, b: number) => Array.from({ length: n * 2 }, (_, i) => { const t = (i * Math.PI) / n - Math.PI / 2, R = i % 2 ? b : a; return `${(50 + R * Math.cos(t)).toFixed(1)},${(50 + R * Math.sin(t)).toFixed(1)}`; }).join(' ');
  const shape = top === 3 ? <><polygon points={poly(18, 47, 42.5)} fill="none" stroke={k} strokeWidth="3" strokeLinejoin="round" /><circle cx="50" cy="50" r="37" fill="none" stroke={k} strokeWidth="1.6" /></>
    : top === 2 ? <><polygon points={poly(4, 47, 47)} fill="none" stroke={k} strokeWidth="3.4" strokeLinejoin="round" /><polygon points={poly(4, 41, 41)} fill="none" stroke={k} strokeWidth="1.3" /></>
    : <><circle cx="50" cy="50" r="45" fill="none" stroke={k} strokeWidth="3.4" strokeDasharray={top ? undefined : '3 6'} />{top === 1 && <circle cx="50" cy="50" r="39.5" fill="none" stroke={k} strokeWidth="1.3" />}</>;
  return (
    <svg className={'stamp ' + (className || '')} width={size} height={size} viewBox="0 0 100 100" aria-hidden="true" focusable="false" style={{ rotate: top ? ((index * 47) % 21) - 10 + 'deg' : undefined }}>
      {shape}
      <text x="50" y="61" textAnchor="middle" fontSize="36" fontWeight="700" fill={k} opacity={top ? 1 : 0.45} style={{ fontFamily: 'var(--font-ja)' }}>{GLYPH[index]}</text>
      <text x="50" y="27" textAnchor="middle" fontSize="8.5" fontWeight="800" letterSpacing="1.5" fill={k}>MUGI</text>
      <text x="50" y="79" textAnchor="middle" fontSize="10" fontWeight="800" fill={k}>{code}</text>
    </svg>
  );
}
