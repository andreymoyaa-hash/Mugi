// Dibuja un cuadro de la caminata. No controla el tiempo ni la página: eso lo hace demo.js.
import { CICLO } from './ciclo.js';

const NOMBRES = ['cola', 'patas', 'cuerpo', 'libro', 'mano', 'puno', 'cabeza'];
const rad = g => g * Math.PI / 180;

export async function cargarSumi(base = './art/') {
  const img = {};
  await Promise.all(NOMBRES.map(async n => {
    img[n] = new Image();
    img[n].src = `${base}${n}.png`;
    await img[n].decode();
  }));
  return img;
}

/** Dibuja el cuadro `f` (0 a CICLO.cuadros - 1). El contexto ya debe estar ubicado y escalado. */
export function dibujarSumi(ctx, img, f) {
  const { piezas, pivotes, patas, bloque, avancePorCuadro } = CICLO;
  const p = CICLO.pose[f];
  const [dx, giro] = p.cuerpo;
  ctx.imageSmoothingEnabled = false;
  const pieza = n => ctx.drawImage(img[n], piezas[n].x, piezas[n].y);
  const girar = ([x, y], g) => { ctx.translate(x, y); ctx.rotate(rad(g)); ctx.translate(-x, -y); };

  ctx.save();
  ctx.translate(dx, 0);
  girar(pivotes.cola, p.cola);
  pieza('cola');
  ctx.restore();

  // Las patas usan la cuadrícula del suelo: un pie apoyado ocupa siempre los mismos bloques del piso.
  ctx.drawImage(img.patas, 0, f * patas.h, patas.w, patas.h,
    patas.x - (avancePorCuadro * f) % bloque, patas.y, patas.w * bloque, patas.h * bloque);

  ctx.save();
  ctx.translate(dx, 0);
  girar(pivotes.cuerpo, giro);
  pieza('cuerpo');
  for (const n of ['libro', 'mano']) {
    ctx.save();
    girar(pivotes[n], p[n]);
    pieza(n);
    ctx.restore();
  }
  pieza('puno');
  ctx.restore();

  ctx.save();
  ctx.translate(p.cabeza, 0);
  pieza('cabeza');
  ctx.restore();
}
