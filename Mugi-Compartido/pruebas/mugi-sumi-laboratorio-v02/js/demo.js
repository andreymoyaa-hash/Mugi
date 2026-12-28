/* Laboratorio v02 · Mugi y Sumi caminan juntos.
 * Usa MugiRig (maquetas) y MugiAnalysis (analizador) de academia-2d/herramientas/animation-studio/js.
 */
(function () {
  'use strict';
  const A = window.MugiAnalysis, R = window.MugiRig, $ = s => document.querySelector(s);
  const N = 12;

  // Maqueta renderizada a 1× en un lienzo pequeño y ampliada con vecino más cercano (aspecto pixel art).
  function preset(name, H) { return Object.assign({}, R.PRESETS[name], { H }); }
  function renderPose(p, pose, size) {
    const c = document.createElement('canvas'); c.width = size; c.height = size;
    R.draw(c.getContext('2d'), p, pose, Math.round(size / 2), size - 6); return c;
  }
  function cycleCanvases(p, defects, size) {
    return R.walkFrames(p, N, defects).map(fr => renderPose(p, fr.pose, size));
  }
  const imgData = c => c.getContext('2d').getImageData(0, 0, c.width, c.height);

  /* ---------- 1. antes y después ---------- */
  const SUMI_DEFECTS = { sameLegTwice: true, headDrift: 0.05, heightAdjust: { 8: 3, 9: 3 }, duplicateSeam: false };
  const pS = preset('sumi', 112);
  const before = cycleCanvases(pS, SUMI_DEFECTS, 140), after = cycleCanvases(pS, {}, 140);
  const LBL = { alternation: 'Alternancia de patas', headScale: 'Tamaño de la cabeza', loopSeam: 'Enlace 12 → 01', groundContact: 'Contacto con el suelo', footSlide: 'Pie de apoyo', bob: 'Rebote' };
  function checks(frames, el) {
    const rep = A.analyzeCycle(frames.map(imgData), { fps: 12 });
    el.innerHTML = rep.summary.map(s => `<li class="${s.ok === null ? 'muted' : s.ok ? 'ok' : 'bad'}">${s.ok === null ? '–' : s.ok ? '✓' : '✗'} ${LBL[s.check]}: <span style="color:var(--text)">${s.verdict}</span></li>`).join('');
    return rep;
  }
  const repBefore = checks(before, $('#beforeChecks')), repAfter = checks(after, $('#afterChecks'));
  let t1 = 0, run1 = true;
  function lane(cv, frames, i, rep, label) {
    const ctx = cv.getContext('2d'); ctx.imageSmoothingEnabled = false;
    ctx.fillStyle = '#e9e4d6'; ctx.fillRect(0, 0, cv.width, cv.height);
    ctx.fillStyle = '#cfc6b0'; ctx.fillRect(0, 270, cv.width, 30);
    const f = frames[i]; ctx.drawImage(f, Math.round(cv.width / 2 - f.width), 270 - (f.height - 6) * 2, f.width * 2, f.height * 2);
    if ($('#dbg1').checked) {
      const m = A.frameMetrics(imgData(f));
      ctx.strokeStyle = '#c0392b'; ctx.beginPath(); ctx.moveTo(0, 270.5); ctx.lineTo(cv.width, 270.5); ctx.stroke();
      m.feet.forEach(ft => { ctx.fillStyle = ft.contact ? '#1e8f5a' : '#c0392b'; ctx.fillRect(Math.round(cv.width / 2 - f.width) + ft.xMin * 2, 274, ft.width * 2, 4); });
    }
    ctx.fillStyle = '#2b2730'; ctx.font = '14px system-ui'; ctx.fillText(`${label} · fotograma ${String(i + 1).padStart(2, '0')}`, 10, 20);
  }
  $('#p1').onclick = () => { run1 = !run1; $('#p1').textContent = run1 ? '❚❚ Pausa' : '▶ Seguir'; };

  /* ---------- 2. caminando juntos ---------- */
  const bg = new Image(); bg.src = 'assets/fondo-asagao-a-2x.webp';
  const GROUND = 440, ZOOM = 2;
  const chars = [
    { name: 'Sumi', p: preset('sumi', 67), lag: 0.0, x: 0 },
    { name: 'Mugi', p: preset('mugi', 72), lag: 0.0, x: 150 }
  ];
  // Distancia que recorre el cuerpo en un ciclo sin patinar: el pie apoyado retrocede «stride·H»
  // durante la fracción de apoyo, así que un ciclo completo avanza stride·H / stance.
  chars.forEach(c => { c.cycleDist = c.p.stride * c.p.H / c.p.stance * ZOOM; c.phase = c.name === 'Sumi' ? 0.25 : 0; c.frame = 0; c.acc = 0; c.prints = []; c.slip = 0; });
  const W = { x: 0, cam: 0, run: true };
  $('#p2').onclick = () => { W.run = !W.run; $('#p2').textContent = W.run ? '❚❚ Pausa' : '▶ Seguir'; };
  function timingText(v) {
    const [s, m] = chars;
    const fs = v * N / s.cycleDist, fm = v * N / m.cycleDist;
    return `A ${v} px/s en pantalla: Mugi necesita ${fm.toFixed(1)} fps (${(v / m.cycleDist * 2).toFixed(2)} pasos/s) y Sumi ${fs.toFixed(1)} fps (${(v / s.cycleDist * 2).toFixed(2)} pasos/s). ` +
      `Un ciclo de Mugi avanza ${m.cycleDist.toFixed(0)} px; uno de Sumi, ${s.cycleDist.toFixed(0)} px. Desvío máximo del pie apoyado respecto de su huella: Sumi ${s.slip.toFixed(1)} px · Mugi ${m.slip.toFixed(1)} px (0 = no patina).`;
  }
  function stepWorld(dt) {
    const v = +$('#v').value, mode = $('#mode').value;
    if (mode !== W.mode || v !== W.v) { W.mode = mode; W.v = v; chars.forEach(c => { c.slip = 0; c.k0 = c.k1 = null; c.prints = []; }); }
    const fMugi = v * N / chars[1].cycleDist;
    chars.forEach(c => {
      const fpsC = mode === 'sameCadence' ? fMugi : v * N / c.cycleDist;
      if (mode === 'distance') { c.x += v * dt; c.phase += v * dt / c.cycleDist; }
      else if (mode === 'frameStep') { c.acc += dt * fpsC; while (c.acc >= 1) { c.acc -= 1; c.frame++; c.x += c.cycleDist / N; } c.phase = c.frame / N; }
      else { c.x += v * dt; c.acc += dt * fpsC; while (c.acc >= 1) { c.acc -= 1; c.frame++; } c.phase = c.frame / N; }
    });
  }
  function footWorld(c, pose) { return pose.legs.map(l => ({ x: c.x + l.foot.x * ZOOM, stance: l.stance })); }
  function drawWorld(dt) {
    const cv = $('#world'), ctx = cv.getContext('2d'); ctx.imageSmoothingEnabled = false;
    const sx = cv.width / 1280; // el lienzo muestra el fondo 2× entero, escalado al ancho visible
    ctx.save(); ctx.scale(sx, sx);
    const mid = (chars[0].x + chars[1].x) / 2; W.cam = Math.round(mid - 560);
    if (bg.complete && bg.naturalWidth) { const off = ((W.cam % 1280) + 1280) % 1280; ctx.drawImage(bg, -off, 0); ctx.drawImage(bg, 1280 - off, 0); }
    else { ctx.fillStyle = '#334'; ctx.fillRect(0, 0, 1280, 540); }
    const mode = $('#mode').value;
    chars.forEach(c => {
      const ph = mode === 'distance' ? c.phase : Math.floor(c.phase * N + 1e-6) / N;
      const pose = R.pose(c.p, ((ph % 1) + 1) % 1, {});
      const img = renderPose(c.p, pose, 110);
      const px = Math.round(c.x - W.cam) - 55 * ZOOM, py = GROUND - (110 - 6) * ZOOM;
      ctx.drawImage(img, px, py, 110 * ZOOM, 110 * ZOOM);
      // huellas: posición del pie al empezar el apoyo; si el pie se aleja de su huella, patina
      const fw = footWorld({ x: Math.round(c.x / ZOOM) * ZOOM }, pose);
      let slip = 0;
      fw.forEach((f, k) => {
        const key = 'k' + k;
        if (f.stance) { if (c[key] == null) { c[key] = f.x; c.prints.push(f.x); if (c.prints.length > 12) c.prints.shift(); } slip = Math.max(slip, Math.abs(f.x - c[key])); }
        else c[key] = null;
      });
      c.slipNow = slip; c.slip = Math.max(slip, c.slip || 0); // desvío máximo del pie apoyado desde el último cambio de modo o velocidad, en px
      if ($('#dbg2').checked) {
        ctx.fillStyle = c.name === 'Sumi' ? '#4f8a6acc' : '#b79fdccc';
        c.prints.forEach(x => ctx.fillRect(Math.round(x - W.cam) - 6, GROUND + 4, 12, 4));
        fw.forEach(f => { if (f.stance) { ctx.fillStyle = '#ffffffdd'; ctx.fillRect(Math.round(f.x - W.cam) - 2, GROUND + 9, 4, 4); } });
      }
    });
    ctx.restore();
    ctx.fillStyle = '#ffffffcc'; ctx.font = '13px system-ui'; ctx.fillText('Maquetas de blocking (no es arte final)', 10, cv.height - 10);
    $('#timing').textContent = timingText(+$('#v').value);
    $('#vOut').textContent = $('#v').value + ' px/s';
  }

  /* ---------- 3. fotogramas reales ---------- */
  const real = { mugi: [], sumi: [], order: null, repM: null, repS: null, fixes: null, tM: 0, tS: 0 };
  const natural = (a, b) => a.name.localeCompare(b.name, undefined, { numeric: true });
  async function load(files) {
    const out = [];
    for (const f of [...files].sort(natural)) {
      const im = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = URL.createObjectURL(f); });
      const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; c.getContext('2d').drawImage(im, 0, 0);
      out.push({ name: f.name, canvas: c });
    }
    return out;
  }
  function analyzeReal() {
    const opt = { fps: +$('#fps3').value, facing: +$('#facing').value };
    const seqS = real.order ? real.order.map(i => real.sumi[i]).filter(Boolean) : real.sumi;
    real.repM = real.mugi.length ? A.analyzeCycle(real.mugi.map(f => imgData(f.canvas)), opt) : null;
    real.repS = seqS.length ? A.analyzeCycle(seqS.map(f => imgData(f.canvas)), opt) : null;
    real.fixes = real.repS && !real.repS.error ? A.proposeFixes(real.repS) : null;
    const row = (rep, label) => !rep ? '' : rep.error ? `<h3>${label}</h3><p class="bad">${rep.error}</p>` : `<h3>${label}</h3><table>${rep.summary.map(s => `<tr><td class="${s.ok === null ? 'muted' : s.ok ? 'ok' : 'bad'}">${s.ok === null ? '–' : s.ok ? '✓' : '✗'}</td><td>${LBL[s.check]}</td><td>${s.verdict}</td></tr>`).join('')}</table>`;
    let html = row(real.repM, `Mugi (${real.mugi.length} fotogramas)`) + row(real.repS, `Sumi (${seqS.length} fotogramas)`);
    if (real.repM && real.repS && !real.repM.error && !real.repS.error && real.repM.footSlide.perFrame && real.repS.footSlide.perFrame) {
      const vM = real.repM.footSlide.perFrame * opt.fps, fpsS = vM / real.repS.footSlide.perFrame;
      html += `<p>Para caminar juntos a la velocidad de Mugi (${vM.toFixed(0)} px/s): Sumi a <b>${fpsS.toFixed(1)} fps</b>.</p>`;
    }
    if (real.fixes) {
      const moved = real.fixes.filter(f => f.dy || f.scale !== 1);
      html += `<p>Correcciones sin redibujar: ${moved.length ? moved.map(f => `${String(f.i + 1).padStart(2, '0')}: ${f.dy ? `y ${f.dy > 0 ? '+' : ''}${f.dy}px` : ''}${f.scale !== 1 ? ` escala ×${f.scale}` : ''}`).join(' · ') : 'ninguna hace falta'}.</p>`;
      const redraw = real.fixes.filter(f => f.needsRedraw).map(f => f.i + 1);
      if (redraw.length) html += `<p class="bad">Necesitan redibujo (la cabeza varía más del 6 %): ${redraw.join(', ')}.</p>`;
      if (!real.repS.alternation.ok) html += `<p class="bad">La alternancia no se arregla moviendo fotogramas: hace falta redibujar las poses de la segunda mitad con la otra pierna adelante (ver la guía de dibujo).</p>`;
    }
    $('#realReport').innerHTML = html;
  }
  $('#inMugi').onchange = async e => { real.mugi = await load(e.target.files); analyzeReal(); };
  $('#inSumi').onchange = async e => { real.sumi = await load(e.target.files); analyzeReal(); };
  $('#applyOrder').onclick = () => { const v = $('#order').value.trim(); real.order = v ? v.split(/[\s,]+/).map(s => parseInt(s, 10) - 1) : null; analyzeReal(); };
  ['#facing', '#fps3'].forEach(s => $(s).onchange = analyzeReal);
  function drawReal(dt) {
    const cv = $('#real'), ctx = cv.getContext('2d'); ctx.imageSmoothingEnabled = false;
    ctx.fillStyle = '#e9e4d6'; ctx.fillRect(0, 0, cv.width, cv.height); ctx.fillStyle = '#cfc6b0'; ctx.fillRect(0, 270, cv.width, 30);
    const seqS = real.order ? real.order.map(i => real.sumi[i]).filter(Boolean) : real.sumi;
    const fps = +$('#fps3').value;
    let fpsS = fps;
    if (real.repM && real.repS && !real.repM.error && !real.repS.error && real.repM.footSlide.perFrame && real.repS.footSlide.perFrame) fpsS = real.repM.footSlide.perFrame * fps / real.repS.footSlide.perFrame;
    real.tM += dt * fps; real.tS += dt * fpsS;
    const put = (seq, t, x, rep, fix) => {
      if (!seq.length) return; const i = Math.floor(t) % seq.length, f = seq[i].canvas;
      const s = Math.min(1, 250 / f.height);
      const fx = fix && $('#fixes').checked ? real.fixes[i] : { dy: 0, scale: 1 };
      const base = rep ? rep.groundContact.baseline : f.height;
      const sc = s * fx.scale;
      ctx.drawImage(f, Math.round(x - f.width * sc / 2), Math.round(270 - (base + fx.dy) * sc + (fx.scale !== 1 ? 0 : 0)), Math.round(f.width * sc), Math.round(f.height * sc));
    };
    put(real.mugi, real.tM, cv.width * 0.68, real.repM, false);
    put(seqS, real.tS, cv.width * 0.30, real.repS, true);
    if (!real.mugi.length && !seqS.length) { ctx.fillStyle = '#6b6478'; ctx.font = '14px system-ui'; ctx.fillText('Cargá los PNG para ver a Mugi (derecha) y a Sumi (izquierda).', 20, 150); }
  }

  /* ---------- bucle ---------- */
  let last = performance.now();
  function frame(t) {
    const dt = Math.min(0.1, (t - last) / 1000); last = t;
    if (run1) t1 += dt * 12 * +$('#sp1').value;
    const i = Math.floor(t1) % N;
    lane($('#before'), before, i, repBefore, 'Antes'); lane($('#after'), after, i, repAfter, 'Después');
    $('#f1').textContent = `Fotograma ${i + 1} de ${N}`;
    if (W.run) stepWorld(dt);
    drawWorld(W.run ? dt : 0);
    drawReal(dt);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  window.__lab = { chars, stepWorld, drawWorld, repBefore, repAfter };
})();
