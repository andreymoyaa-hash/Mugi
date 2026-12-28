/*
 * Escenarios de la v03, por capas. El recorrido empieza en el andén de la pared (el mismo de la foto, con la maceta rota)
 * y sigue por los tramos que se repiten de columna a columna. El tren es un dibujo aparte.
 * La foto del álbum se compone con el mismo andén: gris, y con cada color que se recupera por separado.
 */
(function (root) {
  const { U, loadImage, canvas } = root.MugiActores, GROUND = 438;
  const IMG = {}, A = 2 * U; // A: tamaño lógico de un píxel de los objetos (la misma densidad que el fondo)
  const TRAMO = 1704 * U, BANCA = { x: 246, w: 132, h: 68 };
  const UNE = 1117;                                   // la columna donde el andén de la pared se une con los tramos
  const TRAMOS = 4, PATH_W = Math.floor(UNE + TRAMO * TRAMOS);
  const ANDEN = { w: 1344 * (2240 / 1344) * U, h: 756 * (2240 / 1344) * U, y: -118 * U };
  const BANCO = 735;                                  // borde izquierdo del banco en el recorrido
  const DEL_ANDEN = ["gota.png", "jefe_asagao.png", "frasco_tinta.png"];
  const V3 = ["maceta_asagao_rota_hi.png", "charco_reflejo_verde.png", "charco_seco.png", "tarjeta_sumi.png", "tarjeta_mugi.png", "telefono_pequeno.png", "foto_viaje_puente_rojo.png", "foto_viaje_callejon_faroles.png", "etiqueta_gastada_vacia.png", "etiquetas_reverso_vacias.png", "esquina_doblada_hilos.png", "album_inclinado_reflejo.png", "sello_asagao_cerrado.png", "sello_asagao_liberado.png", "sello_asagao_brillo.png", "maquina.png", "portada_interior_gastada.png", "tapa_cerrada_base.png", "cinta_sujecion.png", "pincel_removible.png"];
  const V2 = ["tramo.jpg", "tramo_frente.png", "banco.png", "anden_limpio.png", "tren_interior.png", "tren_cuerpo.png", "tren_hoja.png", "vagon.png", "correa.png", "ciudad_lejos_tarde.png", "ciudad_cerca_tarde.png", "salida_cerca.png", "salida_lejos.png", "salida_lector.png", "salida_aleta.png", "pincel.png", "album_cerrado.png", "album_con_pincel.png", "album_abierto.png", "corazon.png", "corazon_vacio.png"];

  // Valijas del andén, dibujadas a la misma densidad que el tren y el banco.
  let valijas = null;
  function drawValijas(ctx, x, w) {
    if (!valijas) {
      const c = canvas(70, 84), g = c.getContext("2d"), R = (a, b, q, h, col) => { g.fillStyle = col; g.fillRect(a, b, q, h); }, RR = (a, b, q, h, col, e = 2) => { R(a + e, b, q - e * 2, h, col); R(a, b + e, q, h - e * 2, col); R(a + 1, b + 1, q - 2, h - 2, col); };
      const O = "#1B1A2E", ruido = (a, b, q, h, col, k) => { for (let j = b; j < b + h; j += 2) for (let i = a; i < a + q; i += 2) if ((Math.sin(i * 12.9 + j * 78.2) * 43758 % 1 + 1) % 1 < k) R(i, j, 2, 2, col); };
      // valija rígida: nervaduras, herrajes, ruedas y una calcomanía
      for (const q of [8, 52]) { R(q, 78, 9, 6, O); R(q + 2, 79, 5, 4, "#4A5162"); }
      RR(2, 37, 66, 43, O, 4); RR(4, 39, 62, 39, "#7D69B0", 3); R(5, 40, 60, 3, "#B9A6E6"); R(4, 70, 62, 7, "#5F4D92"); ruido(6, 44, 58, 26, "#8874BC", .16);
      for (const q of [14, 24, 34, 44, 54]) { R(q, 43, 1, 32, "#5A4A8C"); R(q + 1, 43, 2, 32, "#9D8AD0"); }
      for (const [a, b] of [[4, 39], [60, 39], [4, 71], [60, 71]]) { R(a, b, 6, 7, "#3B3560"); R(a + 1, b + 1, 3, 2, "#C9C1E6"); }
      RR(36, 50, 18, 14, "#F4F1E9", 1); R(38, 52, 14, 6, "#8ED9CB"); R(38, 56, 14, 4, "#3E9A8A"); R(43, 53, 4, 4, "#EE6A5B"); R(28, 37, 14, 4, O); R(29, 38, 12, 2, "#D8A848");
      // bolso de cuero: correas, hebillas y etiqueta
      R(24, 3, 22, 3, O); R(22, 5, 4, 7, O); R(44, 5, 4, 7, O); R(25, 4, 20, 1, "#8E5638");
      RR(8, 10, 54, 29, O, 4); RR(10, 12, 50, 25, "#C8693F", 3); R(12, 12, 46, 3, "#EBA072"); R(10, 31, 50, 5, "#94482C"); ruido(12, 16, 46, 15, "#D67B4E", .2); R(10, 21, 50, 1, "#7E3C27"); R(10, 22, 50, 1, "#E08A5C");
      for (const q of [18, 45]) { R(q - 1, 12, 8, 25, "#6B3423"); R(q, 12, 6, 25, "#8E4A30"); R(q, 12, 1, 25, "#B06A48"); RR(q - 1, 20, 8, 7, "#E8C36A", 1); R(q + 1, 22, 4, 3, "#6B3423"); }
      R(32, 24, 1, 5, O); RR(29, 28, 9, 7, "#F4F1E9", 1); R(31, 30, 5, 1, "#5C6270"); R(31, 32, 4, 1, "#5C6270"); valijas = c;
    }
    ctx.save(); ctx.globalAlpha = .3; ctx.fillStyle = "#161F2B"; for (let i = 0; i < 4; i++) ctx.fillRect(Math.round(x - 8 + i * 5), GROUND - 2 + i * 2, w + 24 - i * 10, 2); ctx.restore();
    pon(ctx, valijas, x + w / 2 - 35 * A, GROUND + 2 - 84 * A);
  }

  async function load() {
    const trae = async (dir, f) => { IMG[f.split(".")[0]] = await loadImage(dir + f); };
    await Promise.all([...DEL_ANDEN.map((f) => trae("art/escena/", f)), ...V2.map((f) => trae("art/v02/", f)), ...V3.map((f) => trae("art/v03/", f))]);
    armaAnden(); armaObjetos();
    for (const k of ["gota", "jefe_asagao"]) IMG[k + "_luz"] = silhouette(IMG[k]);
    fotos();
  }
  function silhouette(img, color = "#E9FFF3") {
    const c = canvas(img.width, img.height), g = c.getContext("2d");
    g.drawImage(img, 0, 0); g.globalCompositeOperation = "source-in"; g.fillStyle = color; g.fillRect(0, 0, c.width, c.height); return c;
  }
  // Objeto en pixel art: px,py en lógicos; siempre a escala A, sin suavizado y en píxeles enteros del dispositivo.
  function pon(ctx, img, x, y, k = 1, sx = 0, sy = 0, sw = img.width, sh = img.height) {
    const m = ctx.getTransform(), l = Math.round(m.a * x + m.e), t = Math.round(m.d * y + m.f);
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.imageSmoothingEnabled = false;
    ctx.drawImage(img, sx, sy, sw, sh, l, t, Math.round(m.a * (x + sw * A * k) + m.e) - l, Math.round(m.d * (y + sh * A * k) + m.f) - t); ctx.restore();
  }

  // ---- fondos repetidos de columna a columna
  function tira(ctx, img, ancho, n, cam, W) {
    const m = ctx.getTransform(), dev = (x) => Math.round(m.a * x + m.e);
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = "high";
    for (let i = 0; i < n; i++) { const x0 = i * ancho - cam, x1 = x0 + ancho; if (x1 < -20 || x0 > W + 20) continue; ctx.drawImage(img, 0, 0, img.width, 1024, dev(x0), Math.round(m.f), dev(x1) - dev(x0), Math.round(1024 * U * m.d)); }
    ctx.restore();
  }
  function letrero(ctx, x, grande, chico) {
    ctx.fillStyle = "#22303F"; ctx.textAlign = "center";
    ctx.font = "800 24px 'M PLUS Rounded 1c', sans-serif"; ctx.fillText(grande, x, 156); ctx.font = "700 11px 'M PLUS Rounded 1c', sans-serif"; ctx.fillText(chico, x, 172);
  }
  const CARTEL = (1666 - 1251) * U;
  // capa: "fondo" | "frente". El tren pasa entre las dos.
  function drawTramos(ctx, cam, W, capa = "fondo") {
    tira(ctx, capa === "frente" ? IMG.tramo_frente : IMG.tramo, TRAMO, TRAMOS, cam, W);
    for (let i = 0; i < TRAMOS; i++) { const x = i * TRAMO + CARTEL - cam; if (x > -120 && x < W + 120) letrero(ctx, x, "朝顔駅", "（あさがおえき）"); }
  }
  function drawBanco(ctx, cam) {
    const m = ctx.getTransform(), x = BANCO - cam; if (x < -140 || x > 1000) return;
    ctx.fillStyle = "rgba(20,24,36,.35)"; ctx.fillRect(x + 4, 421, 118, 5);
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = "high"; ctx.drawImage(IMG.banco, Math.round(m.a * x + m.e), Math.round(m.d * 692 * U + m.f), Math.round(232 * U * m.a), Math.round(124 * U * m.d)); ctx.restore();
  }
  // Andén de la pared + tramos. La costura queda detrás de una columna y el piso se funde en unos pocos píxeles.
  let orilla = null;
  function drawPath(ctx, cam, W) {
    if (cam + W > UNE) drawTramos(ctx, cam - UNE, W);
    if (cam > UNE + 70) return;
    ctx.save(); ctx.beginPath(); ctx.rect(-cam - 2, 0, UNE + 11 + 2, 540); ctx.rect(-cam - 2, 398, UNE + 20 + 2, 142); ctx.clip(); drawAnden(ctx, cam); ctx.restore();
    if (cam + W > UNE) ctx.drawImage(orilla, UNE + 20 - cam, 412, 45, 128);
  }
  // Placa del andén: la de Asagao, con la misma grieta que muestra la foto.
  function armaAnden() {
    const c = canvas(1344, 756), g = c.getContext("2d"); g.drawImage(IMG.anden_limpio, 0, 0);
    g.imageSmoothingEnabled = true; g.drawImage(IMG.maceta_asagao_rota_hi, 6, 158, 44, 46, 453.6 + 6 * .81, 361 + 158 * .808, 44 * .81, 46 * .808); IMG.anden = c;
    orilla = canvas(90, 256); const o = orilla.getContext("2d"); o.scale(2, 2); o.translate(-(UNE + 20), -412); o.drawImage(c, 0, ANDEN.y, ANDEN.w, ANDEN.h); o.setTransform(1, 0, 0, 1, 0, 0); o.globalCompositeOperation = "destination-in"; const q = o.createLinearGradient(0, 0, 90, 0); q.addColorStop(0, "#000"); q.addColorStop(1, "rgba(0,0,0,0)"); o.fillStyle = q; o.fillRect(0, 0, 90, 256);
  }
  // El álbum azul de la entrega, llevado al tamaño que tiene sobre la banca; y una maceta sin la esquina rota para el recorrido.
  function armaObjetos() {
    for (const [n, con] of [["mini_album", 0], ["mini_album_pincel", 1]]) { const c = IMG[n] = canvas(36, 36), g = c.getContext("2d", { willReadFrequently: true }); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = "high"; g.drawImage(IMG.tapa_cerrada_base, 0, 0, 36, 36); if (con) { g.drawImage(IMG.pincel_removible, 2, 1, 6, 33); g.drawImage(IMG.cinta_sujecion, 0, 0, 36, 36); } const im = g.getImageData(0, 0, 36, 36); for (let i = 3; i < im.data.length; i += 4) im.data[i] = im.data[i] > 110 ? 255 : 0; g.putImageData(im, 0, 0); }
    const m = IMG.maceta_asagao_rota_hi, c = IMG.maceta_sana = canvas(m.width, m.height), g = c.getContext("2d"); g.drawImage(m, 0, 0); g.drawImage(m, 104, 158, 44, 46, 6, 158, 44, 46);
  }
  function drawAlbumMini(ctx, x, y, con, w = 56) { ctx.save(); ctx.imageSmoothingEnabled = false; ctx.drawImage(IMG[con ? "mini_album_pincel" : "mini_album"], x - w / 2, y - w * .93, w, w); ctx.restore(); }
  function drawAnden(ctx, cam) { ctx.save(); ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = "high"; ctx.drawImage(IMG.anden, -cam, ANDEN.y, ANDEN.w, ANDEN.h); ctx.restore(); apaga(ctx, cam, 0); }
  function apaga(ctx, cam, lit) { // cartel de la salida: apagado mientras falta
    const x = 1068 * (2240 / 1344) * U - cam, y = ANDEN.y + 226 * (2240 / 1344) * U;
    if (lit < 1) { ctx.fillStyle = `rgba(58,62,74,${.72 * (1 - lit)})`; ctx.fillRect(x - 57, y - 19, 114, 37); }
    ctx.textAlign = "center"; ctx.font = "800 24px 'M PLUS Rounded 1c', sans-serif"; ctx.fillStyle = `rgba(34,48,63,${.16 + .84 * lit})`; ctx.fillText("出口", x, y + 8);
  }
  function drawArena(ctx, cam, lit) {
    ctx.save(); ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = "high"; ctx.drawImage(IMG.anden, -cam, ANDEN.y, ANDEN.w, ANDEN.h); ctx.restore(); apaga(ctx, cam, lit);
  }

  // ================= tren =================
  const TREN = { w: 1744 * A, h: 250 * A, y: 413 - 246 * A, puerta: 165 * A, piso: 411 };
  const PUERTAS = [165, 465, 765, 979, 1279, 1579];
  // x: punta de la trompa. abre 0..1: hojas. Dentro se dibuja a quien esté en el vagón; la carrocería lo tapa.
  function drawTren(ctx, x, abre, W, dentro) {
    const INT = IMG.tren_interior, HOJA = IMG.tren_hoja;
    const l = x - TREN.w; if (x < -20 || l > W + 20) return;
    pon(ctx, INT, l, TREN.y); if (dentro) dentro();
    const y = TREN.y + 71 * A, dx = Math.round(50 * abre) * A;
    for (const p of PUERTAS) { const c = x - p * A; if (c < -120 || c > W + 120) continue; const q = p === 165 ? dx : 0;
      pon(ctx, HOJA, c - 52 * A - q, y);
      ctx.save(); ctx.translate(2 * c, 0); ctx.scale(-1, 1); espejo(ctx, HOJA, c - 52 * A - q, y); ctx.restore(); }
    pon(ctx, IMG.tren_cuerpo, l, TREN.y);
    ctx.font = "700 9px 'M PLUS Rounded 1c', sans-serif"; ctx.fillStyle = "#F6B75A"; ctx.textAlign = "center"; for (const p of [305, 1119]) ctx.fillText("あさがお", x - p * A, TREN.y + 52 * A);
  }
  function espejo(ctx, img, x, y) { ctx.save(); ctx.imageSmoothingEnabled = false; ctx.drawImage(img, x, y, img.width * A, img.height * A); ctx.restore(); }
  // Reflejo de ventanas y puertas sobre el piso del andén, y el haz de los faros.
  function luzTren(ctx, x, abre, W) {
    ctx.save(); ctx.globalCompositeOperation = "lighter";
    for (const p of PUERTAS) { const c = x - p * A; if (c < -120 || c > W + 120) continue; const k = p === 165 ? .10 + .16 * abre : .10; for (let i = 0; i < 9; i++) { ctx.fillStyle = `rgba(255,222,150,${k * (1 - i / 9)})`; ctx.fillRect(c - 46 - i * 3, 415 + i * 4, 92 + i * 6, 4); } }
    if (x < W + 60) for (let i = 0; i < 12; i++) { ctx.fillStyle = `rgba(255,240,200,${.085 * (1 - i / 12)})`; ctx.fillRect(x - 6 + i * 15, 352 - i * 3, 15, 22 + i * 7); }
    ctx.restore();
  }

  // ================= dentro del vagón =================
  const mez = (a, b, k) => a.map((v, i) => Math.round(v + (b[i] - v) * k));
  function drawVagon(ctx, W, t, dia, hamaca, gente) { // dia 1..0: del celeste al atardecer
    const g = ctx.createLinearGradient(0, 130, 0, 300), rgb = (c) => `rgb(${c})`, k = 1 - dia;
    g.addColorStop(0, rgb(mez([118, 186, 236], [96, 104, 156], k))); g.addColorStop(.55, rgb(mez([176, 220, 244], [226, 140, 112], k))); g.addColorStop(1, rgb(mez([214, 238, 248], [250, 186, 116], k)));
    ctx.fillStyle = g; ctx.fillRect(60, 120, 760, 180);
    ctx.save(); ctx.beginPath(); ctx.rect(66, 126, 740, 170); ctx.clip();
    for (const [n, v, y] of [["ciudad_lejos", 90, 285], ["ciudad_cerca", 330, 296]]) { const i = IMG[n + "_tarde"], w = i.width * A; for (let x = -((t * v) % w); x < 830; x += w) pon(ctx, i, x, y - i.height * A); }
    ctx.globalAlpha = 1; ctx.restore();
    pon(ctx, IMG.vagon, 0, 0);
    // pantalla: el texto pasa como en un tren de verdad
    ctx.save(); ctx.beginPath(); ctx.rect(673, 79, 164, 26); ctx.clip(); ctx.font = "700 17px 'M PLUS Rounded 1c', sans-serif"; ctx.fillStyle = "#F6B75A"; ctx.textAlign = "left"; ctx.fillText("つぎは　・・・　　　Próxima parada: ・・・", 690 - ((t * 46) % 420) + 60, 98); ctx.restore();
    if (k > 0) { ctx.fillStyle = `rgba(226,120,70,${.10 * k})`; ctx.fillRect(0, 0, W, 540); }
    gente();
    for (let i = 0; i < 9; i++) { const x = 40 + i * 68, o = Math.round(Math.sin(t * 2.1 + i * .35) * hamaca) * A; for (let j = 0; j < 6; j++) pon(ctx, IMG.correa, x + o * j / 5, 62 + j * 10 * A, 1, 0, j * 10, 17, Math.min(10, 58 - j * 10)); }
  }

  // ================= salida con lector IC =================
  // forma 0..1: cuánto se materializó. ausente = 0; recuperada = 1. Las piezas llegan de a bloques y en orden.
  const RUIDO = (i, j) => { const v = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return v - Math.floor(v); };
  function bloques(ctx, img, x, y, k, t) {
    if (k <= 0) return; if (k >= 1) return pon(ctx, img, x, y);
    const n = 6; for (let j = 0; j < img.height; j += n) for (let i = 0; i < img.width; i += n) {
      const q = RUIDO(i, j) * .45 + (1 - j / img.height) * .4 + .1, f = (k - q) / .12; if (f <= 0) continue;
      if (f < 1) { ctx.fillStyle = f < .5 ? "#26457A" : "#8ED9CB"; ctx.fillRect(x + i * A, y + j * A - (1 - f) * 16, n * A, n * A); } else pon(ctx, img, x + i * A, y + j * A, 1, i, j, Math.min(n, img.width - i), Math.min(n, img.height - j));
    }
  }
  const SAL = { w: 150 * A, h: 104 * A };
  function salidaLejos(ctx, x, piso, forma, abre, t, estado) {
    const l = x - SAL.w / 2;
    if (forma < 1) hueco(ctx, x, piso, 1 - forma, t);
    bloques(ctx, IMG.salida_lejos, l + 26, piso - SAL.h - 14, Math.min(1, forma * 1.5), t);
    if (forma > .7) { const k = Math.min(1, (forma - .7) / .25) * (1 - abre), s = Math.round(15 * k); // las aletas salen de los muebles
      if (s > 0) { pon(ctx, IMG.salida_aleta, l + 74 + (15 - s) * A * .2, piso - 72 + (15 - s) * A * .72, 1, 15 - s, 0, s, 58); pon(ctx, IMG.salida_aleta, l + 74 + 15 * A + (15 - s) * A, piso - 72 - (15 - s) * A * .72, 1, 15, 0, s, 58); } }
  }
  function salidaCerca(ctx, x, piso, forma, abre, t, luz) {
    const l = x - SAL.w / 2, y = piso - SAL.h + 14, k = Math.max(0, Math.min(1, (forma - .12) / .72)); bloques(ctx, IMG.salida_cerca, l, y, k, t);
    if (k < 1) return;
    // indicador: rojo cruz / verde flecha, con luz que late al activarse
    const ix = l + 58 * A, iy = y + 28 * A, on = forma >= 1, col = !on ? "#3A4152" : luz ? "#4FD08A" : "#E8734A", px = (i, j, w = 1, h = 1) => ctx.fillRect(ix + i * A, iy + j * A, w * A, h * A);
    ctx.fillStyle = "#242838"; ctx.fillRect(ix - A, iy - A, 34 * A, 8 * A); ctx.fillStyle = col; ctx.fillRect(ix, iy, 32 * A, 6 * A); ctx.fillStyle = "#F4F1E9";
    if (on && luz) { const o = Math.floor(t * 6) % 3 * 8; for (const b of [0, 8, 16]) { ctx.globalAlpha = b === o ? 1 : .45; for (let i = 0; i < 3; i++) { px(4 + b + i, i); px(4 + b + i, 5 - i); } } ctx.globalAlpha = 1; } else if (on) { px(12, 2, 8, 2); }
    if (on) { const r = 5 + Math.sin(t * 4) * 2, cx = l + 24 * A, cy = y + 24 * A; ctx.save(); ctx.globalCompositeOperation = "lighter"; ctx.fillStyle = `rgba(90,170,255,${.16 + .08 * Math.sin(t * 4)})`; for (let i = 0; i < 4; i++) ctx.fillRect(cx - 20 - r + i * 5, cy - 16 - r + i * 4, 40 + r * 2 - i * 10, 32 + r * 2 - i * 8); ctx.restore(); }
  }
  // Ausente: queda la marca de tinta en el piso y un contorno que no termina de cerrarse.
  function hueco(ctx, x, piso, k, t) {
    ctx.save(); ctx.globalAlpha = Math.min(1, k * 1.4);
    ctx.fillStyle = "#0E1B3A"; for (let i = 0; i < 28; i++) { const q = i / 27 * 2 - 1, h = Math.round(Math.sqrt(Math.max(0, 1 - q * q)) * 6 + RUIDO(i, 3) * 3) * 2; ctx.fillRect(x - 84 + i * 6, piso + 4 - h / 2, 6, h); }
    ctx.fillStyle = "#4C78C8"; for (let i = 0; i < 5; i++) ctx.fillRect(Math.round(x - 60 + i * 26 + Math.sin(t * 2 + i) * 3), piso + (i % 2) * 3, 9, 2);
    const w = 142, h = 78; ctx.fillStyle = "#26457A"; const d = Math.floor(t * 5); for (let i = 0; i < w; i += 6) for (const y of [0, h]) if (RUIDO(i + d * 0, y) > .35 && (i / 6 + d) % 5) ctx.fillRect(x - w / 2 + i, piso + 6 - y, 4, 3); for (let j = 6; j < h; j += 6) for (const q of [0, w]) if ((j / 6 + d + q) % 4 > .5) ctx.fillRect(x - w / 2 + q, piso + 6 - j, 3, 4);
    for (let i = 0; i < 7; i++) { const c = (t * .35 + RUIDO(i, 9)) % 1; ctx.globalAlpha = k * (1 - c); ctx.fillStyle = i % 2 ? "#7C6BE0" : "#26457A"; ctx.fillRect(Math.round(x - 60 + RUIDO(i, 2) * 120), Math.round(piso - c * 74), 4, 4); }
    ctx.restore();
  }

  // ================= la foto del andén: el mismo lugar, con la maceta, el poste y la salida =================
  // Encuadre en coordenadas del andén. Cada color recuperado es una capa aparte.
  const FOTO = { x: 372, y: 90, w: 700, h: 391, esc: .5 }, GATE = 960;
  const MACETA = { x: 398, y: 255, w: 146, h: 150 }, LECTOR = { x: 872, y: 322, w: 178, h: 132 };
  function fotos() {
    const F = IMG.fotos = {}, w = FOTO.w * FOTO.esc, h = Math.round(FOTO.h * FOTO.esc), nueva = (fn) => { const c = canvas(w, h), g = c.getContext("2d", { willReadFrequently: true }); g.imageSmoothingQuality = "high"; g.setTransform(FOTO.esc, 0, 0, FOTO.esc, -FOTO.x * FOTO.esc, -FOTO.y * FOTO.esc); fn(g); g.setTransform(1, 0, 0, 1, 0, 0); return c; };
    F.sin = nueva((g) => drawArena(g, 0, 0));
    F.color = nueva((g) => { drawArena(g, 0, 1); salidaLejos(g, GATE, GROUND, 1, 0, 0); salidaCerca(g, GATE, GROUND, 1, 0, 0, false); });
    const gris = (src, a, b) => { const c = canvas(w, h), g = c.getContext("2d"); g.drawImage(src, 0, 0); const im = g.getImageData(0, 0, w, h), d = im.data; for (let i = 0; i < d.length; i += 4) { const l = (d[i] * .3 + d[i + 1] * .59 + d[i + 2] * .11) * a + b; d[i] = l; d[i + 1] = l * 1.005; d[i + 2] = l * 1.05; } g.putImageData(im, 0, 0); return c; };
    F.gris = gris(F.sin, .72, 46);
    // el torniquete, apenas visible: solo su dibujo, en gris de papel
    const solo = nueva((g) => { salidaLejos(g, GATE, GROUND, 1, 0, 0); salidaCerca(g, GATE, GROUND, 1, 0, 0, false); });
    F.lector = solo; { const g = F.gris.getContext("2d"); g.globalAlpha = .5; const k = gris(solo, .5, 118); const m = canvas(w, h), q = m.getContext("2d"); q.drawImage(k, 0, 0); q.globalCompositeOperation = "destination-in"; q.drawImage(solo, 0, 0); g.drawImage(m, 0, 0); }
    // máscaras: la maceta entera y solo las ventanas encendidas
    const masc = (fn) => { const c = canvas(w, h), g = c.getContext("2d"), s0 = F.sin.getContext("2d").getImageData(0, 0, w, h), d = s0.data; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = (y * w + x) * 4; if (!fn(x / FOTO.esc + FOTO.x, y / FOTO.esc + FOTO.y, d[i], d[i + 1], d[i + 2])) d[i + 3] = 0; } g.putImageData(s0, 0, 0); return c; };
    F.flor = masc((x, y, a, b, c) => x > MACETA.x && x < MACETA.x + MACETA.w && y > MACETA.y && y < MACETA.y + MACETA.h && (c > a * 1.08 || b > a * 1.04 && y < 375 || y > 366));
    // ventanas: las de las casas, y en los edificios solo los puntos claros rodeados de pared oscura (el cielo no cuenta)
    { // cada ventana es un punto más claro que la pared que lo rodea; el cielo y los tejados no tienen ese contraste
      const c = canvas(w, h), g = c.getContext("2d"), q = F.sin.getContext("2d").getImageData(0, 0, w, h), b = q.data, o = g.createImageData(w, h), rojo = (i, j) => b[(Math.max(0, Math.min(h - 1, j)) * w + Math.max(0, Math.min(w - 1, i))) * 4];
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
        const x = i / FOTO.esc + FOTO.x, y = j / FOTO.esc + FOTO.y, n = (j * w + i) * 4; if (x > 760 || y < 170 || y > 372 || x > MACETA.x && x < MACETA.x + MACETA.w && y > 262 || x > 655 && x < 712 && y > 205 && y < 292) continue;
        if (b[n] < 125 || b[n] < b[n + 2] * 1.25) continue; let osc = 0; for (const [u, v] of [[-3, 0], [3, 0], [0, -3], [0, 3], [-5, 0], [5, 0], [0, -5], [0, 5]]) if (rojo(i + u, j + v) < b[n] - 40 && rojo(i + u, j + v) < 135) osc++;
        if (osc < 4 && !(y > 322 && b[n] > 165)) continue; o.data[n] = 255; o.data[n + 1] = 206; o.data[n + 2] = 104; o.data[n + 3] = 255;
      }
      g.putImageData(o, 0, 0); F.luz = c;
    }
  }
  // o: { flor, luz, lector, tinta, todo, gota, abre, t }: cuánto volvió de cada cosa (0..1). La tinta se abre desde `gota`.
  function drawFoto(ctx, x, y, w, o = {}) {
    const F = IMG.fotos, h = w * FOTO.h / FOTO.w, k = w / F.sin.width, todo = o.todo || 0; ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot || 0); if (o.marco !== 0) { ctx.fillStyle = "rgba(60,40,50,.28)"; ctx.fillRect(-w / 2 - 5, -h / 2 - 4, w + 16, h + 16); ctx.fillStyle = "#FFFDF6"; ctx.fillRect(-w / 2 - 7, -h / 2 - 7, w + 14, h + 14); }
    ctx.imageSmoothingEnabled = w > 420; const pinta = (im, a = 1) => { if (a <= 0) return; ctx.globalAlpha = a; ctx.drawImage(im, -w / 2, -h / 2, w, h); ctx.globalAlpha = 1; };
    const lleno = o.sin ? F.sin : F.color;
    if (todo >= 1) pinta(lleno);
    else {
      pinta(F.gris); pinta(F.luz, o.luz || 0); pinta(F.flor, o.flor || 0); pinta(F.lector, (o.lector || 0) * .85);
      borde(ctx, w, h, k);
      if (o.tinta > 0) mancha(ctx, -w / 2 + (LECTOR.x - FOTO.x) * FOTO.esc * k, -h / 2 + (LECTOR.y - FOTO.y) * FOTO.esc * k, LECTOR.w * FOTO.esc * k, LECTOR.h * FOTO.esc * k, o.tinta);
      if (todo > 0 && o.gota) abreTinta(ctx, lleno, w, h, todo, o.gota);
    }
    if (todo >= 1 && !o.sin && o.abre !== undefined) { ctx.save(); ctx.beginPath(); ctx.rect(-w / 2, -h / 2, w, h); ctx.clip(); ctx.scale(k * FOTO.esc, k * FOTO.esc); ctx.translate(-FOTO.x - FOTO.w / 2, -FOTO.y - FOTO.h / 2); ctx.beginPath(); ctx.rect(LECTOR.x, LECTOR.y, LECTOR.w, LECTOR.h); ctx.clip(); drawArena(ctx, 0, 1); salidaLejos(ctx, GATE, GROUND, 1, o.abre, o.t || 0); salidaCerca(ctx, GATE, GROUND, 1, o.abre, o.t || 0, o.abre > .05); ctx.restore(); }
    ctx.restore();
  }
  function borde(ctx, w, h, k) { ctx.fillStyle = "#131A30"; const n = 6 * k; for (let i = 0; i < w; i += n) { if (RUIDO(i / n | 0, 1) > .25) ctx.fillRect(-w / 2 + i, -h / 2, n * .9, n * (RUIDO(i / n | 0, 5) > .6 ? 1 : .5)); if (RUIDO(i / n | 0, 2) > .25) ctx.fillRect(-w / 2 + i, h / 2 - n * .6, n * .9, n * .6); } for (let j = 0; j < h; j += n) { if (RUIDO(3, j / n | 0) > .3) ctx.fillRect(-w / 2, -h / 2 + j, n * .6, n * .9); if (RUIDO(4, j / n | 0) > .3) ctx.fillRect(w / 2 - n * .6, -h / 2 + j, n * .6, n * .9); } }
  function mancha(ctx, x, y, w, h, a) { const n = Math.max(3, w / 22), nx = Math.ceil(w / n), ny = Math.ceil(h / n); for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const d = Math.hypot((i + .5) / nx * 2 - 1, ((j + .5) / ny * 2 - 1)) + RUIDO(i, j) * .35; if (d > a * 1.2) continue; ctx.fillStyle = RUIDO(j, i) > .86 ? "#26457A" : "#131A30"; ctx.fillRect(x + i * n, y + j * n, n + .5, n + .5); } }
  function abreTinta(ctx, lleno, w, h, color, gota) { const nx = 50, ny = Math.round(nx * FOTO.h / FOTO.w), R = color * 1.35; for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const d = Math.hypot(i / nx - gota.x, (j / ny - gota.y) * FOTO.h / FOTO.w) + RUIDO(i, j) * .1; if (d > R) continue; const sx = i / nx, sy = j / ny; if (d > R - .045) { ctx.fillStyle = RUIDO(j, i) > .5 ? "#8ED9CB" : "#4C78C8"; ctx.fillRect(-w / 2 + sx * w, -h / 2 + sy * h, w / nx + .6, h / ny + .6); } else ctx.drawImage(lleno, sx * lleno.width, sy * lleno.height, lleno.width / nx, lleno.height / ny, -w / 2 + sx * w, -h / 2 + sy * h, w / nx + .6, h / ny + .6); } }
  function drawViaje(ctx, cual, x, y, w, rot = 0) { const im = IMG[cual === "puente" ? "foto_viaje_puente_rojo" : "foto_viaje_callejon_faroles"], h = w * .75; ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.fillStyle = "rgba(60,40,50,.28)"; ctx.fillRect(-w / 2 - 4, -h / 2 - 3, w + 13, h + 13); ctx.fillStyle = "#FFFDF6"; ctx.fillRect(-w / 2 - 6, -h / 2 - 6, w + 12, h + 12); ctx.imageSmoothingEnabled = false; ctx.drawImage(im, -w / 2, -h / 2, w, h); ctx.restore(); }
  function drawAlbum(ctx, cx, cy, k, fotosDe) { const w = 320 * 2 * k, h = 184 * 2 * k; ctx.save(); ctx.imageSmoothingEnabled = false; ctx.fillStyle = "rgba(10,14,24,.4)"; ctx.fillRect(cx - w / 2 + 6, cy - h / 2 + 10, w, h); ctx.drawImage(IMG.portada_interior_gastada, cx - w / 2, cy - h / 2, w, h); ctx.restore(); if (fotosDe) fotosDe(); }

  // Lleva los dibujos vectoriales de v14 a una grilla de píxeles, para que convivan con el pixel art.
  let pixCv = null;
  function pixelate(ctx, x, y, w, h, fn, step = 2) {
    pixCv = pixCv || canvas(2, 2);
    const cw = Math.ceil(w / step), ch = Math.ceil(h / step);
    if (pixCv.width < cw || pixCv.height < ch) { pixCv.width = Math.max(pixCv.width, cw); pixCv.height = Math.max(pixCv.height, ch); }
    const g = pixCv.getContext("2d"); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, pixCv.width, pixCv.height);
    g.setTransform(1 / step, 0, 0, 1 / step, 0, 0); g.save(); fn(g); g.restore();
    ctx.save(); ctx.imageSmoothingEnabled = false; ctx.drawImage(pixCv, 0, 0, cw, ch, x, y, cw * step, ch * step); ctx.restore();
  }

  const noise = (i, j) => { const v = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return v - Math.floor(v); };
  // Dibuja un enemigo apoyado en (x, y). fade 0..1 lo disuelve por bloques; rise 0..1 lo hace brotar del suelo.
  function drawFoe(ctx, name, x, y, h, o) {
    const img = IMG[name], w = h * img.width / img.height, left = x - w / 2, top = y - h;
    ctx.save(); ctx.imageSmoothingEnabled = false;
    if (o.fade > 0) {
      const n = 26, cw = w / n, rows = Math.round(h / cw), rh = h / rows, sw = img.width / n, sh = img.height / rows;
      for (let j = 0; j < rows; j++) for (let i = 0; i < n; i++) {
        const q = noise(i, j) * .7 + (1 - j / rows) * .3; if (q < o.fade) continue;
        const drop = Math.max(0, o.fade - q + .15) * 60;
        ctx.drawImage(img, i * sw, j * sh, sw, sh, left + i * cw, top + j * rh + drop, cw + .5, rh + .5);
      }
    } else if (o.rise < 1) { // asoma desde el charco, sin estirarse
      const v = Math.max(.02, o.rise);
      ctx.drawImage(img, 0, 0, img.width, img.height * v, left, y - h * v, w, h * v);
    } else {
      ctx.drawImage(img, left, top, w, h);
      if (o.hurt > 0) { ctx.globalAlpha = Math.min(.75, o.hurt); ctx.drawImage(IMG[name + "_luz"], left, top, w, h); }
    }
    ctx.restore();
  }
  function drawJar(ctx, x, y, t, kana) {
    const h = 40, w = h * 514 / 834, yy = y + Math.round(Math.sin(t * 2.6) * 3);
    const g = ctx.createRadialGradient(x, yy - 20, 3, x, yy - 20, 42); g.addColorStop(0, "rgba(142,217,203,.5)"); g.addColorStop(1, "rgba(142,217,203,0)");
    ctx.fillStyle = g; ctx.fillRect(x - 42, yy - 62, 84, 84);
    ctx.save(); ctx.imageSmoothingEnabled = false; ctx.drawImage(IMG.frasco_tinta, x - w / 2, yy - h, w, h); ctx.restore();
    if (kana) { ctx.font = "800 22px 'M PLUS Rounded 1c', sans-serif"; ctx.textAlign = "center"; ctx.lineWidth = 5; ctx.strokeStyle = "#161F2B"; ctx.fillStyle = "#F2C46D"; ctx.strokeText(kana, x, yy - 50); ctx.fillText(kana, x, yy - 50); }
  }

  root.MugiEscena = { load, IMG, A, GROUND, PATH_W, ARENA_W: ANDEN.w, BANCO, BANCA, UNE, TRAMO, TREN, pon, drawPath, drawTramos, drawAnden, drawBanco, drawValijas, drawArena, drawTren, luzTren, drawVagon, salidaLejos, salidaCerca, drawFoto, drawViaje, drawAlbum, drawAlbumMini, FOTO, LECTOR, RUIDO, pixelate, drawFoe, drawJar };
})(self);
