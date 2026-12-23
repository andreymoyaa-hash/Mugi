import { ART, artSrc } from '@/lib/assets';

const src = artSrc(ART.mugi, ART.mugi.widths[0]);
const layer = (part: string) => <img className={'ch-' + part} src={src} alt="" width={320} height={Math.round(320 / ART.mugi.ratio)} decoding="async" />;

/** Mugi se asoma por detrás del boleto y festeja la racha. Es la ilustración original en tres capas
 *  recortadas (cuerpo, brazo y destellos) para poder saludar sin dibujar otro personaje. */
export function Cheer({ tier, combo }: { tier: 1 | 2 | 3; combo: number }) {
  return (
    <div className={'cheer t' + tier} aria-hidden="true">
      {tier > 1 && <div className="ch-petals">{Array.from({ length: tier === 3 ? 22 : 12 }, (_, i) => {
        const a = (i * 137.5) % 180, far = 90 + ((i * 53) % 90);
        return <i key={i} style={{ '--x': `${Math.round(Math.cos((a * Math.PI) / 180) * far)}px`, '--y': `${-Math.round(50 + Math.sin((a * Math.PI) / 180) * far)}px`, '--d': `${(i % 6) * 0.05}s` } as React.CSSProperties} />;
      })}</div>}
      <div className="ch-window"><div className="ch-rise"><div className="ch-hop">{layer('body')}{layer('arm')}{layer('spark')}</div></div></div>
      <b className="ch-sign">¡{combo} seguidas!</b>
    </div>
  );
}
