/* Animation Studio · maniquí de laboratorio con esqueleto 2D y generador de caminata.
 * Sirve para MAQUETAS de blocking y referencias de pose: no es arte final de Mugi ni de Sumi.
 * Dibuja en cualquier contexto Canvas 2D (navegador o @napi-rs/canvas en Node).
 * Coordenadas del rig: y hacia arriba, suelo en y = 0, mirando a +x.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.MugiRig = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  // Proporciones medidas en el arte real (2026-12-26): ambos miden ~2 cabezas, cabeza ≈ 0,56 H
  // de ancho; pies en el 10 % inferior. Sumi es más ancho de torso.
  const PRESETS = {
    maniqui: { name: 'Maniquí de laboratorio', H: 120, head: 0.30, body: 0.30, bodyW: 0.26, leg: 0.42, legT: 0.075, arm: 0.30, armT: 0.06, hipK: 0.93,
      stride: 0.30, stance: 0.60, bob: 0.025, armSwing: 0.55, lean: 0.05, tail: 0, ears: 'none', props: 'none',
      col: { skin: '#c9b8a6', skinFar: '#8e8073', body: '#7d8fa3', bodyFar: '#5f6e80', line: '#2b2730', accent: '#d9c9b6', foot: '#5a4c44', footFar: '#33292a' } },
    mugi: { name: 'Mugi (maqueta)', H: 120, head: 0.52, body: 0.28, bodyW: 0.42, leg: 0.16, legT: 0.09, arm: 0.15, armT: 0.075, hipK: 0.80, footL: 0.085,
      stride: 0.22, stance: 0.58, bob: 0.028, armSwing: 0.45, lean: 0.05, tail: 0.34, tailRings: true, ears: 'round', mask: true, props: 'brushFar',
      col: { skin: '#a9a6b3', skinFar: '#7c7987', body: '#b79fdc', bodyFar: '#8c76b3', line: '#2a2633', accent: '#efe9f2', dark: '#3b3646', prop: '#c9a15a', foot: '#4a4558', footFar: '#2c2836' } },
    sumi: { name: 'Sumi (maqueta)', H: 112, head: 0.50, body: 0.31, bodyW: 0.50, leg: 0.15, legT: 0.10, arm: 0.14, armT: 0.085, hipK: 0.78, footL: 0.085,
      stride: 0.19, stance: 0.62, bob: 0.025, armSwing: 0.18, lean: 0.03, tail: 0.26, tailRings: false, ears: 'round', mask: true, props: 'pointerNear_bookFar', haori: true,
      col: { skin: '#b9875a', skinFar: '#8d6542', body: '#4f8a6a', bodyFar: '#3a6a51', line: '#2d2219', accent: '#f1e6cf', dark: '#5a3b26', prop: '#efe6d2', foot: '#5e3d27', footFar: '#3a2517' } }
  };

  const TAU = Math.PI * 2;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const smooth = u => u * u * (3 - 2 * u);

  function legLen(p) { return p.leg * p.H; }

  /* Posición del pie de una pierna para una fase 0..1 (0 = contacto de talón adelante). */
  function footAt(p, ph) {
    const L = p.stride * p.H, s = p.stance;
    ph = ((ph % 1) + 1) % 1;
    if (ph < s) {
      const u = ph / s;
      // toe-off: el talón se levanta en el último 25 % del apoyo; heel-strike: punta arriba al inicio.
      const ang = u < 0.12 ? 0.22 * (1 - u / 0.12) : u > 0.75 ? -0.45 * ((u - 0.75) / 0.25) : 0;
      return { x: L / 2 - L * u, y: 0, ang, stance: true };
    }
    const u = (ph - s) / (1 - s);
    const lift = 0.22 * legLen(p);
    // El ángulo arranca donde terminó el apoyo (-0,45, despegue) y llega al del contacto de talón (0,22): sin saltos.
    return { x: -L / 2 + L * smooth(u), y: lift * Math.sin(Math.PI * u), ang: -0.45 * (1 - u) + 0.22 * u, stance: false };
  }

  function ik2(hip, foot, l1, l2, bendDir) {
    let dx = foot.x - hip.x, dy = foot.y - hip.y, d = Math.hypot(dx, dy);
    const maxD = (l1 + l2) * 0.999;
    if (d > maxD) { dx *= maxD / d; dy *= maxD / d; d = maxD; foot = { x: hip.x + dx, y: hip.y + dy }; }
    const a = Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1));
    const base = Math.atan2(dy, dx);
    const ang = base + bendDir * a;
    return { knee: { x: hip.x + l1 * Math.cos(ang), y: hip.y + l1 * Math.sin(ang) }, foot };
  }

  /* Pose completa del esqueleto para una fase de ciclo. opts permite inyectar defectos. */
  function pose(p, phase, opts) {
    opts = opts || {};
    const H = p.H, ll = legLen(p);
    const bobA = p.bob * H;
    // Más bajo en down (fase ~0,08 y ~0,58), más alto en up (~0,33 y ~0,83): dos ondas por ciclo.
    // TAU = 2π, así que cos(2·TAU·fase) tiene período 0,5: dos rebotes por ciclo, igual que la onda triangular.
    // Onda de rebote: seno (por defecto) o triangular, que Slynyrd recomienda porque el seno exacto se ve robótico.
    const w = ((2 * (phase - 0.08)) % 1 + 1) % 1;
    const bob = p.bobShape === 'triangle' ? -bobA * (1 - 4 * Math.abs(w - 0.5)) * -1 : -bobA * Math.cos(2 * TAU * (phase - 0.08));
    const ankleH = p.legT * H * 0.5;
    const hipY = ankleH + ll * (p.hipK || 0.82) + bob + (opts.dy || 0);
    const hip = { x: (opts.dx || 0), y: hipY };
    const legs = [0, 0.5].map(off => {
      const f = footAt(p, phase + off);
      const ankle = ankleH;
      const foot = { x: f.x + (opts.dx || 0), y: f.y + ankle + (opts.dy || 0) };
      const r = ik2(hip, foot, ll * 0.5, ll * 0.5, 1); // rodilla hacia delante (+x)
      return { hip, knee: r.knee, foot: r.foot, ang: f.ang, stance: f.stance };
    });
    // Brazos: opuestos a las piernas. Con objetos en las manos, el balanceo baja.
    const sw = p.armSwing;
    const armPh = [phase + 0.5, phase];
    const torsoTop = hipY + p.body * H;
    const lag = 0.06; // la cabeza y la cola van atrasadas respecto de la cadera
    const headBob = -bobA * 0.8 * Math.cos(2 * TAU * (phase - 0.08 - lag));
    const shoulder = { x: hip.x + p.lean * H * 0.5, y: torsoTop - p.armT * H * 0.6 };
    const arms = armPh.map(ph => {
      const a = -Math.PI / 2 + sw * Math.sin(TAU * ph) * 0.9;
      const l = p.arm * H;
      return { shoulder, hand: { x: shoulder.x + l * Math.cos(a), y: shoulder.y + l * Math.sin(a) } };
    });
    const headScale = opts.headScale || 1;
    const headR = p.head * H * 0.5 * headScale;
    const head = { x: hip.x + p.lean * H, y: torsoTop + headR * 0.82 + headBob - p.bob * H * 0.0, r: headR };
    const tailAng = 0.35 + 0.18 * Math.sin(TAU * (2 * phase - 2 * lag - 0.1));
    const haoriLag = 0.10 * Math.sin(TAU * (2 * phase - 0.25));
    return { hip, legs, arms, head, torsoTop, tailAng, haoriLag, phase };
  }

  function capsule(ctx, a, b, r, fill, line, lw) {
    const dx = b.x - a.x, dy = b.y - a.y, ang = Math.atan2(dy, dx), len = Math.hypot(dx, dy);
    ctx.save(); ctx.translate(a.x, a.y); ctx.rotate(ang);
    ctx.beginPath(); ctx.moveTo(0, -r); ctx.lineTo(len, -r); ctx.arc(len, 0, r, -Math.PI / 2, Math.PI / 2);
    ctx.lineTo(0, r); ctx.arc(0, 0, r, Math.PI / 2, Math.PI * 1.5); ctx.closePath();
    ctx.fillStyle = fill; ctx.fill(); if (lw) { ctx.lineWidth = lw; ctx.strokeStyle = line; ctx.stroke(); }
    ctx.restore();
  }

  function ellipse(ctx, x, y, rx, ry, fill, line, lw, rot) {
    ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot || 0, 0, TAU); ctx.fillStyle = fill; ctx.fill();
    if (lw) { ctx.lineWidth = lw; ctx.strokeStyle = line; ctx.stroke(); }
  }

  /* Dibuja una pose. (ox, oy) es la posición en pantalla del punto del suelo bajo la cadera. */
  function draw(ctx, p, P, ox, oy, o) {
    o = o || {};
    const c = p.col, lw = Math.max(1, p.H * 0.018), legR = p.legT * p.H * 0.5, armR = p.armT * p.H * 0.5;
    const S = v => ({ x: ox + v.x, y: oy - v.y }); // rig → pantalla
    ctx.save();
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    const legDraw = (L, near) => {
      const fill = near ? c.skin : c.skinFar;
      capsule(ctx, S(L.hip), S(L.knee), legR, fill, c.line, lw);
      capsule(ctx, S(L.knee), S(L.foot), legR * 0.9, fill, c.line, lw);
      // pie: talón en el tobillo, punta hacia delante, con su ángulo de contacto
      const f = S(L.foot), fl = p.H * (p.footL || 0.10);
      // El pie gira sobre el talón (heel strike, punta arriba) o sobre la punta (toe off), así
      // nunca atraviesa el suelo.
      const fh = legR * 1.5, fy0 = legR - fh, px = L.ang > 0 ? -fl * 0.25 : fl * 0.75, py = fy0 + fh;
      ctx.save(); ctx.translate(f.x + px, f.y + py); ctx.rotate(-L.ang); ctx.translate(-px, -py);
      ctx.beginPath(); ctx.roundRect ? ctx.roundRect(-fl * 0.25, fy0, fl, fh, legR * 0.7) : ctx.rect(-fl * 0.25, fy0, fl, fh);
      ctx.fillStyle = near ? (c.foot || c.dark || c.line) : (c.footFar || c.line); ctx.fill(); ctx.lineWidth = lw; ctx.strokeStyle = c.line; ctx.stroke(); ctx.restore();
    };
    const armDraw = (A, near) => capsule(ctx, S(A.shoulder), S(A.hand), armR, near ? c.skin : c.skinFar, c.line, lw);
    // orden de pintado: lejos → cerca (pierna B y brazo B son los lejanos)
    armDraw(P.arms[1], false);
    if (p.props && p.props.includes('Far')) drawProp(ctx, p, S(P.arms[1].hand), p.props.startsWith('brush') ? 'brush' : 'book', false);
    legDraw(P.legs[1], false);
    if (p.tail) { // cola detrás del cuerpo
      const base = S({ x: P.hip.x - p.bodyW * p.H * 0.35, y: P.hip.y + p.H * 0.05 });
      const tl = p.tail * p.H, a = Math.PI - P.tailAng;
      const tip = { x: base.x + tl * Math.cos(a), y: base.y - tl * Math.sin(a) };
      capsule(ctx, base, tip, p.H * (p.tailRings ? 0.07 : 0.09), c.skin, c.line, lw);
      if (p.tailRings) for (let k = 1; k <= 3; k++) {
        const t = k / 4.2; ellipse(ctx, base.x + (tip.x - base.x) * t, base.y + (tip.y - base.y) * t, p.H * 0.022, p.H * 0.068, c.dark, null, 0, a);
      }
    }
    // torso
    const tb = S({ x: P.hip.x + p.lean * p.H * 0.3, y: P.hip.y + (P.torsoTop - P.hip.y) * 0.55 });
    ellipse(ctx, tb.x, tb.y, p.bodyW * p.H * 0.5, (P.torsoTop - P.hip.y) * 0.58, c.body, c.line, lw);
    if (p.haori) { // haori: faldón que acompaña con retraso
      const hx = tb.x - p.bodyW * p.H * 0.42, hy = tb.y + p.H * 0.06;
      ctx.beginPath(); ctx.moveTo(hx, tb.y - p.H * 0.08); ctx.lineTo(hx - p.H * (0.04 + P.haoriLag * 0.25), hy + p.H * 0.06);
      ctx.lineTo(hx + p.H * 0.10, hy + p.H * 0.05); ctx.closePath(); ctx.fillStyle = c.bodyFar; ctx.fill();
      ctx.lineWidth = lw; ctx.strokeStyle = c.line; ctx.stroke();
      ellipse(ctx, tb.x + p.H * 0.04, tb.y, p.bodyW * p.H * 0.18, (P.torsoTop - P.hip.y) * 0.5, c.accent, null, 0);
    }
    legDraw(P.legs[0], true);
    // cabeza
    const h = S({ x: P.head.x, y: P.head.y }), r = P.head.r;
    if (p.ears === 'round') { ellipse(ctx, h.x - r * 0.55, h.y - r * 0.78, r * 0.3, r * 0.3, c.skinFar, c.line, lw); ellipse(ctx, h.x + r * 0.35, h.y - r * 0.85, r * 0.3, r * 0.3, c.skin, c.line, lw); }
    ellipse(ctx, h.x, h.y, r, r * 0.9, c.skin, c.line, lw);
    if (p.mask) ellipse(ctx, h.x + r * 0.35, h.y - r * 0.05, r * 0.42, r * 0.22, c.dark, null, 0);
    ellipse(ctx, h.x + r * 0.55, h.y - r * 0.05, r * 0.09, r * 0.11, '#111', null, 0);
    ellipse(ctx, h.x + r * 0.9, h.y + r * 0.18, r * 0.12, r * 0.09, c.line, null, 0);
    armDraw(P.arms[0], true);
    if (p.props && p.props.includes('Near')) drawProp(ctx, p, S(P.arms[0].hand), 'pointer', true);
    ctx.restore();
    if (o.debug) drawDebug(ctx, P, S);
  }

  function drawProp(ctx, p, hand, kind, near) {
    const H = p.H, c = p.col;
    ctx.save(); ctx.translate(hand.x, hand.y);
    if (kind === 'brush') { ctx.rotate(-0.5); ctx.fillStyle = c.prop; ctx.fillRect(-H * 0.012, -H * 0.16, H * 0.024, H * 0.2); ctx.fillStyle = c.line; ctx.fillRect(-H * 0.02, -H * 0.2, H * 0.04, H * 0.05); }
    if (kind === 'book') { ctx.fillStyle = '#7a5130'; ctx.fillRect(-H * 0.06, -H * 0.05, H * 0.12, H * 0.09); ctx.fillStyle = c.accent; ctx.fillRect(-H * 0.05, -H * 0.045, H * 0.10, H * 0.02); }
    if (kind === 'pointer') { ctx.rotate(-0.9); ctx.fillStyle = c.prop; ctx.fillRect(-H * 0.008, -H * 0.18, H * 0.016, H * 0.2); }
    ctx.restore();
  }

  function drawDebug(ctx, P, S) {
    ctx.save(); ctx.lineWidth = 1;
    P.legs.forEach((L, k) => { ctx.strokeStyle = k ? '#ff9f43' : '#2ed3c6'; ctx.beginPath(); const a = S(L.hip), b = S(L.knee), f = S(L.foot); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.lineTo(f.x, f.y); ctx.stroke(); });
    ctx.restore();
  }

  /* Genera N fotogramas de caminata en el sitio. defects: lista de defectos a inyectar,
   * útil para probar el analizador y para la comparación antes/después. */
  function walkFrames(p, N, defects) {
    defects = defects || {};
    const out = [];
    for (let i = 0; i < N; i++) {
      let ph = i / N; const o = {};
      if (defects.sameLegTwice && i >= N / 2) ph = (i - N / 2) / N;        // 07–12 repiten 01–06
      if (defects.duplicateSeam) ph = i / (N - 1);                           // el último = el primero
      if (defects.headDrift && i >= N / 2) o.headScale = 1 + defects.headDrift;
      if (defects.heightAdjust && defects.heightAdjust[i]) o.dy = defects.heightAdjust[i];
      if (defects.seamShift && i === N - 1) o.dx = defects.seamShift;
      out.push({ phase: ph, opts: o, pose: pose(p, ph, o) });
    }
    return out;
  }

  return { PRESETS, pose, draw, walkFrames, footAt, legLen };
});
