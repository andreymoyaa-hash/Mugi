// Luces de estación: capa de oscuridad + luces puntuales aditivas + resplandor barato.
// Técnica: la oscuridad se dibuja en un lienzo aparte y cada luz "la borra" con un degradado radial
// (destination-out). El resplandor se dibuja a 1/4 de resolución con suma ('lighter') y se escala.
(function () {
  const cv = document.getElementById('c'), g = cv.getContext('2d');
  const W = cv.width, H = cv.height;
  const fondo = new Image(); fondo.src = '../../../pruebas/mugi-sumi-laboratorio-v02/assets/fondo-asagao-a-2x.webp';
  const sombra = document.createElement('canvas'); sombra.width = W; sombra.height = H;
  const sg = sombra.getContext('2d');
  const brillo = document.createElement('canvas'); brillo.width = W / 4; brillo.height = H / 4;
  const bg = brillo.getContext('2d');
  const $ = id => document.getElementById(id);
  // Luces ubicadas en lo que el fondo ya muestra: lámparas del techo, máquina expendedora y cartel de salida.
  // Cada lámpara del techo tiene un brillo chico en la lámpara y una mancha de luz en el andén.
  const lamparas = [55, 245, 440, 630, 820, 1010, 1205];
  const luces = lamparas.map((x, i) => ({ x, y: 58, r: 55, c: [255, 224, 170], f: 0.8 + 0.1 * i }))
    .concat(lamparas.map((x, i) => ({ x, y: 425, r: 165, c: [255, 205, 140], f: 0.8 + 0.1 * i, tinte: 0.12, sinBrillo: true })));
  luces.push({ x: 837, y: 378, r: 90, c: [170, 220, 255], f: 1.4 });
  luces.push({ x: 1188, y: 283, r: 80, c: [255, 220, 90], f: 1.1 });
  const mugi = { x: 640, y: 420, r: 110, c: [140, 230, 200], f: 1.3, propia: true, tinte: 0.22 };
  luces.push(mugi);
  const reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  if (reduce) $('reducir').checked = true;

  function mover(e) {
    const b = cv.getBoundingClientRect();
    mugi.x = (e.clientX - b.left) * W / b.width; mugi.y = (e.clientY - b.top) * H / b.height;
  }
  cv.addEventListener('pointerdown', e => { mover(e); cv.setPointerCapture(e.pointerId); });
  cv.addEventListener('pointermove', e => { if (e.buttons) mover(e); });

  function intensidad(l, t) {
    if (l.propia || !$('parpadeo').checked || $('reducir').checked) return 1;
    return 0.92 + 0.08 * Math.sin(t * 0.004 * l.f + l.x) * Math.sin(t * 0.0013 + l.y);
  }
  function cuadro(t) {
    const t0 = performance.now();
    const noche = +$('noche').value, glow = +$('glow').value;
    g.globalCompositeOperation = 'source-over';
    if (fondo.complete && fondo.naturalWidth) g.drawImage(fondo, 0, 0, W, H); else { g.fillStyle = '#556'; g.fillRect(0, 0, W, H); }
    // 1. Oscuridad con huecos de luz.
    sg.globalCompositeOperation = 'source-over'; sg.clearRect(0, 0, W, H);
    sg.fillStyle = `rgba(10,14,40,${noche})`; sg.fillRect(0, 0, W, H);
    sg.globalCompositeOperation = 'destination-out';
    for (const l of luces) {
      const k = intensidad(l, t), r = l.r * k;
      const gr = sg.createRadialGradient(l.x, l.y, 0, l.x, l.y, r);
      gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(0.5, 'rgba(0,0,0,0.6)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
      sg.fillStyle = gr; sg.beginPath(); sg.arc(l.x, l.y, r, 0, Math.PI * 2); sg.fill();
    }
    g.drawImage(sombra, 0, 0);
    // 2. Color de cada luz, sumado.
    g.globalCompositeOperation = 'lighter';
    for (const l of luces) {
      const k = intensidad(l, t), r = l.r * 0.8 * k, [R, G, B] = l.c;
      const gr = g.createRadialGradient(l.x, l.y, 0, l.x, l.y, r);
      gr.addColorStop(0, `rgba(${R},${G},${B},${(l.tinte || 0.3) * noche})`); gr.addColorStop(1, `rgba(${R},${G},${B},0)`);
      g.fillStyle = gr; g.beginPath(); g.arc(l.x, l.y, r, 0, Math.PI * 2); g.fill();
    }
    // 3. Resplandor a baja resolución.
    if (glow > 0) {
      bg.clearRect(0, 0, brillo.width, brillo.height);
      bg.globalCompositeOperation = 'lighter';
      for (const l of luces) {
        if (l.sinBrillo) continue;
        // El lienzo del resplandor está a 1/4 de escala; el radio se agranda un tercio a propósito
        // para que el halo salga un poco más allá de la luz.
        const ESC = 4, HALO = 4 / 3;
        const x = l.x / ESC, y = l.y / ESC, r = (l.r / ESC) * HALO, [R, G, B] = l.c;
        const gr = bg.createRadialGradient(x, y, 0, x, y, r);
        gr.addColorStop(0, `rgba(${R},${G},${B},${0.5 * glow})`); gr.addColorStop(1, `rgba(${R},${G},${B},0)`);
        bg.fillStyle = gr; bg.beginPath(); bg.arc(x, y, r, 0, Math.PI * 2); bg.fill();
      }
      g.imageSmoothingEnabled = true; g.drawImage(brillo, 0, 0, W, H);
    }
    // 4. Viñeta para enfocar el centro.
    g.globalCompositeOperation = 'source-over';
    if ($('viñeta').checked) {
      const v = g.createRadialGradient(W / 2, H / 2, H * 0.4, W / 2, H / 2, W * 0.65);
      v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,0.45)');
      g.fillStyle = v; g.fillRect(0, 0, W, H);
    }
    $('ms').textContent = `Dibujo de este fotograma: ${(performance.now() - t0).toFixed(1)} ms (en esta computadora; medir en el teléfono).`;
    requestAnimationFrame(cuadro);
  }
  requestAnimationFrame(cuadro);
})();
