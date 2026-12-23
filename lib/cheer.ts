/* Coreografía de la racha: se asoma, mira, toma impulso, salta sobre el boleto, baila y vuelve a esconderse.
 * Las claves mandan sobre el cuerpo; cabeza, orejas, cola y cordones lo siguen con resortes, por eso llegan tarde. */
import { REST, type Pose } from './mugi.ts';

export type Tier = 1 | 2 | 3;
type Ease = 'in' | 'out' | 'io' | 'back';
export type Key = [t: number, v: number, ease?: Ease];
const ease = (e: Ease | undefined, u: number) => e === 'in' ? u * u : e === 'out' ? 1 - (1 - u) * (1 - u) : e === 'back' ? 1 + 2.7 * (u - 1) ** 3 + 1.7 * (u - 1) ** 2 : u * u * (3 - 2 * u);
export function track(t: number, k: Key[]) {
  if (t <= k[0][0]) return k[0][1];
  for (let i = 1; i < k.length; i++) if (t < k[i][0]) { const a = k[i - 1], b = k[i]; return a[1] + (b[1] - a[1]) * ease(b[2], (t - a[0]) / (b[0] - a[0])); }
  return k[k.length - 1][1];
}

const HID = -1130, EARS = -900, PEEK = -655, DIP = -800;
const BEAT = 0.4;
/** Momentos clave en segundos. */
export const plan = (tier: Tier) => {
  const leap = 0.98, air = [0.58, 0.66, 0.8][tier - 1], land = leap + air, dance = land + 0.24, out = dance + BEAT * [4, 5, 6][tier - 1];
  return { leap, land, dance, out, apex: [230, 330, 470][tier - 1], hide: out + 0.62 };
};

const near = (t: number, a: number, w: number) => Math.max(0, 1 - Math.abs(t - a) / w);
const smooth = (u: number) => { const x = Math.max(0, Math.min(1, u)); return x * x * (3 - 2 * x); };

/** Lo que el cuerpo quiere hacer en el instante t, sin inercia. */
export function target(t: number, tier: Tier): Pose {
  const P = plan(tier), p: Pose = { ...REST };
  const deg = (v: number) => (v * Math.PI) / 180;
  if (t < P.leap) {
    p.y = track(t, [[0.12, HID], [0.3, EARS, 'back'], [0.44, EARS], [0.6, PEEK, 'back'], [0.78, PEEK], [0.94, DIP, 'out'], [P.leap, DIP + 60, 'in']]);
    p.squash = track(t, [[0.76, 1], [0.94, 0.8, 'out'], [P.leap, 1.12, 'in']]);
    p.lookX = track(t, [[0.5, -1], [0.62, -1], [0.72, 0.9]]); p.lookY = track(t, [[0.6, -0.2], [0.8, 0.5]]);
    p.headR = track(t, [[0.5, deg(-5)], [0.62, deg(-5)], [0.76, deg(5)], [0.94, 0]]);
    p.earL = 0.2 * near(t, 0.4, 0.05); p.earR = -0.24 * near(t, 0.36, 0.05) - 0.2 * near(t, 0.46, 0.04);
    p.grip = track(t, [[0.4, 0], [0.54, 1, 'back'], [0.95, 1], [P.leap + 0.01, 0]]);
    p.mouth = track(t, [[0.7, 0.05], [0.8, 0.5]]); p.blink = near(t, 0.67, 0.05);
    p.armL = p.armR = 60; p.bendL = p.bendR = 0;
    return p;
  }
  if (t < P.land) {
    /* Parábola: sale desde abajo del borde y cae de pie encima. */
    const u = (t - P.leap) / (P.land - P.leap), y0 = DIP + 60, h = P.apex;
    const r = Math.sqrt(h - y0) / (Math.sqrt(h - y0) + Math.sqrt(h));
    p.y = u < r ? h - (h - y0) * (1 - u / r) ** 2 : h * (1 - ((u - r) / (1 - r)) ** 2);
    p.squash = track(u, [[0, 1.2], [0.5, 1.02], [0.8, 1.02], [1, 1.12]]);
    p.tuck = track(u, [[0.25, 0], [0.55, 1], [0.8, 0.9], [1, 0]]);
    p.armL = p.armR = track(u, [[0, 25], [0.35, 128, 'out'], [1, 118]]); p.bendL = p.bendR = -14;
    p.reach = track(u, [[0, 1], [0.35, 1.28, 'out'], [1, 1.1]]);
    p.joy = smooth((u - 0.12) * 6); p.mouth = 1.4; p.headR = deg(-6) * Math.sin(u * Math.PI);
    if (tier === 3) p.spin = Math.PI * 2 * smooth((u - 0.2) / 0.68);
    return p;
  }
  if (t < P.out) {
    p.joy = 1; p.mouth = 1.25;
    p.squash = track(t, [[P.land, 1.08], [P.land + 0.06, 0.7, 'out'], [P.land + 0.17, 1.1], [P.dance, 1]]);
    const d = Math.max(0, t - P.dance) / BEAT, on = smooth(d * 4), n = Math.floor(d), f = d - n, side = n % 2 ? 1 : -1;
    const sway = -Math.cos(Math.PI * d), hop = 4 * f * (1 - f);
    const crouch = Math.max(near(f, 0, 0.2), near(f, 1, 0.2));
    p.lean = on * sway * [0.13, 0.12, 0.15][tier - 1];
    p.x = on * sway * [26, 40, 62][tier - 1];
    p.y = on * hop * [45, 125, 150][tier - 1];
    p.squash += on * (hop * 0.07 - crouch * [0.12, 0.2, 0.22][tier - 1]);
    p.headR = -on * sway * 0.17; p.tuck = on * hop * (tier === 1 ? 0.15 : 0.7);
    if (tier === 1) {
      /* Saludo con todo el brazo; la otra mano acompaña. */
      p.armR = 122 + 20 * Math.sin(d * Math.PI * 2); p.bendR = -10 - 24 * Math.cos(d * Math.PI * 2); p.reach = 1.14;
      p.armL = 38 + 16 * sway; p.bendL = 16;
    } else {
      const up = side * Math.sin(Math.PI * f) * 34;
      p.armL = 114 - up; p.armR = 114 + up; p.bendL = -12 - up * 0.5; p.bendR = -12 + up * 0.5; p.reach = 1.18 + 0.1 * hop;
    }
    if (tier > 1 && t < P.dance) { p.armL = p.armR = track(t, [[P.land, 118], [P.land + 0.08, 62, 'out'], [P.dance, 114]]); }
    return p;
  }
  /* Vuelve de un brinco detrás del boleto y se queda mirando, con las manos en el borde. */
  const u = t - P.out;
  p.y = track(u, [[0, 0], [0.1, 0, 'out'], [0.26, 150, 'out'], [0.52, PEEK - 130, 'in'], [0.72, PEEK + 28, 'out'], [0.88, PEEK, 'io']]);
  p.squash = track(u, [[0, 1], [0.1, 0.8, 'out'], [0.2, 1.14], [0.5, 1.06], [0.6, 0.92], [0.78, 1]]);
  p.joy = track(u, [[0.62, 1], [0.74, 0]]); p.mouth = track(u, [[0.3, 1.25], [0.7, 0.05]]);
  p.armL = p.armR = track(u, [[0, 100], [0.1, 60], [0.26, 126, 'out']]); p.bendL = p.bendR = -12; p.reach = 1.15;
  p.grip = track(u, [[0.5, 0], [0.64, 1, 'back']]);
  const w = Math.max(0, u - 1.2), c = w % 3.4;
  p.y += Math.sin(w * 2.1) * 9 * smooth(w);
  p.lookY = smooth((u - 0.9) * 5) * 0.8; p.lookX = -0.5 * smooth((u - 0.9) * 5) + smooth((c - 1.6) * 5) * smooth((3 - c) * 5) * 0.9;
  p.headR = 0.05 * p.lookX;
  p.blink = Math.max(near(c, 0.9, 0.07), near(c, 1.55, 0.07)); p.earR = -0.22 * (near(c, 2.2, 0.06) + near(c, 2.38, 0.06));
  return p;
}

interface Spring { x: number; v: number }
const pull = (s: Spring, to: number, k: number, d: number, dt: number) => { s.v += ((to - s.x) * k - s.v * d) * dt; s.x += s.v * dt; return s.x; };
const STEP = 1 / 120;

export const createCheer = (tier: Tier) => follow((t) => target(t, tier));

/** Inercia de cualquier coreografía: avanza a paso fijo desde t0, así el mismo instante da siempre la misma pose. */
export function follow(goal: (t: number) => Pose, t0 = 0) {
  const first = goal(t0), s = (): Spring => ({ x: 0, v: 0 });
  const tail = s(), curl = s(), ear = s(), earY = s(), str = s(), hx = s(), hy = s(), aL: Spring = { x: first.armL, v: 0 }, aR: Spring = { x: first.armR, v: 0 };
  /* Estos valores cambian de golpe entre una parte y otra; un resorte sin rebote une las partes. */
  const soft = (['x', 'lean', 'headR', 'bendL', 'bendR', 'reach', 'tuck', 'squash'] as const).map((key) => ({ key, s: { x: first[key], v: 0 } as Spring }));
  let n = 0, last = first, pose = last;
  return (t: number): Pose => {
    for (; t0 + n * STEP < t; n++) {
      const q = goal(t0 + n * STEP), top = 600;
      for (const f of soft) { const w = f.key === 'squash' ? 60 : 28; q[f.key] = pull(f.s, q[f.key], w * w, w * 2, STEP); }
      /* Velocidad del cuerpo a la altura de los hombros, contando la inclinación. */
      const vx = (q.x + q.lean * top - last.x - last.lean * top) / STEP + (q.wind || 0), vy = (q.y - last.y) / STEP;
      const cx = Math.max(-2200, Math.min(2200, vx)), cy = Math.max(-3800, Math.min(3800, vy));
      last = q;
      const r = { ...q };
      r.tail = pull(tail, cx * 0.0016 + q.lean * 4, 90, 7, STEP);
      r.curl = Math.max(-1.3, Math.min(1.5, pull(curl, cy * 0.0007, 110, 9, STEP)));
      const e = pull(ear, -cx * 0.00035, 260, 13, STEP), ey = Math.max(-0.42, Math.min(0.42, pull(earY, cy * 0.00013, 280, 12, STEP)));
      r.earL = q.earL + e - ey; r.earR = q.earR + e + ey;
      r.strings = Math.max(-1.1, Math.min(1.1, pull(str, cx * 0.0009 + cy * 0.00016, 150, 7, STEP)));
      r.headX = pull(hx, -cx * 0.022, 210, 17, STEP); r.headY = Math.max(-26, Math.min(34, pull(hy, -cy * 0.012, 230, 16, STEP)));
      r.armL = Math.min(146, pull(aL, q.armL, 420, 26, STEP)); r.armR = Math.min(150, pull(aR, q.armR, 420, 26, STEP));
      pose = r;
    }
    return pose;
  };
}

export interface Petal { x: number; y: number; r: number; w: number; a: number; c: number }
/** Pétalos lanzados al caer: suben, frenan con el aire y bajan meciéndose. */
export function petals(tier: Tier, t: number): Petal[] {
  const age = t - plan(tier).land;
  if (tier === 1 || age < 0) return [];
  return Array.from({ length: tier === 3 ? 34 : 18 }, (_, i) => {
    const h = (n: number) => { const v = Math.sin((i + 1) * n) * 43758.5453; return v - Math.floor(v); };
    const a = Math.PI * (0.08 + 0.84 * h(12.98)), v = 2300 + 2500 * h(78.23), life = 1.7 + h(3.7) * 0.9, drag = (1 - Math.exp(-3.2 * age)) / 3.2;
    return {
      x: Math.cos(a) * v * drag + Math.sin(age * 4 + i) * 38 * Math.min(1, age), y: 60 + Math.sin(a) * v * drag * 1.15 - 330 * Math.max(0, age - 0.25) ** 1.5,
      r: i + age * (4 + 5 * h(9.1)), w: Math.cos(age * (5 + 4 * h(5.3)) + i), a: Math.max(0, Math.min(1, (life - age) * 2.5)), c: i % 4,
    };
  }).filter((p) => p.a > 0);
}
