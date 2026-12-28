// Mugi sin pincel, Mugi hablando y Sumi hacia la izquierda, siempre desde los dibujos aprobados.
var LISTO;
(async () => {
  const C = 384;
  const cel = (sheet, f) => { const c = lienzo(C, C); c.g.drawImage(sheet, f % 4 * C, (f >> 2) * C, C, C, 0, 0, C, C); return c; };
  const at = (x, y) => (y * C + x) * 4;
  const hoja = (n) => lienzo(4 * C, Math.ceil(n / 4) * C);
  const LIN = [26, 24, 40];
  function punta(d) { for (let x = C - 1; x > 0; x--) for (let y = 0; y < C; y++) if (d[at(x, y) + 3] > 200) return { x, y }; }
  // Quita el pincel por una cápsula sobre su eje. La mano ya está dibujada entera delante: se conserva y se cierra su contorno.
  function sinPincel(c, fijo) {
    const im = c.g.getImageData(0, 0, C, C), d = im.data, p = punta(d);
    let best = -1, m = null;
    for (let oy = 62; oy <= 88; oy++) for (let ox = -62; ox <= -42; ox++) {
      let s = 0; const cx = p.x + ox, cy = p.y + oy;
      for (let j = -9; j <= 9; j++) for (let i = -9; i <= 9; i++) if (i * i + j * j <= 72) { const q = at(cx + i, cy + j); if (Math.abs(d[q] - 82) < 16 && Math.abs(d[q + 1] - 70) < 14 && Math.abs(d[q + 2] - 78) < 16) s++; }
      for (let k = 0; k < 40; k++) { const q = at(Math.round(cx + Math.cos(k / 6.366) * 11.5), Math.round(cy + Math.sin(k / 6.366) * 11.5)); if (d[q + 3] > 200 && d[q] + d[q + 1] + d[q + 2] < 130) s += 3; }
      s -= 4 * Math.hypot(ox + 52, oy - 75); if (s > best) { best = s; m = { x: cx, y: cy }; }
    }
    if (fijo === "mide") return [m.x - p.x, m.y - p.y];
    if (fijo && Math.hypot(m.x - p.x - fijo[0], m.y - p.y - fijo[1]) > 3) m = { x: p.x + fijo[0], y: p.y + fijo[1] };
    const L = Math.hypot(p.x - m.x, p.y - m.y), ux = (p.x - m.x) / L, uy = (p.y - m.y) / L, er = new Uint8Array(C * C);
    for (let y = m.y - 95; y < m.y + 50; y++) for (let x = m.x - 45; x < m.x + 70; x++) {
      const rx = x - m.x, ry = y - m.y, t = rx * ux + ry * uy, q = Math.abs(rx * uy - ry * ux), r = Math.hypot(rx, ry);
      if (r < 11) continue;
      const cap = t > 8 ? (t < 11 ? q < 10 : q < 27) : t < -5 && t > -50 ? q < 11 : false;
      const i = at(x, y); if (!cap || !d[i + 3]) continue;
      if (d[i + 2] > d[i + 1] + 45 && d[i] > 120) continue; // buzo violeta
      er[y * C + x] = 1; d[i + 3] = 0;
    }
    const orig = new Uint8ClampedArray(d);
    for (let y = m.y - 95; y < m.y + 50; y++) for (let x = m.x - 45; x < m.x + 70; x++) {
      if (!er[y * C + x]) continue; const r = Math.hypot(x - m.x, y - m.y); let borde = r < 13.2;
      for (let j = -3; j <= 3 && !borde; j++) for (let i = -3; i <= 3; i++) { const q = at(x + i, y + j); if (i * i + j * j < 11 && orig[q + 3] > 200 && orig[q] + orig[q + 1] + orig[q + 2] > 170 && !er[(y + j) * C + x + i]) { borde = true; break; } }
      if (borde) { const i = at(x, y); d[i] = LIN[0]; d[i + 1] = LIN[1]; d[i + 2] = LIN[2]; d[i + 3] = 255; }
    }
    // restos sueltos del pincel
    const v = new Uint8Array(C * C); for (let y = 0; y < C; y++) for (let x = 0; x < C; x++) { if (v[y * C + x] || d[at(x, y) + 3] < 20) continue; const st = [[x, y]], k = []; v[y * C + x] = 1; while (st.length) { const [a, b] = st.pop(); k.push(at(a, b)); for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = a + i, Y = b + j; if (X >= 0 && Y >= 0 && X < C && Y < C && !v[Y * C + X] && d[at(X, Y) + 3] >= 20) { v[Y * C + X] = 1; st.push([X, Y]); } } } if (k.length < 400) for (const i of k) d[i + 3] = 0; }
    c.g.putImageData(im, 0, 0); return c;
  }
  const A = {}; for (const [k, u] of Object.entries({ walk: "v11/ciclo11.png", idle: "v11/reposo09.png", stop: "v11/Mugi-paso-v08.png", happy: "mugi/expression_happy/spritesheet.png", sumi: "v11/Sumi.png", alegria: "v11/alegria.png", sorpresa: "v11/sorpresa.png", concentracion: "v11/concentracion.png", medio: "v11/medio.png", cerrado: "v11/cerrado.png" })) A[k] = await img(u);
  const pega = (h, c, f) => h.g.drawImage(c, f % 4 * C, (f >> 2) * C);

  // ---- boca abierta de la caminata sobre el reposo: se alinea la cabeza cuadro por cuadro
  const w0 = cel(A.walk, 0), wd = w0.g.getImageData(0, 0, C, C).data, habla = hoja(16), reposo = [];
  for (let f = 0; f < 16; f++) {
    const c = cel(A.idle, f), d = c.g.getImageData(0, 0, C, C).data; let b = 1e18, o = null;
    for (let oy = -16; oy <= 16; oy++) for (let ox = -34; ox <= 4; ox++) { let e = 0; for (let y = 62; y < 150; y += 3) for (let x = 100; x < 260; x += 3) { const p = at(x, y), q = at(x + ox, y + oy); e += Math.abs(wd[p] - d[q]) + Math.abs(wd[p + 1] - d[q + 1]) + Math.abs(wd[p + 3] - d[q + 3]); } if (e < b) { b = e; o = [ox, oy]; } }
    reposo.push(o);
    // hocico inferior: boca y mentón
    const g = c.g; g.save(); g.beginPath(); g.ellipse(231 + o[0], 171 + o[1], 21, 14, -.1, 0, 7); g.clip(); g.drawImage(w0, o[0], o[1]); g.restore();
    pega(habla, c, f);
  }
  NOTAS.push(reposo);
  guarda("mugi_habla.png", habla);
  for (const [k, n, h] of [["idle", 16, A.idle], ["walk", 12, A.walk], ["stop", 12, A.stop], ["happy", 16, A.happy], ["habla", 16, habla]]) { const s = hoja(n), ms = []; for (let f = 0; f < n; f++) ms.push(sinPincel(cel(h, f), "mide")); const med = [0, 1].map((i) => ms.map((m) => m[i]).sort((a, b) => a - b)[n >> 1]); NOTAS.push([k, med]); for (let f = 0; f < n; f++) pega(s, sinPincel(cel(h, f), k === "happy" ? null : med), f); guarda("mugi_" + k + "_sp.png", s); }

  // ---- Sumi hacia la izquierda: cuerpo girado, libro en la mano izquierda (cercana) y puntero en la derecha (lejana)
  const nombres = ["sumi", "alegria", "sorpresa", "concentracion", "medio", "cerrado"], sal = Object.fromEntries(nombres.map((n) => [n, hoja(12)]));
  const OSC = [46, 28, 22];
  for (let f = 0; f < 12; f++) {
    const base = cel(A.sumi, f), d = base.g.getImageData(0, 0, C, C).data;
    // puntero: componente crema más larga a la izquierda del torso
    const crema = (i) => d[i + 3] > 200 && d[i] > 195 && d[i + 1] > 165 && d[i + 2] > 130, vis = new Uint8Array(C * C); let palo = [];
    for (let y = 225; y < 365; y++) for (let x = 30; x < 215; x++) {
      if (vis[y * C + x] || !crema(at(x, y))) continue; const st = [[x, y]], comp = []; vis[y * C + x] = 1; let xm = 0;
      while (st.length) { const [a, b] = st.pop(); comp.push([a, b]); xm = Math.max(xm, a); for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]]) { const X = a + i, Y = b + j; if (X < 20 || Y < 200 || Y > 370) continue; if (!vis[Y * C + X] && crema(at(X, Y))) { vis[Y * C + X] = 1; st.push([X, Y]); } } }
      if (xm < 205 && comp.length > palo.length) palo = comp;
    }
    const top = palo.reduce((a, b) => b[1] < a[1] ? b : a, [0, 999]);
    // mano cercana: marrón oscuro sobre el extremo superior del palo
    let hx = 0, hy = 0, hn = 0; for (let y = top[1] - 34; y < top[1] + 4; y++) for (let x = top[0] - 22; x < top[0] + 22; x++) { const i = at(x, y); if (d[i] > 95 && d[i] < 150 && d[i + 1] > 55 && d[i + 1] < 92 && d[i + 2] < 78) { hx += x; hy += y; hn++; } }
    hx = Math.round(hx / hn); hy = Math.round(hy / hn);
    const hueco = new Uint8Array(C * C); for (const [x, y] of palo) for (let j = -7; j <= 7; j++) for (let i = -7; i <= 7; i++) if (i * i + j * j <= 50 && Math.hypot(x + i - hx, y + j - hy) > 15) hueco[(y + j) * C + x + i] = 1;
    // mano lejana
    let lx = 0, ly = 0, ln = 0; for (let y = 236; y < 290; y++) for (let x = 278; x < 322; x++) { const i = at(x, y); if (d[i + 3] > 200 && d[i] > 95 && d[i] < 150 && d[i + 1] > 55 && d[i + 1] < 92 && d[i + 2] < 78) { lx += x; ly += y; ln++; } }
    lx = Math.round(lx / ln); ly = Math.round(ly / ln);
    if (f % 4 === 0) NOTAS.push(["sumi", f, palo.length, top, hx, hy, hn, lx, ly, ln]);
    for (const n of nombres) {
      const c = cel(A[n], f), im = c.g.getImageData(0, 0, C, C), e = im.data;
      // 1) borra el puntero y completa con lo que lo rodea
      const h = hueco.slice(); let falta = 0; for (let i = 0; i < C * C; i++) if (h[i]) falta++;
      while (falta > 0) {
        const sig = []; for (let y = 200; y < 380; y++) for (let x = 20; x < 240; x++) { if (!h[y * C + x]) continue; const cs = []; for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) if (!h[(y + j) * C + x + i]) cs.push(at(x + i, y + j)); if (cs.length >= 2) { cs.sort((a, b) => (e[a] + e[a + 1] + e[a + 2] + e[a + 3] * 3) - (e[b] + e[b + 1] + e[b + 2] + e[b + 3] * 3)); const q = cs[cs.length >> 1]; sig.push([x, y, e[q], e[q + 1], e[q + 2], e[q + 3]]); } }
        if (!sig.length) break; for (const [x, y, r, g, b, a] of sig) { const i = at(x, y); e[i] = r; e[i + 1] = g; e[i + 2] = b; e[i + 3] = a; h[y * C + x] = 0; falta--; }
      }
      for (let y = 200; y < 380; y++) for (let x = 20; x < 240; x++) { const i = at(x, y); if (!hueco[y * C + x] || e[i + 3] < 200) continue; let b = 0; for (let j = -3; j <= 3 && !b; j++) for (let k = -3; k <= 3; k++) if (k * k + j * j < 10 && e[at(x + k, y + j) + 3] < 60) { b = 1; break; } if (b) { e[i] = OSC[0]; e[i + 1] = OSC[1]; e[i + 2] = OSC[2]; } }
      // 2) el libro de la mano lejana pasa a ser manga
      for (let y = ly - 52; y < ly + 12; y++) for (let x = lx - 32; x < lx + 6; x++) {
        const i = at(x, y); if (e[i + 3] < 200) continue; const r = e[i], g = e[i + 1], b = e[i + 2];
        if (r > 165 && g > 125 && r > b + 18 && x > 255) { const k = (x + y) % 9 < 1 ? 100 : 114; e[i] = k; e[i + 1] = k + 22; e[i + 2] = k - 2; }
      }
      c.g.putImageData(im, 0, 0);
      // 3) mano lejana suelta, para que quede delante del puntero
      const mano = lienzo(C, C), mi = mano.g.createImageData(C, C); for (let y = ly - 20; y < ly + 22; y++) for (let x = lx - 20; x < lx + 22; x++) { const i = at(x, y); if (Math.hypot(x - lx, y - ly) < 21 && e[i + 3] > 200 && e[i] < 150 && !(e[i + 1] > e[i] - 8)) for (let k = 0; k < 4; k++) mi.data[i + k] = e[i + k]; } mano.g.putImageData(mi, 0, 0);
      const px = (x, y, w, hh, col) => { c.g.fillStyle = col; c.g.fillRect(Math.round(x), Math.round(y), w, hh); };
      const palito = (x0, y0, x1, y1) => { const N = 60; for (const [gr, col] of [[10, "rgb(46,28,22)"], [5, "#F3DEC0"]]) for (let k = 0; k <= N; k++) px(Math.round((x0 + (x1 - x0) * k / N) / 2) * 2 - gr / 2, Math.round((y0 + (y1 - y0) * k / N) / 2) * 2 - gr / 2, gr, gr, col); };
      palito(lx - 6, ly + 14, lx + 22, ly - 52); c.g.drawImage(mano, 0, 0);
      // 4) libro cerrado en la mano cercana, colgando con el brazo
      const mc = lienzo(C, C), md = mc.g.createImageData(C, C); for (let y = hy - 22; y < hy + 24; y++) for (let x = hx - 22; x < hx + 22; x++) { const i = at(x, y); if (Math.hypot(x - hx, y - hy) < 19 && e[i + 3] > 200 && e[i] < 150 && !(e[i + 1] > e[i] - 8)) for (let k = 0; k < 4; k++) md.data[i + k] = e[i + k]; } mc.g.putImageData(md, 0, 0);
      const bx = hx - 17, by = hy - 2; px(bx - 3, by - 3, 38, 46, "rgb(46,28,22)"); px(bx, by, 32, 40, "#CFAA7A"); px(bx, by, 6, 40, "#A67C52"); px(bx + 27, by + 2, 5, 36, "#F3E3C8"); px(bx + 10, by + 6, 13, 3, "#A67C52"); px(bx, by + 36, 32, 4, "#B98F60");
      c.g.drawImage(mc, 0, 0);
      const s = sal[n].g; s.save(); s.translate((f % 4 + 1) * C, (f >> 2) * C); s.scale(-1, 1); s.drawImage(c, 0, 0); s.restore();
    }
  }
  for (const n of nombres) guarda("sumi_izq_" + n + ".png", sal[n]);
  LISTO = 1;
})();
