'use client';
import { useEffect, useRef } from 'react';
import { createCheer, petals, plan, target, type Tier } from '@/lib/cheer';
import { drawMugi, drawPaws, type Pose } from '@/lib/mugi';

const PETAL = ['#F2B8C6', '#EAA078', '#F3E9DB', '#F2B8C6'];
/** Píxeles por debajo del borde del boleto que ocupa el lienzo, para que las manos se apoyen encima. */
const BELOW = 26;

/** Mugi sale de atrás del boleto y festeja la racha. El movimiento vive en lib/cheer y el dibujo en lib/mugi. */
export function Cheer({ tier, combo }: { tier: Tier; combo: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const el = ref.current, c = el?.getContext('2d');
    if (!el || !c) return;
    const W = el.clientWidth, H = el.clientHeight, dpr = Math.min(3, devicePixelRatio || 1);
    el.width = W * dpr; el.height = H * dpr;
    const k = Number(getComputedStyle(el).getPropertyValue('--k')), floor = H - BELOW, x = W - 545 * k - 14;
    const paint = (p: Pose, t: number) => {
      c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, W, H);
      for (const f of petals(tier, t)) {
        c.save(); c.globalAlpha = f.a; c.translate(x + f.x * k, floor - f.y * k); c.rotate(f.r); c.scale(1, 0.35 + 0.65 * Math.abs(f.w)); c.fillStyle = PETAL[f.c];
        c.beginPath(); c.moveTo(-6, 0); c.quadraticCurveTo(-1, -7, 7, -1); c.quadraticCurveTo(1, 6, -6, 0); c.fill(); c.restore();
      }
      c.save(); c.beginPath(); c.rect(0, 0, W, floor); c.clip(); c.translate(x, floor); drawMugi(c, p, k); c.restore();
      c.save(); c.translate(x, floor); drawPaws(c, p, k); c.restore();
    };
    /* Con animaciones suaves no hay salto: queda asomado y contento. */
    if (document.documentElement.dataset.motion === 'suave' || matchMedia('(prefers-reduced-motion: reduce)').matches) {
      paint({ ...target(60, tier), joy: 1, blink: 0 }, -1); return;
    }
    const P = plan(tier), step = createCheer(tier);
    let raf = 0, start = 0, landed = false;
    const frame = (now: number) => {
      start ||= now;
      /* Tras un corte largo (pestaña oculta) la simulación sigue desde donde iba. */
      const t = (now - start) / 1000;
      paint(step(t), t);
      if (!landed && t >= P.land) {
        landed = true;
        el.parentElement?.parentElement?.animate([{ transform: 'none' }, { transform: `translateY(${5 + tier * 2}px)`, offset: 0.22 }, { transform: 'translateY(-3px)', offset: 0.6 }, { transform: 'none' }], { duration: 380, easing: 'ease-out' });
      }
      if (t < P.hide + 40) raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [tier]);
  return (
    <div className={'cheer t' + tier} aria-hidden="true">
      <canvas ref={ref} />
      <b className="ch-sign" style={{ animationDelay: plan(tier).land - 0.05 + 's' }}>¡{combo} seguidas!</b>
    </div>
  );
}
