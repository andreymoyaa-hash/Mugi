// Genera ciclos del maniquí (correctos y con defectos), los analiza y guarda hojas de contacto.
// Uso: NODE_PATH=<carpeta con @napi-rs/canvas>/node_modules node render-y-analizar.mjs <salida>
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
const require = createRequire(import.meta.url);
const { createCanvas } = require('@napi-rs/canvas');
const here = path.dirname(new URL(import.meta.url).pathname);
const A = require(path.join(here, '../animation-studio/js/analysis.js'));
const R = require(path.join(here, '../animation-studio/js/rig.js'));

const out = process.argv[2] || 'salida';
fs.mkdirSync(out, { recursive: true });

export function renderFrames(preset, N, defects, size = 160) {
  const p = R.PRESETS[preset];
  return R.walkFrames(p, N, defects).map(fr => {
    const cv = createCanvas(size, size), ctx = cv.getContext('2d');
    R.draw(ctx, p, fr.pose, size * 0.5, size - 12);
    return { canvas: cv, img: ctx.getImageData(0, 0, size, size) };
  });
}

function sheet(frames, file, label) {
  const s = frames[0].img.width, cols = frames.length, cv = createCanvas(cols * s, s + 18), ctx = cv.getContext('2d');
  ctx.fillStyle = '#e9e6ef'; ctx.fillRect(0, 0, cv.width, cv.height);
  frames.forEach((f, i) => {
    ctx.drawImage(f.canvas, i * s, 18);
    ctx.fillStyle = '#333'; ctx.font = '12px sans-serif'; ctx.fillText(String(i + 1).padStart(2, '0'), i * s + 4, 13);
    ctx.strokeStyle = '#bbb'; ctx.strokeRect(i * s + 0.5, 18.5, s - 1, s - 1);
    ctx.strokeStyle = '#c33'; ctx.beginPath(); ctx.moveTo(i * s, 18 + s - 12 + 0.5); ctx.lineTo(i * s + s, 18 + s - 12 + 0.5); ctx.stroke();
  });
  if (label) { ctx.fillStyle = '#333'; ctx.fillText(label, cols * s - ctx.measureText(label).width - 6, 13); }
  fs.writeFileSync(file, cv.toBuffer('image/png'));
}

const cases = [
  ['maniqui', 12, {}, 'maniqui-correcto'],
  ['mugi', 12, {}, 'mugi-maqueta-correcto'],
  ['sumi', 12, {}, 'sumi-maqueta-correcto'],
  ['sumi', 12, { sameLegTwice: true }, 'sumi-defecto-misma-pata'],
  ['sumi', 12, { headDrift: 0.06 }, 'sumi-defecto-cabeza'],
  ['sumi', 12, { duplicateSeam: true }, 'sumi-defecto-enlace-repetido'],
  ['sumi', 12, { seamShift: 7 }, 'sumi-defecto-salto-enlace'],
  ['sumi', 12, { heightAdjust: { 3: 4, 4: 4, 9: -3 } }, 'sumi-defecto-alturas'],
  ['sumi', 12, { sameLegTwice: true, headDrift: 0.05, heightAdjust: { 8: 3, 9: 3 } }, 'sumi-defecto-combinado'],
];
for (const N of [4, 6, 8, 16, 24]) cases.push(['maniqui', N, {}, `maniqui-${N}f`]);

const results = {};
for (const [preset, N, defects, name] of cases) {
  const fr = renderFrames(preset, N, defects);
  const rep = A.analyzeCycle(fr.map(f => f.img), { fps: 12 });
  results[name] = { preset, N, defects, summary: rep.summary, steps: rep.alternation.steps, altVerdict: rep.alternation.verdict, headMaxDev: +rep.headScale.maxDev.toFixed(4),
    seamRatio: +rep.loopSeam.ratio.toFixed(2), slideCV: rep.footSlide.cv != null ? +rep.footSlide.cv.toFixed(3) : null,
    worldSpeed: rep.footSlide.worldSpeed != null ? +rep.footSlide.worldSpeed.toFixed(1) : null, bob: +rep.bob.twoPerCycle.toFixed(2) };
  sheet(fr, path.join(out, name + '.png'), name);
}
fs.writeFileSync(path.join(out, 'resultados.json'), JSON.stringify(results, null, 1));
for (const [k, v] of Object.entries(results)) console.log(k.padEnd(30), v.summary.map(s => (s.ok === null ? '–' : s.ok ? '✓' : '✗') + s.check).join(' '), '| pasos', (v.steps || []).map(s => s.leg + s.frame).join(","), '| vel', v.worldSpeed);
