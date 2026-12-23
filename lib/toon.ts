/* Animación de «¿Dónde está mi tren?». Todo sale del reloj de la pista de audio: el mismo instante
 * dibuja siempre lo mismo, así que pausar, adelantar o ir más lento no descuadra las bocas. */
import { track, follow } from './cheer.ts';
import { E1_DURATION as END, E1_VOICE as V, type Take } from './e1-voz.ts';
import { REST, drawMugi, type Ctx, type Pose } from './mugi.ts';
import { seededRng } from './engine.ts';
import { drawSumi } from './sumi.ts';

export const TOON_W = 1600, TOON_H = 900;
const GROUND = 800, KM = 0.4, KS = 0.385;
const smooth = (u: number) => { const x = Math.max(0, Math.min(1, u)); return x * x * (3 - 2 * x); };
/** Vale 1 entre a y b, con entrada y salida suaves. */
const during = (t: number, a: number, b: number, w = 0.18) => smooth((t - a) / w) * smooth((b - t) / w);
const near = (t: number, a: number, w: number) => Math.max(0, 1 - Math.abs(t - a) / w);

// ───────── Boca ─────────
const SHAPE: Record<string, [open: number, width: number]> = { a: [1.2, 1], i: [0.5, 1.15], u: [0.42, 0.7], e: [0.78, 1.08], o: [0.85, 0.74], I: [0.3, 1.05], U: [0.28, 0.75], N: [0.12, 0.95], cl: [0.15, 1] };
function rawMouth(t: number, takes: Take[]): [number, number] {
  for (const k of takes) {
    if (t < k.at || t > k.end) continue;
    const u = t - k.at;
    for (const [at, c, v, cons, vow] of k.sounds) {
      if (u < at || u >= at + c + v) continue;
      const s = SHAPE[vow] || [0.05, 1];
      return u < at + c ? (/^[mbp]/.test(cons) ? [0, s[1]] : [s[0] * 0.55, s[1]]) : s;
    }
  }
  return [0.05, 1];
}
/** Promedia unos instantes para que la boca pase de un sonido al otro sin saltos. */
function mouthAt(t: number, takes: Take[]): [number, number] {
  let a = 0, b = 0;
  for (const d of [-0.035, -0.01, 0.015, 0.04]) { const m = rawMouth(t + d, takes); a += m[0] / 4; b += m[1] / 4; }
  return [a, b];
}
const MUGI = [V.l2, V.l4, V.l6, V.l7, V.l9, V.l11] as Take[], SUMI = [V.l1, V.l3, V.l5, V.l8, V.l10, V.l12] as Take[];
const talking = (t: number, takes: Take[]) => takes.reduce((m, k) => Math.max(m, during(t, k.at, k.end, 0.12)), 0);

// ───────── Coreografía ─────────
const OUT = V.l9.end + 0.12, BACK = V.l11.at - 0.85, GONE = V.l11.end + 0.7;
const MX = 560, SX = 1040;
/** Mugi en la escena: posición, hacia dónde mira y cuánto corre. */
function mugiPlace(t: number) {
  if (t < OUT) return { x: track(t, [[1.5, -260], [2.75, MX, 'out']]), face: 1, run: t > 1.5 ? smooth((2.7 - t) / 0.3) : 0 };
  if (t < BACK) return { x: track(t, [[OUT + 0.12, MX], [OUT + 1.0, -420, 'in']]), face: -1, run: smooth((t - OUT) / 0.15) };
  return { x: track(t, [[BACK, -420], [V.l11.at, 420, 'out'], [V.l11.at + 0.55, 520], [V.l11.end - 0.35, 960, 'io'], [GONE, 2050, 'in']]), face: 1, run: 1 };
}
const blinkAt = (t: number, seed: number) => { const c = (t + seed) % 3.3; return near(c, 1.1, 0.08) + (seed > 1 ? near(c, 1.36, 0.07) : 0); };

function mugiGoal(t: number): Pose {
  const p: Pose = { ...REST, armL: 14, armR: 16, bendL: 8, bendR: 8, mouth: 0.05 }, pl = mugiPlace(t), d = 1 / 60;
  const prev = mugiPlace(t - d);
  p.wind = prev.face === pl.face ? ((pl.x - prev.x) / d / KM) * pl.face : 0;
  const say = talking(t, MUGI);
  p.y = Math.sin(t * 2.3) * 3; p.squash = 1 + Math.sin(t * 2.3) * 0.008;
  p.lookX = 0.55; p.headR = 0.03 * Math.sin(t * 1.4) + say * 0.045 * Math.sin(t * 9); p.blink = blinkAt(t, 0.4);
  p.squash += say * 0.018 * Math.sin(t * 13);
  // Saludo a Sumi: brinco y brazo arriba.
  const hi = during(t, V.l2.at, V.l2.end + 0.1);
  p.armR += hi * (100 + 16 * Math.sin(t * 13)); p.bendR -= hi * (22 + 14 * Math.cos(t * 13)); p.reach = 1 + hi * 0.12;
  p.y += hi * 60 * Math.abs(Math.sin((t - V.l2.at) * 6)) * smooth((V.l2.at + 1.05 - t) * 5);
  p.joy = during(t, V.l2.at + 1.25, V.l2.end + 0.3) + during(t, V.l4.end - 0.25, V.l4.end + 0.45);
  // «¡Voy a Tokio!»: puños arriba, muy decidido.
  const go = during(t, V.l4.at, V.l4.end + 0.25);
  p.armL += go * (84 + 8 * Math.sin(t * 11)); p.armR += go * (84 + 8 * Math.sin(t * 11 + 1)); p.bendL -= go * 34; p.bendR -= go * 34;
  p.y += go * 34 * Math.abs(Math.sin((t - V.l4.at) * 5.2)); p.lookY -= go * 0.3;
  // Oye «Kioto» y se congela; después, el salto del susto.
  const freeze = during(t, V.l5.at + 2.2, V.l6.at, 0.12), scare = during(t, V.l6.at - 0.05, V.l7.at - 0.35, 0.1);
  p.wow = Math.max(freeze * 0.7, scare); p.blink *= 1 - Math.min(1, p.wow * 3); p.joy *= 1 - p.wow;
  const j = t - V.l6.at;
  if (j > -0.12 && j < 0.62) { p.squash = track(j, [[-0.12, 1], [0, 0.82, 'out'], [0.1, 1.18], [0.42, 1.04], [0.5, 0.8], [0.62, 1]]); p.y = j > 0 && j < 0.44 ? 190 * 4 * (j / 0.44) * (1 - j / 0.44) : 0; p.tuck = p.y / 200; }
  p.armL += scare * 98; p.armR += scare * 98; p.bendL -= scare * 26; p.bendR -= scare * 26; p.reach += scare * 0.16;
  p.earL -= scare * 0.16; p.earR += scare * 0.16;
  // Mira el tren y vuelve a Sumi, desesperado.
  const look = during(t, V.l6.at + 0.75, V.l7.at - 0.1); p.lookX -= look * 1.4; p.lookY -= look * 0.7; p.headR -= look * 0.1;
  const ask = during(t, V.l7.at, V.l7.end + 0.2);
  p.lean += ask * 0.07; p.armL += ask * (44 + 10 * Math.sin(t * 7)); p.armR += ask * (44 + 10 * Math.sin(t * 7 + 1.4)); p.bendL -= ask * 40; p.bendR -= ask * 40;
  // Reverencia rápida de gracias.
  const thanks = during(t, V.l9.at + 1.15, V.l9.end, 0.22), three = during(t, V.l9.at, V.l9.at + 1.05);
  p.lean += thanks * 0.2; p.headR += thanks * 0.2; p.headY -= thanks * 20; p.lookY += thanks * 0.6; p.joy = Math.max(p.joy, thanks);
  p.armR += three * 116; p.reach += three * 0.1; p.y += three * 40 * Math.abs(Math.sin((t - V.l9.at) * 6));
  // Carrera: los pies alternan y el cuerpo rebota dos veces por ciclo.
  if (pl.run > 0) {
    const w = t * 24, r = pl.run, jog = t > V.l11.at - 0.1 && t < V.l11.end - 0.3 ? 0.65 : 1;
    p.liftL = r * jog * Math.max(0, Math.sin(w)); p.liftR = r * jog * Math.max(0, -Math.sin(w));
    p.stepL = r * jog * 74 * Math.cos(w); p.stepR = -p.stepL;
    p.y = r * 26 * Math.abs(Math.sin(w)); p.lean += r * (jog < 1 ? 0.06 : 0.17);
    if (hiRun(t)) { p.armR += r * (110 + 14 * Math.sin(t * 14)); p.armL += r * 24 * Math.sin(w); }
    else { p.armL += r * (34 + 34 * Math.sin(w)); p.armR += r * (34 - 34 * Math.sin(w)); p.bendL -= r * 26; p.bendR -= r * 26; }
    p.lookX = 0.7;
  }
  const m = mouthAt(t, MUGI);
  p.mouth = Math.max(m[0], scare * 1.35 * smooth((V.l7.at - 0.7 - t) * 4), pl.run * 0.55); p.mouthW = m[1];
  return p;
}
const hiRun = (t: number) => t > V.l11.at && t < GONE;

/** Sumi mira a Mugi; cuando pasa corriendo hacia la derecha, se da vuelta para despedirse. */
const TURN = V.l11.end - 0.1;
const sumiFace = (t: number) => (t < TURN ? -1 : 1);
function sumiGoal(t: number): Pose {
  const p: Pose = { ...REST, armL: 16, armR: 18, bendL: 10, bendR: 10, mouth: 0.05 };
  const say = talking(t, SUMI);
  p.y = Math.sin(t * 1.9 + 1) * 2.5; p.squash = 1 + Math.sin(t * 1.9 + 1) * 0.008 + say * 0.012 * Math.sin(t * 12);
  p.blink = blinkAt(t, 2.1); p.lookX = 0.55; p.headR = 0.03 * Math.sin(t * 1.1) + say * 0.035 * Math.sin(t * 7.5);
  // Espera el tren mirando el andén.
  const idle = 1 - smooth((t - 2.3) * 4); p.lookX -= idle * 1.2; p.lookY -= idle * 0.3;
  const hi = during(t, V.l1.at, V.l1.end + 0.1);
  p.armR += hi * (104 + 14 * Math.sin(t * 11)); p.bendR -= hi * 20; p.joy = during(t, V.l1.at + 0.95, V.l1.end + 0.25);
  p.headR += during(t, V.l3.at, V.l3.end + 0.3) * 0.1;
  // «¿Eh?»: mira el tren, lo señala y vuelve a Mugi.
  const eh = during(t, V.l5.at, V.l5.at + 0.7), show = during(t, V.l5.at + 0.75, V.l5.end + 0.1);
  p.wow = eh * 0.6; p.headR += eh * 0.09; p.y += eh * 14;
  p.armL += show * 112; p.reach += show * 0.12; p.lookY -= during(t, V.l5.at + 0.6, V.l5.at + 1.9) * 0.8; p.lookX -= during(t, V.l5.at + 0.6, V.l5.at + 1.9) * 1.3;
  p.headY -= during(t, V.l6.at, V.l6.at + 0.5) * 16; p.squash -= during(t, V.l6.at + 0.05, V.l6.at + 0.45, 0.1) * 0.06;
  // «Andén 3»: señala el cartel de arriba.
  const three = during(t, V.l8.at - 0.15, V.l8.end + 0.35);
  p.armR += three * 122; p.bendR -= three * 14; p.reach += three * 0.16; p.lookY -= three * 0.5; p.joy += during(t, V.l8.end - 0.2, V.l8.end + 0.4);
  // Mugi sale para el otro lado: susto, salto y brazo hacia la derecha (que en espejo es el de atrás).
  const oh = during(t, OUT + 0.45, V.l10.at + 0.5), call = during(t, V.l10.at + 0.2, V.l10.end + 0.3);
  p.wow = Math.max(p.wow, oh); p.blink *= 1 - Math.min(1, p.wow * 3);
  p.armL += call * (86 + 9 * Math.sin(t * 15)); p.reach += call * 0.2; p.armR += call * 60; p.bendR -= call * 40; p.lean += call * 0.07;
  p.y += call * 46 * Math.abs(Math.sin((t - V.l10.at) * 6.5));
  // Despedida.
  const bye = smooth((t - V.l12.at + 0.25) * 4);
  p.armR += bye * (112 + 15 * Math.sin(t * 8)); p.bendR -= bye * (16 + 14 * Math.cos(t * 8)); p.reach += bye * 0.1;
  p.joy = Math.max(p.joy, bye * smooth((t - V.l12.end + 0.2) * 5)); p.headR += bye * 0.05;
  const m = mouthAt(t, SUMI); p.mouth = Math.max(m[0], during(t, V.l12.end, END + 1) * 0.6, oh * 0.4 * (1 - talking(t, SUMI))); p.mouthW = m[1];
  return p;
}

// ───────── Fondo ─────────
const box = (c: Ctx, col: string, x: number, y: number, w: number, h: number, r = 0) => { c.fillStyle = col; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); };
const poly = (c: Ctx, col: string, ...q: number[]) => { c.fillStyle = col; c.beginPath(); for (let i = 0; i < q.length; i += 2) c.lineTo(q[i], q[i + 1]); c.closePath(); c.fill(); };
const JA = '"Noto Sans JP Variable", "Noto Sans JP", sans-serif';
/** El fondo se dibuja con margen a los lados porque la cámara se mueve. */
const PAD = 200;
type Layer = HTMLCanvasElement;
function layer(w: number, h: number, q: number, draw: (c: Ctx) => void): Layer {
  const el = document.createElement('canvas'); el.width = Math.round(w * q); el.height = Math.round(h * q);
  const c = el.getContext('2d')!; c.scale(q, q); draw(c); return el;
}
function drawCity(c: Ctx) {
  c.translate(PAD, 0);
  const g = c.createLinearGradient(0, 0, 0, 620); g.addColorStop(0, '#141D2C'); g.addColorStop(0.65, '#2B3A57'); g.addColorStop(1, '#5B5270');
  c.fillStyle = g; c.fillRect(-PAD, 0, TOON_W + PAD * 2, 640);
  const r = seededRng(21);
  for (let i = 0; i < 70; i++) { c.globalAlpha = 0.25 + r() * 0.6; box(c, '#F4F1E9', -PAD + r() * 2000, r() * 330, 3, 3, 2); }
  c.globalAlpha = 1; c.fillStyle = '#F3E3BE'; c.beginPath(); c.arc(250, 210, 46, 0, 7); c.fill();
  for (const [base, min, max, col, lit] of [[560, 90, 250, '#26354D', 0.16], [600, 50, 170, '#1C2838', 0.3]] as const) {
    let x = -PAD;
    while (x < TOON_W + PAD) {
      const w = 60 + r() * 90, h = min + r() * (max - min); box(c, col, x, base - h, w, h + 60, 3);
      for (let wy = base - h + 16; wy < base - 8; wy += 24) for (let wx = x + 10; wx < x + w - 14; wx += 20) if (r() < lit) { c.globalAlpha = 0.45 + r() * 0.5; box(c, r() < 0.8 ? '#E9C46A' : '#BBC7D3', wx, wy, 9, 12, 1); }
      c.globalAlpha = 1; x += w + r() * 10;
    }
  }
}
/** Andén y todo lo que está delante del tren. */
function drawPlatform(c: Ctx) {
  c.translate(PAD, 0);
  const W = TOON_W + PAD * 2, L = -PAD;
  const g = c.createLinearGradient(0, 640, 0, TOON_H + 60); g.addColorStop(0, '#4B5F76'); g.addColorStop(1, '#2E3F53');
  c.fillStyle = g; c.fillRect(L, 640, W, 320);
  box(c, '#22303F', L, 628, W, 14); box(c, '#8496A8', L, 640, W, 8);
  box(c, '#D9A93F', L, 664, W, 22);
  c.fillStyle = '#B98B2C'; for (let x = L + 8; x < TOON_W + PAD; x += 22) { c.beginPath(); c.arc(x, 675, 4.5, 0, 7); c.fill(); }
  c.strokeStyle = 'rgb(255 255 255 / 7%)'; c.lineWidth = 3;
  for (let i = -8; i < 26; i++) { c.beginPath(); c.moveTo(800 + (i - 8) * 128, 690); c.lineTo(800 + (i - 8) * 205, 960); c.stroke(); }
  for (const y of [742, 822]) { c.beginPath(); c.moveTo(L, y); c.lineTo(TOON_W + PAD, y); c.stroke(); }
  // Luz de los faroles sobre el piso.
  for (const x of [330, 1270]) { const q = c.createRadialGradient(x, 0, 10, x, 0, 380); q.addColorStop(0, 'rgb(255 222 150 / 30%)'); q.addColorStop(1, 'rgb(255 222 150 / 0%)'); c.save(); c.translate(0, 780); c.scale(1, 0.24); c.fillStyle = q; c.fillRect(x - 380, -380, 760, 760); c.restore(); }
  // Techo, columnas y luces.
  box(c, '#121A25', L, -40, W, 92); poly(c, '#1B2634', L, 52, TOON_W + PAD, 52, TOON_W + PAD, 74, L, 74);
  for (const x of [90, 1510]) { box(c, '#1B2634', x - 17, 60, 34, 660, 3); box(c, '#2A394B', x - 17, 60, 10, 660, 3); box(c, '#131C27', x - 26, 700, 52, 24, 4); poly(c, '#1B2634', x - 17, 130, x - 90, 70, x + 90, 70, x + 17, 130); }
  for (const x of [330, 1270]) { box(c, '#0F1620', x - 3, 70, 6, 32); box(c, '#FFE3A3', x - 74, 102, 148, 15, 7); }
  // Cartel de andenes: las flechas valen para quien lo mira de frente.
  box(c, '#0F1620', 610, 60, 8, 60); box(c, '#0F1620', 982, 60, 8, 60);
  box(c, '#0F1620', 520, 108, 560, 104, 10); box(c, '#F4F1E9', 528, 116, 544, 88, 6); box(c, '#2F6E8C', 528, 184, 544, 20, 0);
  c.fillStyle = '#161F2B'; c.textBaseline = 'middle'; c.textAlign = 'center'; c.font = `800 50px ${JA}`;
  c.fillText('1 · 2', 668, 151); c.fillText('3 · 4', 932, 151);
  box(c, '#BBC7D3', 798, 126, 4, 50);
  c.strokeStyle = '#161F2B'; c.lineWidth = 9; c.lineCap = 'round'; c.lineJoin = 'round';
  for (const [x, s] of [[572, -1], [1028, 1]]) { c.beginPath(); c.moveTo(x - 20 * s, 151); c.lineTo(x + 20 * s, 151); c.moveTo(x + 3 * s, 134); c.lineTo(x + 20 * s, 151); c.lineTo(x + 3 * s, 168); c.stroke(); }
  // Máquina de bebidas.
  box(c, '#141D28', 1322, 418, 164, 300, 10); box(c, '#C75D4F', 1328, 424, 152, 286, 8); box(c, '#FFF3D6', 1340, 438, 128, 150, 5);
  for (let i = 0; i < 12; i++) { const x = 1351 + (i % 4) * 29, y = 448 + Math.floor(i / 4) * 46; box(c, ['#6FAF8F', '#E9C46A', '#7FA6C9', '#D9776B', '#AEA0C9'][(i * 7) % 5], x, y, 18, 32, 5); box(c, '#F4F1E9', x + 3, y + 11, 12, 9, 1); }
  box(c, '#7E352B', 1346, 640, 84, 44, 5); box(c, '#141D28', 1444, 606, 16, 40, 3); box(c, '#8ED9CB', 1447, 611, 10, 7, 1);
  // Banco.
  for (const y of [600, 634]) box(c, '#8A5A41', 150, y, 230, 24, 6); box(c, '#A66E50', 138, 672, 254, 26, 8); for (const x of [168, 344]) box(c, '#3B2A24', x, 696, 18, 46, 3);
}
const TW = 2300;
function drawTrain(c: Ctx) {
  box(c, '#0E151E', 0, 596, TW, 40, 6);
  box(c, '#EDE8DC', 0, 190, TW, 420, 34); box(c, '#D8D2C4', 0, 190, TW, 34, 24); box(c, '#7FCFC0', 0, 500, TW, 34); box(c, '#EAA078', 0, 540, TW, 9);
  const r = seededRng(5);
  for (let k = 0; k < 4; k++) {
    const x = 60 + k * 570;
    // Puertas dobles.
    box(c, '#BDB7A9', x - 6, 250, 196, 352, 12); for (const d of [0, 94]) { box(c, '#E2DCCD', x + d, 256, 90, 346, 8); box(c, '#2C3B50', x + d + 13, 286, 64, 142, 12); box(c, '#F6D98F', x + d + 17, 290, 56, 134, 9); }
    // Ventanas con pasajeros en silueta.
    for (const w of [0, 1]) {
      const wx = x + 220 + w * 162;
      box(c, '#2C3B50', wx, 278, 146, 146, 16); c.save(); c.beginPath(); c.roundRect(wx + 6, 284, 134, 134, 12); c.clip(); box(c, '#F6D98F', wx, 278, 146, 146); box(c, '#FBE9BD', wx, 278, 146, 34);
      const n = Math.floor(r() * 3); for (let i = 0; i < n; i++) { const px = wx + 38 + i * 62 + r() * 14, s = 0.9 + r() * 0.25; c.fillStyle = ['#8B7563', '#6D7587', '#94705F'][Math.floor(r() * 3)]; c.beginPath(); c.arc(px, 360, 21 * s, 0, 7); c.fill(); c.beginPath(); c.ellipse(px, 424, 38 * s, 44, 0, 0, 7); c.fill(); }
      c.strokeStyle = 'rgb(255 255 255 / 45%)'; c.lineWidth = 9; c.beginPath(); c.moveTo(wx + 20, 330); c.lineTo(wx + 56, 290); c.stroke(); c.restore();
    }
    // Destino en letras de luz.
    box(c, '#0F1620', x + 268, 214, 236, 54, 7); c.fillStyle = '#FFB454'; c.font = `800 38px ${JA}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('京都行き', x + 386, 242);
  }
}
const LEAVE = V.l12.at + 0.5;
/** Desplazamiento del tren: entra desde la izquierda, frena y se va hacia la derecha. */
const trainX = (t: number) => -340 + track(t, [[0, -2300], [2.6, 0, 'out'], [LEAVE, 0]]) + (t > LEAVE ? 420 * (t - LEAVE) ** 2 : 0);

// ───────── Cámara ─────────
type Shot = [from: number, x: number, y: number, z: number, x2?: number, y2?: number, z2?: number];
/** Cortes de plano; cada uno se acerca o se mueve despacio hasta el siguiente. */
const SHOTS: Shot[] = [
  [0, 800, 440, 1.0, 800, 460, 1.06], [V.l3.at - 0.35, 800, 560, 1.42, 800, 565, 1.5], [V.l5.at - 0.25, 1010, 470, 1.62, 985, 460, 1.7],
  [V.l6.at - 0.15, 600, 510, 1.62, 600, 520, 1.72], [V.l6.at + 0.95, 800, 555, 1.38, 790, 565, 1.5], [V.l8.at - 0.2, 985, 460, 1.4, 965, 445, 1.45],
  [V.l9.at - 0.15, 600, 555, 1.65, 600, 560, 1.7], [OUT, 700, 500, 1.12, 800, 480, 1.08], [V.l10.at - 0.1, 985, 540, 1.5, 990, 535, 1.58],
  [BACK + 0.15, 700, 500, 1.12, 980, 500, 1.12], [V.l12.at - 0.45, 1010, 520, 1.42, 985, 480, 1.16],
];
function camera(t: number) {
  let i = SHOTS.length - 1; while (i > 0 && t < SHOTS[i][0]) i--;
  const [a, x, y, z, x2 = x, y2 = y, z2 = z] = SHOTS[i], b = i + 1 < SHOTS.length ? SHOTS[i + 1][0] : END, u = smooth((t - a) / Math.max(0.1, b - a));
  const s = { x: x + (x2 - x) * u, y: y + (y2 - y) * u, z: z + (z2 - z) * u };
  // Sacudida corta cuando Mugi cae del susto.
  const q = t - V.l6.at - 0.44; if (q > 0 && q < 0.35) s.y += Math.sin(q * 60) * 9 * (1 - q / 0.35);
  const hw = TOON_W / 2 / s.z, hh = TOON_H / 2 / s.z;
  s.x = Math.max(hw - PAD + 20, Math.min(TOON_W + PAD - 20 - hw, s.x)); s.y = Math.max(hh, Math.min(TOON_H + 20 - hh, s.y));
  return s;
}

// ───────── Efectos ─────────
function sparks(c: Ctx, x: number, y: number, a: number, dir: number, col = '#F2A63C') {
  if (a <= 0) return;
  c.save(); c.translate(x, y); c.scale(dir, 1); c.globalAlpha = Math.min(1, a * 1.5); c.strokeStyle = col; c.lineWidth = 11; c.lineCap = 'round';
  for (const q of [-1.25, -0.8, -0.35]) { const n = 16 + 14 * a; c.beginPath(); c.moveTo(Math.cos(q) * n, Math.sin(q) * n); c.lineTo(Math.cos(q) * (n + 26 * a), Math.sin(q) * (n + 26 * a)); c.stroke(); }
  c.restore();
}
function puffs(c: Ctx, t: number) {
  // Polvo que dejan los pasos; cada nube nace en un paso y se deshace sola.
  const every = 0.13, n = Math.floor(t / every);
  for (let k = n; k > n - 6; k--) {
    const born = k * every, q = mugiPlace(born); if (q.run < 0.5 || born < 1.5) continue;
    const u = (t - born) / 0.6; if (u >= 1) continue;
    c.globalAlpha = 0.5 * (1 - u); c.fillStyle = '#E8E2D6'; const x = q.x - q.face * (46 + u * 40), r = 9 + u * 20;
    c.beginPath(); c.arc(x, GROUND - 8 - u * 26, r, 0, 7); c.arc(x - q.face * r, GROUND - 4 - u * 12, r * 0.7, 0, 7); c.fill();
  }
  c.globalAlpha = 1;
}
function sweat(c: Ctx, x: number, y: number, t: number, a: number) {
  if (a <= 0.01) return;
  for (const [dx, ph] of [[0, 0], [34, 0.45]]) { const u = (t * 1.5 + ph) % 1; c.save(); c.globalAlpha = a * (1 - u); c.translate(x + dx, y + u * 34); c.fillStyle = '#9ED8F0'; c.strokeStyle = '#1D1512'; c.lineWidth = 4; c.beginPath(); c.moveTo(0, -18); c.quadraticCurveTo(13, 4, 0, 11); c.quadraticCurveTo(-13, 4, 0, -18); c.fill(); c.stroke(); c.restore(); }
}

/** Prepara la escena. `paint(t)` dibuja el instante t; en saltos, la inercia se recalcula desde un poco antes. */
export function createToon(canvas: HTMLCanvasElement) {
  const c = canvas.getContext('2d')!;
  const q = Math.min(1.6, Math.max(0.8, canvas.width / TOON_W * 1.25));
  const wide = TOON_W + PAD * 2;
  const city = layer(wide, 640, q * 0.7, drawCity), front = layer(wide, TOON_H + 60, q, drawPlatform), train = layer(TW, 640, q, drawTrain);
  let mugi = follow(mugiGoal), sumi = follow(sumiGoal), last = 0;
  return function paint(t: number) {
    t = Math.max(0, Math.min(END, t));
    if (t < last - 0.001 || t > last + 0.6) { const from = Math.max(0, t - 1.2); mugi = follow(mugiGoal, from); sumi = follow(sumiGoal, from); }
    last = t;
    const pm = mugi(t), ps = sumi(t), pl = mugiPlace(t), cam = camera(t), k = (canvas.width / TOON_W) * cam.z;
    c.setTransform(k, 0, 0, k, canvas.width / 2 - cam.x * k, canvas.height / 2 - cam.y * k);
    c.drawImage(city, -PAD + (cam.x - 800) * 0.25, 0, wide, 640);
    c.fillStyle = '#121B27'; c.fillRect(-PAD, 590, wide, 60);
    const tx = trainX(t); if (tx < TOON_W + PAD) c.drawImage(train, tx, t < 2.6 || t > LEAVE ? Math.sin(t * 31) * 1.2 : 0, TW, 640);
    c.drawImage(front, -PAD, 0, wide, TOON_H + 60);
    const shadow = (x: number, y: number) => { c.fillStyle = `rgb(10 16 24 / ${0.42 - Math.min(0.2, y / 700)})`; c.beginPath(); c.ellipse(x, GROUND + 2, 104 - Math.min(40, y * 0.25), 15, 0, 0, 7); c.fill(); };
    const face = sumiFace(t);
    /* Al darse vuelta, el dibujo se angosta un instante: se lee como un giro. */
    const spin = Math.max(0.12, Math.min(1, Math.abs(t - TURN) / 0.11));
    shadow(SX, ps.y * KS);
    c.save(); c.translate(SX, GROUND); c.scale(face * spin, 1); drawSumi(c, ps, KS, face < 0); c.restore();
    puffs(c, t);
    if (pl.x > -360 && pl.x < 1960) { shadow(pl.x, pm.y * KM); c.save(); c.translate(pl.x, GROUND); c.scale(pl.face, 1); drawMugi(c, pm, KM); c.restore(); }
    sparks(c, SX - 158, 440, near(t, V.l1.at + 0.25, 0.4), -1); sparks(c, MX + 175, 420, near(t, V.l2.at + 0.3, 0.42), 1); sparks(c, MX + 175, 420, near(t, V.l6.at + 0.3, 0.45), 1); sparks(c, MX - 160, 420, near(t, V.l6.at + 0.3, 0.45), -1);
    sparks(c, SX - 158, 440, near(t, V.l10.at + 0.15, 0.4), -1);
    sweat(c, MX - 128, 470, t, during(t, V.l6.at + 0.7, V.l7.end + 0.2)); sweat(c, SX + 104, 480, t, during(t, OUT + 0.5, V.l10.end));
    c.setTransform(1, 0, 0, 1, 0, 0);
    const dark = Math.max(1 - smooth(t / 0.35), smooth((t - END + 0.5) / 0.5)); if (dark > 0) { c.fillStyle = `rgb(15 22 32 / ${dark})`; c.fillRect(0, 0, canvas.width, canvas.height); }
  };
}
export const _test = { mugiGoal, sumiGoal, mugiPlace, camera, mouthAt, MUGI, SUMI };
