const assert = require('node:assert');
const { recuerdo, intervalo, repasar, elegir, notaDeIntento, NOTA, DIA } = require('./fsrs.js');
const T0 = Date.UTC(2026, 11, 26);
// 1. Con t = S, el recuerdo es 0,9 por definición de la curva.
assert.ok(Math.abs(recuerdo(5, 5) - 0.9) < 1e-9);
// 2. El intervalo para retención 0,9 es la estabilidad redondeada.
assert.strictEqual(intervalo(7.4), 7);
// 3. Bien varias veces: los intervalos crecen.
let k = { kana: 'あ' }, ivs = [];
let t = T0;
for (let i = 0; i < 5; i++) { k = repasar(k, NOTA.bien, t); ivs.push(Math.round((k.vence - t) / DIA)); t = k.vence; }
for (let i = 1; i < ivs.length; i++) assert.ok(ivs[i] > ivs[i - 1], 'intervalos ' + ivs);
// 4. Un olvido baja la estabilidad.
const antes = k.S; k = repasar(k, NOTA.olvido, t); assert.ok(k.S < antes);
// 5. El elegido es el vencido con menor recuerdo.
const mazo = [repasar({ kana: 'い' }, NOTA.facil, T0), repasar({ kana: 'う' }, NOTA.olvido, T0), { kana: 'え' }];
const e = elegir(mazo, T0 + 2 * DIA);
assert.strictEqual(e.kana, 'う'); assert.strictEqual(e.motivo, 'vencido');
// 6. Sin vencidos, entra un kana nuevo, salvo que ya se llegó al tope del día.
assert.strictEqual(elegir(mazo, T0 + 0.5 * DIA).kana, 'え');
assert.strictEqual(elegir(mazo, T0 + 0.5 * DIA, { nuevosHoy: 3 }).motivo, 'practica');
// 7. Notas desde la escritura.
assert.strictEqual(notaDeIntento({ correcto: false }), 1);
assert.strictEqual(notaDeIntento({ correcto: true, pistas: 1 }), 2);
assert.strictEqual(notaDeIntento({ correcto: true, segundos: 3, trazosEsperados: 3 }), 4);
assert.strictEqual(notaDeIntento({ correcto: true, segundos: 9 }), 3);
console.log('repaso FSRS: 7 comprobaciones OK · intervalos con "bien" seguidos:', ivs.join(', '), 'días');
