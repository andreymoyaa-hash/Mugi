'use client';
/* Ejercicios con fichas: armar oraciones o palabras, completar partículas y unir parejas.
 * Todo funciona con toque, mouse y teclado; nada depende de arrastrar. */
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import * as E from '@/lib/engine';
import type { Step } from '@/lib/types';
import { Icon } from './Icon';
import { AudioButton, JapaneseText } from './Japanese';
import { Prompt, QCard, type StepProps } from './Practice';
import { Pic } from './Scenery';
import { useApp } from './store';

const calm = () => document.documentElement.dataset.motion === 'suave' || matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Mueve cada ficha desde donde estaba hasta su lugar nuevo (técnica FLIP). */
function useFlip(dep: unknown) {
  const els = useRef(new Map<number, HTMLElement>()), last = useRef(new Map<number, DOMRect>());
  useLayoutEffect(() => {
    const now = new Map<number, DOMRect>();
    els.current.forEach((el, k) => {
      const b = el.getBoundingClientRect(), a = last.current.get(k);
      now.set(k, b);
      if (a && !calm() && (Math.abs(a.left - b.left) > 1 || Math.abs(a.top - b.top) > 1))
        el.animate([{ transform: `translate(${a.left - b.left}px, ${a.top - b.top}px)` }, { transform: 'none' }], { duration: 260, easing: 'cubic-bezier(.2,.8,.3,1)' });
    });
    last.current = now;
  }, [dep]);
  return (k: number) => (el: HTMLElement | null) => { if (el) els.current.set(k, el); else els.current.delete(k); };
}

export function OrderStep({ step, ui, answer, headRef }: StepProps & { step: Extract<Step, { kind: 'order' }> }) {
  const { idx, audio, say } = useApp();
  const x = idx.items[step.id];
  const [placed, setPlaced] = useState<number[]>([]);
  const set = useFlip(placed);
  const byEar = step.by === 'audio' && audio.available;
  const voice = E.spoken(x);
  const played = useRef(false);
  useEffect(() => { if (byEar && !played.current) { played.current = true; say(voice); } }, [byEar, say, voice]);
  const add = (k: number) => { if (!ui.answered) setPlaced((p) => (p.includes(k) ? p : [...p, k])); };
  const drop = (k: number) => { if (!ui.answered) setPlaced((p) => p.filter((y) => y !== k)); };
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Backspace' && !ui.answered) { e.preventDefault(); setPlaced((p) => p.slice(0, -1)); } };
    addEventListener('keydown', onKey);
    return () => removeEventListener('keydown', onKey);
  }, [ui.answered]);
  const check = () => {
    const mine = placed.map((k) => step.tiles[k]);
    const r = step.word || !x.parts ? (mine.join('') === x.kana ? 'exacto' : null) : E.checkOrder(x.parts, mine);
    answer(!!r, { order: r || undefined, mine });
  };
  return (
    <>
      <Prompt headRef={headRef}>{byEar ? (step.word ? 'Escuchá y armá la palabra' : 'Escuchá y armá la oración') : step.word ? 'Armá la palabra' : 'Armá la oración'}</Prompt>
      <QCard small>
        {byEar ? <div className="listen"><AudioButton kana={voice} className="big" /><AudioButton kana={voice} rate={0.6} /></div>
          : <div className="cue"><Pic x={x} size={84} /><span className="q-es">{x.es}</span></div>}
      </QCard>
      <div className={'tray' + (ui.answered ? (ui.correct ? ' ok' : ' no') : '')} role="group" aria-label="Tu respuesta">
        {!placed.length && <span className="tray-hint">Tocá las fichas en orden</span>}
        {placed.map((k) => <button key={k} ref={set(k)} type="button" className="tile" disabled={ui.answered} onClick={() => drop(k)} aria-label={'Quitar ' + E.plain(step.tiles[k])}><JapaneseText jp={step.tiles[k]} /></button>)}
      </div>
      <div className="bank" role="group" aria-label="Fichas">
        {step.tiles.map((t, k) => (placed.includes(k)
          ? <span key={k} className="tile ghost" aria-hidden="true"><JapaneseText jp={t} /></span>
          : <button key={k} ref={set(k)} type="button" data-opt={k} className="tile" disabled={ui.answered} onClick={() => add(k)}><JapaneseText jp={t} /></button>))}
      </div>
      {!ui.answered && <button type="button" className="btn primary wide" disabled={!placed.length} onClick={check}>Comprobar</button>}
    </>
  );
}

export function GapStep({ step, ui, answer, headRef }: StepProps & { step: Extract<Step, { kind: 'gap' }> }) {
  const { idx } = useApp();
  const x = idx.items[step.id], parts = x.parts || [];
  const pick = ui.answered ? step.opts[ui.choice ?? 0] : null;
  return (
    <>
      <Prompt headRef={headRef}>¿Qué partícula falta?</Prompt>
      <QCard small>
        <p className="gap-line" lang="ja">
          {parts.map((p, i) => (i === step.gap
            ? <span key={i} className={'slot' + (pick ? (ui.correct ? ' ok' : ' no') : '')}>{pick || <span className="sr">espacio en blanco</span>}</span>
            : <JapaneseText key={i} jp={p.t} />))}
        </p>
        <p className="q-es sm">{x.es}</p>
      </QCard>
      <div className="particles" role="group" aria-label="Opciones">
        {step.opts.map((o, i) => {
          const st = ui.answered ? (o === step.ans ? ' ok' : i === ui.choice ? ' no' : '') : '';
          return <button key={o} type="button" data-opt={i} className={'particle' + st} disabled={ui.answered} onClick={() => answer(o === step.ans, { choice: i })}><span lang="ja">{o}</span>{st && <Icon name={st === ' ok' ? 'check' : 'close'} size={18} />}</button>;
        })}
      </div>
    </>
  );
}

export function PairsStep({ step, ui, answer, headRef }: StepProps & { step: Extract<Step, { kind: 'pairs' }> }) {
  const { idx, audio, say } = useApp();
  const its = step.ids.map((id) => idx.items[id]);
  const [left, setLeft] = useState<number | null>(null);
  const [right, setRight] = useState<number | null>(null);
  const [done, setDone] = useState<number[]>([]);
  const [bad, setBad] = useState<[number, number] | null>(null);
  const failed = useRef(new Set<string>());
  const tries = useRef(0);
  const byEar = step.by === 'audio' && audio.available;
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);
  const test = (a: number | null, b: number | null) => {
    if (a === null || b === null) return;
    setLeft(null); setRight(null);
    if (a === b) {
      const d = [...done, a];
      setDone(d);
      if (step.by === 'reading' && audio.available) say(its[a].kana);
      /* Se permite un tropiezo: con dos o más, la actividad no cuenta como acierto. */
      if (d.length === its.length) answer(tries.current <= 1, { failedIds: [...failed.current], slips: tries.current });
    } else {
      tries.current++;
      failed.current.add(step.ids[a]);
      setBad([a, b]);
      timer.current = setTimeout(() => setBad(null), 520);
    }
  };
  const pickL = (k: number) => { if (step.by !== 'reading' && audio.available) say(E.spoken(its[k])); const v = left === k ? null : k; setLeft(v); test(v, right); };
  const pickR = (k: number) => { const v = right === k ? null : k; setRight(v); test(left, v); };
  const cls = (k: number, side: 0 | 1, sel: boolean) => 'pair' + (done.includes(k) ? ' done c' + (done.indexOf(k) % 5) : '') + (sel ? ' sel' : '') + (bad?.[side] === k ? ' bad' : '');
  return (
    <>
      <Prompt headRef={headRef}>{byEar ? 'Escuchá y uní cada sonido con su significado' : step.by === 'reading' ? 'Uní cada kana con su lectura' : 'Uní cada palabra con su significado'}</Prompt>
      <div className="pairs">
        <div className="pair-col" role="group" aria-label="Japonés">
          {its.map((x, k) => (
            <button key={k} type="button" className={cls(k, 0, left === k) + ' jp-side'} aria-pressed={left === k} disabled={ui.answered || done.includes(k)} onClick={() => pickL(k)}
              aria-label={byEar && !done.includes(k) ? 'Sonido ' + (k + 1) : undefined}>
              {byEar && !done.includes(k) ? <Icon name="sound" size={26} /> : <JapaneseText jp={x.jp} />}
            </button>
          ))}
        </div>
        <div className="pair-col" role="group" aria-label={step.by === 'reading' ? 'Lecturas' : 'Significados'}>
          {step.right.map((k) => (
            <button key={k} type="button" className={cls(k, 1, right === k)} aria-pressed={right === k} disabled={ui.answered || done.includes(k)} onClick={() => pickR(k)}>
              {step.by !== 'reading' && <Pic x={its[k]} size={40} />}<span>{step.by === 'reading' ? its[k].ro : its[k].es}</span>
            </button>
          ))}
        </div>
      </div>
      <p className="sr" aria-live="polite">{bad ? 'No van juntas' : done.length ? `${done.length} de ${its.length} unidas` : ''}</p>
    </>
  );
}
