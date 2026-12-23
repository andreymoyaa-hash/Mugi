'use client';
import * as E from '@/lib/engine';
import { UNIT_BG } from '@/lib/scenery';
import type { Lesson } from '@/lib/types';
import { PageHeader } from './AppShell';
import { Art } from './Art';
import { EpisodeCard } from './Episode';
import { Icon, type IconName } from './Icon';
import { AudioButton, JapaneseText } from './Japanese';
import { Backdrop, Pic, Season, hasPic, useParallax } from './Scenery';
import { useApp } from './store';

export const UNIT_ICON: IconName[] = ['torii', 'kata', 'chat', 'shop'];
export const minutes = (l: Lesson) => Math.max(5, Math.round(l.items.length * 0.35 + (l.scene ? 5 : 4)));
const fmt = new Intl.DateTimeFormat('es-CR', { weekday: 'long', day: 'numeric', month: 'long' });
export const fmtDay = (d: string) => fmt.format(E.parseDay(d));

/** Texto grande del héroe: los kana de la lección o su primera expresión. */
function LessonGlyphs({ l }: { l: Lesson }) {
  if (l.mode === 'kana') return <JapaneseText className="hero-kana" jp={l.items.slice(0, 5).map((x) => x.jp).join(' ')} />;
  return <JapaneseText className="hero-kana phrase" jp={l.items[0].jp} />;
}

export function HeroLesson() {
  const ref = useParallax<HTMLElement>();
  const { state, idx, today, go, startLesson, resume } = useApp();
  const s = state.session;
  const resumeLesson = s && s.type === 'lesson' ? idx.lessons.find((l) => l.id === s.lesson) : null;
  const next = E.nextLesson(state, idx);
  const l = resumeLesson || next;
  const started = Object.keys(state.lessons).length > 0;
  return (
    <section className="hero card" aria-labelledby="hero-title" ref={ref}>
      <div className="hero-bg" aria-hidden="true"><Art name="station" sizes="(min-width:1200px) 900px, 100vw" priority /></div>
      <Season month={Number(today.slice(5, 7))} />
      <div className="hero-body">
        {l ? (
          <>
            <p className="eyebrow">{resumeLesson ? 'Retomá donde quedaste' : started ? 'Continuar aprendiendo' : 'Empezá aquí'}</p>
            <h2 id="hero-title">{l.t}</h2>
            <LessonGlyphs l={l} />
            <p className="hero-can">{l.can}</p>
            <div className="hero-meta">
              <span>Lección {l.index + 1} · {minutes(l)} min</span>
              {resumeLesson && s && <span className="pill">Paso {s.i + 1} de {s.steps.length}</span>}
            </div>
            <div className="row">
              {resumeLesson
                ? <button type="button" className="btn primary lg" onClick={resume}>Retomar práctica <Icon name="arrow-right" /></button>
                : <button type="button" className="btn primary lg" onClick={() => go({ page: 'leccion', id: l.id })}>{started ? 'Continuar lección' : 'Empezar lección'} <Icon name="arrow-right" /></button>}
              {resumeLesson && <button type="button" className="btn ghost" onClick={() => startLesson(l.id)}>Empezar de nuevo</button>}
            </div>
          </>
        ) : (
          <>
            <p className="eyebrow">Curso completo</p>
            <h2 id="hero-title">¡Aprobaste las 30 lecciones!</h2>
            <p className="hero-can">Mantené el repaso al día para no olvidar. Podés repetir cualquier lección desde el Curso.</p>
            <div className="row"><button type="button" className="btn primary lg" onClick={() => go('repasar')}>Ir a Repasar <Icon name="arrow-right" /></button></div>
          </>
        )}
      </div>
      <div className="hero-art" aria-hidden="true"><Art name="bench" sizes="(min-width:1200px) 420px, (min-width:768px) 40vw, 70vw" priority /></div>
    </section>
  );
}

export function ReviewCard() {
  const { state, idx, today, go, startReview } = useApp();
  const due = E.dueIds(state, today).length, learned = E.learnedIds(state, idx).length;
  const nextDue = Object.values(state.items).map((r) => r.due).filter((d) => d > today).sort()[0];
  return (
    <section className="card action-card" aria-labelledby="rc-t">
      <div className="ac-head">
        <span className="tile-icon"><Icon name="review" size={30} /></span>
        <div><h2 id="rc-t">Repasar</h2><p className="big-sub">{due ? `${due} pendiente${due === 1 ? '' : 's'}` : 'Al día'}</p></div>
      </div>
      <p className="muted">
        {!learned ? 'Todavía no aprendiste elementos. Cuando apruebes una lección, aparecen aquí.'
          : due ? 'Reforzá lo que ya aprendiste.'
          : nextDue ? `No tenés repasos pendientes. El próximo es el ${fmtDay(nextDue)}.` : 'No tenés repasos pendientes.'}
      </p>
      {due ? <button type="button" className="btn primary wide" onClick={() => startReview('due')}>Empezar repaso <Icon name="arrow-right" /></button>
        : <button type="button" className="btn secondary wide" onClick={() => go('repasar')}>{learned ? 'Práctica libre' : 'Ver Repasar'} <Icon name="arrow-right" /></button>}
    </section>
  );
}

export function WritingCard() {
  const { state, idx, go } = useApp();
  const next = E.nextLesson(state, idx);
  const ch = next && next.mode === 'kana' ? next.items[0].kana : 'あ';
  return (
    <section className="card action-card writing-card" aria-labelledby="wc-t">
      <div className="wc-art" aria-hidden="true"><Art name="sumi" sizes="140px" /></div>
      <div className="wc-body">
        <h2 id="wc-t" className="wc-title">Escribí con Sumi</h2>
        <div className="wc-row">
          <p className="muted">Práctica libre de trazos.</p>
          <span className="paper-tile" lang="ja" aria-hidden="true">{ch}</span>
        </div>
        <button type="button" className="btn primary wide" onClick={() => go({ page: 'escribir', id: ch })}>Practicar escritura <Icon name="arrow-right" /></button>
      </div>
    </section>
  );
}

export function UnitCard({ u }: { u: number }) {
  const { state, idx } = useApp();
  const unit = idx.units[u - 1], p = E.unitProgress(state, idx, u);
  return (
    <a className={'card unit-card line-' + u} href={'#/curso/u' + u}>
      <span className="uc-art"><Backdrop name={UNIT_BG[u - 1]} /></span>
      <span className="uc-body">
        <strong>{String(u).padStart(2, '0')} · {unit.title}</strong>
        <span className="muted small-m">{unit.sub}</span>
        <span className="bar" role="img" aria-label={`${p.done} de ${p.total} lecciones aprobadas`}><i style={{ width: p.pct * 100 + '%' }} /></span>
      </span>
      <Icon name="arrow-right" className="chev" />
    </a>
  );
}

export function ProgressSummary() {
  const { state, idx, today } = useApp();
  const done = idx.lessons.filter((l) => E.isPassed(state, l.id)).length, st = E.streak(state.days, today);
  return (
    <section className="card side-card" aria-labelledby="ps-t">
      <h2 id="ps-t" className="side-title"><Icon name="progress" className="accent" /> Tu progreso</h2>
      <p className="right muted">{done} de 30 lecciones</p>
      <div className="bar thick" role="img" aria-label={`${done} de 30 lecciones aprobadas`}><i style={{ width: (done / 30) * 100 + '%' }} /></div>
      <div className="chips">
        <span className="chip"><Icon name="flame" size={18} className="accent" />{st} día{st === 1 ? '' : 's'} seguido{st === 1 ? '' : 's'}</span>
        <span className="chip"><Icon name="star" size={18} className="accent" />{state.xp} XP</span>
      </div>
      <p className="muted">{done === 0 ? 'Tu primera lección toma unos 5 minutos.' : 'Seguí a tu ritmo.'}</p>
    </section>
  );
}

export function TodayCard() {
  const { state, idx, today, go, startReview } = useApp();
  const due = E.dueIds(state, today).length;
  const lessonToday = Object.values(state.lessons).some((l) => l.last === today && l.passed);
  const n = state.activity[today] || 0, g = state.prefs.goal;
  const next = E.nextLesson(state, idx);
  const items: { done: boolean; label: string; act?: () => void }[] = [
    { done: lessonToday, label: next ? 'Continuar una lección' : 'Repetir una lección', act: () => go(next ? { page: 'leccion', id: next.id } : 'curso') },
    { done: due === 0, label: due ? `Repasar ${due} elemento${due === 1 ? '' : 's'}` : 'Repasos al día', act: due ? () => startReview('due') : undefined },
    { done: n >= g, label: `Meta diaria: ${Math.min(n, g)} de ${g} respuestas` },
  ];
  return (
    <section className="card side-card" aria-labelledby="td-t">
      <h2 id="td-t" className="side-title"><Icon name="calendar" className="accent" /> Para hoy</h2>
      <ul className="todo">
        {items.map((it, i) => (
          <li key={i} className={it.done ? 'done' : ''}>
            <span className="box" aria-hidden="true">{it.done && <Icon name="check" size={18} />}</span>
            {it.act && !it.done ? <button type="button" className="link-btn" onClick={it.act}>{it.label}</button> : <span>{it.label}</span>}
            <span className="sr">{it.done ? '(hecho)' : '(pendiente)'}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function WordOfDay() {
  const { idx, today } = useApp();
  const w = E.wordOfDay(idx, today);
  return (
    <section className="card side-card word-card" aria-labelledby="wd-t">
      <h2 id="wd-t" className="side-title"><Icon name="bookmark" className="accent" /> Palabra del día</h2>
      <div className="wd">
        {hasPic(w) ? <Pic x={w} size={96} /> : <span className={'paper-tile big len' + E.plain(w.jp).length} lang="ja">{E.plain(w.jp)}</span>}
        <div className="wd-text">
          <span className="wd-kanji" lang="ja">{E.plain(w.jp)}</span>
          <span className={'jp-md' + (w.kana.length > 3 ? ' sm' : '')} lang="ja">{w.kana}</span>
          <span className="muted">{w.ro}</span>
          <strong>{w.es}</strong>
        </div>
        <AudioButton kana={w.kana} label={w.kana} compact className="wd-audio" />
      </div>
      <p className="muted small-m">De la lección {Number(w.lesson.slice(1))}.</p>
    </section>
  );
}

export function Home() {
  const { state } = useApp();
  const name = state.prefs.name.trim();
  return (
    <>
      <PageHeader title={name ? `Hola, ${name}` : 'Hola'} sub="Un paso más en tu japonés" />
      <div className="dashboard">
        <div className="study">
          <HeroLesson />
          <div className="actions">
            <ReviewCard />
            <WritingCard />
          </div>
          <EpisodeCard />
          <section aria-labelledby="tc-t">
            <h2 id="tc-t" className="section-title">Tu curso</h2>
            <div className="units">{[1, 2, 3, 4].map((u) => <UnitCard key={u} u={u} />)}</div>
          </section>
        </div>
        <aside className="summary" aria-label="Resumen">
          <ProgressSummary />
          <TodayCard />
          <WordOfDay />
        </aside>
      </div>
    </>
  );
}
