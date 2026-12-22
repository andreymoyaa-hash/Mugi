import test from 'node:test';
import assert from 'node:assert/strict';
import * as S from '../lib/strokes.ts';

test('trazos: normalizados, sobreviven a cambiar de tamaño, deshacer y borrar', () => {
  const a = S.toNorm(150, 75, 300, 0);
  assert.deepEqual(a, { x: 0.5, y: 0.25, p: 0.5 });
  assert.deepEqual(S.toNorm(-20, 400, 300), { x: 0, y: 1, p: 0.5 });
  const s: S.Stroke = [];
  S.addPoint(s, a); S.addPoint(s, S.toNorm(150.1, 75, 300)); S.addPoint(s, S.toNorm(180, 90, 300));
  assert.equal(s.length, 2, 'ignora puntos casi iguales');
  // El mismo trazo en un lienzo del doble de tamaño cae en el mismo lugar relativo
  assert.equal(s[1].x * 600, 360);
  const all = [s, [a]];
  assert.equal(S.undo(all).length, 1);
  assert.equal(S.undo(all)[0], s, 'deshacer quita el último trazo completo');
  assert.deepEqual(S.clear(), []);
  assert.ok(S.lineWidth(1000, 1) > S.lineWidth(1000, 0.5));
});
