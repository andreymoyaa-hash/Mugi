/*
 * Estación Asagao y Karakasa. Solo dibujo: la lógica está en combate.js.
 * Karakasa se dibuja con la celda completa de 1024 px, a una sola escala y sin suavizado, apoyado en el ancla del manifest.
 */
(function (root) {
  const { U, loadImage, canvas, shadow } = root.MugiActores, GROUND = 438, DATOS = root.KARAKASA_DATOS, IMG = {}, K = {};
  const ALTO = 250, E = ALTO / 927;       // 927: alto visible de la pose de reposo
  const TRAMO = 1704 * U, CARTEL = (1666 - 1251) * U, CORRE = 90;
  // En el aire la sandalia va inclinada: se usa el eje del cuerpo, como en las poses de pie, para que no se desplace de costado.
  const EJE = { "07": 504 };
  async function load() {
    const trae = async (k, src) => { IMG[k] = await loadImage(src); };
    await Promise.all([trae("tramo", "art/v02/tramo.jpg"), trae("corazon", "art/v02/corazon.png"), trae("corazon_vacio", "art/v02/corazon_vacio.png"), trae("maceta", "art/v03/maceta_asagao_rota_hi.png"),
      trae("humano", "art/fondos/02_mundo_humano.jpeg"), trae("banca", "art/fondos/03_album_banca.jpeg"),
      ...Object.entries(DATOS).map(async ([id, d]) => { K[id] = await loadImage("art/karakasa/" + d.f); })]);
    const m = IMG.maceta, c = canvas(m.width, m.height), g = c.getContext("2d"); g.drawImage(m, 0, 0); g.drawImage(m, 104, 158, 44, 46, 6, 158, 44, 46); IMG.maceta = c; // la maceta sin la esquina rota
  }
  let placa = null, sinColor = null, placaK = 0;
  function estacion(ctx, W, H, apagada) { // se compone una vez por tamaño de pantalla: después es una sola imagen
    const k = ctx.canvas.width / W;
    if (!placa || placaK !== k) {
      placaK = k; sinColor = null; placa = canvas(Math.ceil(W * k), Math.ceil(H * k)); const g = placa.getContext("2d"); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = "high";
      for (let i = -1; i < 2; i++) { const a = Math.round((i * TRAMO + CORRE) * k), b = Math.round(((i + 1) * TRAMO + CORRE) * k); g.drawImage(IMG.tramo, 0, 0, IMG.tramo.width, 1024, a, 0, b - a, Math.round(1024 * U * k)); }
      g.scale(k, k); g.fillStyle = "#22303F"; g.textAlign = "center";
      for (let i = -1; i < 2; i++) { const x = i * TRAMO + CORRE + CARTEL; g.font = "800 24px 'M PLUS Rounded 1c', sans-serif"; g.fillText("朝顔駅", x, 156); g.font = "700 11px 'M PLUS Rounded 1c', sans-serif"; g.fillText("（あさがおえき）", x, 172); }
      g.imageSmoothingEnabled = false; for (const x of [118, 868]) { shadow(g, x, GROUND - 22, 70); g.drawImage(IMG.maceta, x - 73, GROUND - 170, 146, 152); }
    }
    if (apagada && !sinColor) { sinColor = canvas(placa.width, placa.height); const g = sinColor.getContext("2d"); g.drawImage(placa, 0, 0); g.scale(k, k); gris(g, W, H, 0, 0, 0); }
    ctx.drawImage(apagada ? sinColor : placa, 0, 0, placa.width / k, placa.height / k);
  }
  function lamina(ctx, n, W, H, z = 1, dx = 0) { const im = IMG[n], w = W * z, h = w * im.height / im.width; ctx.save(); ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = "high"; ctx.drawImage(im, (W - w) / 2 + dx, (H - h) / 2, w, h); ctx.restore(); }

  let luz = null;
  // id: pose. x: eje. alt: altura sobre el suelo. o: { alfa, golpe (0..1 destello), tinte }
  function dibuja(ctx, id, x, alt, o = {}) {
    const d = DATOS[id], im = K[id], ax = EJE[id] ?? (d.a ? d.a[0] : d.b[0] + d.b[2] / 2), ay = d.a ? d.a[1] : d.b[1] + d.b[3];
    const m = ctx.getTransform(), k = E * m.a, s = Math.round(1024 * k), l = Math.round(m.a * x + m.e - ax * k), t = Math.round(m.d * (GROUND - alt) + m.f - ay * k);
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.imageSmoothingEnabled = false; ctx.globalAlpha *= o.alfa ?? 1;
    if (o.sube < 1) { ctx.beginPath(); ctx.rect(0, 0, ctx.canvas.width, Math.round(m.d * GROUND + m.f)); ctx.clip(); }
    // Mugi está a la izquierda. Conservar las poses dibujadas hacia él.
    if (!["01","11","15","22","23"].includes(id)) {
      ctx.translate(Math.round(2 * (m.a * x + m.e)), 0);
      ctx.scale(-1, 1);
    }
    if (o.sube < 1) { ctx.drawImage(im, l, t + Math.round((1 - o.sube) * 940 * k), s, s); }
    else ctx.drawImage(im, l, t, s, s);
    if (o.golpe > 0) {
      luz = luz || canvas(2, 2); if (luz.width !== s) luz.width = luz.height = s; const g = luz.getContext("2d"); g.globalCompositeOperation = "source-over"; g.clearRect(0, 0, s, s); g.imageSmoothingEnabled = false; g.drawImage(im, 0, 0, s, s); g.globalCompositeOperation = "source-in"; g.fillStyle = o.tinte || "#E9FFF3"; g.fillRect(0, 0, s, s);
      ctx.globalAlpha *= Math.min(.8, o.golpe); ctx.drawImage(luz, l, t);
    }
    ctx.restore();
  }
  // Quita el color fuera (o dentro) de un círculo. r <= 0: todo gris.
  function gris(ctx, W, H, x, y, r, fuerza = 1) {
    if (fuerza <= 0) return; ctx.save(); ctx.beginPath(); ctx.rect(-80, -80, W + 160, H + 240); if (r > 0) { ctx.moveTo(x + r, y); ctx.arc(x, y, r, 0, Math.PI * 2, true); } ctx.clip("evenodd");
    ctx.globalCompositeOperation = "saturation"; ctx.globalAlpha = fuerza; ctx.fillStyle = "#808080"; ctx.fillRect(-80, -80, W + 160, H + 240);
    ctx.globalCompositeOperation = "multiply"; ctx.globalAlpha = .22 * fuerza; ctx.fillStyle = "#5A6B86"; ctx.fillRect(-80, -80, W + 160, H + 240); ctx.restore();
  }
  root.Karakasa = { load, IMG, K, DATOS, E, ALTO, GROUND, estacion, lamina, dibuja, gris };
})(self);

