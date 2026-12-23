'use client';
import { useRef, useState } from 'react';
import * as E from '@/lib/engine';
import { canListen } from '@/lib/speech';
import { downloadText, inClaude } from '@/lib/platform';
import { exportText } from '@/lib/storage';
import { PageHeader } from './AppShell';
import { NoAudio, Seg } from './Course';
import { UNIT_ICON, fmtDay } from './Home';
import { Icon } from './Icon';
import { Stamp } from './Scenery';
import { useApp } from './store';

export function Progress() {
  const { state, idx, today } = useApp();
  const done = idx.lessons.filter((l) => E.isPassed(state, l.id)).length;
  const st = E.streak(state.days, today), learned = E.learnedIds(state, idx).length, due = E.dueIds(state, today).length;
  const days14 = [...Array(14)].map((_, i) => E.addDays(today, i - 13));
  const practiced = days14.filter((d) => state.days.includes(d)).length;
  const n = state.activity[today] || 0, g = state.prefs.goal;
  return (
    <>
      <PageHeader title="Progreso" sub="Todo se calcula de tu historial real." icon="progress" />
      <div className="progress-layout">
        <div className="stats">
          <Stat icon="course" v={`${done}/30`} l="lecciones aprobadas" />
          <Stat icon="star" v={String(state.xp)} l="XP" />
          <Stat icon="flame" v={String(st)} l={`día${st === 1 ? '' : 's'} seguido${st === 1 ? '' : 's'}`} />
          <Stat icon="check" v={String(learned)} l="elementos aprendidos" />
          <Stat icon="review" v={String(due)} l={`repaso${due === 1 ? '' : 's'} para hoy`} />
        </div>
        {st === 0 && state.days.length > 0 && <p className="notice"><Icon name="info" /><span>La racha se reinicia, tu progreso no. Una práctica corta hoy la vuelve a empezar.</span></p>}
        <StampBook />
        <section className="card" aria-labelledby="ac-t">
          <h2 id="ac-t" className="side-title"><Icon name="calendar" className="accent" /> Últimos 14 días</h2>
          <div className="heat" role="img" aria-label={`${practiced} de 14 días con práctica`}>
            {days14.map((d) => <i key={d} className={(state.days.includes(d) ? 'on' : '') + (d === today ? ' now' : '')} title={fmtDay(d) + ((state.activity[d] || 0) ? ` · ${state.activity[d]} respuestas` : '')} />)}
          </div>
          <p className="muted">{practiced} de 14 días con práctica · hoy {Math.min(n, g)} de {g} respuestas de tu meta.</p>
        </section>
        <section className="card" aria-labelledby="un-t">
          <h2 id="un-t" className="side-title">Unidades</h2>
          <ul className="unit-progress">
            {idx.units.map((u) => {
              const p = E.unitProgress(state, idx, u.n);
              return (
                <li key={u.n}>
                  <span className="tile-icon sm"><Icon name={UNIT_ICON[u.n - 1]} size={20} /></span>
                  <span className="grow"><a href={'#/curso/u' + u.n}><strong>{u.title}</strong></a>
                    <span className="bar"><i style={{ width: p.pct * 100 + '%' }} /></span></span>
                  <span className="muted nowrap">{p.done} de {p.total}</span>
                </li>
              );
            })}
          </ul>
        </section>
        <section className="card" aria-labelledby="lg-t">
          <div className="row spread"><h2 id="lg-t" className="side-title">Logros</h2><span className="muted">{E.earned(state, today).length} de {E.ACHIEVEMENTS.length}</span></div>
          <div className="badges">
            {E.ACHIEVEMENTS.map((a) => { const on = a.ok(state, today); return (
              <div key={a.id} className={'badge' + (on ? ' on' : '')}><span className="medal" lang="ja">{a.k}</span><b>{a.t}</b><span>{a.d}</span><span className="sr">{on ? 'logrado' : 'pendiente'}</span></div>
            ); })}
          </div>
        </section>
      </div>
    </>
  );
}
/** Libreta de sellos: en Japón, muchas estaciones tienen un sello propio para coleccionar (駅スタンプ). */
function StampBook() {
  const { state, idx } = useApp();
  const got = idx.lessons.filter((l) => state.lessons[l.id]?.top).length, reto = idx.lessons.filter((l) => state.lessons[l.id]?.top === 3).length;
  return (
    <section className="stamp-book" aria-labelledby="sb-t">
      <div className="row spread"><h2 id="sb-t">Libreta de sellos</h2><span>{got} de 30{reto ? ` · ${reto} de Reto` : ''}</span></div>
      <p>En Japón muchas estaciones tienen su propio sello para coleccionar. Aquí ganás uno por lección, y cambia de forma y de tinta según el nivel.</p>
      <ul>
        {idx.lessons.map((l) => { const top = state.lessons[l.id]?.top || 0; return (
          <li key={l.id}><a href={'#/leccion/' + l.id} title={l.t}><Stamp index={l.index} top={top} size={84} className={top ? '' : 'empty'} /><span className="sr">{l.t}: {top ? 'sello de ' + ['', 'Tranquilo', 'Normal', 'Reto'][top] : 'sin sello'}</span></a></li>
        ); })}
      </ul>
      <p className="sb-key"><Stamp index={0} top={1} size={34} /> Tranquilo <Stamp index={0} top={2} size={34} /> Normal <Stamp index={0} top={3} size={34} /> Reto</p>
    </section>
  );
}
function Stat({ icon, v, l }: { icon: string; v: string; l: string }) {
  return <div className="card stat"><Icon name={icon} className="accent" /><strong>{v}</strong><span className="muted">{l}</span></div>;
}

export function Settings() {
  const { state, update, audio, sync } = useApp();
  return (
    <>
      <PageHeader title="Ajustes" sub="Tu nombre, lectura, audio y datos." icon="settings" />
      <div className="settings-layout">
        <section className="card" aria-labelledby="pf-t">
          <h2 id="pf-t" className="side-title">Perfil</h2>
          <label className="field">
            <span>Nombre para el saludo <span className="muted">(opcional, solo en este dispositivo)</span></span>
            <input type="text" maxLength={40} defaultValue={state.prefs.name} placeholder="Sin nombre" autoComplete="given-name"
              onChange={(e) => update((s) => { s.prefs.name = e.target.value.slice(0, 40); })} />
          </label>
        </section>
        <section className="card" aria-labelledby="rd-t">
          <h2 id="rd-t" className="side-title">Lectura</h2>
          <div className="set-row"><span>Rōmaji</span><Seg label="Mostrar rōmaji" value={state.prefs.romaji} onChange={(v) => update((s) => { s.prefs.romaji = v; })} opts={[['visible', 'Visible'], ['demanda', 'Al tocar'], ['oculto', 'Oculto']]} /></div>
          <p className="muted small-m">En las preguntas no se muestra si delata la respuesta.</p>
          <div className="set-row"><span>Furigana sobre los kanji</span><Seg label="Furigana" value={state.prefs.furigana ? 'si' : 'no'} onChange={(v) => update((s) => { s.prefs.furigana = v === 'si'; })} opts={[['si', 'Sí'], ['no', 'No']]} /></div>
          <div className="set-row"><span>Meta diaria</span><Seg label="Meta diaria en respuestas" value={state.prefs.goal} onChange={(v) => update((s) => { s.prefs.goal = v; })} opts={[[10, '10'], [20, '20'], [40, '40']]} /></div>
        </section>
        <section className="card" aria-labelledby="au-t">
          <h2 id="au-t" className="side-title">Audio</h2>
          <div className="set-row"><span>Velocidad de la voz</span><Seg label="Velocidad" value={state.prefs.rate} onChange={(v) => update((s) => { s.prefs.rate = v; })} opts={[[0.6, 'Lenta'], [0.85, 'Normal'], [1, 'Rápida']]} /></div>
          {audio.available ? <p className="muted small-m">Voz: {audio.voiceName}.</p> : audio.checked ? <NoAudio /> : <p className="muted small-m">Buscando una voz japonesa…</p>}
          <div className="set-row"><span>Ejercicios hablados</span><Seg label="Ejercicios hablados" value={state.prefs.mic === 'no' ? 'no' : 'si'} onChange={(v) => update((s) => { s.prefs.mic = v === 'no' ? 'no' : s.prefs.mic === 'si' ? 'si' : 'preguntar'; })} opts={[['si', 'Sí'], ['no', 'No']]} /></div>
          <p className="muted small-m">{canListen() ? 'Usan el reconocimiento de voz de tu navegador, que puede enviar el audio a los servidores de su fabricante. Mugi no graba ni guarda tu voz, y no califica la pronunciación.' : 'Este navegador no ofrece reconocimiento de voz: los ejercicios hablados no aparecen.'}</p>
        </section>
        <section className="card" aria-labelledby="mo-t">
          <h2 id="mo-t" className="side-title">Movimiento</h2>
          <div className="set-row"><span>Animaciones</span><Seg label="Animaciones" value={state.prefs.motion} onChange={(v) => update((s) => { s.prefs.motion = v; })} opts={[['completo', 'Completas'], ['suave', 'Suaves']]} /></div>
          <p className="muted small-m">«Suaves» apaga la nieve, el vapor y los faroles que se mecen. Si tu sistema pide menos movimiento, la app también lo respeta.</p>
        </section>
        <DataCard sync={sync} />
        <section className="card" aria-labelledby="cr-t">
          <h2 id="cr-t" className="side-title">Créditos</h2>
          <p className="muted small-m">Ilustraciones de Mugi y Sumi y dirección visual «Tokio al anochecer»: paquete de diseño del proyecto. Los dibujos del vocabulario, los paisajes y los sellos se hicieron para la app. Tipografías Inter y Noto Sans JP, licencia SIL Open Font License 1.1 (incluida en /fonts). Contenido del curso basado en la alfa «Nioli no Nihongo», con correcciones documentadas.</p>
        </section>
      </div>
    </>
  );
}

/** Exportar e importar. Una importación se previsualiza y solo reemplaza al confirmar; si es inválida, nada cambia. */
function DataCard({ sync }: { sync: string }) {
  const { state, idx, today, replaceState, toast } = useApp();
  const [preview, setPreview] = useState<{ r: E.ImportResult } | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [copy, setCopy] = useState<string | null>(null);
  const file = useRef<HTMLInputElement>(null);
  const readText = (text: string) => {
    setErr(null); setPreview(null);
    try { setPreview({ r: E.parseImport(text, idx, today) }); }
    catch (e) { setErr(((e as E.UserError).userMessage || 'No pude leer el archivo.') + ' Tu progreso actual no cambió.'); }
  };
  const from = (f: string) => (f === 'alpha' ? 'la versión alfa de Nioli' : f === 'nioli-beta' ? 'Nioli no Nihongo β' : 'Mugi Aprende Japonés');
  return (
    <section className="card" aria-labelledby="dt-t">
      <h2 id="dt-t" className="side-title">Tus datos</h2>
      <p className="muted small-m">
        {sync === 'cuenta' ? 'Tu progreso se guarda en este navegador y una copia en tu cuenta de Claude.'
          : sync === 'sin-almacenamiento' ? 'Este navegador no permite guardar: exportá tu progreso para no perderlo.'
          : 'Tu progreso se guarda solo en este navegador. Para pasarlo a otro dispositivo, exportalo aquí e importalo allá.'}
        {inClaude() ? '' : ' No hay sincronización automática entre dispositivos.'}
      </p>
      <div className="row">
        <button type="button" className="btn secondary" onClick={async () => {
          const data = exportText(state);
          const ok = await downloadText('mugi-progreso-' + today + '.json', data);
          if (ok) toast('Progreso exportado.'); else setCopy(data);
        }}><Icon name="download" size={20} /> Exportar progreso</button>
        <button type="button" className="btn secondary" onClick={() => file.current?.click()}><Icon name="upload" size={20} /> Importar archivo</button>
        <input ref={file} type="file" accept="application/json,.json" hidden onChange={async (e) => { const f = e.target.files?.[0]; if (f) readText(await f.text()); e.target.value = ''; }} />
      </div>
      {copy && <div className="io"><p className="small-m">No se pudo descargar. Copiá este texto y guardalo como archivo .json:</p><textarea readOnly value={copy} aria-label="Progreso en JSON" rows={5} />
        <button type="button" className="btn ghost" onClick={() => navigator.clipboard.writeText(copy).then(() => toast('Copiado.'), () => toast('Seleccioná el texto y copialo.'))}>Copiar</button></div>}
      <details className="paste">
        <summary>Pegar el texto de un progreso exportado</summary>
        <PasteBox onRead={readText} />
      </details>
      {err && <p className="notice error" role="alert"><Icon name="alert" /><span>{err}</span></p>}
      {preview && (
        <div className="notice confirm" role="alertdialog" aria-label="Confirmar importación">
          <Icon name="info" />
          <div>
            <p><b>Progreso de {from(preview.r.from)}.</b> {Object.values(preview.r.state.lessons).filter((l) => l.passed).length} lecciones aprobadas, {preview.r.state.xp} XP, {preview.r.state.days.length} día{preview.r.state.days.length === 1 ? '' : 's'} practicado{preview.r.state.days.length === 1 ? '' : 's'} y {E.errorIds(preview.r.state).length} errores.</p>
            {preview.r.unknown.length > 0 && <p className="small-m">No reconocí {preview.r.unknown.length} error{preview.r.unknown.length === 1 ? '' : 'es'} antiguos; se omiten.</p>}
            <p className="small-m">Esto reemplaza tu progreso actual ({state.xp} XP). Si no estás seguro, exportá primero el actual.</p>
            <div className="row">
              <button type="button" className="btn primary" onClick={() => { const s = preview.r.state; s.prefs.name = s.prefs.name || state.prefs.name; replaceState(s); setPreview(null); toast('Progreso importado.'); }}>Reemplazar mi progreso</button>
              <button type="button" className="btn ghost" onClick={() => setPreview(null)}>Cancelar</button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
function PasteBox({ onRead }: { onRead: (t: string) => void }) {
  const [t, setT] = useState('');
  return <div className="io"><textarea value={t} onChange={(e) => setT(e.target.value)} rows={4} aria-label="Texto del progreso" placeholder='{"schema": 3, …}' />
    <button type="button" className="btn secondary" disabled={!t.trim()} onClick={() => onRead(t)}>Revisar</button></div>;
}
