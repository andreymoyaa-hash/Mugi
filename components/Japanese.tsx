'use client';
import { Fragment, createContext, useContext, useState } from 'react';
import { Icon } from './Icon';
import { useApp } from './store';

/** En Reto, la práctica oculta el furigana hasta pedir la pista o responder. */
export const HideFurigana = createContext(false);

/** Texto japonés con furigana: 駅{えき} → <ruby>駅<rt>えき</rt></ruby>. Siempre lang="ja". */
export function JapaneseText({ jp, className, as: Tag = 'span' }: { jp: string; className?: string; as?: 'span' | 'div' | 'p' }) {
  const { state } = useApp();
  const hide = useContext(HideFurigana);
  const parts = String(jp).split(/(\S+?\{[^}]+\})/);
  return (
    <Tag className={'jp ' + (className || '') + (state.prefs.furigana && !hide ? '' : ' nofuri')} lang="ja">
      {parts.map((part, i) => {
        /* El kana pegado antes del kanji (お名前{なまえ}) queda fuera del ruby. */
        const m = part.match(/^(.*?)([^\u3040-\u30ff\s、。？]+)\{([^}]+)\}$/);
        if (!m) return <Fragment key={i}>{part}</Fragment>;
        return <Fragment key={i}>{m[1]}<ruby>{m[2]}<rp>(</rp><rt>{m[3]}</rt><rp>)</rp></ruby></Fragment>;
      })}
    </Tag>
  );
}

/** Botón Escuchar. Si no hay voz japonesa queda desactivado con explicación, sin bloquear nada. */
export function AudioButton({ kana, label, rate, compact, className }: { kana: string; label?: string; rate?: number; compact?: boolean; className?: string }) {
  const { audio, say } = useApp();
  const [playing, setPlaying] = useState(false);
  const name = 'Escuchar' + (label ? ' ' + label : '');
  return (
    <button type="button" className={'btn-audio ' + (compact ? 'compact ' : '') + (className || '')} aria-label={compact ? name : undefined}
      disabled={!audio.available} title={audio.available ? undefined : 'No hay voz japonesa en este dispositivo'}
      onClick={async () => { setPlaying(true); await say(kana, rate); setPlaying(false); }} aria-pressed={playing || undefined}>
      <Icon name="sound" size={20} />{!compact && <span>{rate && rate < 0.8 ? 'Más lento' : 'Escuchar'}</span>}
    </button>
  );
}

/** Rōmaji según preferencia: visible, al tocar u oculto. Nunca se usa cuando revelaría la respuesta. */
export function Romaji({ ro }: { ro: string }) {
  const { state } = useApp();
  const [open, setOpen] = useState(false);
  const p = state.prefs.romaji;
  if (p === 'oculto') return null;
  if (p === 'visible' || open) return <span className="ro">{ro}</span>;
  return <button type="button" className="link-btn small" onClick={() => setOpen(true)}>Ver lectura</button>;
}
