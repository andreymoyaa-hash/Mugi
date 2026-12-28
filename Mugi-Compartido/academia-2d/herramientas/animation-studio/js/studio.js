/* Animation Studio · interfaz. Depende de analysis.js (MugiAnalysis) y rig.js (MugiRig). */
(function () {
  'use strict';
  const A = window.MugiAnalysis, R = window.MugiRig;
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const T = { A: { frames: [], report: null, name: '' }, B: { frames: [], report: null, name: '' } };
  let cur = 0, playing = false, last = 0, acc = 0, worldX = 0;

  /* ---------- carga ---------- */
  const natural = (a, b) => a.name.localeCompare(b.name, undefined, { numeric: true });
  function fileToImage(file) {
    return new Promise((res, rej) => { const url = URL.createObjectURL(file), im = new Image(); im.onload = () => res(im); im.onerror = rej; im.src = url; });
  }
  function toFrame(src, sx, sy, w, h, name, dur) {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const x = c.getContext('2d'); x.imageSmoothingEnabled = false; x.drawImage(src, sx, sy, w, h, 0, 0, w, h);
    return { canvas: c, img: x.getImageData(0, 0, w, h), name, dur };
  }
  async function loadFiles(track, files) {
    files = [...files];
    const json = files.find(f => f.name.endsWith('.json'));
    const imgs = files.filter(f => /\.(png|webp|gif)$/i.test(f.name)).sort(natural);
    let meta = null;
    if (json) {
      try { meta = JSON.parse(await json.text()); }
      catch (e) { alert(`No pude leer ${json.name}: el JSON no es válido (${e.message}). Revisá el archivo o cargá solo las imágenes.`); return; }
    }
    const box = document.querySelector(`.track[data-track="${track}"]`);
    const sheetOpen = box.querySelector('details') && box.querySelector('details').open;
    let frames = [];
    if (imgs.length === 1 && (meta || sheetOpen)) {
      const im = await fileToImage(imgs[0]);
      const cols = meta ? meta.columns : +box.querySelector('[data-sheet=cols]').value;
      const rows = meta ? meta.rows : +box.querySelector('[data-sheet=rows]').value;
      const count = meta ? meta.frameCount : +box.querySelector('[data-sheet=count]').value;
      const fw = meta ? meta.frameWidth : Math.floor(im.width / cols), fh = meta ? meta.frameHeight : Math.floor(im.height / rows);
      const sp = meta ? (meta.spacing || 0) : 0, mg = meta ? (meta.margin || 0) : 0;
      for (let i = 0; i < count; i++) {
        const cx = i % cols, cy = Math.floor(i / cols);
        frames.push(toFrame(im, mg + cx * (fw + sp), mg + cy * (fh + sp), fw, fh, `${imgs[0].name}#${i + 1}`, meta && meta.frameDurationsMs ? meta.frameDurationsMs[i] : null));
      }
    } else {
      for (const f of imgs) { const im = await fileToImage(f); frames.push(toFrame(im, 0, 0, im.width, im.height, f.name, null)); }
      const w = frames[0] && frames[0].img.width, h = frames[0] && frames[0].img.height;
      if (frames.some(f => f.img.width !== w || f.img.height !== h)) alert('Atención: los fotogramas no tienen el mismo tamaño de lienzo. El análisis supone un lienzo y un origen comunes.');
    }
    setTrack(track, frames, imgs.map(f => f.name).join(', '));
  }
  function setTrack(track, frames, name) {
    T[track].frames = frames; T[track].report = null; T[track].name = name; cur = 0; worldX = 0;
    const f = frames[0];
    $(`[data-info="${track}"]`).textContent = frames.length ? `${frames.length} fotogramas · ${f.img.width}×${f.img.height} px · ${name.slice(0, 120)}` : 'Sin fotogramas.';
    resize(); render();
  }
  function demoFrames(preset, defect) {
    const p = R.PRESETS[preset], size = 160, defects = {};
    if (defect) defects[defect] = true;
    return R.walkFrames(p, 12, defects).map((fr, i) => {
      const c = document.createElement('canvas'); c.width = size; c.height = size;
      const x = c.getContext('2d'); R.draw(x, p, fr.pose, size * 0.5, size - 12);
      return { canvas: c, img: x.getImageData(0, 0, size, size), name: `${preset}-${i + 1}`, dur: null };
    });
  }

  $$('[data-load]').forEach(inp => inp.addEventListener('change', e => loadFiles(inp.dataset.load, e.target.files).catch(err => alert('No pude cargar los archivos: ' + err.message))));
  $$('.drop').forEach(d => {
    const tr = d.querySelector('input').dataset.load;
    d.addEventListener('dragover', e => { e.preventDefault(); d.classList.add('over'); });
    d.addEventListener('dragleave', () => d.classList.remove('over'));
    d.addEventListener('drop', e => { e.preventDefault(); d.classList.remove('over'); loadFiles(tr, e.dataTransfer.files).catch(err => alert('No pude cargar los archivos: ' + err.message)); });
  });
  $$('[data-demo]').forEach(b => b.addEventListener('click', () => setTrack(b.dataset.demo, demoFrames(b.dataset.preset, b.dataset.defect), `maqueta ${b.dataset.preset}${b.dataset.defect ? ' (' + b.dataset.defect + ')' : ''}`)));
  $$('[data-clear]').forEach(b => b.addEventListener('click', () => setTrack(b.dataset.clear, [], '')));

  /* ---------- dibujo ---------- */
  const zoom = () => +$('#zoom').value, facing = () => +$('#facing').value;
  function resize() {
    for (const k of ['A', 'B']) {
      const c = $('#stage' + k), f = T[k].frames[0];
      const w = f ? f.img.width : 200, h = f ? f.img.height : 200;
      c.width = w * zoom() * ($('#walk').checked ? 2 : 1); c.height = h * zoom();
      c.style.display = (k === 'B' && !T.B.frames.length) ? 'none' : '';
    }
  }
  function bg(ctx, w, h) {
    const m = $('#bg').value;
    if (m === 'check') { const s = 8; for (let y = 0; y < h; y += s) for (let x = 0; x < w; x += s) { ctx.fillStyle = ((x + y) / s) % 2 ? '#2b2838' : '#3a3650'; ctx.fillRect(x, y, s, s); } }
    else { ctx.fillStyle = { dark: '#111', light: '#eee', magenta: '#f0f' }[m]; ctx.fillRect(0, 0, w, h); }
  }
  function tinted(frame, color, alpha) {
    const c = document.createElement('canvas'); c.width = frame.img.width; c.height = frame.img.height;
    const x = c.getContext('2d'); x.drawImage(frame.canvas, 0, 0); x.globalCompositeOperation = 'source-in';
    x.fillStyle = color; x.globalAlpha = alpha; x.fillRect(0, 0, c.width, c.height); return c;
  }
  function alphaCanvas(frame) {
    const w = frame.img.width, h = frame.img.height, c = document.createElement('canvas'); c.width = w; c.height = h;
    const x = c.getContext('2d'), out = x.createImageData(w, h), d = frame.img.data;
    for (let i = 0; i < d.length; i += 4) { const a = d[i + 3]; if (a > 0 && a < 255) { out.data[i] = 255; out.data[i + 1] = 60; out.data[i + 2] = 200; out.data[i + 3] = 255; } else if (a === 255) { out.data[i] = out.data[i + 1] = out.data[i + 2] = 90; out.data[i + 3] = 255; } }
    x.putImageData(out, 0, 0); return c;
  }
  function drawTrack(k) {
    const tr = T[k], c = $('#stage' + k), ctx = c.getContext('2d'), z = zoom();
    ctx.imageSmoothingEnabled = false; bg(ctx, c.width, c.height);
    if (!tr.frames.length) return;
    const n = tr.frames.length, i = cur % n, f = tr.frames[i];
    const walk = $('#walk').checked, w = f.img.width;
    const ox = walk ? Math.round(w * z * 0.5) : 0; // el sprite queda centrado y el suelo se desplaza
    ctx.save(); ctx.translate(ox, 0); ctx.scale(z, z);
    if (walk) { // suelo con marcas que se desplazan: así se ve si el pie patina
      ctx.fillStyle = '#ffffff22'; const base = (tr.report ? tr.report.groundContact.baseline : f.img.height - 12) + 1;
      for (let gx = -w; gx < w * 2; gx += 16) { const x = gx - (((worldX % 16) + 16) % 16); ctx.fillRect(Math.round(x) - ox / z, base, 8, 2); }
    }
    if ($('#onion').checked) {
      const nn = Math.min(+$('#onionN').value || 0, n - 1); // nunca más capas que fotogramas
      const wrap = k => ((k % n) + n) % n;
      for (let d = nn; d >= 1; d--) { ctx.globalAlpha = 0.35 / d; ctx.drawImage(tinted(tr.frames[wrap(i - d)], '#ff6b6b', 1), 0, 0); ctx.drawImage(tinted(tr.frames[wrap(i + d)], '#4dd2ff', 1), 0, 0); }
      ctx.globalAlpha = 1;
    }
    const img = $('#alphaView').checked ? alphaCanvas(f) : $('#silhouette').checked ? tinted(f, '#f2f0f8', 1) : f.canvas;
    ctx.drawImage(img, 0, 0);
    if ($('#overlay').checked && k === 'A' && T.B.frames.length) {
      ctx.globalAlpha = 0.5; ctx.drawImage(tinted(T.B.frames[cur % T.B.frames.length], '#4dd2ff', 1), 0, 0); ctx.globalAlpha = 1;
    }
    if ($('#guides').checked) drawGuides(ctx, f, z);
    ctx.restore();
  }
  function drawGuides(ctx, f, z) {
    const m = A.frameMetrics(f.img), bb = m.bbox; if (!bb) return;
    ctx.lineWidth = 1 / z;
    ctx.strokeStyle = '#ffd27a'; ctx.strokeRect(bb.left, bb.top, bb.width, bb.height);
    ctx.strokeStyle = '#6fd3a0'; ctx.beginPath(); ctx.moveTo(0, bb.bottom + 1); ctx.lineTo(f.img.width, bb.bottom + 1); ctx.stroke();
    ctx.strokeStyle = '#b79fdc'; const hy = bb.top + bb.height * A.DEF.headBand; ctx.setLineDash([3 / z, 3 / z]);
    ctx.beginPath(); ctx.moveTo(bb.left, hy); ctx.lineTo(bb.right, hy); ctx.stroke(); ctx.setLineDash([]);
    m.feet.forEach(ft => { ctx.fillStyle = ft.contact ? '#6fd3a0cc' : '#ff8b7bcc'; ctx.fillRect(ft.xMin, ft.low + 2, ft.width, 2); });
    if (m.torso) { ctx.fillStyle = '#4dd2ff'; ctx.fillRect(m.torso.x - 1, m.torso.y - 1, 2, 2); }
  }
  function drawStrip() {
    const c = $('#strip'), tr = T.A.frames.length ? T.A : T.B; c.width = c.clientWidth || 900;
    const ctx = c.getContext('2d'); ctx.fillStyle = '#0f0e14'; ctx.fillRect(0, 0, c.width, c.height);
    if (!tr.frames.length) return;
    const n = tr.frames.length, cw = c.width / n, s = Math.min(cw - 4, c.height - 16);
    tr.frames.forEach((f, i) => {
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(f.canvas, i * cw + (cw - s) / 2, 2, s, s * f.img.height / f.img.width);
      ctx.fillStyle = i === cur % n ? '#b79fdc' : '#a49fb8'; ctx.font = '11px system-ui'; ctx.fillText(String(i + 1).padStart(2, '0'), i * cw + 3, c.height - 3);
      if (i === cur % n) { ctx.strokeStyle = '#b79fdc'; ctx.strokeRect(i * cw + 1, 1, cw - 2, c.height - 2); }
      const rep = tr.report; if (rep && rep.loopSeam.jumps.some(j => j.from === i)) { ctx.fillStyle = '#ff8b7b'; ctx.fillRect((i + 1) * cw - 2, 0, 3, c.height); }
    });
  }
  $('#strip').addEventListener('click', e => { const tr = T.A.frames.length ? T.A : T.B; if (!tr.frames.length) return; cur = Math.floor(e.offsetX / ($('#strip').clientWidth / tr.frames.length)); render(); });
  function render() {
    drawTrack('A'); drawTrack('B'); drawStrip();
    const n = Math.max(T.A.frames.length, T.B.frames.length);
    $('#frameLabel').textContent = n ? `Fotograma ${(cur % n) + 1} de ${n}` : '—';
  }

  /* ---------- reproducción ---------- */
  function frameDur(tr, i) { const f = tr.frames[i]; return (f && f.dur) || 1000 / +$('#fps').value; }
  function tick(t) {
    if (!playing) return;
    const dt = Math.min(0.25, (t - last) / 1000) * +$('#speed').value; last = t; acc += dt * 1000;
    const tr = T.A.frames.length ? T.A : T.B;
    if ($('#walk').checked) worldX += dt * +$('#walkSpeed').value * facing();
    let d = frameDur(tr, cur % Math.max(1, tr.frames.length));
    while (acc >= d) { acc -= d; cur++; d = frameDur(tr, cur % Math.max(1, tr.frames.length)); }
    render(); requestAnimationFrame(tick);
  }
  $('#play').addEventListener('click', () => { playing = !playing; $('#play').textContent = playing ? '❚❚ Pausa' : '▶ Reproducir'; if (playing) { last = performance.now(); requestAnimationFrame(tick); } });
  $('#prev').addEventListener('click', () => { cur = Math.max(0, cur - 1); render(); });
  $('#next').addEventListener('click', () => { cur++; render(); });
  document.addEventListener('keydown', e => { if (e.target.tagName === 'INPUT') return; if (e.key === 'ArrowRight') { cur++; render(); } if (e.key === 'ArrowLeft') { cur = Math.max(0, cur - 1); render(); } if (e.key === ' ') { e.preventDefault(); $('#play').click(); } });
  ['#zoom', '#walk'].forEach(s => $(s).addEventListener('change', () => { resize(); render(); }));
  ['#bg', '#onion', '#onionN', '#overlay', '#silhouette', '#guides', '#alphaView', '#facing'].forEach(s => $(s).addEventListener('change', render));

  /* ---------- análisis ---------- */
  const LABELS = { alternation: 'Alternancia de patas', headScale: 'Tamaño de la cabeza', loopSeam: 'Enlace último → primero', groundContact: 'Contacto con el suelo', footSlide: 'Pie de apoyo (patinaje)', bob: 'Rebote del cuerpo' };
  function details(rep, k) {
    const r = rep[k];
    if (k === 'alternation') return (r.steps || []).map(s => `contacto en ${s.frame + 1}: pata ${s.leg}`).join(' · ') + (r.repeats && r.repeats.length ? ` · repite en ${r.repeats.map(p => p.map(v => v + 1).join('→')).join(', ')}` : '');
    if (k === 'headScale') return `desviación máx. ${(r.maxDev * 100).toFixed(1)} % (fotograma ${r.worst + 1})`;
    if (k === 'loopSeam') return `enlace ${r.ratio.toFixed(2)} × la mediana${r.jumps.length ? ' · saltos: ' + r.jumps.map(j => `${j.from + 1}→${j.to + 1}`).join(', ') : ''}`;
    if (k === 'groundContact') return `desfases: ${r.offsets.map((v, i) => v ? `${i + 1}:${v}px` : '').filter(Boolean).join(' ') || 'ninguno'}`;
    if (k === 'footSlide') return r.perFrame ? `${r.perFrame.toFixed(1)} px/fotograma → mover el personaje a ${r.worldSpeed.toFixed(0)} px/s a ${+$('#fps').value} fps (variación ${(r.cv * 100).toFixed(0)} %)` : '';
    if (k === 'bob') return `amplitud ${r.amplitude.toFixed(1)} px`;
    return '';
  }
  function analyze(k) {
    const tr = T[k]; if (!tr.frames.length) return;
    tr.report = A.analyzeCycle(tr.frames.map(f => f.img), { fps: +$('#fps').value, facing: facing() });
    const rep = tr.report;
    if (rep.error) { $('#summary').innerHTML = `<h3>Pista ${k}</h3><p class="bad">${rep.error}</p>`; render(); return; }
    $('#summary').innerHTML = `<h3>Pista ${k} · ${rep.frames} fotogramas</h3><table>${rep.summary.map(s => `<tr><td class="${s.ok === null ? 'muted' : s.ok ? 'ok' : 'bad'}">${s.ok === null ? '–' : s.ok ? '✓' : '✗'}</td><td>${LABELS[s.check]}</td><td>${s.verdict}<br><span class="hint">${details(rep, s.check)}</span></td></tr>`).join('')}</table>`;
    if (rep.footSlide.worldSpeed) $('#walkSpeed').value = Math.round(rep.footSlide.worldSpeed);
    chart(rep); render();
  }
  function chart(rep) {
    const c = $('#chart'), ctx = c.getContext('2d'), W = c.width, H = c.height, n = rep.frames;
    ctx.fillStyle = '#15131c'; ctx.fillRect(0, 0, W, H);
    const series = [
      { name: 'ancho de cabeza', v: rep.headScale.values, col: '#b79fdc' },
      { name: 'altura del torso', v: rep.bob.values.map(v => -v), col: '#4dd2ff' },
      { name: 'diferencia entre fotogramas', v: rep.loopSeam.diffs, col: '#ffd27a' }
    ];
    series.forEach((s, si) => {
      const mn = Math.min(...s.v), mx = Math.max(...s.v), rg = mx - mn || 1;
      ctx.strokeStyle = s.col; ctx.lineWidth = 2; ctx.beginPath();
      s.v.forEach((v, i) => { const x = 30 + i * (W - 50) / Math.max(1, n - 1), y = H - 24 - (v - mn) / rg * (H - 60); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); ctx.stroke();
      ctx.fillStyle = s.col; ctx.font = '12px system-ui'; ctx.fillText(s.name, 30 + si * 190, 14);
    });
    ctx.fillStyle = '#a49fb8'; for (let i = 0; i < n; i++) ctx.fillText(String(i + 1), 26 + i * (W - 50) / Math.max(1, n - 1), H - 6);
  }
  $('#analyze').addEventListener('click', () => analyze('A'));
  $('#analyzeB').addEventListener('click', () => analyze('B'));
  function download(name, text, type) { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type })); a.download = name; a.click(); }
  $('#exportJson').addEventListener('click', () => {
    const out = {}; for (const k of ['A', 'B']) if (T[k].report) out[k] = Object.assign({ source: T[k].name }, T[k].report);
    download('informe-animacion.json', JSON.stringify(out, null, 1), 'application/json');
  });
  $('#exportMd').addEventListener('click', () => {
    let md = `# Informe de animación\n\nGenerado con Animation Studio el ${new Date().toISOString()}.\n`;
    for (const k of ['A', 'B']) { const r = T[k].report; if (!r) continue; md += `\n## Pista ${k}: ${T[k].name}\n\n${r.frames} fotogramas, ${r.width}×${r.height} px.\n\n| Comprobación | Resultado | Detalle |\n| --- | --- | --- |\n`; r.summary.forEach(s => { md += `| ${LABELS[s.check]} | ${s.ok === null ? '–' : s.ok ? '✓' : '✗'} ${s.verdict} | ${details(r, s.check)} |\n`; }); }
    md += '\nLas mediciones no reemplazan la revisión visual a velocidad real y a 0,25×.\n';
    download('informe-animacion.md', md, 'text/markdown');
  });

  /* ---------- zancada ---------- */
  function speeds() {
    const L = +$('#stride').value, N = +$('#cycleN').value, f = +$('#cycleF').value;
    const v = 2 * L * f / N;
    $('#speedOut').innerHTML = `Ciclo de ${(N / f).toFixed(2)} s · velocidad en el mundo <b>${v.toFixed(1)} px/s</b> · el pie de apoyo retrocede ${(2 * L / N).toFixed(2)} px por fotograma.`;
    const ct = A.companionTiming({ stride: L, frames: N, fps: f }, { stride: +$('#strideB').value, frames: +$('#cycleNB').value, fps: f });
    $('#companionOut').innerHTML = `Para caminar juntos a ${ct.speed.toFixed(1)} px/s: B reproduce su ciclo a <b>${ct.fpsForB.toFixed(2)} fps</b>, o con ${f} fps necesita <b>${ct.framesForBAtSameFps.toFixed(1)}</b> fotogramas por ciclo. Cadencia: A ${ct.cadenceA.toFixed(2)} pasos/s, B ${ct.cadenceB.toFixed(2)} pasos/s.`;
  }
  ['#stride', '#cycleN', '#cycleF', '#strideB', '#cycleNB'].forEach(s => $(s).addEventListener('input', speeds));

  /* ---------- paleta y costuras ---------- */
  $('#paletteBtn').addEventListener('click', () => {
    const fa = T.A.frames[cur % (T.A.frames.length || 1)], fb = T.B.frames[cur % (T.B.frames.length || 1)];
    if (!fa) return;
    const pa = A.palette(fa.img, 48), pb = fb ? A.palette(fb.img, 48) : null;
    const sw = p => `<div class="swatches">${p.top.map(c => `<span title="${c.hex} · ${c.n} px" style="background:${c.hex}"></span>`).join('')}</div>`;
    const st = A.semiTransparent(fa.img);
    let html = `<p>A: ${pa.unique} colores únicos · ${(st.ratio * 100).toFixed(1)} % de píxeles semitransparentes</p>${sw(pa)}`;
    if (pb) { const sa = new Set(pa.top.map(c => c.hex)), sb = new Set(pb.top.map(c => c.hex)); const onlyB = pb.top.filter(c => !sa.has(c.hex)); html += `<p>B: ${pb.unique} colores únicos · ${onlyB.length} de sus 48 colores principales no están en A</p>${sw(pb)}`; }
    $('#paletteOut').innerHTML = html;
  });
  $('#seamBtn').addEventListener('click', () => {
    const fa = T.A.frames[cur % (T.A.frames.length || 1)]; if (!fa) return;
    const s = A.tileSeams(fa.img), c = $('#tileCanvas'), w = fa.img.width, h = fa.img.height, z = Math.max(1, Math.floor(300 / w));
    c.width = w * 3 * z; c.height = h * 3 * z; c.style.display = ''; const x = c.getContext('2d'); x.imageSmoothingEnabled = false;
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) x.drawImage(fa.canvas, i * w * z, j * h * z, w * z, h * z);
    $('#paletteOut').innerHTML = `<p class="${s.ok === null ? 'muted' : s.ok ? 'ok' : 'bad'}">Costura izquierda-derecha: ${s.leftRight.toFixed(1)} · arriba-abajo: ${s.topBottom.toFixed(1)} (diferencia media de color; menos de 12 suele no notarse).</p>`;
  });

  async function restoreProject() {
    const button = $('#real'), status = $('#realStatus');
    button.disabled = true;
    status.textContent = 'Cargando...';
    const previous = [T.A.frames,T.B.frames];
    try {
      const tracks = window.MugiProjectSprites;
      if (!tracks || tracks.length !== 2) throw Error('Ejecuta actualizar.cjs');
      const cycles = await Promise.all(tracks.map(async t => {
        const im = new Image();
        im.src = t.src;
        await im.decode();
        if (im.width !== 1536 || im.height !== 1152) throw Error(t.name);
        return Array.from({length:12}, (_,i) => toFrame(im, i%4*384, Math.floor(i/4)*384,384,384,t.name+' #'+(i+1),null));
      }));
      if (previous[0] !== T.A.frames || previous[1] !== T.B.frames) return;
      $('#zoom').value = '1';
      $('#fps').value = $('#cycleF').value = '12.5';
      acc = 0;
      cycles.forEach((frames,i)=>setTrack('AB'[i],frames,tracks[i].name));
      speeds();
      if (!playing) $('#play').click();
      status.textContent = '';
    } catch(e) { status.textContent = 'Error al cargar caminatas. '+e.message; }
    finally { button.disabled = false; if(status.textContent==='Cargando...') status.textContent=''; }
  }
  $('#real').addEventListener('click',restoreProject);
  speeds(); resize(); render();
  restoreProject();
})();
