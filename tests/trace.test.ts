import test from 'node:test';
import assert from 'node:assert/strict';
import { content } from '../lib/content.ts';
import { strokesOf, type XY } from '../lib/kanaStrokes.ts';
import type { Stroke } from '../lib/strokes.ts';
import { MIN_PRECISION, resample, scoreTrace } from '../lib/trace.ts';

const HIRA = [...'あいうえおかきくけこさしすせそたちつてとなにぬねのはひふへほまみむめもやゆよらりるれろわをん'];
const COUNT = [3, 2, 2, 2, 3, 3, 4, 1, 3, 2, 3, 1, 2, 3, 1, 4, 2, 1, 1, 2, 4, 3, 2, 2, 1, 3, 1, 4, 1, 4, 3, 2, 3, 2, 3, 3, 2, 2, 2, 2, 1, 2, 1, 2, 3, 1];
const pen = (l: XY[], f: (p: XY, i: number) => XY = (p) => p): Stroke => resample(l, 40).map((p, i) => { const [x, y] = f(p, i); return { x: x / 100, y: y / 100, p: 0.5 }; });
const drawn = (k: string, f?: (p: XY, i: number) => XY) => strokesOf(k)!.map((m) => pen(m.line, f));

test('hay trazos para todo el hiragana del curso, con el número correcto', () => {
  HIRA.forEach((k, i) => assert.equal(strokesOf(k)!.length, COUNT[i], k));
  const used = content.lessons.filter((l) => l.mode === 'kana').flatMap((l) => l.items.map((x) => x.kana)).filter((k) => [...k].length === 1 && /[\u3041-\u3096]/.test(k));
  used.forEach((k) => assert.ok(strokesOf(k), k));
  assert.equal(strokesOf('が')!.length, 5); assert.equal(strokesOf('ぱ')!.length, 4);
  assert.equal(strokesOf('カ'), null); assert.equal(strokesOf('きゃ'), null);
  used.forEach((k) => strokesOf(k)!.forEach((m) => m.line.forEach(([x, y]) => assert.ok(x > 0 && x < 100 && y > 0 && y < 100, k))));
});

test('un trazo cuidado pasa, aunque quede algo corrido, chico o con pulso', () => {
  for (const k of [...HIRA, 'が', 'ぱ', 'じ']) {
    assert.ok(scoreTrace(k, drawn(k)).precision >= 97, k);
    assert.ok(scoreTrace(k, drawn(k, ([x, y]) => [50 + (x - 50) * 0.85 + 5, 50 + (y - 50) * 0.85 - 4])).precision >= MIN_PRECISION, k + ' chico');
    assert.ok(scoreTrace(k, drawn(k, ([x, y], i) => [x + 2 * Math.sin(i / 4), y + 2 * Math.cos(i / 5)])).precision >= MIN_PRECISION, k + ' pulso');
  }
});

test('no pasa si está al revés, fuera de orden, incompleto o es otra letra', () => {
  for (const k of HIRA) {
    const d = drawn(k), rev = d.map((s, i) => (i ? s : [...s].reverse()));
    assert.ok(scoreTrace(k, rev).precision < MIN_PRECISION, k + ' al revés');
    if (d.length > 1) {
      assert.ok(scoreTrace(k, [d[1], d[0], ...d.slice(2)]).precision < MIN_PRECISION, k + ' desordenado');
      assert.ok(scoreTrace(k, d.slice(1)).precision < MIN_PRECISION, k + ' incompleto');
    }
    assert.ok(scoreTrace(k, [...d, d[0]]).precision < MIN_PRECISION, k + ' de más');
    for (const o of HIRA) if (o !== k) assert.ok(scoreTrace(k, drawn(o)).precision < MIN_PRECISION, `${o} pasa por ${k}`);
  }
  assert.equal(scoreTrace('い', drawn('い').reverse()).strokes[0].issue, 'orden');
  assert.equal(scoreTrace('し', drawn('し').map((s) => [...s].reverse())).strokes[0].issue, 'reves');
  assert.ok(scoreTrace('あ', [[{ x: 0.5, y: 0.5, p: 0.5 }]]).precision < 40);
});

test('el gancho final es opcional', () => {
  for (const k of ['い', 'か', 'き', 'け', 'さ', 'は']) {
    const d = strokesOf(k)!.map((m) => pen(m.hook === undefined ? m.line : m.line.slice(0, m.hook + 1)));
    assert.ok(scoreTrace(k, d).precision >= MIN_PRECISION, k);
  }
});
