// Fondos en capas a partir de los de Gemini: tramo sin tren, primer plano, banco suelto, estación de día y andén sin torniquetes.
var LISTO;
(async () => {
  const P = copia(await img("escena/panorama.jpg")), A = copia(await img("escena/anden.png")), X0 = 1251, W = 1704, H = 1024;
  // ---- tramo de columna a columna (sin tren pintado)
  const tr = lienzo(W, H); tr.g.drawImage(P, -X0, 0); guarda("tramo.jpg", tr, .94);
  // ---- primer plano: lo que queda delante del tren
  const RECT = [[0, 0, W, 184], [0, 783, W, H - 783], [0, 0, 15, 812], [0, 786, 26, 26], [856, 0, 32, 812], [845, 786, 54, 26], [1689, 0, 15, 812], [1678, 786, 26, 26],
    [261, 243, 310, 147], [296, 180, 14, 64], [526, 180, 14, 64], [1156, 237, 242, 76], [1192, 180, 12, 58], [1354, 180, 13, 58], [45, 647, 88, 148]];
  const frente = (src) => { const c = lienzo(W, H); for (const [x, y, w, h] of RECT) c.g.drawImage(src, x, y, w, h, x, y, w, h); return c; };
  guarda("tramo_frente.png", frente(tr));
  // ---- banco suelto: madera y patas, sin la baranda que se ve entre medio
  const bx = 1004, by = 692, b = lienzo(232, 124); b.g.drawImage(P, -bx, -by);
  { const n = lienzo(232, 124), cp = (x, y, w, h) => n.g.drawImage(b, x - bx, y - by, w, h, x - bx, y - by, w, h);
    n.g.fillStyle = "#171c2a"; for (const [x, w, h] of [[1017, 11, 42], [1035, 9, 34], [1195, 11, 42], [1210, 9, 34]]) { n.g.fillRect(x - bx, 764 - by, w, h); n.g.fillStyle = "#39404f"; n.g.fillRect(x - bx + 3, 766 - by, w - 7, h - 4); n.g.fillStyle = "#171c2a"; }
    n.g.fillRect(1040 - bx, 742 - by, 6, 12); n.g.fillRect(1206 - bx, 742 - by, 6, 12);
    cp(1031, 704, 191, 42); cp(1015, 752, 206, 17); b.g.clearRect(0, 0, 232, 124); b.g.drawImage(n, 0, 0); }
  guarda("banco.png", b);
  // ---- estación de día: mismo dibujo, otra luz
  const dia = copia(tr), im = dia.g.getImageData(0, 0, W, H), d = im.data, mez = (a, b, k) => a + (b - a) * k;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = (y * W + x) * 4; let r = d[i], g = d[i + 1], b = d[i + 2]; const enRect = RECT.some(([a, c, w, h]) => x >= a && x < a + w && y >= c && y < c + h);
    if (!enRect && y >= 184 && y < 783) {
      const lum = .3 * r + .59 * g + .11 * b, t = (y - 184) / 420;
      const cielo = y < 600 && (r > 168 && r > b + 26 && g > 92 && g < 196 && !(r > 225 && g > 178) || (y < 330 && b > 88 && lum > 84));
      if (cielo) { const nube = r > 205 && y < 300 ? 1 : 0; const c = nube ? [250, 252, 255] : [mez(108, 205, t), mez(178, 232, t), mez(232, 246, t)]; const q = nube ? .92 + (r - 205) / 600 : 1; r = c[0] * q; g = c[1] * q; b = c[2] * q; }
      else if (r > 190 && g > 140 && b < 150) { r = 196; g = 220; b = 232; } // ventanas apagadas
      else { const k = y < 690 ? .5 : .28; r = mez(r * 1.3, 176, k); g = mez(g * 1.36, 200, k); b = mez(b * 1.28, 216, k); }
    } else { r = r * 1.22 + 10; g = g * 1.22 + 12; b = b * 1.2 + 14; }
    d[i] = r; d[i + 1] = g; d[i + 2] = b;
  }
  dia.g.putImageData(im, 0, 0);
  const s = lienzo(871, H); s.g.drawImage(dia, 0, 0); guarda("dia.jpg", s, .94);
  const sf = lienzo(871, H); sf.g.drawImage(frente(dia), 0, 0); guarda("dia_frente.png", sf);
  // ---- andén final sin torniquetes: pared, puerta y piso se completan con lo que los rodea
  { const g = A.g, x0 = 922, x1 = 1255, y0 = 429, im = g.getImageData(0, 0, A.width, A.height), d = im.data, w = A.width, px = (x, y) => (y * w + x) * 4, rnd = (a, b) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5; return v - Math.floor(v); };
    const PISO = 499, orig = new Uint8ClampedArray(d), piso = [0, 0, 0]; for (let x = x0; x < x1; x++) for (let k = 0; k < 3; k++) piso[k] += orig[px(x, 527) + k] / (x1 - x0);
    for (let x = x0; x < x1; x++) {
      const col = (X) => { const m = [0, 0, 0]; for (let y = 422; y < 428; y++) for (let k = 0; k < 3; k++) m[k] += orig[px(X, y) + k] / 6; return m; }, yo = col(x), vec = []; for (let q = -14; q <= 14; q++) { const v = col(Math.min(x1, Math.max(x0, x + q))); if (Math.abs(v[0] - yo[0]) < 22) vec.push(v); } vec.sort((a, b) => a[0] - b[0]); const m = Math.abs(yo[0] - vec[vec.length >> 1][0]) > 16 ? yo : vec[vec.length >> 1];
      for (let y = y0; y < 520; y++) {
        const i = px(x, y), bl = rnd(x >> 1, y >> 1), sombra = 1 - Math.max(0, y - 455) / 44 * .16; let c;
        if (y < PISO - 4) c = m.map((v) => v * sombra + (bl > .86 ? -4 : bl < .1 ? 3 : 0));
        else if (y < PISO) c = m.map((v) => v * (y === PISO - 4 ? .55 : .7));
        else { const f = .8 + (y - PISO) / 21 * .18 + (bl > .9 ? -.03 : 0), jun = Math.abs(((x - 960 - (520 - y) * .9) % 72 + 72) % 72) < 1 || y === 509 ? .8 : 1; c = piso.map((v) => v * f * jun); }
        for (let k = 0; k < 3; k++) d[i + k] = c[k];
      }
    }
    g.putImageData(im, 0, 0); guarda("anden_limpio.png", A); }
  LISTO = 1;
})();
