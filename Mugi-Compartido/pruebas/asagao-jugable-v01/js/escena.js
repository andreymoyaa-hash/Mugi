/*
 * Escenarios de Asagao: el andén panorámico para el recorrido y el de torniquetes, una sola vez, al final.
 * Los dos se dibujan a escala uniforme. El recorrido repite tramos completos entre columnas
 * (la unión queda detrás de una columna); los torniquetes de la panorámica no se muestran.
 */
(function (root) {
  const { U, loadImage, canvas } = root.MugiActores, GROUND = 438;
  const IMG = {};
  const POST = { a: 1251, b: 2955 }; // centros de columna, en px de la panorámica
  const CUTS = [[0, POST.b], [POST.a, POST.b], [POST.a, POST.b]];
  const TRAMOS = []; let total = 0;
  for (const [s0, s1] of CUTS) { TRAMOS.push({ s0, s1, x: total * U }); total += s1 - s0; }
  const PATH_W = Math.floor(total * U);
  const ANDEN = { w: 1344 * (2240 / 1344) * U, h: 756 * (2240 / 1344) * U, y: -118 * U };

  async function load() {
    await Promise.all(["panorama.jpg", "anden.png", "gota.png", "jefe_asagao.png", "frasco_tinta.png"].map(async (f) => { IMG[f.split(".")[0]] = await loadImage("art/escena/" + f); }));
    for (const k of ["gota", "jefe_asagao"]) IMG[k + "_luz"] = silhouette(IMG[k]);
  }
  function silhouette(img) {
    const c = canvas(img.width, img.height), g = c.getContext("2d");
    g.drawImage(img, 0, 0); g.globalCompositeOperation = "source-in"; g.fillStyle = "#E9FFF3"; g.fillRect(0, 0, c.width, c.height); return c;
  }

  function drawPath(ctx, cam, W) {
    const m = ctx.getTransform(), dev = (x) => Math.round(m.a * x + m.e);
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = "high";
    for (const t of TRAMOS) {
      const x0 = t.x - cam, x1 = x0 + (t.s1 - t.s0) * U;
      if (x1 < -20 || x0 > W + 20) continue;
      ctx.drawImage(IMG.panorama, t.s0, 0, t.s1 - t.s0, 1024, dev(x0), Math.round(m.f), dev(x1) - dev(x0), Math.round(1024 * U * m.d));
    }
    ctx.restore();
    // Nombre real de la estación en los carteles en blanco
    for (const t of TRAMOS) {
      const x = t.x + (1666 - t.s0) * U - cam; if (x < -120 || x > W + 120) continue;
      ctx.fillStyle = "#22303F"; ctx.textAlign = "center";
      ctx.font = "800 24px 'M PLUS Rounded 1c', sans-serif"; ctx.fillText("朝顔駅", x, 156);
      ctx.font = "700 11px 'M PLUS Rounded 1c', sans-serif"; ctx.fillText("（あさがおえき）", x, 172);
    }
  }
  function drawArena(ctx, cam, lit) {
    ctx.save(); ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = "high";
    ctx.drawImage(IMG.anden, -cam, ANDEN.y, ANDEN.w, ANDEN.h); ctx.restore();
    const x = 1068 * (2240 / 1344) * U - cam; // cartel amarillo
    ctx.textAlign = "center"; ctx.font = "800 24px 'M PLUS Rounded 1c', sans-serif";
    ctx.fillStyle = lit ? "#22303F" : "rgba(34,48,63,.16)"; ctx.fillText("出口", x, ANDEN.y + 226 * (2240 / 1344) * U + 8);
  }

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

  root.MugiEscena = { load, IMG, GROUND, PATH_W, ARENA_W: ANDEN.w, drawPath, drawArena, pixelate, drawFoe, drawJar };
})(self);
