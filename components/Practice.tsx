'use client';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import * as E from '@/lib/engine';
import { PARTICLE_NOTE } from '@/lib/extra';
import { SCENE_BG } from '@/lib/scenery';
import type { Item, Session, Step } from '@/lib/types';
import { Art } from './Art';
import { Cheer } from './Cheer';
import { GapStep, OrderStep, PairsStep } from './Exercises';
import { Icon } from './Icon';
import { AudioButton, HideFurigana, JapaneseText } from './Japanese';
import { KeysStep, SpeakLine, SpeakStep, TraceStep } from './Produce';
import { Backdrop, Journey, LEVEL_NAME, Pic, Stamp } from './Scenery';
import { useApp } from './store';

interface Ui { answered: boolean; correct?: boolean; choice?: number; hinted?: boolean; hint?: boolean; text?: string; typedHint?: string; order?: 'exacto' | 'orden'; mine?: string[]; failedIds?: string[]; slips?: number; precision?: number; heard?: string; pending?: boolean; tr: Record<number, boolean> }
const HINTS: Record<string, string> = {
  long: 'Casi: falta la vocal larga.', sokuon: 'Casi: falta la consonante doble (っ/ッ).',
  particle: 'Casi: la partícula は se lee «wa».', kana: 'El kana no coincide.',
};

/** Una pregunta por vez. El feedback queda en pantalla hasta que tocás Continuar. */
export function Practice() {
  const { state, idx, update, exitSession, finish, audio, say, go } = useApp();
  const s = state.session;
  const [ui, setUi] = useState<Ui>({ answered: false, tr: {} });
  const fbRef = useRef<HTMLDivElement>(null);
  const headRef = useRef<HTMLHeadingElement>(null);
  /* Solo el avance de paso reinicia la pregunta; el reintento que se agrega al fallar no. */
  const stepKey = s ? (s.lesson || s.mode) + ':' + s.i : '';
  useLayoutEffect(() => { setUi((u) => ({ answered: false, tr: u.tr })); headRef.current?.focus({ preventScroll: true }); window.scrollTo(0, 0); }, [stepKey]);
  useEffect(() => { if (ui.answered) fbRef.current?.focus({ preventScroll: false }); }, [ui.answered]);
  const atEnd = !!s && s.i >= s.steps.length;
  useEffect(() => { if (atEnd) finish(); }, [atEnd, finish]);

  const step = s?.steps[s.i];
  /* Atajos: los números eligen opción o ficha, Enter continúa. No actúan mientras escribís en un campo. */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (ui.answered && e.key === 'Enter' && t?.tagName !== 'BUTTON') { e.preventDefault(); next(); return; }
      const n = Number(e.key);
      if (!ui.answered && n >= 1 && n <= 9) (document.querySelector(`[data-opt="${n - 1}"]`) as HTMLButtonElement | null)?.click();
    };
    addEventListener('keydown', onKey);
    return () => removeEventListener('keydown', onKey);
  });

  if (!s) return <NoSession onBack={() => go('inicio')} />;
  if (!step) return null;

  const answer = (correct: boolean, extra: Partial<Ui>) => {
    if (ui.answered) return;
    setUi((u) => ({ ...u, ...extra, answered: true, correct }));
    update((st) => { if (st.session) E.answerStep(st, st.session, idx, correct, E.dayStr(), !!ui.hinted || !!extra.hinted, extra.failedIds); }, { now: true });
    const x = step.id ? idx.items[step.id] : null;
    if (correct && x && x.kind === 'kana' && step.kind === 'mc' && step.dir !== 'listen' && audio.available) say(E.spoken(x));
    if (step.kind === 'order' && step.by === 'es' && x && audio.available) say(E.spoken(x));
  };
  const skip = () => { update((st) => { if (st.session) E.skipStep(st.session); }, { now: true }); setUi((u) => ({ answered: false, tr: u.tr })); };
  const isLast = s.i + 1 >= s.steps.length;
  const next = () => { if (isLast) { update((st) => { if (st.session) st.session.i++; }); finish(); } else update((st) => { if (st.session) st.session.i++; }, { now: true }); };
  const reto = s.level === 'reto';
  const props = { ui, setUi, answer, headRef };
  /* En Reto no hay furigana hasta pedir la pista, que además evita que el repaso suba de caja. */
  const text = 'id' in step && step.id ? idx.items[step.id].jp : step.kind === 'line' || step.kind === 'scene' ? '{' : '';
  const canHint = reto && state.prefs.furigana && !ui.answered && !ui.hint && E.hasKanji(text) && !(step.kind === 'type' && step.dir !== 'typed') && !(step.kind === 'mc' && step.dir === 'meaning') && !((step.kind === 'keys' || step.kind === 'speak') && step.by === 'es');

  return (
    <div className="practice">
      <div className="q-top">
        <button type="button" className="icon-btn" onClick={exitSession} aria-label="Salir y guardar el avance"><Icon name="close" /></button>
        <span className="grow muted q-level">{LEVEL_NAME[s.level || 'normal']}</span>
        <span className="count">{Math.min(s.i + 1, s.steps.length)} / {s.steps.length}</span>
      </div>
      <Journey i={s.i} total={s.steps.length} answered={ui.answered} correct={ui.correct} combo={s.combo || 0} />
      <HideFurigana.Provider value={reto && !ui.hint && !ui.answered}>
        <div className="q-stage" key={stepKey}>
          {step.retry && <p className="retry"><Icon name="review" size={18} /> Otra vez: esta la fallaste antes. Ya no cambia tu puntaje.</p>}
          {step.kind === 'mc' && <MultipleChoice step={step} {...props} />}
          {step.kind === 'type' && <Typed step={step} {...props} />}
          {step.kind === 'order' && <OrderStep step={step} {...props} />}
          {step.kind === 'gap' && <GapStep step={step} {...props} />}
          {step.kind === 'pairs' && <PairsStep step={step} {...props} />}
          {step.kind === 'trace' && <TraceStep step={step} {...props} />}
          {step.kind === 'keys' && <KeysStep step={step} {...props} />}
          {step.kind === 'speak' && <SpeakStep step={step} {...props} skip={skip} />}
          {(step.kind === 'line' || step.kind === 'scene') && <SceneStep s={s} step={step} {...props} next={next} isLast={isLast} />}
          {canHint && <button type="button" className="link-btn center" onClick={() => setUi((u) => ({ ...u, hint: true, hinted: true }))}>Pista: ver la lectura de los kanji</button>}
        </div>
      </HideFurigana.Provider>
      {ui.answered && step.kind !== 'line' && (
        <Feedback refEl={fbRef} s={s} step={step} ui={ui} next={next} isLast={isLast} />
      )}
      <p className="sr" aria-live="polite">{ui.answered ? (ui.correct ? 'Correcto' + (!step.retry && E.cheerFor(s.combo || 0) ? `, ${s.combo} seguidas` : '') : 'Incorrecto') : ''}</p>
    </div>
  );
}

type AnswerFn = (correct: boolean, extra: Partial<Ui>) => void;
type SetUi = React.Dispatch<React.SetStateAction<Ui>>;
export interface StepProps { ui: Ui; setUi: SetUi; answer: AnswerFn; headRef: React.RefObject<HTMLHeadingElement | null> }

export function Prompt({ children, headRef }: { children: React.ReactNode; headRef: StepProps['headRef'] }) {
  return <h1 className="prompt" tabIndex={-1} ref={headRef}>{children}</h1>;
}

/** Opción múltiple. Sin voz japonesa, la escucha se convierte en una lectura equivalente. */
function MultipleChoice({ step, ui, setUi, answer, headRef }: StepProps & { step: Extract<Step, { kind: 'mc' }> }) {
  const { idx, state, audio, say } = useApp();
  const x = idx.items[step.id];
  let dir = step.dir;
  if (dir === 'listen' && !audio.available) dir = step.listenKana ? 'toKana' : 'meaning';
  const jpOpts = !!step.listenKana || dir === 'toJp' || dir === 'toKana' || dir === 'contrast';
  const voice = E.spoken(x);
  const played = useRef(false);
  useEffect(() => { if (dir === 'listen' && !played.current && audio.available) { played.current = true; say(voice); } }, [dir, audio.available, say, voice]);
  /* El rōmaji de las opciones solo aparece en Tranquilo y si no delata la respuesta. */
  const showRo = state.session?.level === 'tranquilo' && jpOpts && state.prefs.romaji === 'visible' && x.kind !== 'kana' && dir !== 'toKana' && !step.listenKana;
  const short = step.opts.every((o) => E.plain(o).length <= 4);
  const roOf = (o: string) => Object.values(idx.items).find((y) => y.jp === o)?.ro;
  let prompt: React.ReactNode;
  if (dir === 'reading') prompt = <><Prompt headRef={headRef}>¿Cómo se lee?</Prompt><QCard><JapaneseText className={qSize(x.jp)} jp={x.jp} /></QCard></>;
  else if (dir === 'meaning') prompt = <><Prompt headRef={headRef}>¿Qué significa?</Prompt><QCard><JapaneseText className={qSize(x.jp)} jp={x.jp} /><Hint x={x} ui={ui} setUi={setUi} /></QCard></>;
  else if (dir === 'listen') prompt = <><Prompt headRef={headRef}>{step.listenKana ? 'Escuchá y elegí lo que oís' : 'Escuchá y elegí el significado'}</Prompt>
    <QCard><div className="listen"><AudioButton kana={voice} className="big" /><AudioButton kana={voice} rate={0.6} /></div></QCard></>;
  else if (dir === 'toJp') prompt = <><Prompt headRef={headRef}>¿Cómo se dice?</Prompt><QCard><div className="cue"><Pic x={x} size={84} /><span className="q-es">{x.es}</span></div></QCard></>;
  else if (dir === 'toKana') prompt = <><Prompt headRef={headRef}>Elegí el kana que se lee así</Prompt><QCard><span className="q-es big">{x.ro}</span></QCard></>;
  else prompt = x.kind === 'kana'
    ? <><Prompt headRef={headRef}>Formas parecidas: ¿cuál se lee así?</Prompt><QCard><span className="q-es big">{x.ro}</span></QCard></>
    : <><Prompt headRef={headRef}>Fijate en la duración: ¿cuál significa…?</Prompt><QCard><span className="q-es">{x.es}</span></QCard></>;
  return (
    <>
      {prompt}
      <div className={'opts' + (short ? ' grid2' : '')} role="group" aria-label="Opciones">
        {step.opts.map((o, i) => {
          const state_ = ui.answered ? (o === step.ans ? ' ok' : i === ui.choice ? ' no' : '') : '';
          const ro = showRo ? roOf(o) : undefined;
          return (
            <button key={i} type="button" data-opt={i} className={'opt' + (jpOpts ? ' jp-opt' : '') + state_} disabled={ui.answered}
              onClick={() => answer(o === step.ans, { choice: i })}>
              <span className="k" aria-hidden="true">{i + 1}</span>
              <span className="opt-text">{jpOpts ? <JapaneseText jp={o} /> : o}{ro && <span className="ro">{ro}</span>}</span>
              {state_ && <Icon name={state_ === ' ok' ? 'check' : 'close'} size={20} className="mark" />}
              {state_ && <span className="sr">{state_ === ' ok' ? '(respuesta correcta)' : '(tu elección)'}</span>}
            </button>
          );
        })}
      </div>
    </>
  );
}
const qSize = (jp: string) => { const n = E.plain(jp).length; return 'q-jp' + (n > 9 ? ' xl-long' : n > 3 ? ' long' : ''); };
export function QCard({ children, small }: { children: React.ReactNode; small?: boolean }) { return <div className={'q-card' + (small ? ' small' : '')}>{children}</div>; }
function Hint({ x, ui, setUi }: { x: Item; ui: Ui; setUi: SetUi }) {
  const { state } = useApp();
  if (ui.answered) return null;
  if ((state.prefs.romaji === 'visible' && state.session?.level === 'tranquilo') || ui.hint) return <p className="muted center">{x.ro}</p>;
  return <button type="button" className="link-btn" onClick={() => setUi((u) => ({ ...u, hint: true, hinted: true }))}>Pista: ver lectura</button>;
}

/** Recuperación sin opciones: rōmaji o kana. */
function Typed({ step, ui, setUi, answer, headRef }: StepProps & { step: Extract<Step, { kind: 'type' }> }) {
  const { idx, toast, audio, say } = useApp();
  const x = idx.items[step.id];
  const inp = useRef<HTMLInputElement>(null);
  /* Sin voz japonesa, el dictado se convierte en lectura: un fallo de audio no es un error. */
  const dir = step.dir === 'dictation' && !audio.available ? 'typed' : step.dir;
  const voice = E.spoken(x), played = useRef(false);
  useEffect(() => { if (dir === 'dictation' && !played.current) { played.current = true; say(voice); } }, [dir, say, voice]);
  const sounds = E.morae(x.kana);
  useEffect(() => { if (!ui.answered) inp.current?.focus(); }, [ui.answered]);
  return (
    <>
      <Prompt headRef={headRef}>{dir === 'dictation' ? 'Dictado: escribí lo que oís' : dir === 'recall' ? '¿Cómo se dice? Escribilo' : 'Escribí la lectura, sin opciones'}</Prompt>
      <QCard small={dir !== 'typed'}>
        {dir === 'dictation' ? <div className="listen"><AudioButton kana={voice} className="big" /><AudioButton kana={voice} rate={0.6} /></div>
          : dir === 'recall' ? <>
              <div className="cue"><Pic x={x} size={84} /><span className="q-es">{x.es}</span></div>
              <p className="slots" aria-label={`Empieza con ${sounds[0]} y tiene ${sounds.length} sílabas`}>{sounds.map((m, i) => <span key={i} lang="ja">{i ? '' : m}</span>)}</p></>
          : <><JapaneseText className={qSize(x.jp)} jp={x.jp} />{x.kind !== 'kana' && <p className="muted center">{x.es}</p>}</>}
      </QCard>
      <form className="typed" autoComplete="off" onSubmit={(e) => {
        e.preventDefault();
        const text = inp.current?.value || '';
        if (!text.trim()) { toast('Escribí una respuesta o tocá «No sé».'); return; }
        const r = E.checkTyped(x, text);
        answer(r.ok, { text, typedHint: r.hint ? HINTS[r.hint] : undefined });
      }}>
        <label htmlFor="ans" className="muted">Rōmaji o kana. Las vocales largas valen como ō, ou u oo.</label>
        <input id="ans" ref={inp} className="answer" disabled={ui.answered} defaultValue={ui.text} autoCapitalize="none" autoCorrect="off" spellCheck={false} enterKeyHint="done" />
        {!ui.answered && <div className="row"><button type="submit" className="btn primary grow">Comprobar</button><button type="button" className="btn secondary" onClick={() => answer(false, { text: '' })}>No sé</button></div>}
      </form>
    </>
  );
}

/** Escena: diálogo con el personal; decidís qué decir o comprobás que entendiste. */
function SceneStep({ s, step, ui, setUi, answer, headRef, next, isLast }: StepProps & { s: Session; step: Extract<Step, { kind: 'line' | 'scene' }>; next: () => void; isLast: boolean }) {
  const { idx, update } = useApp();
  const sc = idx.scenes[step.scene];
  const t = sc.turns[step.turn];
  const past = s.steps.slice(0, s.i).filter((p) => (p.kind === 'line' || p.kind === 'scene') && p.scene === step.scene && !p.retry);
  return (
    <>
      <div className="scene-bg"><Backdrop name={SCENE_BG[step.scene]} /></div>
      <p className="eyebrow">Escena</p>
      <h1 className="scene-title" tabIndex={-1} ref={headRef}>{sc.title}</h1>
      <p className="setting"><Icon name="map" size={20} /> {sc.setting}</p>
      <div className="dialog">
        {past.map((p, i) => {
          if (p.kind !== 'line' && p.kind !== 'scene') return null;
          const pt = sc.turns[p.turn];
          if (pt.who === 'staff') return <Bubble key={i} who="staff" jp={pt.jp} kana={pt.kana} es={pt.es} open={!!ui.tr[p.turn]} toggle={() => setUi((u) => ({ ...u, tr: { ...u.tr, [p.turn]: !u.tr[p.turn] } }))} />;
          if (pt.who === 'you' && p.kind === 'scene' && p.picked !== undefined) { const o = pt.opts[p.picked]; return <Bubble key={i} who="you" jp={o.t} />; }
          return null;
        })}
        {t.who === 'staff' ? (
          <>
            <Bubble who="staff" jp={t.jp} kana={t.kana} es={t.es} auto open={!!ui.tr[step.turn]} toggle={() => setUi((u) => ({ ...u, tr: { ...u.tr, [step.turn]: !u.tr[step.turn] } }))} />
            <div className="action-row"><button type="button" className="btn primary lg" onClick={next}>{isLast ? 'Llegar a la estación' : 'Continuar'} <Icon name="arrow-right" /></button></div>
          </>
        ) : (
          <>
            <h2 className="prompt sm">{t.prompt}</h2>
            <div className="opts" role="group" aria-label="Opciones">
              {step.kind === 'scene' && step.opts.map((j, i) => {
                const o = t.opts[j], st = ui.answered ? (o.ok ? ' ok' : j === ui.choice ? ' no' : '') : '';
                return (
                  <button key={j} type="button" data-opt={i} className={'opt' + (t.who === 'you' ? ' jp-opt' : '') + st} disabled={ui.answered}
                    onClick={() => { update((x) => { const cur = x.session?.steps[x.session.i]; if (cur && cur.kind === 'scene') cur.picked = j; }); answer(o.ok, { choice: j }); }}>
                    <span className="k" aria-hidden="true">{i + 1}</span>
                    <span className="opt-text">{t.who === 'you' ? <JapaneseText jp={o.t} /> : o.t}</span>
                    {st && <Icon name={st === ' ok' ? 'check' : 'close'} size={20} className="mark" />}
                  </button>
                );
              })}
            </div>
            {t.who === 'you' && step.kind === 'scene' && !ui.answered && (
              <SpeakLine opts={step.opts.map((j) => ({ jp: t.opts[j].t, kana: t.opts[j].kana || E.kanaOf(t.opts[j].t) }))}
                onPick={(i) => { const j = step.opts[i]; update((x) => { const cur = x.session?.steps[x.session.i]; if (cur && cur.kind === 'scene') cur.picked = j; }); answer(t.opts[j].ok, { choice: j }); }} />
            )}
          </>
        )}
      </div>
    </>
  );
}

function Bubble({ who, jp, kana, es, auto, open, toggle }: { who: 'staff' | 'you'; jp: string; kana?: string; es?: string; auto?: boolean; open?: boolean; toggle?: () => void }) {
  const { audio, say } = useApp();
  const done = useRef(false);
  useEffect(() => { if (auto && kana && audio.available && !done.current) { done.current = true; say(kana); } }, [auto, kana, audio.available, say]);
  return (
    <div className={'bubble ' + who}>
      <span className="who">{who === 'staff' ? 'Personal' : 'Vos'}</span>
      <JapaneseText className="bubble-jp" jp={jp} />
      {who === 'staff' && kana && (
        <div className="row">
          <AudioButton kana={kana} />
          <button type="button" className="link-btn" aria-expanded={open} onClick={toggle}>{open ? 'Ocultar traducción' : 'Ver traducción'}</button>
        </div>
      )}
      {open && es && <p className="tr">{es}</p>}
    </div>
  );
}

function Feedback({ refEl, s, step, ui, next, isLast }: { refEl: React.RefObject<HTMLDivElement | null>; s: Session; step: Step; ui: Ui; next: () => void; isLast: boolean }) {
  const { idx } = useApp();
  const ok = !!ui.correct;
  /* Los reintentos no suman a la racha, así que tampoco repiten el festejo. */
  const cheer = ok && !step.retry ? E.cheerFor(s.combo || 0) : 0;
  let title: string, body: React.ReactNode, audioKana: string | undefined;
  if (step.kind === 'pairs') {
    const bad = (ui.failedIds || []).map((id) => idx.items[id]);
    title = !ui.slips ? '¡Todas a la primera!' : ok ? '¡Todas unidas!' : 'Unidas, con tropiezos';
    body = bad.length ? <><p>{ok ? 'Un tropiezo no resta puntos. Queda para repasar:' : 'Con dos o más tropiezos no suma. Quedan para repasar:'}</p>
      <ul className="fb-list">{bad.map((x) => <li key={x.id}><JapaneseText jp={x.jp} className="strong" /> {x.ro}{x.es && ' · ' + x.es}</li>)}</ul></> : <p>{step.ids.length} parejas sin un solo error.</p>;
  } else if (step.kind === 'scene') {
    const t = idx.scenes[step.scene].turns[step.turn];
    if (t.who === 'staff') return null;
    const o = t.opts[ui.choice ?? 0], good = t.opts.find((z) => z.ok)!;
    title = ok ? '¡Bien dicho!' : 'No es lo mejor aquí';
    body = <><JapaneseText as="p" jp={o.fb} />{!ok && <p>Lo adecuado: {t.who === 'you' ? <JapaneseText jp={good.t} className="strong" /> : <b>{good.t}</b>}</p>}</>;
    audioKana = t.who === 'you' ? good.kana : undefined;
  } else {
    if (step.kind === 'line') return null;
    const x = idx.items[step.id];
    const readingQ = step.kind === 'type' || step.kind === 'trace' || step.kind === 'keys' || (step.kind === 'mc' && (step.dir === 'reading' || step.dir === 'toKana' || step.listenKana || (step.dir === 'contrast' && x.kind === 'kana')));
    title = ui.pending ? 'Queda pendiente' : ok ? (step.kind === 'order' && ui.order === 'orden' ? '¡También se vale!' : s.combo && s.combo >= 5 ? '¡Imparable!' : '¡Correcto!') : 'Todavía no';
    const g = step.kind === 'gap' ? x.parts?.[step.gap] : undefined;
    const why = g ? PARTICLE_NOTE[g.t + (g.gap?.role ? ':' + g.gap.role : '')] : undefined;
    const lesson = idx.lessons.find((l) => l.id === x.lesson);
    body = ok
      ? <>{ui.precision !== undefined && <p>Precisión: <b>{ui.precision} %</b></p>}{ui.heard && <p>Te entendí: <b lang="ja">{ui.heard}</b></p>}{why && <JapaneseText as="p" className="why" jp={why} />}{ui.order === 'orden' && <p>Tu orden es correcto. Lo más común es:</p>}<p><JapaneseText jp={x.jp} className="strong" /> · {x.ro}{x.es && ' · ' + x.es}{ui.hinted && <span className="muted small-m block">Con ayuda: lo vas a repasar pronto.</span>}</p></>
      : <>
          {why && <JapaneseText as="p" className="why" jp={why} />}
          {step.kind === 'order' && ui.mine && <p>Pusiste: <JapaneseText jp={ui.mine.join('')} /></p>}
          {ui.typedHint && <p><b>{ui.typedHint}</b></p>}
          <p>{readingQ ? <><JapaneseText jp={x.jp} className="strong" /> se lee <b>{x.ro}</b>{x.es && <> y significa «{x.es}»</>}.</> : <><JapaneseText jp={x.jp} className="strong" /> ({x.ro}) significa «{x.es}».</>}</p>
          {step.kind === 'mc' && step.dir === 'contrast' && lesson && <JapaneseText as="p" className="small-m" jp={lesson.n} />}
          <p className="muted small-m">{step.retry || ui.pending ? 'Quedó en tu lista de errores para repasar.' : 'Va a volver al final de esta práctica.'}</p>
        </>;
    audioKana = E.spoken(x);
  }
  return (
    <div className={'feedback ' + (ok ? 'ok' : 'no')} ref={refEl} tabIndex={-1} role="region" aria-label={title}>
      <div className="tk-wrap">
      {cheer > 0 && <Cheer tier={cheer as 1 | 2 | 3} combo={s.combo || 0} />}
      <div className="ticket">
        <div className="tk-stub" aria-hidden="true"><span className="tk-mark" lang="ja">{ok ? '正' : '再'}</span><Icon name={ok ? 'check' : 'review'} size={20} /></div>
        <div className="tk-main">
          <div className="fb-head"><strong>{title}</strong>{ok && !cheer && <span className="fb-mugi" aria-hidden="true"><Art name="mugi" sizes="72px" /></span>}</div>
          <div className="fb-body">{body}</div>
          <div className="row">
            {audioKana && <AudioButton kana={audioKana} />}
            <button type="button" className="btn primary grow" onClick={next}>{isLast ? 'Llegar a la estación' : 'Continuar'} <Icon name="arrow-right" /></button>
          </div>
        </div>
        <p className="sr">Paso {s.i + 1} de {s.steps.length}</p>
      </div>
      </div>
    </div>
  );
}

function NoSession({ onBack }: { onBack: () => void }) {
  return <section className="card"><h1>No hay una práctica abierta</h1><p className="muted">Elegí una lección o un repaso para empezar.</p><button type="button" className="btn primary" onClick={onBack}>Ir al inicio</button></section>;
}

/** Resultado real de la sesión, con salidas claras: repetir, repasar errores o seguir. */
export function ResultView() {
  const { result: r, idx, state, startLesson, startReview, go } = useApp();
  if (!r) return <NoSession onBack={() => go('inicio')} />;
  const l = r.lesson ? idx.lessons.find((x) => x.id === r.lesson) : null;
  const next = E.nextLesson(state, idx);
  const pct = Math.round(r.ratio * 100);
  const top = l ? state.lessons[l.id]?.top || 0 : 0;
  const up = l && r.passed && r.level !== 'reto' && top < 3 ? (r.level === 'tranquilo' ? 'normal' : 'reto') : null;
  return (
    <section className="result card" aria-labelledby="res-t">
      <div className="res-scene"><Backdrop name="estacion" /><div className="res-art" aria-hidden="true"><Art name="mugi" sizes="200px" /></div></div>
      <h1 id="res-t">{r.kind === 'review' ? 'Repaso terminado' : r.passed ? '¡Llegaste a la estación!' : 'Casi: falta poco'}</h1>
      {l && r.passed && (
        <div className={'res-stamp' + (r.newStamp ? ' fresh' : '')}>
          <Stamp index={l.index} top={E.LEVELS.indexOf(r.level) + 1} size={132} />
          <div><strong>{r.newStamp ? 'Sello nuevo en tu libreta' : 'Este sello ya es tuyo'}</strong><span>{l.t} · {LEVEL_NAME[r.level]}</span></div>
        </div>
      )}
      <div className="res-stats">
        <div><b>{pct} %</b><span>al primer intento</span></div>
        <div><b>{r.right}/{r.total}</b><span>aciertos</span></div>
        <div><b>{r.bestCombo}</b><span>seguidas, tu mejor serie</span></div>
        {r.xp > 0 && <div className="xp"><b>+{r.xp}</b><span>XP</span></div>}
      </div>
      {r.kind === 'lesson' && !r.passed && <p className="muted">Necesitás 80 % para aprobar{r.level !== 'tranquilo' ? '. Podés repetirla en este nivel o bajar uno' : ''}.</p>}
      {r.kind === 'lesson' && r.passed && r.xp === 0 && <p className="muted small-m">Ya la habías aprobado: el XP se da una sola vez.</p>}
      {l && r.passed && <p className="can"><b>Ahora podés:</b> <JapaneseText jp={l.can.replace(/^Puedo /, '')} /></p>}
      {r.newAch.length > 0 && (
        <div className="new-ach"><p className="eyebrow">Logro nuevo</p>
          <div className="badges">{r.newAch.map((id) => { const a = E.ACHIEVEMENTS.find((x) => x.id === id)!; return <div key={id} className="badge on"><span className="medal" lang="ja">{a.k}</span><b>{a.t}</b><span>{a.d}</span></div>; })}</div>
        </div>
      )}
      {r.missed.length > 0 && (
        <div className="missed">
          <h2>Quedaron en «Errores»</h2>
          <ul>{r.missed.map((id) => { const x = idx.items[id]; return x ? <li key={id}><JapaneseText jp={x.jp} /> <span className="muted">{x.ro}{x.es ? ' · ' + x.es : ''}</span></li> : null; })}</ul>
          <p className="muted small-m">Van a volver en tu repaso. No hace falta repetirlos ahora hasta memorizarlos.</p>
        </div>
      )}
      <div className="row center">
        {l && <button type="button" className="btn secondary" onClick={() => startLesson(l.id, r.level)}>Repetir</button>}
        {l && up && <button type="button" className="btn secondary" onClick={() => startLesson(l.id, up)}>Probar en {LEVEL_NAME[up]}</button>}
        {l && !r.passed && r.level !== 'tranquilo' && <button type="button" className="btn secondary" onClick={() => startLesson(l.id, r.level === 'reto' ? 'normal' : 'tranquilo')}>Bajar a {LEVEL_NAME[r.level === 'reto' ? 'normal' : 'tranquilo']}</button>}
        {r.missed.length > 0 && <button type="button" className="btn secondary" onClick={() => startReview('errors')}>Repasar errores</button>}
        {r.kind === 'lesson' && r.passed && next ? <button type="button" className="btn primary" onClick={() => go({ page: 'leccion', id: next.id })}>Siguiente lección <Icon name="arrow-right" /></button>
          : <button type="button" className="btn primary" onClick={() => go(r.kind === 'review' ? 'repasar' : 'inicio')}>Continuar <Icon name="arrow-right" /></button>}
      </div>
    </section>
  );
}
