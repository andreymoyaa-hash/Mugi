// Caricatura completa en navegador sobre la exportación estática (out/): se ve, se pausa, se responde y da XP una vez.
// Uso: npx serve out -l 8766 y luego: node tests/e2e/episodio.cjs
const { chromium } = require(process.env.PW_PATH || 'playwright');
const URL = process.env.URL || 'http://127.0.0.1:8766/';
const OUT = process.env.SHOTS || '/tmp/mugi-shots';
require('fs').mkdirSync(OUT, { recursive: true });
const KEY = 'mugi.japones.v1', RIGHT = ['A Tokio', 'Ese tren va a otra ciudad', 'Andén 3', 'Que es a la derecha', '東京'];
const fails = [];
const check = (cond, msg) => { console.log((cond ? 'ok   ' : 'FAIL ') + msg); if (!cond) fails.push(msg); };

async function run(b, name, opts) {
  const ctx = await b.newContext(opts), page = await ctx.newPage(), errors = [];
  page.on('pageerror', (e) => errors.push(e.message)); page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  const wait = (ms) => page.waitForTimeout(ms), at = () => page.evaluate(() => document.querySelector('audio').currentTime);
  const xp = () => page.evaluate((k) => JSON.parse(localStorage.getItem(k) || '{}').xp || 0, KEY);
  const hash = () => page.evaluate(() => { const c = document.querySelector('.ep-stage canvas'), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let h = 0; for (let i = 0; i < d.length; i += 997) h = (h * 31 + d[i]) | 0; return h; });
  await page.goto(URL + '#/repasar'); await wait(700);
  await page.locator('.ep-card').scrollIntoViewIfNeeded(); await page.screenshot({ path: `${OUT}/${name}-tarjeta.png` });
  await page.click('.ep-card'); await wait(900);
  const h0 = await hash(); await page.click('.ep-big'); await wait(1500);
  const t1 = await at(); check(t1 > 0.7, `${name}: el audio avanza (${t1.toFixed(2)} s)`); check((await hash()) !== h0, `${name}: el dibujo se mueve`);
  await page.click('[aria-label="Pausar"]'); const t2 = await at(); await wait(300); check(Math.abs((await at()) - t2) < 0.05, `${name}: pausar detiene la escena`);
  check(!(await page.locator('.ep-sub').count()), `${name}: empieza sin subtítulos`);
  await page.getByRole('button', { name: '+ Español' }).click(); await page.locator('input[type=range]').fill('20.6'); await wait(200);
  check((await page.locator('.ep-sub').innerText()).includes('andén'), `${name}: subtítulos en español`);
  await page.screenshot({ path: `${OUT}/${name}-ver.png` });
  await page.getByRole('button', { name: 'Lento' }).click(); check((await page.evaluate(() => document.querySelector('audio').playbackRate)) === 0.75, `${name}: velocidad lenta`);
  await page.getByRole('button', { name: 'Normal' }).click();
  for (const pass of [1, 2]) {
    const before = await xp();
    await page.getByRole('button', { name: /Responder preguntas|Repetir preguntas/ }).click();
    for (let i = 0; i < 5; i++) {
      await wait(250);
      check((await page.locator('.ep-stage.covered').count()) === 1 && !(await page.locator('.ep-sub').count()), `${name}: pregunta ${i + 1} tapada y sin subtítulos`);
      if (i === 1 && pass === 1) { await page.screenshot({ path: `${OUT}/${name}-oido.png` }); await page.waitForFunction(() => document.querySelector('audio').paused, null, { timeout: 9000 }); check((await at()) < 19.6, `${name}: se detiene al final del tramo`); }
      const opt = i === 4 ? page.locator('.opt').filter({ has: page.locator('rt', { hasText: 'とうきょう' }) }).filter({ has: page.locator('rt', { hasText: 'なんばんせん' }) }) : page.locator('.opt', { hasText: RIGHT[i] });
      if (i === 0 && pass === 1) await page.locator('.opt', { hasText: 'A Kioto' }).click(); else await opt.click();
      await wait(450);
      check((await page.locator('.ep-stage.covered').count()) === 0, `${name}: responder destapa la escena`);
      if (i === 3 && pass === 1) await page.screenshot({ path: `${OUT}/${name}-respuesta.png`, fullPage: true });
      await page.locator('.ep-fb .btn').click();
    }
    await wait(300);
    check((await xp()) - before === (pass === 1 ? 10 : 0), `${name}: XP de la vuelta ${pass}`);
  }
  check((await page.locator('.ep-next h2').innerText()).startsWith('5 de 5'), `${name}: resultado`);
  await page.locator('.ep-script button').nth(7).click(); await wait(700);
  check((await page.locator('.ep-script li.now').innerText()).includes('Sumi'), `${name}: el guion marca la frase que suena`);
  await page.screenshot({ path: `${OUT}/${name}-guion.png`, fullPage: true });
  check(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${name}: sin desborde horizontal`);
  await page.click('.back'); await wait(400); check((await page.locator('.ep-go').innerText()).includes('5 de 5'), `${name}: la tarjeta recuerda el resultado`);
  check(errors.length === 0, `${name}: sin errores de consola ` + JSON.stringify(errors));
  await ctx.close();
}
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || undefined, args: ['--autoplay-policy=no-user-gesture-required'] });
  await Promise.all([run(b, 'compu', { viewport: { width: 1366, height: 860 } }), run(b, 'celular', { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true })]);
  await b.close(); console.log(fails.length ? `\n${fails.length} fallaron` : '\nTodo en orden'); process.exit(fails.length ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(2); });
