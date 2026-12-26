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
