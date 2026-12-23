'use client';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import * as E from '@/lib/engine';
import { asset } from '@/lib/assets';
import { stopAudio } from '@/lib/audio';
import { EPISODES, episodeById, lineAt, span, type Episode, type Line } from '@/lib/episodes';
import { TOON_H, TOON_W, createToon } from '@/lib/toon';
import { Missing, Seg } from './Course';
import { Icon } from './Icon';
import { JapaneseText } from './Japanese';
import { useApp } from './store';

type Subs = 'no' | 'jp' | 'es';
const NAME = { mugi: 'Mugi', sumi: 'Sumi' } as const;

/** Reproductor: el audio lleva el reloj y el lienzo dibuja el instante que suena. */
function usePlayer(ep: Episode) {
  const audio = useRef<HTMLAudioElement>(null), canvas = useRef<HTMLCanvasElement>(null);
  const paint = useRef<((t: number) => void) | null>(null), stop = useRef<number | null>(null);
  const [playing, setPlaying] = useState(false), [time, setTime] = useState(0), [failed, setFailed] = useState(false);

  useEffect(() => {
    const el = canvas.current;
    if (!el) return;
    let alive = true;
    const setup = () => {
      if (!alive) return;
      const w = Math.min(1600, Math.round(el.clientWidth * Math.min(2, devicePixelRatio || 1))) || 960;
      if (paint.current && Math.abs(el.width - w) < 40) return;
      el.width = w; el.height = Math.round((w * TOON_H) / TOON_W);
      paint.current = createToon(el); paint.current(audio.current?.currentTime || 0.9);
    };
    /* El cartel y el tren llevan texto japonés: se dibujan cuando la fuente ya cargó. */
    Promise.race([document.fonts.load('800 40px "Noto Sans JP Variable"', '京都行き12').catch(() => null), new Promise((r) => setTimeout(r, 1500))]).then(setup);
    const ro = new ResizeObserver(() => { if (paint.current) setup(); });
    ro.observe(el);
    return () => { alive = false; ro.disconnect(); };
  }, []);

  useEffect(() => {
    if (!playing) return;
    let raf = 0;
    const frame = () => {
      const a = audio.current;
      if (!a) return;
      const t = a.currentTime;
      if (stop.current !== null && t >= stop.current) { stop.current = null; a.pause(); }
      paint.current?.(t); setTime(t);
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [playing]);
  useEffect(() => { const a = audio.current; return () => a?.pause(); }, []);

  const seek = useCallback((t: number) => { const a = audio.current; if (a) a.currentTime = t; paint.current?.(t); setTime(t); }, []);
  /** Suena desde `from`; con `to`, se detiene ahí. */
  const play = useCallback((from?: number, to?: number) => {
    const a = audio.current;
    if (!a) return;
    stopAudio(); stop.current = to ?? null;
    if (from !== undefined) a.currentTime = from; else if (a.ended || a.currentTime >= ep.duration - 0.1) a.currentTime = 0;
    a.play().then(() => setFailed(false)).catch((e: { name?: string }) => { if (e?.name !== 'AbortError') setFailed(true); });
  }, [ep.duration]);
  const pause = useCallback(() => { stop.current = null; audio.current?.pause(); }, []);
  const speed = useCallback((r: number) => { const a = audio.current; if (a) { a.defaultPlaybackRate = r; a.playbackRate = r; } }, []);
  return { audio, canvas, playing, setPlaying, time, failed, setFailed, seek, play, pause, speed };
}

export function EpisodeView() {
  const { route } = useApp();
  const ep = episodeById(route.id);
  return ep ? <EpisodePlayer key={ep.id} ep={ep} /> : <Missing />;
}

function EpisodePlayer({ ep }: { ep: Episode }) {
  const { state, update } = useApp();
  const p = usePlayer(ep);
  const [phase, setPhase] = useState<'ver' | 'oido' | 'fin'>('ver');
  const [subs, setSubs] = useState<Subs>('no'), [slow, setSlow] = useState(false), [seen, setSeen] = useState(false);
  const [i, setI] = useState(0), [picked, setPicked] = useState<number | null>(null), [right, setRight] = useState(0), [xp, setXp] = useState(0);
  const [round, setRound] = useState(0);
  const order = useMemo(() => ep.questions.map((q) => E.shuffle(q.opts.map((_, k) => k), Math.random)), [ep, round]);
  const head = useRef<HTMLHeadingElement>(null), feedback = useRef<HTMLDivElement>(null), stage = useRef<HTMLDivElement>(null);
  const { play, pause, seek } = p;
  const q = ep.questions[i], [from, to] = span(ep, q.from, q.to);
  useEffect(() => { p.speed(slow ? 0.75 : 1); }, [slow, p.speed]);
  useEffect(() => { if (phase !== 'ver') { head.current?.focus({ preventScroll: true }); stage.current?.scrollIntoView({ block: 'nearest' }); } }, [phase, i]);
  useEffect(() => { if (picked !== null) feedback.current?.focus({ preventScroll: false }); }, [picked]);

  /* Antes de responder solo se oye: la imagen daría la respuesta. Al responder se destapa la escena. */
  const covered = phase === 'oido' && picked === null;
  const line = covered ? undefined : lineAt(ep, p.time);
  const showing: Subs = phase === 'oido' ? 'es' : subs;

  const ask = (k: number) => { const [a, b] = span(ep, ep.questions[k].from, ep.questions[k].to); setI(k); setPicked(null); play(a, b); };
  const start = () => { setPhase('oido'); setRight(0); setRound((r) => r + 1); ask(0); };
  const answer = (k: number) => {
    if (picked !== null) return;
    setPicked(k); if (q.opts[k].ok) setRight((r) => r + 1);
    update((s) => { const t = E.dayStr(); E.touchDay(s, t); E.countActivity(s, t); }, { now: true });
    play(from, to);
  };
  const next = () => {
    if (i + 1 < ep.questions.length) { ask(i + 1); return; }
    let got = 0; update((s) => { got = E.finishEpisode(s, ep.id, right, ep.questions.length, E.dayStr()); }, { now: true });
    setXp(got); pause(); seek(ep.duration - 1.6); setPhase('fin');
  };
  const keys = useRef<(e: KeyboardEvent) => void>(() => {});
  keys.current = (e) => {
    const t = e.target as HTMLElement;
    if (e.metaKey || e.ctrlKey || e.altKey || phase !== 'oido') return;
    const n = Number(e.key);
    if (picked === null && n >= 1 && n <= q.opts.length) answer(order[i][n - 1]);
    else if (picked !== null && e.key === 'Enter' && t?.tagName !== 'BUTTON') { e.preventDefault(); next(); }
  };
  useEffect(() => { const f = (e: KeyboardEvent) => keys.current(e); addEventListener('keydown', f); return () => removeEventListener('keydown', f); }, []);

  const rec = state.episodes?.[ep.id];
  return (
    <div className="episode">
      <a className="back" href="#/repasar"><Icon name="arrow-left" size={20} /> Volver a Repasar</a>
      <header className="ep-head">
        <p className="eyebrow">Caricatura · Afinar el oído</p>
        <h1><JapaneseText jp={ep.title} /></h1>
        <p className="muted">{ep.es} {ep.about}</p>
      </header>
      <div className={'ep-stage' + (covered ? ' covered' : '')} ref={stage}>
        <canvas ref={p.canvas} role="img" aria-label={`Caricatura: ${ep.about}`} />
        <audio ref={p.audio} src={asset(ep.audio)} preload="auto" onPlay={() => p.setPlaying(true)} onPause={() => { p.setPlaying(false); }}
          onEnded={() => { p.setPlaying(false); setSeen(true); }} onError={() => p.setFailed(true)} />
        {covered && <div className="ep-cover"><span className={'ep-wave' + (p.playing ? ' on' : '')} aria-hidden="true">{[0, 1, 2, 3, 4, 5, 6].map((k) => <i key={k} />)}</span><b>Solo con el oído</b></div>}
        {!p.playing && phase !== 'oido' && <button type="button" className="ep-big" onClick={() => play()} aria-label={p.time > 0.1 && p.time < ep.duration - 0.2 ? 'Seguir viendo' : 'Ver la caricatura'}><Icon name="play" size={44} /></button>}
        {line && showing !== 'no' && <div className="ep-sub"><JapaneseText jp={line.jp} />{showing === 'es' && <span>{line.es}</span>}</div>}
      </div>
      {phase !== 'oido' && (
        <div className="ep-bar">
          <button type="button" className="icon-btn" onClick={() => (p.playing ? pause() : play())} aria-label={p.playing ? 'Pausar' : 'Reproducir'}>{p.playing ? <span className="ep-pause" aria-hidden="true" /> : <Icon name="play" />}</button>
          <input type="range" min={0} max={ep.duration} step={0.1} value={p.time} onChange={(e) => { pause(); seek(Number(e.target.value)); }} aria-label="Avance de la caricatura" aria-valuetext={`${Math.round(p.time)} de ${Math.round(ep.duration)} segundos`} />
          <Seg value={slow ? 1 : 0} onChange={(v) => setSlow(v === 1)} opts={[[0, 'Normal'], [1, 'Lento']]} label="Velocidad" />
          <Seg value={subs} onChange={setSubs} opts={[['no', 'Sin subtítulos'], ['jp', 'Japonés'], ['es', '+ Español']]} label="Subtítulos" />
        </div>
      )}
      {p.failed && <div className="notice error" role="alert"><Icon name="alert" /><span>No se pudo reproducir el audio. Revisá la conexión y volvé a tocar reproducir.</span></div>}

      {phase === 'ver' && (
        <section className="card ep-next">
          <div className="grow"><h2 className="side-title">{seen ? '¿Cuánto entendiste?' : 'Primero, sin subtítulos'}</h2>
            <p className="muted">{seen ? `Son ${ep.questions.length} preguntas. Vas a oír cada parte otra vez, sin ver la imagen.` : 'No hace falta entender todo. Fijate a dónde va Mugi y qué le pasa.'}</p>
            {rec && <p className="muted small-m">Tu mejor resultado: {rec.best} de {ep.questions.length}.</p>}</div>
          <button type="button" className={'btn lg ' + (seen || rec ? 'primary' : 'secondary')} onClick={start}>Responder preguntas <Icon name="arrow-right" /></button>
        </section>
      )}

      {phase === 'oido' && (
        <section className="ep-quiz">
          <p className="muted">Pregunta {i + 1} de {ep.questions.length}</p>
          <h2 className="prompt" tabIndex={-1} ref={head}>{q.prompt}</h2>
          <div className="row center">
            <button type="button" className="btn-audio big" onClick={() => play(from, to)}><Icon name="sound" /> <span>Escuchar otra vez</span></button>
            <Seg value={slow ? 1 : 0} onChange={(v) => setSlow(v === 1)} opts={[[0, 'Normal'], [1, 'Lento']]} label="Velocidad" />
          </div>
          <div className="opts" role="group" aria-label="Opciones">
            {order[i].map((k, n) => {
              const o = q.opts[k], st = picked === null ? '' : o.ok ? ' ok' : k === picked ? ' no' : '';
              return (
                <button key={k} type="button" data-opt={n} className={'opt' + (q.jp ? ' jp-opt' : '') + st} disabled={picked !== null} onClick={() => answer(k)}>
                  <span className="k" aria-hidden="true">{n + 1}</span>
                  <span className="opt-text">{q.jp ? <JapaneseText jp={o.t} /> : o.t}</span>
                  {st && <Icon name={st === ' ok' ? 'check' : 'close'} size={20} className="mark" />}
                  {st && <span className="sr">{st === ' ok' ? '(respuesta correcta)' : '(tu elección)'}</span>}
                </button>
              );
            })}
          </div>
          {picked !== null && (
            <div className={'card ep-fb ' + (q.opts[picked].ok ? 'ok' : 'no')} tabIndex={-1} ref={feedback}>
              <div className="grow"><h3>{q.opts[picked].ok ? '¡Buen oído!' : 'No era esa'}</h3><p>{q.opts[picked].fb}</p></div>
              <button type="button" className="btn primary" onClick={next}>{i + 1 < ep.questions.length ? 'Continuar' : 'Ver resultado'} <Icon name="arrow-right" /></button>
            </div>
          )}
        </section>
      )}

      {phase === 'fin' && (
        <section className="card ep-next">
          <div className="grow"><h2 className="side-title" tabIndex={-1} ref={head}>{right} de {ep.questions.length} con el oído</h2>
            <p className="muted">{right === ep.questions.length ? 'Entendiste todo. Mirala otra vez y repetí cada frase en voz alta.' : 'Leé el guion, tocá las frases que se te escaparon y mirala de nuevo.'}</p>
            {xp > 0 && <p><span className="chip xp"><Icon name="star" size={18} /> +{xp} XP</span></p>}</div>
          <div className="row">
            <button type="button" className="btn primary" onClick={() => { setSubs('jp'); play(0); stage.current?.scrollIntoView({ block: 'start' }); }}>Ver con subtítulos</button>
            <button type="button" className="btn secondary" onClick={start}>Repetir preguntas</button>
          </div>
        </section>
      )}
      {phase === 'fin' && <Script ep={ep} now={p.playing ? line : undefined} onPlay={(l) => { const [a, b] = span(ep, l.id, l.id); play(a, b); }} />}
      <p className="muted small-m ep-credit">Voces: VOICEVOX:白上虎太郎 (Mugi) y VOICEVOX:四国めたん (Sumi).</p>
    </div>
  );
}

function Script({ ep, now, onPlay }: { ep: Episode; now?: Line; onPlay: (l: Line) => void }) {
  const { state } = useApp();
  const [open, setOpen] = useState(false);
  return (
    <section aria-labelledby="ep-s">
      <div className="row spread"><h2 id="ep-s" className="section-title">Guion</h2><button type="button" className="btn secondary" aria-pressed={open} onClick={() => setOpen(!open)}><Icon name="eye" size={20} /> {open ? 'Ocultar traducción' : 'Ver traducción'}</button></div>
      <ol className="ep-script">
        {ep.lines.map((l) => (
          <li key={l.id} className={l.who + (now?.id === l.id ? ' now' : '')}>
            <button type="button" className="btn-audio compact" onClick={() => onPlay(l)} aria-label={'Escuchar ' + E.plain(l.jp)}><Icon name="sound" size={20} /></button>
            <span><b>{NAME[l.who]}</b><JapaneseText className="sent-jp" jp={l.jp} />{state.prefs.romaji !== 'oculto' && <span className="ro">{l.ro}</span>}{open && <span className="es">{l.es}</span>}</span>
          </li>
        ))}
      </ol>
    </section>
  );
}

/** Entrada a la caricatura, con un cuadro de la escena. */
export function EpisodeCard() {
  const { state } = useApp();
  const ep = EPISODES[0], rec = state.episodes?.[ep.id];
  return (
    <a className="card ep-card" href={'#/episodio/' + ep.id}>
      <span className="ep-thumb"><img src={asset(`/assets/mugi/episodios/${ep.id}.webp`)} width={640} height={360} alt="" loading="lazy" decoding="async" /><span className="ep-play" aria-hidden="true"><Icon name="play" size={28} /></span></span>
      <span className="ep-info"><span className="eyebrow">Afinar el oído</span><strong><JapaneseText jp={ep.title} /></strong>
        <span className="muted">{ep.about} Una caricatura de {Math.round(ep.duration)} segundos y {ep.questions.length} preguntas.</span>
        <span className="ep-go">{rec ? `Mejor: ${rec.best} de ${ep.questions.length}` : 'Ver la caricatura'} <Icon name="arrow-right" size={20} /></span></span>
    </a>
  );
}
