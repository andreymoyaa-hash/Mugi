(function () {
  const M = window.MUGI;
  const S = 2; // píxeles de pantalla por píxel de fondo
  const PASO = 34; // avance por paso, en píxeles de fondo, para un personaje de 118 px
  const cv = document.getElementById('escenario'), ctx = cv.getContext('2d');
  const $ = id => document.getElementById(id);
  let tab = 'caminata', pausa = false, pasoManual = 0, ultimo = performance.now();
  const caminantes = [
    { sel: 'c-mugi', orden: 'c-orden-mugi', x: 0, dist: 0, tiempo: 0, offset: 0 },
    { sel: 'c-sumi', orden: 'c-orden-sumi', x: 0, dist: 0, tiempo: 0, offset: 96 }
  ];
  let cam = 0;

  const nombres = { alegria: 'alegría', sorpresa: 'sorpresa', concentracion: 'concentración', miedo: 'miedo', tristeza: 'tristeza', orgullo: 'orgullo', reposo: 'reposo' };

  function ordenDe(w, clip) {
    let o = M.leerOrden($(w.orden).value, clip.n);
    if ($('c-tono').checked && !o.some(e => e.t)) {
      const mitad = Math.floor(o.length / 2); o = o.map((e, i) => ({ k: e.k, t: i >= mitad }));
    }
    return o;
  }

  function info() {
    const partes = caminantes.map(w => { const id = $(w.sel).value; if (!id) return ''; const c = M.c[id];
      return (c.quien === 'mugi' ? 'Mugi: ' : 'Sumi: ') + (c.nota || 'ciclo completo según la hoja.'); }).filter(Boolean);
    $('c-info').textContent = partes.join('  ');
  }

  function cuadroDe(w, clip, orden, dt, velComun) {
    const fps = +$('c-fps').value;
    const pasosLoop = clip.pasos * (orden.length / clip.n);
    const loop = PASO * pasosLoop;
    const vel = velComun || loop * fps / orden.length; // px de fondo por segundo
    if (!pausa) { w.dist += vel * dt; w.tiempo += dt; }
    let fase;
    if ($('c-distancia').checked) fase = (w.dist / loop) % 1;
    else fase = ((w.tiempo * fps) / orden.length) % 1; // mismo conteo de cuadros pero el avance es fijo
    if (!$('c-distancia').checked && !pausa) { w.dist += (40 - vel) * dt; }
    let i = Math.floor(fase * orden.length + pasoManual) % orden.length;
    return { e: orden[i], fase, i };
  }

  function escenaCaminata(dt) {
    const modo = $('c-modo').value;
    const activos = caminantes.map(w => ({ w, clip: M.c[$(w.sel).value] })).filter(a => a.clip);
    if (modo === 'anden') {
      const lider = activos.length ? Math.max(...activos.map(a => a.w.dist)) : 0;
      cam = lider - 200;
    } else cam = 0;
    M.dibujarFondo(ctx, modo === 'anden' ? cam : 0, S);
    const dens = $('c-densidad').checked;
    let velComun = 0;
    if (activos.length) { const a = activos[0], o = ordenDe(a.w, a.clip); velComun = PASO * a.clip.pasos * (o.length / a.clip.n) * (+$('c-fps').value) / o.length; }
    // Sumi se dibuja primero (va un poco más atrás en profundidad), Mugi encima
    activos.slice().reverse().forEach(({ w, clip }) => {
      const n = activos.findIndex(a => a.w === w);
      const orden = ordenDe(w, clip);
      const r = cuadroDe(w, clip, orden, dt, velComun);
      const x = modo === 'anden' ? (w.dist - cam) + 60 + w.offset : 200 + n * 240;
      const yProf = modo === 'anden' && clip.quien === 'sumi' ? -6 : 0;
      const y = M.fondo.sueloY + yProf;
      const dy = $('c-rebote').checked ? -M.rebote(r.fase * (clip.pasos * orden.length / clip.n)) * 3 : 0;
      if ($('c-sombra').checked) M.sombra(ctx, x, y, 118, -dy, S);
      if (modo === 'lugar') {
        const prev = orden[(r.i - 1 + orden.length) % orden.length], next = orden[(r.i + 1) % orden.length];
        ctx.globalAlpha = 0.25; M.dibujar(ctx, clip.cuadro(prev.k, prev.t), x, y, clip, S, { densidad: dens, zoom: 1.3 });
        ctx.globalAlpha = 0.12; M.dibujar(ctx, clip.cuadro(next.k, next.t), x, y, clip, S, { densidad: dens, zoom: 1.3 });
        ctx.globalAlpha = 1;
        M.dibujar(ctx, clip.cuadro(r.e.k, r.e.t), x, y, clip, S, { densidad: dens, zoom: 1.3, dy });
        // tira de cuadros
        orden.forEach((e, k) => {
          const bx = 20 + k * (1240 / Math.max(orden.length, 12)), bw = Math.min(70, 1240 / Math.max(orden.length, 12) - 6);
          const by = 20 + n * 86;
          ctx.fillStyle = k === r.i ? '#f08a24' : 'rgba(20,14,34,0.55)'; ctx.fillRect(bx, by, bw, 78);
          ctx.drawImage(clip.cuadro(e.k, e.t), 40, 40, 304, 330, bx + 2, by + 2, bw - 4, 74);
          ctx.fillStyle = '#fff'; ctx.font = '14px system-ui'; ctx.fillText((e.k + 1) + (e.t ? 't' : ''), bx + 4, by + 16);
        });
      } else {
        M.dibujar(ctx, clip.cuadro(r.e.k, r.e.t), x, y, clip, S, { densidad: dens, dy });
        ctx.fillStyle = 'rgba(20,14,34,0.7)'; ctx.fillRect(x * S - 30, (y + 8) * S, 60, 24);
        ctx.fillStyle = '#fff'; ctx.font = '16px system-ui'; ctx.textAlign = 'center';
        ctx.fillText((r.e.k + 1) + (r.e.t ? 't' : ''), x * S, (y + 8) * S + 18); ctx.textAlign = 'left';
      }
    });
    if (pasoManual && !pausa) pasoManual = 0;
  }

  function escenaInterfaz(ahora) {
    M.dibujarFondo(ctx, 0, S);
    const y = M.fondo.sueloY - 18;
    const mi = M.c.mugi_idle_v14, su = M.c.sumi_cartel;
    M.sombra(ctx, 250, y, 118, 0, S); M.sombra(ctx, 390, y, 118, 0, S);
    M.dibujar(ctx, mi.cuadro(Math.floor(ahora / 120) % mi.n), 250, y, mi, S, {});
    M.dibujar(ctx, su.cuadro(0), 390, y, su, S, { dy: Math.sin(ahora / 2600 * 6.28) });
    M.ui.dibujar(ctx, ahora);
  }

  function bucle(ahora) {
    const dt = Math.min(0.05, (ahora - ultimo) / 1000); ultimo = ahora;
    ctx.clearRect(0, 0, cv.width, cv.height);
    if (tab === 'caminata' || tab === 'notas') escenaCaminata(dt);
    else if (tab === 'emociones') { M.dibujarFondo(ctx, 0, S); M.emo.dibujar(ctx, S, ahora, false); }
    else if (tab === 'interfaz') escenaInterfaz(ahora);
    requestAnimationFrame(bucle);
  }

  function coords(ev) {
    const r = cv.getBoundingClientRect();
    return [(ev.clientX - r.left) * cv.width / r.width, (ev.clientY - r.top) * cv.height / r.height];
  }

  function enlazar() {
    document.querySelectorAll('#tabs button').forEach(b => b.onclick = () => {
      document.querySelectorAll('#tabs button').forEach(x => x.classList.toggle('on', x === b));
      tab = b.dataset.tab;
      document.querySelectorAll('.panel').forEach(p => p.classList.toggle('on', p.id === 'p-' + tab));
    });
    $('c-fps').oninput = () => { $('c-fps-v').textContent = $('c-fps').value; };
    $('c-orden-claude').onclick = () => {
      caminantes.forEach(w => { const c = M.c[$(w.sel).value]; if (c && c.ordenClaude) $(w.orden).value = c.ordenClaude; });
      $('c-tono').checked = false;
    };
    $('c-orden-gemini').onclick = () => {
      caminantes.forEach(w => { const c = M.c[$(w.sel).value]; if (c) $(w.orden).value = Array.from({ length: c.n }, (_, i) => i + 1).join(','); });
    };
    ['c-mugi', 'c-sumi'].forEach((id, n) => $(id).onchange = () => {
      const c = M.c[$(id).value]; $(caminantes[n].orden).value = c ? Array.from({ length: c.n }, (_, i) => i + 1).join(',') : ''; info();
    });
    $('c-pausa').onclick = () => { pausa = !pausa; $('c-pausa').textContent = pausa ? 'Seguir' : 'Pausa'; };
    $('c-paso').onclick = () => { pausa = true; $('c-pausa').textContent = 'Seguir'; pasoManual++; };
    document.querySelectorAll('#e-botones button').forEach(b => b.onclick = () => { M.emo.escena = null; M.emo.poner($('e-quien').value, b.dataset.e); });
    $('e-quien').onchange = () => M.emo.poner($('e-quien').value, M.emo.e);
    $('e-secuencia').onclick = () => { $('e-quien').value = 'mugi'; M.emo.escenaInicio(); };
    $('i-modo').onchange = () => { M.ui.modo = $('i-modo').value; };
    $('i-siguiente').onclick = () => M.ui.siguiente();
    $('i-reiniciar').onclick = () => M.ui.reiniciar();
    $('i-jefe').onclick = () => M.ui.mostrar('jefe');
    $('i-quiz').onclick = () => M.ui.mostrar('quiz');
    $('i-escribir').onclick = () => M.ui.mostrar('escribir');
    $('i-mapa').onclick = () => M.ui.mostrar('mapa');
    cv.addEventListener('pointerdown', ev => { if (tab !== 'interfaz') return; cv.setPointerCapture(ev.pointerId); M.ui.tocar(...coords(ev), 'down'); });
    cv.addEventListener('pointermove', ev => { if (tab === 'interfaz') M.ui.tocar(...coords(ev), 'move'); });
    cv.addEventListener('pointerup', ev => { if (tab === 'interfaz') M.ui.tocar(...coords(ev), 'up'); });
    M.nombresEmocion = nombres;
    M.irA = t => { tab = t; };
  }

  M.cargar().then(() => {
    $('cargando').remove();
    enlazar();
    ['c-mugi', 'c-sumi'].forEach(id => $(id).onchange());
    info();
    requestAnimationFrame(bucle);
  }).catch(e => { $('cargando').textContent = 'No pude cargar: ' + e; });
})();
