'use client';
import * as E from '@/lib/engine';
import { canListen } from '@/lib/speech';
import type { ReviewMode } from '@/lib/types';
import { PageHeader } from './AppShell';
import { Art } from './Art';
import { EpisodeCard } from './Episode';
import { fmtDay } from './Home';
import { Icon, type IconName } from './Icon';
import { JapaneseText } from './Japanese';
import { LevelPicker } from './Course';
import { useApp } from './store';

const MODES: { mode: ReviewMode; t: string; d: string; icon: IconName; need: (n: Record<'hira' | 'kata' | 'vocab' | 'frases' | 'trazo' | 'teclado' | 'voz', number>) => number }[] = [
  { mode: 'hira', t: 'Hiragana', d: 'Los que ya aprendiste', icon: 'torii', need: (n) => n.hira },
  { mode: 'kata', t: 'Katakana', d: 'Los que ya aprendiste', icon: 'kata', need: (n) => n.kata },
  { mode: 'mix', t: 'Ambos', d: 'Hiragana y katakana mezclados', icon: 'review', need: (n) => n.hira + n.kata },
  { mode: 'vocab', t: 'Vocabulario', d: 'Palabras y frases aprendidas', icon: 'chat', need: (n) => n.vocab },
  { mode: 'frases', t: 'Oraciones', d: 'Armar y completar partículas', icon: 'bookmark', need: (n) => n.frases },
  { mode: 'trazo', t: 'Trazo', d: 'Hiragana de memoria, con 90 % de precisión', icon: 'write', need: (n) => n.trazo },
  { mode: 'teclado', t: 'Teclado', d: 'Escribir en japonés, con 90 % de precisión', icon: 'keyboard', need: (n) => n.teclado },
  { mode: 'voz', t: 'Hablar', d: 'Decir palabras y frases en voz alta', icon: 'mic', need: (n) => n.voz },
];

export function Review() {
  const { state, idx, today, startReview, update } = useApp();
  const due = E.dueIds(state, today), errs = E.errorIds(state), learned = E.learnedIds(state, idx);
  const n = { hira: 0, kata: 0, vocab: 0, frases: E.practicable(state, idx).length, trazo: learned.filter((id) => idx.items[id] && E.traceable(idx.items[id])).length, teclado: E.producible(state, idx, 'teclado').length, voz: E.producible(state, idx, 'voz').length };
  const noVoice = !canListen() ? 'Este navegador no reconoce voz' : state.prefs.mic === 'no' ? 'Apagado en Ajustes' : null;
  learned.forEach((id) => { const it = idx.items[id]; if (!it || it.rare) return; if (it.script === 'hira') n.hira++; else if (it.script === 'kata') n.kata++; else n.vocab++; });
  const week = E.upcoming(state, today, 7), maxc = Math.max(1, ...week.map((w) => w.c));
  const nextDue = Object.values(state.items).map((r) => r.due).filter((d) => d > today).sort()[0];
  return (
    <>
      <PageHeader title="Repasar" sub="Pocos minutos, recordando sin ayuda." icon="review" />
      <div className="review-layout">
        <section className="card review-hero" aria-labelledby="rv-t">
          <div className="grow">
            <p className="eyebrow">Para hoy</p>
            {!learned.length ? (
              <><h2 id="rv-t">Todavía no aprendiste elementos</h2><p className="muted">Aprobá tu primera lección y sus kana o palabras aparecen aquí, con fecha de repaso.</p>
                <a className="btn primary" href="#/curso">Ir al curso <Icon name="arrow-right" /></a></>
            ) : due.length ? (
              <><h2 id="rv-t"><span className="num">{due.length}</span> pendiente{due.length === 1 ? '' : 's'}</h2><p className="muted">Hasta 15 por sesión. Primero los más atrasados.</p>
                <button type="button" className="btn primary lg" onClick={() => startReview('due')}>Empezar repaso <Icon name="arrow-right" /></button></>
            ) : (
              <><h2 id="rv-t">No tenés repasos pendientes</h2><p className="muted">{nextDue ? `El próximo es el ${fmtDay(nextDue)}. Mientras tanto podés practicar libre.` : 'Podés practicar libre cuando quieras.'}</p></>
            )}
          </div>
          <div className="rh-art" aria-hidden="true"><Art name="mugi" sizes="180px" /></div>
        </section>

        <EpisodeCard />

        {errs.length > 0 && (
          <section className="card" aria-labelledby="er-t">
            <div className="row spread"><h2 id="er-t" className="side-title"><Icon name="alert" className="err" /> Errores</h2><button type="button" className="btn secondary" onClick={() => startReview('errors')}>Repasar {Math.min(15, errs.length)}</button></div>
            <p className="muted">Salen de aquí cuando los acertás en otra pasada.</p>
            <ul className="err-list">{errs.slice(0, 24).map((id) => { const x = idx.items[id]; return x ? <li key={id}><JapaneseText jp={x.jp} /><span className="muted small-m">{x.ro}</span></li> : null; })}</ul>
          </section>
        )}

        <section aria-labelledby="pl-t">
          <h2 id="pl-t" className="section-title">Práctica libre</h2>
          <LevelPicker value={state.prefs.level} onChange={(v) => update((s) => { s.prefs.level = v; })} />
          <div className="modes">
            {MODES.map((m) => {
              const c = m.need(n);
              return (
                <button key={m.mode} type="button" className="card mode" disabled={!c || (m.mode === 'voz' && !!noVoice)} onClick={() => startReview(m.mode)}>
                  <span className="tile-icon"><Icon name={m.icon} size={28} /></span>
                  <strong>{m.t}</strong>
                  <span className="muted small-m">{m.mode === 'voz' && noVoice ? noVoice : c ? `${m.d} · ${c}` : 'Aún no aprendiste ninguno'}</span>
                </button>
              );
            })}
          </div>
        </section>

        {Object.keys(state.items).length > 0 && (
          <section className="card" aria-labelledby="wk-t">
            <h2 id="wk-t" className="side-title"><Icon name="calendar" className="accent" /> Próximos 7 días</h2>
            <div className="days" aria-hidden="true">{week.map((w) => <div key={w.d}><i style={{ height: Math.max(6, (w.c / maxc) * 100) + '%' }} className={w.c ? 'has' : ''} /></div>)}</div>
            <div className="days-lbl" aria-hidden="true">{week.map((w, i) => <span key={w.d}>{i ? fmtDay(w.d).slice(0, 3) : 'hoy'}<br />{w.c}</span>)}</div>
            <p className="sr">{week.map((w, i) => (i ? fmtDay(w.d) : 'Hoy') + ': ' + w.c).join(', ')}</p>
            <p className="muted small-m">Cada acierto aleja el próximo repaso (1, 3, 7, 14, 30 y 60 días). Un error lo trae de vuelta a hoy.</p>
          </section>
        )}
      </div>
    </>
  );
}
