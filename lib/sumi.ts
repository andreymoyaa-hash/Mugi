/* Sumi articulada. Las formas están calcadas de public/assets/mugi/characters/sumi-writing.png (mismas
 * coordenadas, 1312 × 1199), sin la tableta ni el lápiz. Usa la misma pose que Mugi (lib/mugi.ts). */
import { INK, LINE, arm, curve, eye, mouth, oval, pts, seam, shape, turn, type ArmStyle, type Ctx, type Pose } from './mugi.ts';

const FUR = '#DB935B', DARK = '#73462D', CREAM = '#FCD7AC', GREEN = '#64846E', SEAM = '#33493D', FOOT = '#503528', FLOOR = 1166;
const SLEEVE: ArmStyle = { fill: GREEN, cuff: '#1F1612', hand: '#7D4C32', w: 138, wide: true };

const S = {
  earL: pts('390,335* 345,310 328,250 330,200 355,150 400,115 450,107 500,118 545,160* 500,300*'),
  earLin: pts('405,290* 378,250 378,215 400,175 445,158 490,165 515,190* 470,280*'),
  earR: pts('658,135* 675,90 710,50 765,33 820,48 860,90 877,140 868,200* 780,260*'),
  earRin: pts('716,140* 725,105 770,83 815,100 832,140 828,170* 770,220*'),
  head: pts('326,432* 360,405 385,350 410,285 455,225 505,185 550,163 620,140 700,134 770,145 820,165 870,200 910,245 950,275 990,292* 990,310 972,325* 1000,330 1002,370 985,430 950,480 905,525 850,555 770,575 690,583 600,583 500,575 430,555 380,525 340,478* 360,470 390,462* 350,458'),
  creamL: pts('320,440* 375,440 410,410 440,350 480,295 535,250 600,236 650,255 690,300 703,335* 690,430* 560,480* 472,425* 435,465 427,500 440,540 485,580* 400,590* 320,500*'),
  creamR: pts('770,315* 752,280 750,240 765,207 800,193 850,200 900,235 950,275 1010,290* 1010,335* 1005,420 960,490* 975,430 975,390 955,350* 880,330*'),
  muzzle: pts('703,335* 730,317 770,315* 800,360 850,392 895,425 905,465 890,510 850,550 800,575 700,582 640,570 605,530 602,490 620,450 660,420 690,385'),
  maskL: pts('472,425 490,375 530,320 575,290 620,284 670,300 697,335 700,380 680,425 640,455 590,475 540,478 495,465 475,445'),
  maskR: pts('774,285 785,250 820,233 865,245 910,285 945,325 955,360 940,388 905,398 865,385 820,350 790,320'),
  pelvis: pts('450,930 432,1020 466,1078 550,1092 620,1080 655,1054 705,1054 745,1085 820,1092 888,1078 924,1020 905,930'),
  kimono: pts('610,570* 860,560* 880,800 870,985* 760,1000 650,992*'),
  panelL: pts('500,580* 440,640 400,720 384,820 398,890 380,940* 450,985 540,1015 620,1030 665,1025* 688,900 684,740 640,585*'),
  panelR: pts('812,568* 850,690 842,860 840,1015* 920,995 995,935* 970,850 930,720 895,620 855,555*'),
  bandL: pts('560,583 615,700 622,860 585,1022'), bandR: pts('850,560 902,700 902,880 906,995'),
  neck: pts('680,560* 806,560* 757,640*'),
  footL: pts('448,1122 470,1094 535,1088 600,1094 622,1118 606,1150 540,1168 468,1158'),
  footR: pts('736,1118 756,1094 820,1088 885,1092 910,1120 893,1154 825,1166 754,1152'),
};

function head(c: Ctx, p: Pose) {
  const fx = p.lookX * 15, fy = p.lookY * 12;
  c.save(); c.translate(-fx * 0.45, -fy * 0.4);
  turn(c, 455, 290, p.earL, () => { shape(c, S.earL, FUR); shape(c, S.earLin, DARK, 0); });
  turn(c, 780, 200, p.earR, () => { shape(c, S.earR, FUR); shape(c, S.earRin, DARK, 0); });
  c.restore();
  shape(c, S.head, FUR, 0);
  c.save(); c.beginPath(); curve(c, S.head); c.clip(); c.translate(fx, fy);
  shape(c, S.creamL, CREAM, 0); shape(c, S.creamR, CREAM, 0);
  c.save(); c.translate(fx * 0.25, fy * 0.25); shape(c, S.muzzle, CREAM, 0); c.restore();
  shape(c, S.maskL, DARK, 0); shape(c, S.maskR, DARK, 0);
  eye(c, p, 638, 380, 44, 47, 0, [12, 0, 32, 38, 2]); eye(c, p, 844, 323, 38, 43, -0.1, [-9, 4, 28, 36, -7]);
  c.translate(fx * 0.6, fy * 0.6);
  oval(c, 777, 374, 26, 17, -0.08, INK);
  c.translate(-4, -61); mouth(c, p, false);
  c.restore();
  c.beginPath(); curve(c, S.head); c.strokeStyle = INK; c.lineWidth = LINE; c.stroke();
}

/** Dibuja a Sumi con (0,0) en el punto donde apoya los pies. `mirrored`: quien llama la dibuja en espejo; el
 *  cruce del kimono se invierte para que el lado izquierdo de Sumi quede siempre encima, como corresponde. */
export function drawSumi(c: Ctx, p: Pose, k: number, mirrored = false) {
  c.save();
  c.lineJoin = 'round'; c.lineCap = 'round';
  c.scale(k, k); c.translate(p.x, -p.y);
  c.transform(1, 0, -p.lean, 1, 0, 0);
  c.scale(1 / Math.pow(p.squash, 0.75), p.squash);
  c.translate(-685, -FLOOR);
  turn(c, 430, 960, p.tail * 0.3 + p.curl * 0.16, () => oval(c, 322, 840, 152, 188, -0.1, '#7F4D31', LINE));
  arm(c, 1, 872, 680, p.armR, p.bendR, p.reach, SLEEVE);
  const up = [p.tuck + (p.liftL || 0), p.tuck + (p.liftR || 0)], legs = [[535, 535, p.stepL || 0], [815, 820, p.stepR || 0]];
  const limb = (w: number, col: string) => legs.forEach(([hx, ax, st], i) => { c.beginPath(); c.moveTo(hx, 1000); c.lineTo(ax + st, 1072 - up[i] * 60); c.strokeStyle = col; c.lineWidth = w; c.stroke(); });
  limb(190, INK); shape(c, S.pelvis, FUR); limb(190 - LINE * 2, FUR);
  [S.footL, S.footR].forEach((f, i) => { c.save(); c.translate(legs[i][2], -up[i] * 60); shape(c, f, FOOT); c.restore(); });
  shape(c, S.kimono, CREAM);
  shape(c, S.neck, FUR, 0);
  const over = () => seam(c, pts('682,572* 757,642* 806,760*'), LINE - 3, INK), under = () => seam(c, pts('806,566* 757,642*'), LINE - 3, INK);
  if (mirrored) { under(); over(); } else { seam(c, pts('806,566* 757,642* 700,770*'), LINE - 3, INK); seam(c, pts('682,572* 757,642*'), LINE - 3, INK); }
  shape(c, S.panelL, GREEN); shape(c, S.panelR, GREEN);
  seam(c, S.bandL, 9, SEAM); seam(c, S.bandR, 9, SEAM);
  arm(c, -1, 474, 700, p.armL, p.bendL, p.reach, SLEEVE);
  c.save(); c.translate(p.headX, -p.headY); turn(c, 740, 560, p.headR, () => head(c, p)); c.restore();
  c.restore();
}
