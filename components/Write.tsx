'use client';
import { useMemo, useRef, useState } from 'react';
import type { Stroke } from '@/lib/strokes';
import { PageHeader } from './AppShell';
import { Art } from './Art';
import { Seg } from './Course';
import { Icon } from './Icon';
import { AudioButton } from './Japanese';
import { useApp } from './store';
import { WritingCanvas, type CanvasApi } from './WritingCanvas';

/** Escribí con Sumi: práctica libre. No se evalúa el dibujo ni el orden de trazos. */
export function Write() {
  const { idx, route, go, update, state } = useApp();
  /* Caracteres por fila, tal como aparecen en las lecciones (sin las combinaciones de dos kana). */
  const rows = useMemo(() => {
    const out: Record<'hira' | 'kata', { lesson: string; t: string; chars: { k: string; ro: string }[] }[]> = { hira: [], kata: [] };
    idx.lessons.filter((l) => l.mode === 'kana').forEach((l) => {
      const chars = l.items.filter((x) => [...x.kana].length === 1).map((x) => ({ k: x.kana, ro: x.ro }));
      if (!chars.length) return;
      const sc = /[\u30a0-\u30ff]/.test(chars[0].k) ? 'kata' : 'hira';
      out[sc].push({ lesson: l.id, t: l.t, chars });
    });
    return out;
  }, [idx]);
  const all = [...rows.hira, ...rows.kata].flatMap((r) => r.chars.map((c) => ({ ...c, lesson: r.lesson })));
  const sel = all.find((c) => c.k === route.id) || all[0];
  const script: 'hira' | 'kata' = rows.kata.some((r) => r.chars.some((c) => c.k === sel.k)) ? 'kata' : 'hira';
  const [strokes, setStrokes] = useState<Record<string, Stroke[]>>({});
  const api = useRef<CanvasApi>(null);
  const cur = strokes[sel.k] || [];
  const setCur = (s: Stroke[]) => setStrokes((m) => ({ ...m, [sel.k]: s }));
  const pick = (k: string) => go({ page: 'escribir', id: k });
  const lessonN = Number(sel.lesson.slice(1));
  const guide = state.prefs.guide;

  return (
    <>
      <PageHeader title="Escribí con Sumi" sub="Vamos trazo a trazo" icon="write" />
      <div className="write-tabs">
        <Seg value={script} label="Silabario" opts={[['hira', 'Hiragana'], ['kata', 'Katakana']]}
          onChange={(v) => pick(rows[v][0].chars[0].k)} />
      </div>
      <div className="writing">
        <section className="card write-main" aria-labelledby="wr-t">
          <div className="write-bar">
            <h2 id="wr-t" className="write-char"><span lang="ja">{sel.k}</span> · {sel.ro}</h2>
            <AudioButton kana={sel.k} label={sel.k} />
            <span className="tag">Práctica libre</span>
          </div>
          <WritingCanvas char={sel.k} guide={guide} strokes={cur} onChange={setCur} apiRef={api}
            label={`Lienzo para practicar ${sel.k}. ${cur.length} trazo${cur.length === 1 ? '' : 's'} dibujado${cur.length === 1 ? '' : 's'}.`} />
          <div className="write-tools">
            <button type="button" className="btn secondary" onClick={() => api.current?.undo()} disabled={!cur.length}><Icon name="undo" size={20} /> Deshacer</button>
            <button type="button" className="btn secondary" onClick={() => api.current?.clear()} disabled={!cur.length}><Icon name="trash" size={20} /> Borrar</button>
            <label className="switch">
              <input type="checkbox" role="switch" checked={guide} onChange={(e) => update((s) => { s.prefs.guide = e.target.checked; })} />
              <span className="track" aria-hidden="true" /> Mostrar guía
            </label>
          </div>
          <p className="muted small-m"><Icon name="write" size={18} /> Podés practicar con mouse, lápiz o pantalla táctil. La guía es la forma impresa del carácter, no un orden de trazos.</p>
        </section>
        <aside className="write-aside">
          <section className="card sumi-card">
            <div className="sumi-art" aria-hidden="true"><Art name="sumi" sizes="160px" /></div>
            <p className="speech">Probá despacio. Podés borrar y volver a intentar.</p>
          </section>
          <section className="card" aria-labelledby="pk-t">
            <h2 id="pk-t" className="side-title">Elegí un carácter</h2>
            <div className="picker">
              {rows[script].map((r) => (
                <div key={r.lesson} className="pk-row" role="group" aria-label={r.t}>
                  {r.chars.map((c) => (
                    <button key={c.k} type="button" lang="ja" className="pk" aria-pressed={c.k === sel.k} aria-label={`${c.k}, ${c.ro}`} onClick={() => pick(c.k)}>{c.k}</button>
                  ))}
                </div>
              ))}
            </div>
          </section>
          <section className="card" aria-labelledby="be-t">
            <h2 id="be-t" className="side-title">Antes de empezar</h2>
            <ul className="tips">
              <li><span className="tile-icon sm"><Icon name="sound" size={20} /></span>Escuchá el sonido</li>
              <li><span className="tile-icon sm"><Icon name="image" size={20} /></span>Usá la guía como referencia</li>
            </ul>
            <p className="muted small-m">Sin dibujar: <span lang="ja">{sel.k}</span> es {script === 'hira' ? 'hiragana' : 'katakana'} y se lee «{sel.ro}». Aparece en la lección {lessonN}; podés escucharlo y compararlo con la guía.</p>
          </section>
          <a className="btn primary lg wide" href="#/curso"><Icon name="arrow-left" /> Volver al curso</a>
        </aside>
      </div>
    </>
  );
}
