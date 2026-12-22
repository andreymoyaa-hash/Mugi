'use client';
import { useEffect, useRef, useState } from 'react';
import * as E from '@/lib/engine';
import { speak, stopAudio } from '@/lib/audio';
import { PageHeader } from './AppShell';
import { UNIT_ICON, minutes } from './Home';
import { Icon } from './Icon';
import { AudioButton, JapaneseText, Romaji } from './Japanese';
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
      <PageHeader title="Curso" sub="4 unidades, 30 lecciones. Seguí la ruta o elegí la que quieras." icon="course" />
      <div className="course">
        {idx.units.map((u) => {
          const p = E.unitProgress(state, idx, u.n);
          return (
            <section key={u.n} id={'u' + u.n} className="card unit-block" aria-labelledby={'ut' + u.n}>
              <header className="ub-head">
                <span className="tile-icon"><Icon name={UNIT_ICON[u.n - 1]} size={30} /></span>
                <div className="grow">
                  <h2 id={'ut' + u.n}>{String(u.n).padStart(2, '0')} · {u.title}</h2>
                  <p className="muted">{u.sub}</p>
                </div>
                <span className="muted nowrap">{p.done} de {p.total}</span>
              </header>
              <ol className="lesson-list">
                {idx.lessons.filter((l) => l.u === u.n).map((l) => {
                  const rec = state.lessons[l.id], isNext = next?.id === l.id;
                  return (
                    <li key={l.id}>
                      <a className={'lesson-row' + (rec?.passed ? ' passed' : '') + (isNext ? ' next' : '')} href={'#/leccion/' + l.id}>
                        <span className="num" aria-hidden="true">{rec?.passed ? <Icon name="check" size={20} /> : l.index + 1}</span>
                        <span className="grow">
                          <strong>{l.t}</strong>
                          <span className="muted small-m">{l.can}</span>
                        </span>
                        <span className="status small-m">
                          {rec?.passed ? `Aprobada · ${Math.round(rec.best * 100)} %` : isNext ? 'Siguiente' : rec ? `Mejor: ${Math.round(rec.best * 100)} %` : `${minutes(l)} min`}
                        </span>
                        <span className="sr">{rec?.passed ? 'Aprobada' : 'Sin aprobar'}</span>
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
  const steps = E.lessonSession(l, idx, () => 0.5).steps.length;
  const wide = l.mode !== 'kana';
  const listenAll = async () => {
    const my = ++run.current;
    for (const x of items) {
      if (run.current !== my) return;
      setNow(x.jp);
      await speak(x.kana, state.prefs.rate);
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
            {rec?.passed && <p className="muted small-m">Ya la aprobaste ({Math.round(rec.best * 100)} %). Repetirla refuerza el repaso; el XP se da una sola vez.</p>}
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
                  <JapaneseText className={wide ? 'ex-phrase' : 'ex-kana'} jp={x.jp} />
                  <Romaji ro={x.ro} />
                  {x.es && <span className="es">{x.es}</span>}
                  {x.ctx && <span className="ctx">{x.ctx}</span>}
                  {x.rare && <span className="ctx">Poco frecuente.</span>}
                  <AudioButton kana={x.kana} label={E.plain(x.jp)} compact={!wide} />
                </div>
              ))}
            </div>
            {!audio.available && audio.checked && <NoAudio />}
          </section>
        </div>
        <aside className="lesson-side">
          <section className="card sticky">
            <h2 className="side-title"><Icon name="write" className="accent" /> Práctica</h2>
            <p className="muted">{steps} pasos: reconocer, escuchar{l.scene ? ', una escena de viaje' : ''} y escribir la lectura sin opciones. Necesitás 80 % para aprobar; los errores vuelven al final y pasan a tu repaso.</p>
            {resumable && s
              ? <><button type="button" className="btn primary wide" onClick={() => go('practica')}>Retomar · paso {s.i + 1} de {s.steps.length}</button>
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
