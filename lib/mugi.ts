/* Mugi articulado. Las formas están calcadas de public/assets/mugi/characters/mugi-welcome.png (mismas
 * coordenadas, 1303 × 1207) y separadas por piezas para poder doblarlas, inclinarlas y cambiar el gesto. */

export interface Pose {
  /** Desplazamiento en unidades del dibujo; y positivo = arriba, 0 = pies apoyados. */
  x: number; y: number;
  spin: number; lean: number; squash: number;
  headR: number; headX: number; headY: number; lookX: number; lookY: number;
  /** Ángulo de cada brazo en grados desde «colgando» hacia afuera, y cuánto se estira. */
  armL: number; armR: number; reach: number; bendL: number; bendR: number;
  joy: number; blink: number; mouth: number;
  tail: number; curl: number; earL: number; earR: number; strings: number; tuck: number; grip: number;
  /** Ancho de la boca (1 = normal) y sorpresa: ojos más abiertos y pupila chica. */
  mouthW?: number; wow?: number;
  /** Pasos: cuánto sube cada pie (0–1) y cuánto se adelanta, en unidades del dibujo. */
  liftL?: number; liftR?: number; stepL?: number; stepR?: number;
  /** Velocidad del personaje por la escena; empuja cola, orejas y cordones hacia atrás. */
  wind?: number;
}
export const REST: Pose = {
  x: 0, y: 0, spin: 0, lean: 0, squash: 1, headR: 0, headX: 0, headY: 0, lookX: 0, lookY: 0,
  armL: 12, armR: 136, reach: 1, bendL: 8, bendR: -16, joy: 0, blink: 0, mouth: 1,
  tail: 0, curl: 0, earL: 0, earR: 0, strings: 0, tuck: 0, grip: 0,
};

export const INK = '#1D1512';
const FUR = '#B09E9C', DARK = '#463C3D', MASK = '#3F3536', CREAM = '#F5E4D1', EYE = '#FDF1E2',
  HOODIE = '#B08DBC', SHADE = '#9675A6', SEAM = '#5B3F66', IRIS = '#3A2217';
export const LINE = 18;
const FLOOR = 1150;
export type Pt = [number, number, boolean];
export type Ctx = CanvasRenderingContext2D;

/** «x,y x,y*»: puntos de una curva suave; el asterisco marca una esquina. */
export const pts = (s: string): Pt[] => s.trim().split(/\s+/).map((p) => { const [x, y] = p.replace('*', '').split(',').map(Number); return [x, y, p.endsWith('*')]; });
export function curve(c: Ctx, p: Pt[], closed = true) {
  const n = p.length, at = (i: number) => (closed ? p[(i + n) % n] : p[Math.max(0, Math.min(n - 1, i))]);
  c.moveTo(p[0][0], p[0][1]);
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const a = at(i - 1), b = at(i), d = at(i + 1), e = at(i + 2), k = 1 / 6;
    const s = b[2] ? 0 : k, t = d[2] ? 0 : k;
    c.bezierCurveTo(b[0] + (d[0] - a[0]) * s, b[1] + (d[1] - a[1]) * s, d[0] - (e[0] - b[0]) * t, d[1] - (e[1] - b[1]) * t, d[0], d[1]);
  }
  if (closed) c.closePath();
}

const S = {
  head: pts('336,425* 370,400 392,365 420,322 450,297 500,250 550,217 600,195 650,182 715,179 760,184 810,200 850,220 900,255 940,290 970,330 1000,360 1037,376* 1032,400 1017,415* 1040,413* 1030,440 1000,490 960,535 900,582 850,607 770,630 690,634 600,622 492,597 450,575 400,545 370,515 351,484* 387,482* 360,468 342,445'),
  earL: pts('440,360* 422,320 402,275 398,235 407,185 440,130 480,97 507,92 545,100 585,130 610,160 622,190 600,290*'),
  earLin: pts('480,310* 467,277 456,230 462,190 485,162 512,154 545,162 570,185 582,200 570,280*'),
  earR: pts('770,270* 752,175 775,130 810,95 850,86 890,95 930,125 950,165 955,210 952,250 940,290 900,340*'),
  earRin: pts('810,250* 800,185 820,155 855,142 885,152 902,180 910,215 905,250 880,300*'),
  browL: pts('345,445* 380,442 420,422 450,390 480,350 520,305 560,277 600,265 625,263 655,270 685,295 705,335 716,375 712,407* 600,420* 437,457 397,466 365,460'),
  browR: pts('800,390 780,345 774,305 780,270 800,247 825,244 860,252 905,280 940,320 980,355 1005,372 1034,383* 1027,400 1010,406 990,400* 890,400*'),
  maskL: pts('438,456* 460,435 485,400 515,367 560,330 595,314 625,310 660,317 690,340 707,370 712,400 705,427 680,460 640,490 600,507 560,516 515,512 475,495 450,475'),
  maskR: pts('800,380 796,345 800,320 817,295 845,286 875,292 905,312 930,340 960,375 992,403* 985,430 965,452 940,464 920,467 900,462 860,440 825,415'),
  muzzle: pts('690,440 730,406 775,398 810,405 860,440 900,462 917,485 922,510 915,535 900,555 870,580 800,612 740,620 670,612 610,592 587,570 581,547 587,525 600,505 640,488'),
  torso: pts('700,630 560,650 505,720 488,800 490,880 497,934* 602,958 702,967 802,962 885,947 904,933 902,911* 916,894 920,867 913,817 897,755 880,711 852,669 790,635'),
  hem: pts('494,892 544,904 608,919 702,925 802,921 902,908'),
  pocket: pts('624,914 610,886 641,839 660,797* 747,802 855,793* 874,828 892,872 890,890 877,908'),
  hood: pts('488,596 547,588 608,600 680,625 735,653 766,669* 788,636 819,614 858,600 891,586 908,606 902,633 869,661 830,678 802,689 766,696 730,688 669,669 613,656 569,651 530,661 502,686 477,708 452,689 444,656 455,622'),
  hoodShade: pts('477,704* 452,686 458,672 490,655 540,647 569,645 530,661 502,686'),
  footL: pts('497,1067 552,1058 608,1072 622,1106 608,1131 558,1147 508,1152 458,1146 444,1117 463,1086'),
  footR: pts('697,1066 735,1069 802,1065 841,1072 874,1097 877,1128 852,1144 797,1146 730,1136 691,1117 688,1092'),
  pelvis: pts('520,900 497,960 500,1010 560,1040 677,1030 790,1040 862,1010 872,953 860,900'),
  belly: pts('628,940 645,990 672,1012 700,1017 740,1010 785,985 805,940'),
};

export const shape = (c: Ctx, p: Pt[], fill: string, line = LINE) => {
  c.beginPath(); curve(c, p); c.fillStyle = fill; c.fill();
  if (line) { c.strokeStyle = INK; c.lineWidth = line; c.stroke(); }
};
export const seam = (c: Ctx, p: Pt[], w = 9, color = SEAM) => { c.beginPath(); curve(c, p, false); c.strokeStyle = color; c.lineWidth = w; c.stroke(); };
export const oval = (c: Ctx, x: number, y: number, rx: number, ry: number, r: number, fill: string, line = 0) => {
  c.beginPath(); c.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), r, 0, 7); c.fillStyle = fill; c.fill();
  if (line) { c.strokeStyle = INK; c.lineWidth = line; c.stroke(); }
};
export const turn = (c: Ctx, x: number, y: number, r: number, f: () => void) => { c.save(); c.translate(x, y); c.rotate(r); c.translate(-x, -y); f(); c.restore(); };

/** Cola: una cadena de círculos sobre una espina que se curva; cada tramo llega más tarde que el anterior. */
function tail(c: Ctx, p: Pose) {
  const N = 34, dots: [number, number, number, string][] = [];
  let x = 500, y = 962, a = Math.PI + 0.12;
  for (let i = 0; i < N; i++) {
    const u = i / (N - 1);
    a += (0.052 + p.curl * 0.03) + p.tail * 0.075 * u;
    x += Math.cos(a) * 11.2; y += Math.sin(a) * 11.2;
    const r = 66 + 78 * Math.sin(Math.min(1, u * 1.25) * Math.PI * 0.5) - 26 * Math.max(0, u - 0.75) * 4 * Math.max(0, u - 0.75);
    dots.push([x, y, r, u < 0.2 ? DARK : u < 0.42 ? FUR : u < 0.66 ? DARK : u < 0.87 ? FUR : DARK]);
  }
  c.fillStyle = INK; dots.forEach(([dx, dy, r]) => { c.beginPath(); c.arc(dx, dy, r + LINE / 2, 0, 7); c.fill(); });
  dots.reverse().forEach(([dx, dy, r, f]) => { c.fillStyle = f; c.beginPath(); c.arc(dx, dy, r - LINE / 2, 0, 7); c.fill(); });
}

export interface ArmStyle { fill: string; cuff: string; hand: string; w: number; wide?: boolean }
const MUGI_ARM: ArmStyle = { fill: HOODIE, cuff: SEAM, hand: DARK, w: 130 };
/** Brazo flexible: manga curva, puño y mano. Con `wide`, la manga es de kimono: más ancha y abierta en la punta. */
export function arm(c: Ctx, side: 1 | -1, sx: number, sy: number, deg: number, bend: number, reach: number, st: ArmStyle = MUGI_ARM) {
  const a = (deg * Math.PI) / 180, dx = side * Math.sin(a), dy = Math.cos(a), nx = -dy * side, ny = dx * side, L = 138 * reach;
  const mx = sx + dx * L * 0.55 - nx * bend * 2, my = sy + dy * L * 0.55 - ny * bend * 2;
  /* La mano sigue la curva: apunta en la dirección en que termina la manga. */
  const wx = sx + dx * L, wy = sy + dy * L, h = Math.atan2(wy - my, wx - mx), hx = Math.cos(h), hy = Math.sin(h);
  const sleeve = (w: number, col: string) => { c.beginPath(); c.moveTo(sx, sy); c.quadraticCurveTo(mx, my, wx, wy); c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.stroke(); };
  const palm = () => { c.save(); c.translate(wx + hx * 74, wy + hy * 74); c.rotate(h); oval(c, 0, 0, 58, 49, 0, st.hand, LINE); c.restore(); };
  if (st.wide) {
    /* La boca de la manga cuelga hacia abajo y deja ver el forro oscuro. */
    const bell = (g: number, col: string) => {
      c.beginPath(); c.moveTo(sx, sy); c.quadraticCurveTo(mx, my, wx, wy); c.strokeStyle = col; c.lineWidth = st.w + g; c.lineCap = 'round'; c.stroke();
      c.beginPath(); c.moveTo(mx, my); c.lineTo(wx + hx * 26, wy + hy * 26 - 34); c.lineTo(wx + hx * 26, wy + hy * 26 + 62); c.closePath(); c.fillStyle = c.strokeStyle = col; c.lineWidth = 46 + g; c.stroke(); c.fill();
    };
    bell(LINE * 2, INK); bell(0, st.fill);
    oval(c, wx + hx * 34, wy + hy * 34 + 14, 26, 58, Math.abs(hx) > 0.7 ? 0 : hx * 0.6 + 1.2 * side, st.cuff);
    palm(); return;
  }
  sleeve(st.w, INK); sleeve(st.w - LINE * 2, st.fill);
  c.beginPath(); c.moveTo(wx - hx * 22 - hy * 44, wy - hy * 22 + hx * 44); c.quadraticCurveTo(wx + hx * 6, wy + hy * 6, wx - hx * 22 + hy * 44, wy - hy * 22 - hx * 44); c.strokeStyle = st.cuff; c.lineWidth = 9; c.stroke();
  palm();
}

export function eye(c: Ctx, p: Pose, x: number, y: number, rx: number, ry: number, rot: number, ir: [number, number, number, number, number]) {
  /* Ojos felices: el ojo se cierra y queda el arco «^». */
  const open = Math.max(0, 1 - Math.max(p.joy * 1.6, p.blink));
  if (open < 0.16) {
    c.beginPath(); const up = p.joy > 0.35 ? 1 : -0.45;
    c.moveTo(x - rx * 0.92, y + 15 * up); c.quadraticCurveTo(x, y - 48 * up, x + rx * 0.92, y + 15 * up);
    c.strokeStyle = CREAM; c.lineWidth = 15; c.stroke(); return;
  }
  const wow = p.wow || 0;
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(1 + (1 - open) * 0.12 + wow * 0.1, open * (1 + wow * 0.16)); c.translate(-x, -y);
  oval(c, x - 1, y - 4, rx + 5, ry + 6, 0, INK); oval(c, x + 1, y, rx, ry, 0, EYE);
  c.beginPath(); c.ellipse(x + 1, y, rx, ry, 0, 0, 7); c.clip();
  const lx = p.lookX * 16, ly = p.lookY * 13;
  const pk = 1 - wow * 0.45;
  oval(c, x + ir[0] + lx, y + ir[1] + ly, ir[2] * pk, ir[3] * pk, 0, IRIS); oval(c, x + ir[0] + lx * 0.8 + ir[4], y + ir[1] - ir[3] * 0.53 * pk + ly * 0.8, ir[2] * 0.23, ir[2] * 0.23, 0, '#FFF');
  c.restore();
}

/** Boca en las coordenadas de Mugi; Sumi usa la misma, sin colmillo. */
export function mouth(c: Ctx, p: Pose, fang: boolean) {
  const m = p.mouth, dn = (y: number) => 481 + (y - 481) * m;
  if (m > 0.22) {
    const w = (1 + (m - 1) * 0.1) * (p.mouthW ?? 1);
    c.save(); c.translate(775, 0); c.scale(w, 1); c.translate(-775, 0);
    const lip: Pt[] = [[728, 480, true], [760, 485, false], [795, 480, false], [824, 466, true], [817, dn(510), false], [800, dn(542), false], [775, dn(554), false], [750, dn(540), false], [735, dn(515), false]];
    c.beginPath(); curve(c, lip); c.fillStyle = '#692A22'; c.fill(); c.save(); c.clip();
    oval(c, 774, dn(545), 42, 46 * Math.min(1.1, m), 0, '#F58872');
    if (fang) { c.beginPath(); c.moveTo(800, 479); c.lineTo(818, 470); c.lineTo(812, 494); c.closePath(); c.fillStyle = '#FFF'; c.fill(); }
    c.restore();
    c.strokeStyle = INK; c.lineWidth = 12; c.beginPath(); curve(c, lip); c.stroke(); c.restore();
  } else seam(c, pts('726,474 755,490 795,487 824,464'), 12, INK);
}

function head(c: Ctx, p: Pose) {
  /* Al mirar a un lado, los rasgos se mueven más que el contorno y las orejas al revés: da volumen. */
  const fx = p.lookX * 15, fy = p.lookY * 12;
  c.save(); c.translate(-fx * 0.45, -fy * 0.4);
  turn(c, 520, 280, p.earL, () => { shape(c, S.earL, FUR); shape(c, S.earLin, DARK, 0); });
  turn(c, 860, 260, p.earR, () => { shape(c, S.earR, FUR); shape(c, S.earRin, DARK, 0); });
  c.restore();
  shape(c, S.head, FUR, 0);
  c.save(); c.beginPath(); curve(c, S.head); c.clip(); c.translate(fx, fy);
  shape(c, S.browL, CREAM, 0); shape(c, S.browR, CREAM, 0);
  c.save(); c.translate(fx * 0.25, fy * 0.25); shape(c, S.muzzle, CREAM, 0); c.restore();
  shape(c, S.maskL, MASK, 0); shape(c, S.maskR, MASK, 0);
  eye(c, p, 634, 415, 51, 53, 0, [13, -1, 37, 44, 1]); eye(c, p, 865, 384, 40, 46, -0.12, [-9, 2, 30, 40, -12]);
  c.translate(fx * 0.6, fy * 0.6);
  oval(c, 791, 435, 26, 16, -0.05, INK);
  mouth(c, p, true);
  c.restore();
  c.beginPath(); curve(c, S.head); c.strokeStyle = INK; c.lineWidth = LINE; c.stroke();
}

function leg(c: Ctx, hx: number, ax0: number, foot: Pt[], toe: [number, number], tuck: number, tilt: number, step = 0) {
  const up = tuck * 62, ax = ax0 + step, cx = ax0, cy = 1105 - up;
  return {
    line: () => { c.beginPath(); c.moveTo(hx, 965); c.quadraticCurveTo(hx, 1020 - up * 0.5, ax, 1070 - up); c.lineCap = 'round'; c.strokeStyle = INK; c.lineWidth = 148; c.stroke(); },
    fill: () => { c.beginPath(); c.moveTo(hx, 965); c.quadraticCurveTo(hx, 1020 - up * 0.5, ax, 1070 - up); c.strokeStyle = FUR; c.lineWidth = 148 - LINE * 2; c.stroke(); },
    foot: () => { c.save(); c.translate(step, -up); turn(c, cx, cy + up, tilt, () => { shape(c, foot, DARK); seam(c, [[toe[0], 1108, false], [toe[0] + 6 * Math.sign(toe[1]), 1124, false], [toe[0] + 2, 1142, false]], 7, INK); }); c.restore(); },
  };
}

/** Dibuja a Mugi con (0,0) en el punto donde apoya los pies y `k` píxeles por unidad. */
export function drawMugi(c: Ctx, p: Pose, k: number) {
  c.save();
  c.lineJoin = 'round'; c.lineCap = 'round';
  c.scale(k, k); c.translate(p.x, -p.y);
  if (p.spin) { c.translate(0, -480); c.rotate(p.spin); c.translate(0, 480); }
  c.transform(1, 0, -p.lean, 1, 0, 0);
  c.scale(1 / Math.pow(p.squash, 0.75), p.squash);
  c.translate(-690, -FLOOR);
  tail(c, p);
  arm(c, 1, 862, 716, p.armR, p.bendR, p.reach);
  const liftL = p.tuck + (p.liftL || 0), liftR = p.tuck * 0.9 + (p.liftR || 0);
  const l = leg(c, 562, 545, S.footL, [505, -1], liftL, liftL * 0.35, p.stepL), r = leg(c, 792, 778, S.footR, [822, 1], liftR, -p.tuck * 0.35 + (p.liftR || 0) * 0.35, p.stepR);
  l.line(); r.line(); shape(c, S.pelvis, FUR); l.fill(); r.fill(); shape(c, S.belly, CREAM, 0); l.foot(); r.foot();
  shape(c, S.torso, HOODIE); seam(c, S.hem); seam(c, S.pocket);
  arm(c, -1, 545, 706, p.armL, p.bendL, p.reach);
  oval(c, 590, 700, 56, 50, 0, HOODIE);
  /* El cuello acompaña a la cabeza por debajo de la capucha. */
  c.save(); c.translate(p.headX * 0.3, -p.headY * 0.3);
  c.beginPath(); c.moveTo(640, 590); c.lineTo(766, 672); c.lineTo(860, 590); c.closePath(); c.fillStyle = CREAM; c.fill(); c.restore();
  c.save(); c.translate(p.headX, -p.headY); turn(c, 735, 600, p.headR, () => head(c, p)); c.restore();
  turn(c, 680, 660, p.headR * 0.25, () => { shape(c, S.hood, HOODIE); shape(c, S.hoodShade, SHADE, 0); c.beginPath(); curve(c, S.hood); c.stroke(); });
  for (const [x, dx] of [[719, -6], [814, 12]]) turn(c, x, 675, p.strings, () => {
    c.beginPath(); c.moveTo(x, 681); c.lineTo(x + dx, 752); c.lineCap = 'round'; c.strokeStyle = '#3B2A3F'; c.lineWidth = 38; c.stroke(); c.strokeStyle = '#CDB3D6'; c.lineWidth = 19; c.stroke();
  });
  c.restore();
}

/** Las dos manos agarradas del borde, vistas por delante. */
export function drawPaws(c: Ctx, p: Pose, k: number) {
  if (p.grip < 0.02) return;
  c.save(); c.scale(k, k); c.translate(p.x, 0); c.lineJoin = 'round'; c.lineCap = 'round';
  for (const side of [-1, 1]) {
    c.save(); c.translate(side * 268 + (side < 0 ? 0 : 20), 8 + (1 - p.grip) * 70); c.scale(1, p.grip); c.rotate(side * 0.08);
    oval(c, 0, 0, 66, 50, 0, DARK, LINE);
    for (const f of [-22, 22]) { c.beginPath(); c.moveTo(f, 14); c.lineTo(f, 38); c.strokeStyle = INK; c.lineWidth = 9; c.stroke(); }
    c.restore();
  }
  c.restore();
}
