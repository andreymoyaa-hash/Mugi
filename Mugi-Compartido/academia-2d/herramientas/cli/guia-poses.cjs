// Genera la hoja de referencia y la tabla numérica de poses de la caminata de 12 fotogramas
// a partir del maniquí (maqueta). Uso: node guia-poses.cjs <preset> <salida>
const fs = require('fs'), path = require('path');
const { createCanvas } = require('@napi-rs/canvas');
const R = require(path.join(__dirname, '../animation-studio/js/rig.js'));
const [name = 'sumi', out = '.'] = process.argv.slice(2);
const p = Object.assign({}, R.PRESETS[name], { H: 200 }), N = 12, S = 260;
const frames = R.walkFrames(p, N, {});
const cv = createCanvas(S * 6, (S + 40) * 2), ctx = cv.getContext('2d');
ctx.fillStyle = '#f4f1ea'; ctx.fillRect(0, 0, cv.width, cv.height);
const names = ['contact (pierna cercana adelante)', 'down', 'down→passing', 'passing', 'up', 'up→contact',
  'contact (pierna lejana adelante)', 'down', 'down→passing', 'passing', 'up', 'up→contact'];
const rows = [];
frames.forEach((fr, i) => {
  const ox = (i % 6) * S + S / 2, oy = Math.floor(i / 6) * (S + 40) + S;
  ctx.strokeStyle = '#c33'; ctx.beginPath(); ctx.moveTo(ox - S / 2 + 6, oy + 0.5); ctx.lineTo(ox + S / 2 - 6, oy + 0.5); ctx.stroke();
  ctx.strokeStyle = '#bbb'; ctx.beginPath(); ctx.moveTo(ox + 0.5, oy - S + 30); ctx.lineTo(ox + 0.5, oy); ctx.stroke();
  R.draw(ctx, p, fr.pose, ox, oy, { debug: true });
  ctx.fillStyle = '#222'; ctx.font = 'bold 16px sans-serif'; ctx.fillText(String(i + 1).padStart(2, '0'), ox - S / 2 + 8, oy - S + 46);
  ctx.font = '13px sans-serif'; ctx.fillText(names[i], ox - S / 2 + 8, oy + 22);
  const P = fr.pose, H = p.H, pct = v => +(100 * v / H).toFixed(1);
  rows.push({ frame: i + 1, pose: names[i], hipY: pct(P.hip.y), nearFootX: pct(P.legs[0].foot.x), nearFootUp: pct(P.legs[0].foot.y - p.legT * H * 0.5), nearStance: P.legs[0].stance,
    farFootX: pct(P.legs[1].foot.x), farFootUp: pct(P.legs[1].foot.y - p.legT * H * 0.5), farStance: P.legs[1].stance, headY: pct(P.head.y), tailDeg: +(P.tailAng * 57.3).toFixed(0), haoriLag: +P.haoriLag.toFixed(2) });
});
ctx.fillStyle = '#555'; ctx.font = '12px sans-serif';
ctx.fillText('Maqueta de referencia (no es arte final). Turquesa: pierna cercana (derecha anatómica). Naranja: pierna lejana (izquierda), un tono más oscura. Línea roja: suelo. Línea gris: eje de la cadera.', 10, cv.height - 8);
fs.mkdirSync(out, { recursive: true });
fs.writeFileSync(path.join(out, `hoja-referencia-${name}-12.png`), cv.toBuffer('image/png'));
fs.writeFileSync(path.join(out, `poses-${name}-12.json`), JSON.stringify(rows, null, 1));
console.log(rows.map(r => `${String(r.frame).padStart(2)} | ${r.pose.padEnd(32)} | cadera ${r.hipY} | cerca x ${r.nearFootX} sube ${r.nearFootUp} ${r.nearStance ? 'apoyo' : 'aire'} | lejos x ${r.farFootX} sube ${r.farFootUp} ${r.farStance ? 'apoyo' : 'aire'} | cabeza ${r.headY}`).join('\n'));
