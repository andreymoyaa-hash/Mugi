// Recorrido completo en navegador sobre la exportación estática (out/).
// Uso: npx serve out -l 8766 (o python3 -m http.server) y luego: node tests/e2e/journey.cjs
// Requiere Playwright y Chrome; PW_PATH y CHROME permiten indicar rutas.
const { chromium } = require(process.env.PW_PATH || 'playwright');
const URL = process.env.URL || 'http://127.0.0.1:8766/';
const OUT = process.env.SHOTS || '/tmp/mugi-shots';
require('fs').mkdirSync(OUT, { recursive: true });
const KEY = 'mugi.japones.v1';
const fails = [];
const check = (cond, msg) => { console.log((cond ? 'ok   ' : 'FAIL ') + msg); if (!cond) fails.push(msg); };

(async () => {
  const { strokesOf } = await import('../../lib/kanaStrokes.ts');
  const b = await chromium.launch({ executablePath: process.env.CHROME || undefined });
  const ctx = await b.newContext({ viewport: { width: 1366, height: 860 } });
  /* VOZ=1 simula una voz japonesa para recorrer dictado y oraciones de oído. */
  if (process.env.VOZ) await ctx.addInitScript(() => {
    window.SpeechSynthesisUtterance = class { constructor(t) { this.text = t; } };
    const v = [{ lang: 'ja-JP', name: 'Prueba' }];
    Object.defineProperty(window, 'speechSynthesis', { configurable: true, value: { getVoices: () => v, speak: (u) => setTimeout(() => u.onend && u.onend(), 20), cancel() {}, addEventListener() {} } });
    /* Reconocimiento de voz simulado: «oye» lo que se deje en window.__say. */
    window.SpeechRecognition = window.webkitSpeechRecognition = class {
      start() { setTimeout(() => { const res = [[{ transcript: window.__say || '', confidence: 1 }]]; res[0].isFinal = true; if (window.__say) this.onresult && this.onresult({ resultIndex: 0, results: res }); this.onend && this.onend(); }, 30); }
      stop() {} abort() {}
    };
  });
  const kinds = new Set();
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  const wait = (ms) => page.waitForTimeout(ms);
  const st = () => page.evaluate((k) => JSON.parse(localStorage.getItem(k) || 'null'), KEY);
  const pad = '.canvas-wrap canvas';
  /** Traza con el mouse; `lines` son listas de puntos en una cuadrícula de 0 a 100. */
  async function draw(lines) {
    await page.locator(pad).scrollIntoViewIfNeeded();
    const c = await page.locator(pad).boundingBox(), at = ([x, y]) => [c.x + (c.width * x) / 100, c.y + (c.height * y) / 100];
    for (const l of lines) { await page.mouse.move(...at(l[0])); await page.mouse.down(); for (const p of l.slice(1)) await page.mouse.move(...at(p), { steps: 2 }); await page.mouse.up(); }
  }
  const good = (k) => strokesOf(k).map((m) => m.line);
  async function answer(correct) {
    await wait(150);
    const info = await page.evaluate((k) => {
      const s = JSON.parse(localStorage.getItem(k)).session; if (!s) return null;
      const step = s.steps[s.i], idx = window.__mugiIdx;
      if (step.kind === 'line') return { kind: 'line' };
      if (step.kind === 'scene') { const t = idx.scenes[step.scene].turns[step.turn]; return { kind: 'scene', ok: step.opts.findIndex((j) => t.opts[j].ok), n: step.opts.length }; }
      if (step.kind === 'type') return { kind: 'type', ro: idx.items[step.id].ro };
      if (step.kind === 'order') { const it = idx.items[step.id], own = it.parts ? it.parts.map((p) => p.t) : it.kana.match(/.[ゃゅょャュョぇェ]?/gu), used = []; own.forEach((t) => used.push(step.tiles.findIndex((x, i) => x === t && !used.includes(i)))); return { kind: 'order', used }; }
      if (step.kind === 'pairs') return { kind: 'pairs', right: step.right };
      if (step.kind === 'gap') return { kind: 'gap', ok: step.opts.indexOf(step.ans), n: step.opts.length };
      if (step.kind === 'trace' || step.kind === 'keys' || step.kind === 'speak') return { kind: step.kind, kana: idx.items[step.id].kana };
      return { kind: 'mc', ok: step.opts.indexOf(step.ans), n: step.opts.length };
    }, KEY);
    if (!info) return false;
    kinds.add(info.kind);
    if (info.kind === 'line') { await page.getByRole('button', { name: /Continuar|Ver resultado/ }).first().click(); return true; }
    if (info.kind === 'type') { await page.fill('#ans', correct ? info.ro : 'zzz'); await page.click('button[type=submit]'); }
    else if (info.kind === 'order') {
      for (const k of correct ? info.used : info.used.slice(0, 1)) await page.click(`.bank [data-opt="${k}"]`);
      await page.getByRole('button', { name: 'Comprobar' }).click();
    } else if (info.kind === 'pairs') {
      const L = page.locator('.pair-col').nth(0).locator('.pair'), R = page.locator('.pair-col').nth(1).locator('.pair');
      if (!correct) for (let j = 0; j < 2; j++) { await L.nth(0).click(); await R.nth(info.right.indexOf(1)).click(); }
      for (let j = 0; j < info.right.length; j++) { await L.nth(j).click(); await R.nth(info.right.indexOf(j)).click(); }
    }
    else if (info.kind === 'trace' || info.kind === 'keys') {
      if (!correct) await page.click('text=Dejarlo pendiente');
      else if (info.kind === 'trace') { await draw(good(info.kana)); await page.getByRole('button', { name: 'Comprobar' }).click(); }
      else { await page.fill('#keys', info.kana); await page.getByRole('button', { name: 'Comprobar' }).click(); }
    } else if (info.kind === 'speak') {
      if (!process.env.VOZ) { await page.click('text=/[Ss]altar sin perder puntos/'); return true; }
      await page.evaluate((t) => { window.__say = t; }, info.kana);
      await page.click('.mic, .mic-ask .primary'); if (await page.$('.mic-ask .primary')) await page.click('.mic-ask .primary');
    }
    else await page.click(`[data-opt="${correct ? info.ok : (info.ok + 1) % info.n}"]`);
    await page.locator('.feedback button.primary').click();
    return true;
  }
  async function run(wrongFirst) { let k = 0; while (await page.$('.practice')) { if (!(await answer(!(wrongFirst && k === 0)))) break; k++; if (k > 90) throw new Error('bucle'); } return k; }

  await page.goto(URL); await wait(800);
  await page.evaluate(() => localStorage.clear()); await page.reload(); await wait(800);
  check(await page.locator('.hero h2').innerText() === 'Las cinco vocales', 'usuario nuevo: héroe en la lección 1');
  check((await page.locator('.side-card').first().innerText()).includes('0 de 30'), 'progreso empieza en 0 de 30');
  check((await page.locator('.action-card').first().innerText()).includes('Todavía no aprendiste'), 'repaso vacío distingue «sin elementos»');
  // Fuentes locales cargadas, con japonés
  const fonts = await page.evaluate(async () => { await document.fonts.ready; const fam = new Set(); document.fonts.forEach((f) => { if (f.status === 'loaded') fam.add(f.family.replace(/"/g, '')); }); return [fam.has('Mugi Inter'), fam.has('Noto Sans JP Variable')]; });
  check(fonts[0] && fonts[1], 'fuentes Inter y Noto Sans JP cargadas');

  await page.click('text=Empezar lección'); await wait(300);
  check(await page.locator('h1#lt').innerText() === 'Las cinco vocales', 'lección muestra explicación antes de evaluar');
  await page.screenshot({ path: OUT + '/leccion-1366.png' });
  await page.click('text=Empezar práctica'); await wait(300);
  await page.screenshot({ path: OUT + '/practica-1366.png' });
  // primer intento con error para ver el feedback
  const i0 = await page.evaluate((k) => { const s = JSON.parse(localStorage.getItem(k)).session; const st = s.steps[0]; return { ok: st.opts.indexOf(st.ans), n: st.opts.length }; }, KEY);
  await page.click(`[data-opt="${(i0.ok + 1) % i0.n}"]`); await wait(250);
  check(await page.locator('.feedback.no').isVisible(), 'error muestra feedback y no avanza solo');
  await page.screenshot({ path: OUT + '/practica-error-1366.png' });
  await wait(1200);
  check(await page.locator('.feedback.no').isVisible(), 'el feedback sigue visible hasta Continuar');
  await page.locator('.feedback button.primary').click();
  await run(false); await wait(400);
  let s = await st();
  check(s.xp === 20 && s.lessons.L01.passed, 'L01 aprobada con un error: +20 XP (XP ' + s.xp + ')');
  check((await page.locator('.missed').innerText()).includes('Errores'), 'el resultado lista lo que quedó en Errores');
  await page.screenshot({ path: OUT + '/resultado-1366.png' });
  await page.getByRole('button', { name: 'Repetir', exact: true }).click(); await wait(300); await run(false); await wait(400);
  s = await st();
  check(s.xp === 20 && s.lessons.L01.attempts === 2, 'repetir no duplica XP ' + JSON.stringify(s.lessons.L01) + ' xp ' + s.xp);
  await page.reload(); await wait(800);
  s = await st(); check(s.xp === 20 && s.lessons.L01.passed, 'recargar conserva progreso');

  // Reanudar: L02, dos respuestas, salir, recargar
  await page.goto(URL + '#/leccion/L02'); await wait(300);
  await page.click('text=Empezar práctica'); await answer(true); await answer(true);
  await page.click('[aria-label="Salir y guardar el avance"]'); await page.reload(); await wait(800);
  await page.goto(URL + '#/inicio'); await wait(400);
  check((await page.locator('.hero').innerText()).includes('Paso 3 de'), 'Inicio ofrece retomar en el paso 3');
  await page.click('text=Retomar práctica'); await wait(300); await run(false); await wait(400);
  s = await st(); check(s.lessons.L02 && s.lessons.L02.passed && s.xp === 40, 'L02 retomada y aprobada (XP ' + s.xp + ')');

  // Escena L23
  await page.goto(URL + '#/leccion/L23'); await wait(300); await page.click('text=Empezar práctica');
  for (let g = 0; g < 60; g++) { const x = await page.evaluate((k) => { const s = JSON.parse(localStorage.getItem(k)).session; return s && s.steps[s.i].kind; }, KEY); if (x === 'line' || x === 'scene') break; await answer(true); }
  await page.screenshot({ path: OUT + '/escena-1366.png' });
  await run(false); s = await st(); check(s.lessons.L23 && s.lessons.L23.passed, 'escena de estación completada');

  // Niveles: Reto completo de una lección con oraciones, sello y XP extra
  await page.goto(URL + '#/leccion/L21'); await wait(300);
  await page.click('.level.lv-reto'); await page.click('text=Empezar práctica'); await wait(300);
  s = await st(); check(s.session.level === 'reto' && s.prefs.level === 'reto', 'Reto se elige y se recuerda');
  await run(false); await wait(400); s = await st();
  check(s.lessons.L21.top === 3 && s.xp === 90, 'L21 en Reto: sello 3 y 20 + 10 XP (XP ' + s.xp + ')');
  check(await page.locator('.res-stamp.fresh').isVisible(), 'el resultado muestra el sello nuevo');
  check(['mc', 'type', 'order', 'gap', 'pairs', 'line', 'scene', 'trace', 'keys', 'speak'].every((k) => kinds.has(k)), 'se recorrieron todos los tipos de ejercicio: ' + [...kinds]);
  // Un error en cada tipo nuevo: explica, no avanza solo y vuelve al final (las parejas no)
  await page.click('text=Repetir'); await wait(300);
  const seen = {};
  for (let g = 0; g < 60 && Object.keys(seen).length < 3; g++) {
    const k = await page.evaluate((k) => { const s = JSON.parse(localStorage.getItem(k)).session; return s && s.steps[s.i].kind; }, KEY);
    if (!k) break;
    const bad = ['order', 'gap', 'pairs'].includes(k) && !seen[k];
    const n0 = (await st()).session.steps.length;
    await answer(!bad);
    if (bad) { seen[k] = (await st()).session.steps.length - n0; }
  }
  check(seen.order === 1 && seen.gap === 1 && seen.pairs === 0, 'errores de fichas y partículas vuelven al final: ' + JSON.stringify(seen));
  await page.click('[aria-label="Salir y guardar el avance"]'); await wait(200);
  await page.goto(URL + '#/progreso'); await wait(300);
  check((await page.locator('.stamp-book').innerText()).includes('4 de 30'), 'la libreta cuenta 4 sellos');
  await page.goto(URL + '#/leccion/L21'); await wait(200); await page.click('.level.lv-normal');

  // Repasar
  await page.goto(URL + '#/repasar'); await wait(400);
  await page.screenshot({ path: OUT + '/repasar-1366.png', fullPage: true });
  check(await page.locator('.mode').first().isEnabled(), 'práctica libre de hiragana disponible');

  // Trazo de memoria: sin guía, 90 % como mínimo y ayuda solo después de tres intentos fallidos
  await page.evaluate((k) => { const s = JSON.parse(localStorage.getItem(k)); s.prefs.guide = true; localStorage.setItem(k, JSON.stringify(s)); }, KEY); await page.reload(); await wait(600);
  await page.goto(URL + '#/escribir/あ'); await wait(600);
  const px = () => page.evaluate((q) => { const c = document.querySelector(q), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 12) n++; return n; }, pad);
  const blank = await px();
  await page.click('text=Libre'); await wait(400); const guided = await px();
  await page.click('text=Con precisión'); await wait(400);
  /* En el lienzo de precisión solo queda la cuadrícula. */
  check(blank < guided * 0.4 && !(await page.locator('.write-main').innerText()).includes('あ'), `trazo: ni guía ni letra a la vista (${blank} contra ${guided} con guía)`);
  const helpBtn = page.getByRole('button', { name: /^Ayuda/ });
  for (let i = 1; i <= 3; i++) {
    check((await helpBtn.count()) === 0, `sin ayuda antes del fallo ${i}`);
    await draw(good('お')); await page.getByRole('button', { name: 'Comprobar' }).click(); await wait(100);
    check(parseInt(await page.locator('.meter b').innerText()) < 90, `«お» no pasa por «あ» (${await page.locator('.meter b').innerText()})`);
    if (i < 3) await page.getByRole('button', { name: 'Intentar otra vez' }).click();
  }
  await page.screenshot({ path: OUT + '/trazo-fallo-1366.png' });
  check(await helpBtn.isVisible(), 'la ayuda aparece tras el tercer fallo');
  await helpBtn.click(); await wait(3200);
  check((await px()) > blank * 2, 'la ayuda muestra cómo se escribe');
  await page.screenshot({ path: OUT + '/trazo-ayuda-1366.png' });
  await draw(good('あ')); await page.getByRole('button', { name: 'Comprobar' }).click(); await wait(200);
  check(parseInt(await page.locator('.meter b').innerText()) >= 90 && await page.getByRole('button', { name: /^Siguiente/ }).isVisible(), 'con 90 % o más se acepta');
  await page.screenshot({ path: OUT + '/trazo-ok-1366.png' });

  // Escribir: trazo, deshacer, borrar, cambio de tamaño
  await page.click('text=Libre'); await wait(300);
  const box = await page.locator('.canvas-wrap canvas').boundingBox();
  const drawLine = async (y) => { await page.mouse.move(box.x + box.width * 0.3, box.y + box.height * y); await page.mouse.down(); for (let i = 1; i <= 10; i++) await page.mouse.move(box.x + box.width * (0.3 + i * 0.04), box.y + box.height * y); await page.mouse.up(); };
  await drawLine(0.3); await drawLine(0.5);
  const ink = () => page.evaluate(() => { const c = document.querySelector('.canvas-wrap canvas'); const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 200) n++; return n; });
  const two = await ink();
  check((await page.locator('canvas').getAttribute('aria-label')).includes('2 trazos'), 'dos trazos registrados');
  await page.screenshot({ path: OUT + '/escribir-1366.png' });
  await page.setViewportSize({ width: 900, height: 860 }); await wait(500);
  check((await page.locator('canvas').getAttribute('aria-label')).includes('2 trazos') && (await ink()) > 0, 'los trazos se conservan al cambiar de tamaño');
  await page.setViewportSize({ width: 1366, height: 860 }); await wait(300);
  await page.click('text=Deshacer'); await wait(200);
  check((await page.locator('canvas').getAttribute('aria-label')).includes('1 trazo '), 'deshacer quita un trazo completo');
  await page.click('text=Borrar'); await wait(200);
  check((await page.locator('canvas').getAttribute('aria-label')).includes('0 trazos'), 'borrar limpia el dibujo');
  check(two > 0, 'el lienzo dibuja');
  await page.click('.switch'); await wait(500);
  s = await st(); check(s.prefs.guide === false, 'ocultar guía se guarda');

  // Importación inválida y migración de la β de Nioli
  await page.goto(URL + '#/ajustes'); await wait(400);
  await page.click('summary'); await page.fill('.paste textarea', '{"hola": 1}'); await page.click('text=Revisar'); await wait(200);
  check((await page.locator('.notice.error').innerText()).includes('no cambió'), 'importación inválida explica y conserva');
  s = await st(); check(s.xp === 90, 'XP intacto tras importación inválida');
  const beta = { schema: 2, xp: 100, days: ['2026-12-20', '2026-12-21'], lessons: { L01: { passed: true, best: 1, attempts: 1, last: '2026-12-20' }, L02: { passed: true, best: .9, attempts: 1, last: '2026-12-20' } }, items: { 'k:い': { box: 0, due: '2026-12-21', seen: 1, right: 0, wrong: 1, lapsed: true, last: '2026-12-21' } }, prefs: { romaji: 'demanda', furigana: true, rate: .85, goal: 20 }, activity: {}, session: null, updatedAt: '2026-12-21T10:00:00Z' };
  await page.evaluate((b) => { localStorage.clear(); localStorage.setItem('nioli.nihongo.v2', JSON.stringify(b)); }, beta);
  await page.goto(URL + '#/inicio'); await page.reload(); await wait(800);
  s = await st();
  check(s && s.schema === 3 && s.xp === 100 && s.lessons.L02.passed && s.items['k:い'].lapsed && s.prefs.romaji === 'demanda', 'progreso de Nioli β migrado a Mugi');
  check(await page.evaluate(() => !!localStorage.getItem('nioli.nihongo.v2')), 'la clave antigua se conserva');
  const alpha = { done: { 0: true, 1: true, 2: true }, xp: 60, days: ['2026-12-01'], missed: ['シ', 'つ'] };
  await page.evaluate((a) => { localStorage.clear(); localStorage.setItem('nioli.nihongo.alpha.v1', JSON.stringify(a)); }, alpha);
  await page.reload(); await wait(800);
  s = await st(); check(s && s.xp === 60 && Object.keys(s.lessons).length === 3 && s.items['k:シ'] && s.items['k:つ'], 'alfa migrada: done, xp, days y missed');

  // Exportar → importar
  const exported = await page.evaluate((k) => localStorage.getItem(k), KEY);
  await page.evaluate(() => localStorage.clear()); await page.reload(); await wait(700);
  await page.goto(URL + '#/ajustes'); await wait(300);
  await page.click('summary'); await page.fill('.paste textarea', exported); await page.click('text=Revisar'); await wait(200);
  await page.click('text=Reemplazar mi progreso'); await wait(300);
  s = await st(); check(s.xp === 60 && Object.keys(s.lessons).length === 3, 'exportar → importar traslada el progreso');

  check(errors.length === 0, 'sin errores de consola: ' + JSON.stringify(errors));
  await b.close();
  console.log(fails.length ? `\n${fails.length} comprobación(es) fallaron` : '\nTodo en orden');
  process.exit(fails.length ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(2); });
