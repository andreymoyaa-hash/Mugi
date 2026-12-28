// Pruebas del analizador con el maniquí: cada defecto inyectado debe detectarlo su comprobación,
// y los ciclos correctos no deben dar falsos positivos. Uso: node --test test/
const test = require('node:test'), assert = require('node:assert');
const path = require('path');
const { createCanvas } = require('@napi-rs/canvas');
const A = require(path.join(__dirname, '../animation-studio/js/analysis.js'));
const R = require(path.join(__dirname, '../animation-studio/js/rig.js'));
function run(preset, defects, N = 12) {
  const p = R.PRESETS[preset];
  const imgs = R.walkFrames(p, N, defects).map(fr => { const c = createCanvas(160, 160), x = c.getContext('2d'); R.draw(x, p, fr.pose, 80, 148); return x.getImageData(0, 0, 160, 160); });
  const r = A.analyzeCycle(imgs, { fps: 12 }); return Object.fromEntries(r.summary.map(s => [s.check, s.ok]));
}
for (const p of ['maniqui', 'mugi', 'sumi']) test(`${p} correcto: sin falsos positivos`, () => {
  const s = run(p, {}); for (const k of ['alternation', 'headScale', 'loopSeam', 'groundContact', 'bob']) assert.strictEqual(s[k], true, k);
});
test('misma pata dos veces', () => assert.strictEqual(run('sumi', { sameLegTwice: true }).alternation, false));
test('cabeza que crece 6 %', () => assert.strictEqual(run('sumi', { headDrift: 0.06 }).headScale, false));
test('último fotograma igual al primero', () => assert.strictEqual(run('sumi', { duplicateSeam: true }).loopSeam, false));
test('salto en el enlace', () => assert.strictEqual(run('sumi', { seamShift: 7 }).loopSeam, false));
test('alturas ajustadas a mano', () => assert.strictEqual(run('sumi', { heightAdjust: { 3: 4, 4: 4, 9: -3 } }).groundContact, false));
test('velocidad: maniquí 8 fotogramas mide el patinaje', () => assert.strictEqual(run('maniqui', {}, 8).footSlide, true));
test('compañeros: misma velocidad con zancadas distintas', () => {
  const t = A.companionTiming({ stride: 40, frames: 12, fps: 12 }, { stride: 32, frames: 12, fps: 12 });
  assert.ok(Math.abs(t.speed - 80) < 1e-9); assert.ok(Math.abs(t.fpsForB - 15) < 1e-9); assert.ok(Math.abs(t.framesForBAtSameFps - 9.6) < 1e-9);
});
test('un pie solo con sombreado suave no se parte en dos pies falsos', () => {
  const c = createCanvas(120, 120), x = c.getContext('2d');
  x.fillStyle = '#7d8fa3'; x.fillRect(50, 20, 20, 80);          // cuerpo
  x.fillStyle = 'rgb(30,30,30)'; x.fillRect(38, 98, 40, 16);     // contorno oscuro del pie
  x.fillStyle = 'rgb(130,130,130)'; x.fillRect(40, 100, 18, 12);  // relleno: mitad clara
  x.fillStyle = 'rgb(119,119,119)'; x.fillRect(58, 100, 18, 12);  // mitad apenas más oscura (sombreado)
  const m = A.frameMetrics(x.getImageData(0, 0, 120, 120));
  assert.strictEqual(m.feet.length, 1, 'se partió en ' + m.feet.length);
});
test('fotograma vacío: error claro que no rompe a quien usa el informe', () => {
  const p = R.PRESETS.sumi;
  const imgs = R.walkFrames(p, 12, {}).map(fr => { const c = createCanvas(160, 160), x = c.getContext('2d'); R.draw(x, p, fr.pose, 80, 148); return x.getImageData(0, 0, 160, 160); });
  imgs[4] = createCanvas(160, 160).getContext('2d').getImageData(0, 0, 160, 160);
  const r = A.analyzeCycle(imgs, { fps: 12 });
  assert.deepStrictEqual(r.emptyFrames, [5]);
  assert.ok(Array.isArray(r.summary));
  assert.deepStrictEqual(A.proposeFixes(r), []);
});
test('el ángulo del pie no salta al despegar ni al apoyar', () => {
  for (const k of ['maniqui', 'mugi', 'sumi']) {
    const p = R.PRESETS[k], e = 1e-6;
    assert.ok(Math.abs(R.footAt(p, p.stance - e).ang - R.footAt(p, p.stance + e).ang) < 0.01, k + ' despegue');
    assert.ok(Math.abs(R.footAt(p, 1 - e).ang - R.footAt(p, e).ang) < 0.01, k + ' contacto');
  }
});
test('dos pies superpuestos con la pierna lejana apenas más oscura (14 %) sí se separan', () => {
  const c = createCanvas(120, 120), x = c.getContext('2d');
  x.fillStyle = '#7d8fa3'; x.fillRect(50, 20, 20, 80);           // cuerpo
  x.fillStyle = 'rgb(30,30,30)'; x.fillRect(32, 98, 52, 16);      // contorno
  x.fillStyle = 'rgb(86,86,86)'; x.fillRect(34, 100, 22, 12);    // pie lejano (14 % más oscuro, poco contraste)
  x.fillStyle = 'rgb(100,100,100)'; x.fillRect(56, 100, 26, 12);  // pie cercano, pegado al otro
  const m = A.frameMetrics(x.getImageData(0, 0, 120, 120));
  assert.strictEqual(m.feet.length, 2, 'encontró ' + m.feet.length);
});
test('un pie muy oscuro con sombreado no se parte en dos', () => {
  const c = createCanvas(120, 120), x = c.getContext('2d');
  x.fillStyle = '#7d8fa3'; x.fillRect(50, 20, 20, 80);
  x.fillStyle = 'rgb(5,5,5)'; x.fillRect(38, 98, 40, 16);          // contorno
  x.fillStyle = 'rgb(30,30,30)'; x.fillRect(40, 100, 18, 12);      // pie oscuro
  x.fillStyle = 'rgb(20,20,20)'; x.fillRect(58, 100, 18, 12);      // su sombra
  assert.strictEqual(A.frameMetrics(x.getImageData(0, 0, 120, 120)).feet.length, 1);
});
