// Interfaz de juego de prueba: diálogo con retrato y 4 modos de texto, HUD, cartel de jefe,
// pregunta de kana, escritura de き (cuenta trazos y su dirección) y mapa de Osaka.
(function () {
  const M = window.MUGI;
  const I = M.ui = { linea: 0, t0: performance.now(), modo: 'kana-es', capa: null, capaT0: 0, quizRes: null,
    trazos: [], trazoActual: null, gotas: 2, vidas: 3, colorEstacion: 0.15 };

  I.siguiente = function () {
    const L = M.dialogo[I.linea];
    const total = (L.kana || '').length;
    const visibles = Math.floor((performance.now() - I.t0) / 45);
    if (visibles < total) { I.t0 = -1e9; return; } // completar la línea
    I.linea = (I.linea + 1) % M.dialogo.length; I.t0 = performance.now();
  };
  I.reiniciar = function () { I.linea = 0; I.t0 = performance.now(); I.capa = null; };
  I.mostrar = function (capa) { I.capa = I.capa === capa ? null : capa; I.capaT0 = performance.now(); I.quizRes = null; I.trazos = []; I.botonesQuiz = null; };

  function caja(ctx, x, y, w, h, r, relleno, borde) {
    ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fillStyle = relleno; ctx.fill();
    if (borde) { ctx.lineWidth = 4; ctx.strokeStyle = borde; ctx.stroke(); }
  }

  function retrato(ctx, quien, x, y, tam) {
    const clip = quien === 'mugi' ? M.c.mugi_reacciones : M.c.sumi_cartel;
    const k = quien === 'mugi' ? 0 : 0;
    const src = clip.cuadro(k);
    caja(ctx, x, y, tam, tam, 14, '#efe4d2', '#2a1c3a');
    ctx.save(); ctx.beginPath(); ctx.roundRect(x + 4, y + 4, tam - 8, tam - 8, 10); ctx.clip();
    ctx.imageSmoothingEnabled = true;
    // recorte de la cabeza: franja superior del dibujo
    const sx = quien === 'mugi' ? 90 : 95, sy = 60, sw = 190, sh = 190;
    ctx.drawImage(src, sx, sy, sw, sh, x + 4, y + 4, tam - 8, tam - 8);
    ctx.restore();
  }

  function hud(ctx) {
    // vidas
    for (let i = 0; i < 3; i++) {
      ctx.fillStyle = i < I.vidas ? '#e2445c' : 'rgba(255,255,255,0.25)';
      const x = 34 + i * 40, y = 34;
      ctx.beginPath(); ctx.moveTo(x, y + 8); ctx.bezierCurveTo(x, y - 6, x - 18, y - 6, x - 18, y + 6); ctx.bezierCurveTo(x - 18, y + 16, x, y + 24, x, y + 30);
      ctx.bezierCurveTo(x, y + 24, x + 18, y + 16, x + 18, y + 6); ctx.bezierCurveTo(x + 18, y - 6, x, y - 6, x, y + 8); ctx.fill();
    }
    // gotas de tinta
    for (let i = 0; i < 6; i++) {
      const x = 180 + i * 30, y = 30; ctx.fillStyle = i < I.gotas ? '#1b1430' : 'rgba(27,20,48,0.25)';
      ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 12, y + 18, x, y + 26); ctx.quadraticCurveTo(x - 12, y + 18, x, y); ctx.fill();
      if (i < I.gotas) { ctx.fillStyle = '#7de0c0'; ctx.fillRect(x - 3, y + 14, 3, 3); }
    }
    // color de la estación
    const w = 260, x0 = 1280 - w - 30;
    caja(ctx, x0, 22, w, 34, 17, 'rgba(20,14,34,0.6)');
    const g = ctx.createLinearGradient(x0, 0, x0 + w, 0); g.addColorStop(0, '#9a9aa6'); g.addColorStop(1, '#f08a24');
    ctx.fillStyle = g; ctx.beginPath(); ctx.roundRect(x0 + 4, 26, (w - 8) * I.colorEstacion, 26, 13); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = '18px system-ui, sans-serif'; ctx.fillText('color: だいだい', x0 + 14, 46);
  }

  function dialogo(ctx, ahora) {
    const L = M.dialogo[I.linea];
    const x = 40, y = 540 - 190, w = 1200, h = 170;
    caja(ctx, x, y, w, h, 18, 'rgba(252,247,238,0.96)', '#2a1c3a');
    retrato(ctx, L.quien, x + 16, y + 16, 138);
    caja(ctx, x + 168, y - 22, 120, 40, 12, L.quien === 'mugi' ? '#a678e0' : '#5f8f6a', '#2a1c3a');
    ctx.fillStyle = '#fff'; ctx.font = 'bold 22px system-ui, sans-serif'; ctx.fillText(L.quien === 'mugi' ? 'Mugi' : 'Sumi', x + 196, y + 6);
    const n = Math.max(0, Math.floor((ahora - I.t0) / 45));
    const kana = L.kana.slice(0, n);
    ctx.fillStyle = '#2a1c3a';
    const m = I.modo;
    if (m !== 'es') { ctx.font = '38px "Hiragino Sans","Noto Sans JP","Yu Gothic",system-ui,sans-serif'; ctx.fillText(kana, x + 172, y + 66); }
    ctx.font = (m === 'es' ? '34px ' : '24px ') + 'system-ui, sans-serif'; ctx.fillStyle = '#5b4a6e';
    const listo = n >= L.kana.length;
    if (m === 'kana-es' && listo) ctx.fillText(L.es, x + 172, y + 112);
    if (m === 'kana-romaji' && listo) ctx.fillText(L.romaji, x + 172, y + 112);
    if (m === 'es') { ctx.fillStyle = '#2a1c3a'; ctx.fillText(L.es.slice(0, Math.floor(n * L.es.length / L.kana.length)), x + 172, y + 72); }
    if (listo && Math.floor(ahora / 400) % 2) { ctx.fillStyle = '#2a1c3a'; ctx.beginPath(); ctx.moveTo(x + w - 40, y + h - 34); ctx.lineTo(x + w - 20, y + h - 34); ctx.lineTo(x + w - 30, y + h - 22); ctx.fill(); }
  }

  function cartelJefe(ctx, ahora) {
    const J = M.jefeDemo, t = Math.min(1, (ahora - I.capaT0) / 500);
    ctx.fillStyle = `rgba(10,6,20,${0.55 * t})`; ctx.fillRect(0, 0, 1280, 540);
    const x = -600 + 640 * (1 - Math.pow(1 - t, 3));
    caja(ctx, x + 40, 150, 760, 210, 24, '#1b1430', J.hex);
    ctx.fillStyle = J.hex; ctx.beginPath(); ctx.arc(x + 150, 255, 70, 0, 7); ctx.fill();
    // reloj de boceto
    ctx.strokeStyle = '#1b1430'; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(x + 150, 255, 54, 0, 7); ctx.stroke();
    const a = -ahora / 300; ctx.beginPath(); ctx.moveTo(x + 150, 255); ctx.lineTo(x + 150 + Math.cos(a) * 40, 255 + Math.sin(a) * 40); ctx.stroke();
    ctx.fillStyle = '#7de0c0'; ctx.beginPath(); ctx.arc(x + 150, 232, 9, 0, 7); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = 'bold 60px "Hiragino Sans","Noto Sans JP",system-ui,sans-serif'; ctx.fillText(J.kana, x + 250, 240);
    ctx.font = '28px system-ui, sans-serif'; ctx.fillText(J.romaji + ' · ' + J.es, x + 252, 284);
    ctx.fillStyle = J.hex; ctx.fillText('Robó el ' + J.colorEs + ' (' + J.color + ')  ·  fila ' + J.fila, x + 252, 328);
  }

  function quiz(ctx) {
    const Q = M.quiz;
    ctx.fillStyle = 'rgba(10,6,20,0.5)'; ctx.fillRect(0, 0, 1280, 540);
    caja(ctx, 290, 70, 700, 360, 24, '#fcf7ee', '#2a1c3a');
    ctx.fillStyle = '#2a1c3a'; ctx.font = 'bold 34px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.fillText(Q.pregunta, 640, 130);
    ctx.font = '24px system-ui, sans-serif'; ctx.fillStyle = '#5b4a6e'; ctx.fillText('Pista: ' + Q.palabra, 640, 170);
    I.botonesQuiz = [];
    Q.opciones.forEach((op, i) => {
      const bx = 360 + i * 200, by = 210;
      let fondo = '#efe4d2';
      if (I.quizRes !== null && i === Q.correcta) fondo = '#a8e6c8';
      if (I.quizRes === i && i !== Q.correcta) fondo = '#f4b0b8';
      caja(ctx, bx, by, 160, 160, 20, fondo, '#2a1c3a');
      ctx.fillStyle = '#2a1c3a'; ctx.font = '96px "Hiragino Sans","Noto Sans JP",system-ui,sans-serif'; ctx.fillText(op, bx + 80, by + 118);
      I.botonesQuiz.push([bx, by, 160, 160, i]);
    });
    ctx.font = '24px system-ui, sans-serif';
    if (I.quizRes !== null) { ctx.fillStyle = I.quizRes === Q.correcta ? '#1c7a52' : '#a02f45';
      ctx.fillText(I.quizRes === Q.correcta ? '¡Bien! +1 gota de tinta' : 'Casi. Es き, como en きっぷ. Sin castigo: probá de nuevo.', 640, 410); }
    ctx.textAlign = 'left';
  }

  function escribir(ctx) {
    ctx.fillStyle = 'rgba(10,6,20,0.5)'; ctx.fillRect(0, 0, 1280, 540);
    caja(ctx, 440, 30, 400, 440, 24, '#fcf7ee', '#2a1c3a');
    ctx.strokeStyle = '#e7d9c4'; ctx.lineWidth = 2; ctx.setLineDash([8, 8]);
    ctx.strokeRect(490, 80, 300, 300); ctx.beginPath(); ctx.moveTo(640, 80); ctx.lineTo(640, 380); ctx.moveTo(490, 230); ctx.lineTo(790, 230); ctx.stroke(); ctx.setLineDash([]);
    // guía tenue
    ctx.fillStyle = 'rgba(42,28,58,0.08)'; ctx.font = '260px "Hiragino Sans","Noto Sans JP",system-ui,sans-serif'; ctx.textAlign = 'center'; ctx.fillText('き', 640, 330);
    ctx.strokeStyle = '#1b1430'; ctx.lineWidth = 14; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    [...I.trazos, I.trazoActual].filter(Boolean).forEach(tr => { ctx.beginPath(); tr.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.stroke(); });
    ctx.fillStyle = '#2a1c3a'; ctx.font = '22px system-ui, sans-serif';
    ctx.fillText('Trazos: ' + I.trazos.length + ' de 4', 640, 420);
    const v = I.veredicto(); if (v) { ctx.fillStyle = v.ok ? '#1c7a52' : '#a02f45'; ctx.fillText(v.txt, 640, 452); }
    ctx.textAlign = 'left';
  }

  I.veredicto = function () {
    const T = I.trazos; if (T.length < 4) return T.length ? { ok: true, txt: ['Bien, ahora la segunda raya', 'Ahora el trazo largo de arriba abajo', 'Falta la curva de abajo'][T.length - 1] } : null;
    const dir = T.map(tr => { const a = tr[0], b = tr[tr.length - 1]; return { dx: b[0] - a[0], dy: b[1] - a[1] }; });
    const h = d => Math.abs(d.dx) > Math.abs(d.dy) && d.dx > 0;
    const v = d => Math.abs(d.dy) > Math.abs(d.dx) * 0.8 && d.dy > 0;
    if (T.length > 4) return { ok: false, txt: 'Son ' + T.length + ' trazos: き lleva 4.' };
    if (h(dir[0]) && h(dir[1]) && v(dir[2])) return { ok: true, txt: '¡Orden correcto! (miro la dirección)' };
    return { ok: false, txt: 'Dos rayas → y luego el trazo largo ↓' };
  };

  function mapa(ctx) {
    ctx.fillStyle = 'rgba(10,6,20,0.6)'; ctx.fillRect(0, 0, 1280, 540);
    caja(ctx, 80, 30, 1120, 480, 24, '#f3ead8', '#2a1c3a');
    ctx.fillStyle = '#2a1c3a'; ctx.font = 'bold 30px system-ui, sans-serif'; ctx.fillText('おおさか · 10 lugares, 10 jefes', 120, 80);
    // río estilizado
    ctx.strokeStyle = '#9cc7e0'; ctx.lineWidth = 22; ctx.beginPath(); ctx.moveTo(100, 200); ctx.bezierCurveTo(400, 150, 700, 260, 1180, 190); ctx.stroke();
    const pos = [[250, 170], [420, 330], [560, 380], [520, 200], [760, 400], [300, 120], [840, 330], [980, 450], [170, 400], [700, 250]];
    ctx.strokeStyle = '#b59b7a'; ctx.lineWidth = 4; ctx.setLineDash([10, 8]); ctx.beginPath();
    pos.forEach((p, i) => i ? ctx.lineTo(...p) : ctx.moveTo(...p)); ctx.stroke(); ctx.setLineDash([]);
    M.lugaresOsaka.forEach(([kana, es, fila], i) => {
      const [x, y] = pos[i]; const hecho = i === 0;
      ctx.fillStyle = hecho ? '#f08a24' : (i === 9 ? '#1b1430' : '#fff');
      ctx.beginPath(); ctx.arc(x, y, 24, 0, 7); ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = '#2a1c3a'; ctx.stroke();
      ctx.fillStyle = i === 9 ? '#fff' : '#2a1c3a'; ctx.font = 'bold 20px "Noto Sans JP",system-ui,sans-serif'; ctx.textAlign = 'center'; ctx.fillText(fila, x, y + 7);
      ctx.fillStyle = '#2a1c3a'; ctx.font = '17px system-ui, sans-serif'; ctx.fillText(es, x, y + 46); ctx.textAlign = 'left';
    });
  }

  I.dibujar = function (ctx, ahora) {
    hud(ctx);
    dialogo(ctx, ahora);
    if (I.capa === 'jefe') cartelJefe(ctx, ahora);
    if (I.capa === 'quiz') quiz(ctx);
    if (I.capa === 'escribir') escribir(ctx);
    if (I.capa === 'mapa') mapa(ctx);
  };

  I.tocar = function (x, y, tipo) {
    if (I.capa === 'escribir') {
      if (tipo === 'down') I.trazoActual = [[x, y]];
      else if (tipo === 'move' && I.trazoActual) I.trazoActual.push([x, y]);
      else if (tipo === 'up' && I.trazoActual) { if (I.trazoActual.length > 2) I.trazos.push(I.trazoActual); I.trazoActual = null;
        const v = I.veredicto(); if (I.trazos.length === 4 && v && v.ok) { I.gotas = Math.min(6, I.gotas + 1); I.colorEstacion = Math.min(1, I.colorEstacion + 0.2); } }
      return;
    }
    if (tipo !== 'down') return;
    if (I.capa === 'quiz' && !I.botonesQuiz) return;
    if (I.capa === 'quiz') {
      (I.botonesQuiz || []).forEach(([bx, by, w, h, i]) => { if (x > bx && x < bx + w && y > by && y < by + h) {
        I.quizRes = i; if (i === M.quiz.correcta) { I.gotas = Math.min(6, I.gotas + 1); I.colorEstacion = Math.min(1, I.colorEstacion + 0.2); } } });
      return;
    }
    if (I.capa) { I.capa = null; return; }
    I.siguiente();
  };
})();
