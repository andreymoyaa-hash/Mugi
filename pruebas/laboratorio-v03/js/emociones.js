// Emociones: el dibujo viene de las hojas de reacciones; el motor agrega movimiento y un globo.
(function () {
  const M = window.MUGI;
  const E = M.emo = { quien: 'mugi', e: 'reposo', t0: 0, escena: null, texto: '' };

  E.poner = function (quien, e, texto) { E.quien = quien; E.e = e; E.t0 = performance.now(); E.texto = texto || ''; };

  E.escenaInicio = function () { E.escena = performance.now(); };

  function globo(ctx, x, y, sim, t, S) {
    const a = Math.min(1, t / 180); if (!sim) return;
    const esc = 0.6 + 0.4 * Math.min(1, t / 140) + (t < 260 ? 0.15 * Math.sin(t / 40) : 0);
    ctx.save(); ctx.globalAlpha = a; ctx.translate(x * S, y * S); ctx.scale(esc, esc);
    ctx.fillStyle = '#fffaf0'; ctx.strokeStyle = '#2a1c3a'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.roundRect(-26, -26, 52, 44, 12); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-6, 18); ctx.lineTo(-14, 30); ctx.lineTo(4, 18); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#2a1c3a';
    if (sim === '💧') { ctx.fillStyle = '#5aa9e6'; ctx.beginPath(); ctx.moveTo(0, -16); ctx.quadraticCurveTo(14, 4, 0, 10); ctx.quadraticCurveTo(-14, 4, 0, -16); ctx.fill(); }
    else if (sim === '☁') { ctx.fillStyle = '#8c8ca0'; [[-9, 0, 9], [4, -4, 11], [12, 3, 7]].forEach(([cx, cy, r]) => { ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.fill(); }); }
    else { ctx.font = 'bold 28px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; if (sim === '✦') ctx.fillStyle = '#e0a800'; ctx.fillText(sim, 0, -4); }
    ctx.restore();
  }

  E.dibujar = function (ctx, S, ahora, densidad) {
    if (E.escena) {
      const t = ahora - E.escena; let paso = null;
      M.escenaEmociones.forEach(p => { if (t >= p.t) paso = p; });
      if (paso && (paso.e !== E.e || paso.quien !== E.quien)) E.poner(paso.quien, paso.e, paso.texto);
      if (t > 9500) E.escena = null;
    }
    const def = M.emociones[E.quien][E.e];
    const clip = M.c[def.clip];
    const t = ahora - E.t0;
    let k;
    if (def.cuadros === 'anim') k = Math.floor(ahora / 120) % clip.n;
    else { const i = Math.min(def.cuadros.length - 1, Math.floor(t / 170)); k = def.cuadros[def.mov === 'salto' ? Math.floor(t / 220) % def.cuadros.length : i]; }
    let dy = 0, sx = 1, sy = 1, dx = 0;
    switch (def.mov) {
      case 'salto': { const f = (t % 880) / 880; const h = f < 0.55 ? Math.sin(f / 0.55 * Math.PI) : 0; dy = -h * 14;
        if (f >= 0.55 && f < 0.68) { sy = 0.95; sx = 1.04; } break; }
      case 'pop': if (t < 120) { sy = 1.06; sx = 0.96; dy = -4; } else if (t < 220) { sy = 0.97; sx = 1.02; } break;
      case 'temblor': dx = (Math.floor(ahora / 60) % 2 ? 1 : -1); break;
      case 'lento': dy = Math.sin(ahora / 2400 * Math.PI * 2) * 1.2 + 2; break;
      case 'respira': dy = Math.sin(ahora / 2600 * Math.PI * 2) * 1; break;
    }
    const x = 320 + dx, y = M.fondo.sueloY;
    M.sombra(ctx, x, y, 118 * 0.9, -dy, S);
    const r = M.dibujar(ctx, clip.cuadro(k), x, y, clip, S, { dy, sx, sy, densidad, zoom: 1.35 });
    globo(ctx, x + 52, y - r.alto * 0.62 + dy * 0.5, def.globo, t, S);
    // nombre de la emoción y aviso si falta el dibujo
    ctx.save(); ctx.fillStyle = 'rgba(20,14,34,0.72)'; ctx.fillRect(16, 16, 560, def.falta ? 76 : 44);
    ctx.fillStyle = '#fff'; ctx.font = '22px system-ui, sans-serif';
    ctx.fillText((E.quien === 'mugi' ? 'Mugi · ' : 'Sumi · ') + ((M.nombresEmocion || {})[E.e] || E.e) + (E.texto ? ' — ' + E.texto : ''), 28, 46);
    if (def.falta) { ctx.fillStyle = '#ffc46b'; ctx.font = '18px system-ui, sans-serif'; ctx.fillText(def.falta, 28, 76); }
    ctx.restore();
  };
})();
