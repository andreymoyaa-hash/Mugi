import { asset } from '@/lib/assets';

/** Lockup: icono de silueta de Mugi + texto real en Inter. compact oculta el texto (riel de tablet). */
export function Brand({ compact, onClick }: { compact?: boolean; onClick?: () => void }) {
  return (
    <a className="brand" href="#/inicio" onClick={onClick} aria-label={compact ? 'Mugi Aprende Japonés, inicio' : undefined}>
      <img src={asset('/assets/mugi/brand/mugi-icon.svg')} width={48} height={48} alt="" />
      <span className="brand-text">
        <strong>Mugi</strong>
        <small>Aprende Japonés</small>
      </span>
    </a>
  );
}
