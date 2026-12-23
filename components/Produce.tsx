'use client';
/* Ejercicios de producir: trazar hiragana de memoria, escribir con el teclado y hablar.
 * Trazo y teclado no se aceptan por debajo de MIN_PRECISION; la ayuda aparece tras tres intentos fallidos. */
import { useCallback, useEffect, useRef, useState } from 'react';
import { stopAudio } from '@/lib/audio';
import * as E from '@/lib/engine';
import { strokesOf } from '@/lib/kanaStrokes';
import { HEARD, matchSpeech, scoreKeys, toKana, type KeysScore } from '@/lib/keyboard';
import { canListen, listen, type ListenError, type Listening } from '@/lib/speech';
import type { Stroke } from '@/lib/strokes';
import { MIN_PRECISION, scoreTrace, type TraceScore } from '@/lib/trace';
import type { Step } from '@/lib/types';
import { Icon } from './Icon';
import { AudioButton, JapaneseText } from './Japanese';
import { Prompt, QCard, type StepProps } from './Practice';
import { Pic } from './Scenery';
import { useApp } from './store';
import { WritingCanvas, type CanvasApi } from './WritingCanvas';

/** Intentos fallidos antes de ofrecer ayuda. */
const HELP_AFTER = 3;
const calm = () => document.documentElement.dataset.motion === 'suave' || matchMedia('(prefers-reduced-motion: reduce)').matches;

/** お y を suenan igual: el enunciado aclara cuál se pide. */
export const soundOf = (kana: string, ro: string) => `«${ro}»` + (kana === 'お' ? ' (la vocal)' : kana === 'を' ? ' (la partícula)' : '');

/** Barra de precisión con la marca del mínimo. */
export function Meter({ value }: { value: number }) {
  const ok = value >= MIN_PRECISION;
  return (
    <div className={'meter ' + (ok ? 'ok' : 'no')} role="img" aria-label={`Precisión ${value} %. Mínimo ${MIN_PRECISION} %.`}>
      <b>{value} %</b>
      <span className="m-bar"><i style={{ width: value + '%' }} /><em style={{ left: MIN_PRECISION + '%' }} /></span>
      <span className="m-min">mínimo {MIN_PRECISION} %</span>
    </div>
  );
}

function traceTips(r: TraceScore): string[] {
  const out: string[] = [], by = (k: string) => r.strokes.flatMap((s, i) => (s.issue === k ? [i + 1] : []));
  const list = (n: number[]) => (n.length > 1 ? `Los trazos ${n.slice(0, -1).join(', ')} y ${n[n.length - 1]}` : `El trazo ${n[0]}`);
  if (r.missing) out.push(r.missing === 1 ? 'Falta un trazo.' : `Faltan ${r.missing} trazos.`);
  if (r.extra) out.push(r.extra === 1 ? 'Sobra un trazo.' : `Sobran ${r.extra} trazos.`);
  const rev = by('reves'), ord = by('orden'), form = by('forma');
  if (rev.length) out.push(`${list(rev)} ${rev.length > 1 ? 'van' : 'va'} en sentido contrario.`);
  if (ord.length) out.push(`${list(ord)} ${ord.length > 1 ? 'están' : 'está'} fuera de orden.`);
  if (form.length && !r.missing && !r.extra) out.push(`${list(form)} se ${form.length > 1 ? 'alejan' : 'aleja'} de la forma o del lugar.`);
  return out;
}

/** Lienzo que evalúa un hiragana. No muestra la letra ni una guía hasta que se pide ayuda. */
export function TracePad({ char, onPass, onTry }: { char: string; onPass: (precision: number, tries: number, helped: boolean) => void; onTry?: () => void }) {
  const [strokes, setStrokes] = useState<Stroke[]>([]);
  const [res, setRes] = useState<TraceScore | null>(null);
  const [fails, setFails] = useState(0);
  const [helped, setHelped] = useState(false);
  /** Avance de la demostración: número de trazos dibujados, con decimales. */
  const [demo, setDemo] = useState<number | null>(null);
  const api = useRef<CanvasApi>(null), raf = useRef(0);
  const model = strokesOf(char);
  const passed = !!res && res.precision >= MIN_PRECISION;
  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  const check = () => {
    const r = scoreTrace(char, strokes);
    setRes(r); onTry?.();
    if (r.precision >= MIN_PRECISION) onPass(r.precision, fails + 1, helped); else setFails(fails + 1);
  };
  const again = () => { setRes(null); setStrokes([]); };
  const help = () => {
    const n = model!.length;
    setHelped(true); again();
    cancelAnimationFrame(raf.current);
    if (calm()) { setDemo(n); return; }
    let t0 = 0;
    const step = (t: number) => { t0 ||= t; const p = (t - t0) / 850; setDemo(Math.min(n, p)); if (p < n) raf.current = requestAnimationFrame(step); };
    raf.current = requestAnimationFrame(step);
  };
  const overlay = useCallback((g: CanvasRenderingContext2D, size: number) => {
    if (demo === null || !model) return;
    const u = size / 100, done = demo >= model.length;
    g.lineCap = 'round'; g.lineJoin = 'round'; g.lineWidth = size * 0.05;
    model.forEach((m, i) => {
      const part = Math.max(0, Math.min(1, (demo - i) / 0.85)), n = Math.round((m.line.length - 1) * part);
      if (demo <= i) return;
      g.strokeStyle = done ? 'rgba(79,107,134,.3)' : 'rgba(30,107,94,.75)';
      g.beginPath(); m.line.slice(0, n + 1).forEach(([x, y], k) => (k ? g.lineTo(x * u, y * u) : g.moveTo(x * u, y * u))); g.stroke();
    });
    model.forEach((m, i) => {
      if (demo <= i) return;
      const [x, y] = m.line[0];
      g.fillStyle = '#1E6B5E'; g.beginPath(); g.arc(x * u, y * u, size * 0.028, 0, 7); g.fill();
      g.fillStyle = '#FFF'; g.font = `700 ${Math.round(size * 0.036)}px "Mugi Inter", sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(i + 1), x * u, y * u + size * 0.002);
    });
  }, [demo, model]);
  const tone = useCallback((i: number) => { const s = res?.strokes[i]; return !res ? undefined : s ? (s.issue ? '#A33A2C' : '#1E6B5E') : '#A33A2C'; }, [res]);

  return (
    <div className="trace">
      <WritingCanvas char={char} guide={false} strokes={strokes} apiRef={api} locked={!!res} tone={tone} overlay={overlay}
        onChange={setStrokes} label={`Lienzo para trazar de memoria. ${strokes.length} trazo${strokes.length === 1 ? '' : 's'} dibujado${strokes.length === 1 ? '' : 's'}.`} />
      <div className="trace-side" aria-live="polite">
        {res && <Meter value={res.precision} />}
        {res && !passed && <ul className="trace-tips">{traceTips(res).map((t) => <li key={t}>{t}</li>)}</ul>}
        {!passed && (
          <div className="row trace-btns">
            {res ? <button type="button" className="btn primary grow" onClick={again}><Icon name="review" size={20} /> Intentar otra vez</button> : <>
              <button type="button" className="btn secondary" aria-label="Deshacer el último trazo" disabled={!strokes.length} onClick={() => api.current?.undo()}><Icon name="undo" size={20} /></button>
              <button type="button" className="btn secondary" aria-label="Borrar todo" disabled={!strokes.length} onClick={() => api.current?.clear()}><Icon name="trash" size={20} /></button>
              <button type="button" className="btn primary grow" disabled={!strokes.length} onClick={check}>Comprobar</button>
            </>}
          </div>
        )}
        {!passed && fails >= HELP_AFTER && <button type="button" className="btn secondary wide help" onClick={help}><Icon name="eye" size={20} /> {helped ? 'Ver la ayuda otra vez' : 'Ayuda: ver cómo se escribe'}</button>}
      </div>
    </div>
  );
}

const Later = ({ onClick }: { onClick: () => void }) => <button type="button" className="link-btn center" onClick={onClick}>Dejarlo pendiente</button>;

export function TraceStep({ step, ui, answer, headRef }: StepProps & { step: Extract<Step, { kind: 'trace' }> }) {
  const { idx, audio } = useApp();
  const x = idx.items[step.id];
  return (
    <>
      <Prompt headRef={headRef}>Trazá {soundOf(x.kana, x.ro)} en hiragana</Prompt>
      <div className="trace-cue">{audio.available && <AudioButton kana={x.kana} />}<span className="muted">De memoria, con el dedo, lápiz o mouse.</span></div>
      <TracePad char={x.kana} onPass={(precision, tries, helped) => answer(true, { precision, hinted: helped || tries > 2 })} />
      {!ui.answered && <Later onClick={() => answer(false, { pending: true })} />}
    </>
  );
}

export function KeysStep({ step, ui, answer, headRef }: StepProps & { step: Extract<Step, { kind: 'keys' }> }) {
  const { idx } = useApp();
  const x = idx.items[step.id];
  const [text, setText] = useState('');
  const [res, setRes] = useState<KeysScore | null>(null);
  const [fails, setFails] = useState(0);
  const [helped, setHelped] = useState(false);
  const inp = useRef<HTMLInputElement>(null);
  useEffect(() => { if (matchMedia('(hover: hover)').matches) inp.current?.focus(); }, []);
  const check = () => {
    if (!text.trim()) return;
    const r = scoreKeys(x, text, idx);
    setRes(r);
    if (r.precision >= MIN_PRECISION) answer(true, { precision: r.precision, hinted: helped || fails > 1 || ui.hinted });
    else { setFails(fails + 1); inp.current?.focus(); }
  };
  const kana = toKana(text);
  return (
    <>
      <Prompt headRef={headRef}>{step.by === 'copy' ? 'Escribilo con el teclado' : '¿Cómo se dice? Escribilo en japonés'}</Prompt>
      <QCard small>
        {step.by === 'copy' ? <><JapaneseText className="q-jp long" jp={x.jp} /><p className="muted center">{x.es}</p></>
          : <div className="cue"><Pic x={x} size={84} /><span className="q-es">{x.es}</span></div>}
        {helped && step.by === 'es' && <p className="center keys-help"><JapaneseText jp={x.jp} /></p>}
        {helped && <p className="center muted" lang="ja">{x.kana} · {x.ro}</p>}
      </QCard>
      <form className="typed" autoComplete="off" onSubmit={(e) => { e.preventDefault(); check(); }}>
        <label htmlFor="keys" className="muted">Usá tu teclado japonés, o escribí en letras y Mugi las pasa a hiragana.</label>
        <div className={'keys-out' + (res && !ui.answered ? ' marked' : '')} lang="ja" aria-live="polite">
          {res && !ui.answered ? <>{res.typed.map((t, i) => <span key={i} className={t.bad ? 'bad' : 'good'}>{t.c}</span>)}</> : kana || <span className="ph">ひらがな</span>}
        </div>
        <input id="keys" ref={inp} className="answer" value={text} disabled={ui.answered} onChange={(e) => { setText(e.target.value); setRes(null); }}
          autoCapitalize="none" autoCorrect="off" autoComplete="off" spellCheck={false} enterKeyHint="done" />
        {res && <Meter value={res.precision} />}
        {res && !ui.answered && (
          <p className="keys-tip" role="status">
            {res.typed.some((t) => t.bad) ? 'Corregí lo marcado.' : ''}{res.short ? ` ${res.short === 1 ? 'Falta un sonido' : `Faltan ${res.short} sonidos`}.` : ''}
            {res.particle && ' En el teclado, la partícula は se escribe «ha» y を se escribe «wo».'}
          </p>
        )}
        {!ui.answered && <button type="submit" className="btn primary wide" disabled={!text.trim() || !!res}>Comprobar</button>}
        {!ui.answered && fails >= HELP_AFTER && !helped && <button type="button" className="btn secondary wide help" onClick={() => setHelped(true)}><Icon name="eye" size={20} /> Ayuda: ver la respuesta</button>}
      </form>
      {!ui.answered && <Later onClick={() => answer(false, { pending: true })} />}
    </>
  );
}

const WHY: Record<ListenError, string> = {
  permiso: 'El navegador no dio permiso para usar el micrófono. Podés activarlo en los permisos del sitio.',
  silencio: 'No escuché nada. Tocá el micrófono y hablá cerca.',
  red: 'El reconocimiento de voz necesita internet y no respondió.',
  'no-disponible': 'El reconocimiento de voz no funciona en este navegador.',
};

/** Micrófono: avisa una vez a dónde puede ir el audio, escucha y entrega lo entendido. */
function useMic(onHeard: (alts: string[]) => void) {
  const { state, update } = useApp();
  const [on, setOn] = useState(false);
  const [asking, setAsking] = useState(false);
  const [live, setLive] = useState('');
  const [err, setErr] = useState<ListenError | null>(null);
  const cur = useRef<Listening | null>(null), cb = useRef(onHeard);
  cb.current = onHeard;
  useEffect(() => () => cur.current?.abort(), []);
  const start = () => {
    setAsking(false); setErr(null); setLive(''); setOn(true); stopAudio();
    cur.current = listen({ onInterim: setLive, onDone: (a) => { setOn(false); setLive(''); cb.current(a); }, onError: (e) => { setOn(false); setErr(e); } });
  };
  const press = () => { if (on) cur.current?.stop(); else if (state.prefs.mic === 'si') start(); else setAsking(true); };
  const consent = asking && (
    <div className="mic-ask" role="group" aria-label="Permiso para usar el micrófono">
      <p><b>Antes de hablar:</b> tu navegador convierte la voz en texto y puede enviar el audio a los servidores de su fabricante. Mugi no lo graba ni lo guarda.</p>
      <div className="row"><button type="button" className="btn primary" onClick={() => { update((s) => { s.prefs.mic = 'si'; }, { now: true }); start(); }}>Entendido, usar micrófono</button>
        <button type="button" className="btn secondary" onClick={() => setAsking(false)}>Ahora no</button></div>
    </div>
  );
  return { on, live, err, press, consent, dead: err === 'no-disponible' || err === 'permiso' };
}

export function SpeakStep({ step, ui, answer, headRef, skip }: StepProps & { step: Extract<Step, { kind: 'speak' }>; skip: () => void }) {
  const { idx, audio } = useApp();
  const x = idx.items[step.id];
  const [heard, setHeard] = useState<string | null>(null);
  const [fails, setFails] = useState(0);
  const [helped, setHelped] = useState(false);
  const mic = useMic((alts) => {
    const m = matchSpeech(x, alts, idx);
    if (m.score >= HEARD) answer(true, { heard: m.text, hinted: helped || fails > 1 || ui.hinted });
    else { setHeard(m.text); setFails((n) => n + 1); }
  });
  const show = step.by === 'repeat' || helped;
  const usable = canListen() && !mic.dead;
  return (
    <>
      <Prompt headRef={headRef}>{step.by === 'repeat' ? 'Decilo en voz alta' : '¿Cómo se dice? Decilo en voz alta'}</Prompt>
      <QCard small>
        {show ? <><JapaneseText className="q-jp long" jp={x.jp} /><p className="muted center">{helped && x.ro + ' · '}{x.es}</p>{audio.available && <div className="listen"><AudioButton kana={E.spoken(x)} /><AudioButton kana={E.spoken(x)} rate={0.6} /></div>}</>
          : <div className="cue"><Pic x={x} size={84} /><span className="q-es">{x.es}</span></div>}
      </QCard>
      {!ui.answered && (
        <div className="speak">
          {usable && !mic.consent && <button type="button" className={'mic' + (mic.on ? ' on' : '')} onClick={mic.press} aria-label={mic.on ? 'Terminar de hablar' : 'Hablar'}><Icon name="mic" size={38} /></button>}
          {mic.consent}
          <p className="speak-live" aria-live="polite">
            {mic.on ? (mic.live ? <span lang="ja">{mic.live}</span> : 'Te escucho…') : mic.err ? WHY[mic.err] : !usable ? WHY['no-disponible'] : heard !== null ? <>Entendí «<span lang="ja">{heard}</span>». Probá otra vez, un poco más despacio.</> : 'Tocá el micrófono y hablá'}
          </p>
          {fails >= (step.by === 'es' ? 2 : HELP_AFTER) && !helped && <button type="button" className="btn secondary help" onClick={() => setHelped(true)}><Icon name="eye" size={20} /> Ayuda: ver cómo se dice</button>}
          <button type="button" className={usable ? 'link-btn' : 'btn primary'} onClick={skip}>{usable ? 'Ahora no puedo hablar: saltar sin perder puntos' : 'Saltar sin perder puntos'}</button>
        </div>
      )}
    </>
  );
}

/** En las escenas: responder hablando elige la opción que más se parece a lo dicho. */
export function SpeakLine({ opts, onPick }: { opts: { jp: string; kana: string }[]; onPick: (i: number) => void }) {
  const { idx, state } = useApp();
  const [heard, setHeard] = useState<string | null>(null);
  const mic = useMic((alts) => {
    const m = opts.map((o) => matchSpeech(o, alts, idx)), best = m.reduce((b, x, i) => (x.score > m[b].score ? i : b), 0);
    /* Si dos opciones se parecen casi igual a lo dicho, no se adivina. */
    const clear = m.every((x, i) => i === best || m[best].score - x.score > 0.05);
    if (m[best].score >= HEARD && clear) onPick(best); else setHeard(m[best].text);
  });
  if (!canListen() || state.prefs.mic === 'no') return null;
  return (
    <div className="speak line">
      {mic.consent || <button type="button" className={'btn secondary mic-btn' + (mic.on ? ' on' : '')} onClick={mic.press}><Icon name="mic" size={20} /> {mic.on ? 'Te escucho…' : 'Responder hablando'}</button>}
      <p className="speak-live" aria-live="polite">{mic.on ? <span lang="ja">{mic.live}</span> : mic.err ? WHY[mic.err] : heard !== null ? <>Entendí «<span lang="ja">{heard}</span>». Repetilo o tocá una opción.</> : ''}</p>
    </div>
  );
}
