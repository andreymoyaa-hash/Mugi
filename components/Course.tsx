'use client';
import { useEffect, useRef, useState } from 'react';
import * as E from '@/lib/engine';
import { speak, stopAudio } from '@/lib/audio';
import { UNIT_BG } from '@/lib/scenery';
import type { Level } from '@/lib/types';
import { PageHeader } from './AppShell';
import { UNIT_ICON, minutes } from './Home';
import { Icon } from './Icon';
import { AudioButton, JapaneseText, Romaji } from './Japanese';
import { Backdrop, LEVEL_NAME, Pic, Stamp, hasPic } from './Scenery';
import { useApp } from './store';

/** Lista de unidades y lecciones. Hay una ruta recomendada, pero cualquier lección se puede abrir. */
export function Course() {
  const { state, idx, route } = useApp();
  const next = E.nextLesson(state, idx);
  useEffect(() => {
    const u = route.id && /^u[1-4]$/.test(route.id) ? route.id : null;
    if (u) document.getElementById(u)?.scrollIntoView({ block: 'start' });
  }, [route.id]);
  return (
    <>
      <PageHeader title="Curso" sub="4 unidades, 30 lecciones. Cada unidad es una línea y cada lección, una estación." icon="course" />
      <div className="course">
        {idx.units.map((u) => {
          const p = E.unitProgress(state, idx, u.n);
          return (
            <section key={u.n} id={'u' + u.n} className={'card unit-block line-' + u.n} aria-labelledby={'ut' + u.n}>
              <header className="ub-head">
                <Backdrop name={UNIT_BG[u.n - 1]} />
                <div className="ub-title">
                  <span className="line-badge"><Icon name={UNIT_ICON[u.n - 1]} size={22} /> Línea {u.n}</span>
                  <h2 id={'ut' + u.n}>{u.title}</h2>
                  <p>{u.sub}</p>
                </div>
                <span className="ub-count">{p.done} de {p.total}</span>
              </header>
              <ol className="line-list">
                {idx.lessons.filter((l) => l.u === u.n).map((l) => {
                  const rec = state.lessons[l.id], isNext = next?.id === l.id;
                  return (
                    <li key={l.id} className={(rec?.passed ? 'passed' : '') + (isNext ? ' next' : '')}>
                      <a className="stop" href={'#/leccion/' + l.id}>
                        <span className="stop-dot" aria-hidden="true">{l.index + 1}</span>
                        <span className="stop-sign">
                          <span className="stop-kana" lang="ja" aria-hidden="true">{l.mode === 'kana' ? l.items.slice(0, 3).map((x) => x.kana).join(' ') : E.plain(l.items[0].jp)}</span>
                          <strong>{l.t}</strong>
                          <span className="muted small-m">{l.can}</span>
                          <span className="stop-status">{rec?.passed ? `${LEVEL_NAME[E.LEVELS[Math.max(0, rec.top - 1)]]} · ${Math.round(rec.best * 100)} %` : isNext ? 'Próxima estación' : rec ? `Mejor: ${Math.round(rec.best * 100)} %` : `${minutes(l)} min`}</span>
                          <span className="sr">{rec?.passed ? 'Aprobada' : 'Sin aprobar'}</span>
                          {rec?.passed && <Stamp index={l.index} top={rec.top} size={58} className="stop-stamp" />}
                        </span>
                      </a>
                    </li>
                  );
                })}
              </ol>
            </section>
          );
        })}
      </div>
    </>
  );
}

/** Aprender antes de ser evaluado: objetivo, explicación, ejemplos con audio y después la práctica. */
export function LessonView() {
  const { state, idx, route, go, startLesson, audio, update } = useApp();
  const l = idx.lessons.find((x) => x.id === route.id);
  const [now, setNow] = useState<string | null>(null);
  const run = useRef(0);
  useEffect(() => () => { run.current++; stopAudio(); }, []);
  if (!l) return <Missing />;
  const items = idx.byLesson[l.id].map((id) => idx.items[id]);
  const rec = state.lessons[l.id];
  const s = state.session;
  const resumable = s && s.type === 'lesson' && s.lesson === l.id;
  const level = state.prefs.level;
  const steps = E.lessonSession(l, idx, () => 0.5, level).steps.length;
  const extra = { words: idx.extras[l.id].words.map((id) => idx.items[id]), sentences: idx.extras[l.id].sentences.map((id) => idx.items[id]) };
  const wide = l.mode !== 'kana';
  const listenAll = async () => {
    const my = ++run.current;
    for (const x of items) {
      if (run.current !== my) return;
      setNow(x.jp);
      await speak(E.spoken(x), state.prefs.rate);
      await new Promise((r) => setTimeout(r, 900 + x.kana.length * 120));
    }
    if (run.current === my) setNow(null);
  };
  return (
    <>
      <a className="back" href="#/curso"><Icon name="arrow-left" size={20} /> Volver al curso</a>
      <div className="lesson-layout">
        <div className="lesson-main">
          <section className="card lesson-intro" aria-labelledby="lt">
            <p className="eyebrow">Unidad {l.u} · Lección {l.index + 1} de 30</p>
            <h1 id="lt">{l.t}</h1>
            <p className="goal-pill"><Icon name="check" size={18} /> {l.can}</p>
            <JapaneseText as="p" className="lesson-note" jp={l.n} />
            <button type="button" className="btn secondary to-practice" onClick={() => document.getElementById('practicar')?.scrollIntoView({ block: 'start' })}>Ir directo a practicar</button>
            {rec?.passed && <p className="muted small-m">Ya la aprobaste en {LEVEL_NAME[E.LEVELS[Math.max(0, rec.top - 1)]]} ({Math.round(rec.best * 100)} %).{rec.top < 3 ? ' Probala en Reto para el sello rojo y 10 XP más.' : ' Tenés el sello más alto.'}</p>}
          </section>
          <section aria-labelledby="ex-t">
            <div className="row spread">
              <h2 id="ex-t" className="section-title">Ejemplos</h2>
              {audio.available && <button type="button" className="btn secondary" onClick={now ? () => { run.current++; stopAudio(); setNow(null); } : listenAll}>
                <Icon name={now ? 'close' : 'sound'} size={20} />{now ? 'Detener' : 'Escuchar todos'}</button>}
            </div>
            <p className="muted">Escuchá cada uno y leelo en voz alta. Después vas a recordarlos sin ayuda.</p>
            {state.prefs.romaji === 'demanda' && <p className="muted small-m">Tocá «Ver lectura» solo después de intentar leerlo.</p>}
            <div className={'examples' + (wide ? ' wide' : '')}>
              {items.map((x) => (
                <div key={x.id} className={'example' + (now === x.jp ? ' playing' : '')}>
                  {hasPic(x) && <Pic x={x} size={wide ? 72 : 56} className="ex-pic" />}
                  <JapaneseText className={wide ? 'ex-phrase' : 'ex-kana'} jp={x.jp} />
                  <Romaji ro={x.ro} />
                  {x.es && <span className="es">{x.es}</span>}
                  {x.ctx && <span className="ctx">{x.ctx}</span>}
                  {x.rare && <span className="ctx">Poco frecuente.</span>}
                  <AudioButton kana={E.spoken(x)} label={E.plain(x.jp)} compact={!wide} />
                </div>
              ))}
            </div>
            {!audio.available && audio.checked && <NoAudio />}
          </section>
          {extra.words.length > 0 && (
            <section aria-labelledby="wd-l">
              <h2 id="wd-l" className="section-title">Palabras para practicar</h2>
              <p className="muted">{l.mode === 'kana' && l.index < 13 ? 'Ya podés leer todas estas con los kana que viste.' : 'Salen en los ejercicios de esta lección.'}</p>
              <div className="word-grid">
                {extra.words.map((x) => (
                  <div key={x.id} className="word">
                    {hasPic(x) ? <Pic x={x} size={56} /> : <span className="word-kana" lang="ja" aria-hidden="true">{E.plain(x.jp).slice(0, 1)}</span>}
                    <span className="word-text"><JapaneseText className="word-jp" jp={x.jp} /><Romaji ro={x.ro} /><span className="es">{x.es}</span></span>
                    <AudioButton kana={E.spoken(x)} label={E.plain(x.jp)} compact />
                  </div>
                ))}
              </div>
            </section>
          )}
          {extra.sentences.length > 0 && (
            <section aria-labelledby="st-l">
              <h2 id="st-l" className="section-title">Oraciones para armar</h2>
              <ul className="sentence-list">
                {extra.sentences.map((x) => <li key={x.id}><AudioButton kana={E.spoken(x)} label={E.plain(x.jp)} compact /><span><JapaneseText className="sent-jp" jp={x.jp} /><Romaji ro={x.ro} /><span className="es">{x.es}</span></span></li>)}
              </ul>
            </section>
          )}
        </div>
        <aside className="lesson-side">
          <section className="card sticky" id="practicar">
            <h2 className="side-title"><Icon name="write" className="accent" /> Práctica</h2>
            <LevelPicker value={level} onChange={(v) => update((st) => { st.prefs.level = v; })} />
            <p className="muted small-m">Unos {steps} pasos{l.scene ? ', con una escena de viaje al final' : ''}. Aprobás con 80 % y te llevás el sello de este nivel.</p>
            {resumable && s
              ? <><button type="button" className="btn primary wide" onClick={() => go('practica')}>Retomar en {LEVEL_NAME[s.level || 'normal']} · paso {s.i + 1} de {s.steps.length}</button>
                <button type="button" className="btn ghost wide" onClick={() => startLesson(l.id)}>Empezar de nuevo</button></>
              : <button type="button" className="btn primary wide" onClick={() => startLesson(l.id)}>Empezar práctica <Icon name="arrow-right" /></button>}
            <div className="seg-row">
              <span className="small-m muted">Rōmaji</span>
              <Seg value={state.prefs.romaji} onChange={(v) => update((st) => { st.prefs.romaji = v; })}
                opts={[['visible', 'Visible'], ['demanda', 'Al tocar'], ['oculto', 'Oculto']]} label="Mostrar rōmaji" />
            </div>
          </section>
        </aside>
      </div>
    </>
  );
}

const LEVEL_INFO: Record<Level, string> = {
  tranquilo: 'Con rōmaji y 3 opciones. Casi no escribís.',
  normal: 'Sin rōmaji a la vista, fichas de más y dictado.',
  reto: 'Sin furigana, opciones parecidas, oraciones de oído y mucho por escribir.',
};
/** Nivel de la práctica; se recuerda para la próxima. */
export function LevelPicker({ value, onChange }: { value: Level; onChange: (v: Level) => void }) {
  return (
    <div className="levels" role="group" aria-label="Nivel de dificultad">
      {E.LEVELS.map((lv, i) => (
        <button key={lv} type="button" className={'level lv-' + lv} aria-pressed={value === lv} onClick={() => onChange(lv)}>
          <span className="lv-lamps" aria-hidden="true">{[0, 1, 2].map((k) => <span key={k} className={'lamp' + (k <= i ? ' on' : '')}><i /></span>)}</span>
          <strong>{LEVEL_NAME[lv]}</strong>
          <span className="small-m">{LEVEL_INFO[lv]}</span>
        </button>
      ))}
    </div>
  );
}

export function Seg<T extends string | number>({ value, onChange, opts, label }: { value: T; onChange: (v: T) => void; opts: [T, string][]; label: string }) {
  return (
    <div className="seg" role="group" aria-label={label}>
      {opts.map(([v, t]) => <button key={String(v)} type="button" aria-pressed={value === v} onClick={() => onChange(v)}>{t}</button>)}
    </div>
  );
}

export function NoAudio() {
  return (
    <div className="notice" role="note"><Icon name="info" /><span><b>Sin voz japonesa en este dispositivo.</b> Las preguntas de escucha se cambian por lectura y no cuentan como error. Para oír japonés, instalá una voz «ja-JP» en el texto a voz del sistema.</span></div>
  );
}

export function Missing() {
  return <section className="card"><h1>No encontré esa página</h1><p><a href="#/inicio">Volver al inicio</a></p></section>;
}
