// Comprueba que el salto es igual a 30, 60 y 144 Hz de pantalla y que coyote time y buffer funcionan.
const assert = require('assert'), P = require('./physics.js');
const MAP = ['....................', '....................', '....................', '....................', '....................', '....................', '##########..........', '####################'];
function simulate(hz, script) {
  const W = P.makeWorld(MAP), b = P.makeBody(20, 6 * 16 - 14 - 0.01); let t = 0, minY = b.y, input = {};
  const loop = P.makeLoop(dt => { input = script(t, b); P.step(W, b, input, dt); t += dt; minY = Math.min(minY, b.y); });
  for (let k = 0; k < hz * 2; k++) loop(1 / hz);
  return { minY, b };
}
const jumpOnce = (t) => ({ jumpPressed: t > 0.2 && t < 0.2 + 1 / 60 + 1e-9, jumpHeld: t > 0.2 && t < 0.7 });
const h = [30, 60, 144].map(hz => simulate(hz, jumpOnce).minY);
console.log('ápice del salto (y mínima) a 30/60/144 Hz:', h.map(v => v.toFixed(2)).join(' / '));
assert.ok(Math.max(...h) - Math.min(...h) < 1e-6, 'el salto depende de los fps');
// Coyote: corre hacia el borde (x = 160) y salta 0,06 s después de dejar el suelo.
let leftAt = null;
const coy = simulate(60, (t, b) => { if (!b.onGround && leftAt === null && t > 0.1) leftAt = t; return { right: true, jumpPressed: leftAt !== null && t >= leftAt + 0.06 && t < leftAt + 0.06 + 1 / 60, jumpHeld: leftAt !== null && t < leftAt + 0.5 }; });
assert.strictEqual(coy.b.jumps, 1, 'coyote time no permitió el salto'); console.log('coyote time: salto permitido 0,06 s después del borde ✓');
// Buffer: presiona saltar 0,06 s antes de aterrizar.
let landT = null; const buf = simulate(60, (t, b) => ({ jumpPressed: (t > 0.2 && t < 0.2 + 1 / 60) || (b.vy > 0 && b.y > 6 * 16 - 14 - 12 && landT === null && (landT = t)), jumpHeld: false }));
assert.ok(buf.b.jumps >= 2, 'el buffer no encadenó el salto al aterrizar'); console.log('jump buffering: salto encadenado al aterrizar ✓');
console.log('Todas las pruebas pasan.');
