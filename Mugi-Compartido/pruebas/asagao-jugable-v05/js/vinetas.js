/*
 * Viñetas del capítulo 1, animadas por capas a partir del storyboard 01 (assets/propuestas/asagao_storyboard_01).
 * Cada plano se dibuja en 960 x 540 en función de su propio reloj `t`: con la pausa se detiene todo a la vez.
 * Los personajes son los sprites vivos de v11 (respiran, parpadean, hablan y caminan), en las posiciones de los planos.
 * El texto y los kana se escriben en vivo sobre los carteles vacíos.
 */
(function (root) {
  const ACT = root.MugiActores, ESC = root.MugiEscena, { loadImage, canvas, STRIDE } = ACT, SPR = root.MugiSprites;
  const W = 960, H = 540, I = {}, F = "'M PLUS Rounded 1c', sans-serif";
  const PNG = ["flor_cerrada", "bandeja_avion_fondo", "cristal_ventana", "luz_ventana_libreta", "libreta_abierta_avion", "boceto_mugi_dormido", "lapiz_libreta", "maleta_mugi", "cartel_llegadas_vacio", "telefono_repisa", "telefono_pequeno", "libreta_pequena", "mapa_ruta_vacio", "modulo_lejano", "modulo_cercano", "aleta_lejana", "aleta_cercana", "senal_autorizado", "senal_cerrado", "tarjeta_sumi", "tarjeta_mugi", "tapa_cerrada_base", "cinta_sujecion", "pincel_removible", "pose_intermedia_apertura", "pagina_girando", "portada_interior_gastada", "album_en_banca_18", "telefono_en_banca_18", "mugi_sumi_cuatro_manos", "reflejo_flor_expendedora"];
  const JPG = ["avion", "avion_cielo", "vestibulo", "entrada", "perdidos", "contraplano"];
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t;
  const suave = (t) => { t = clamp(t); return t * t * (3 - 2 * t); }, tr = (t, a, b) => suave((t - a) / (b - a)), rebote = (t) => { t = clamp(t); return 1 + 2.2 * (t - 1) ** 3 + 1.2 * (t - 1) ** 2; };

  const VENTANA = [[412, 197], [500, 187], [700, 173], [850, 163], [1045, 151], [1062, 153], [1080, 168], [1095, 200], [1103, 250], [1101, 330], [1100, 450], [1096, 500], [1085, 540], [1062, 570], [1025, 589], [1000, 595], [850, 588], [700, 580], [560, 572], [500, 566], [455, 555], [425, 530], [408, 490], [400, 420], [394, 330], [386, 260], [391, 225], [400, 207]];
  const ALA = [[404, 462], [560, 437], [700, 408], [845, 381], [862, 370], [905, 302], [911, 297], [929, 296], [929, 302], [894, 385], [897, 392], [885, 394], [850, 408], [770, 447], [809, 466], [809, 472], [795, 476], [710, 476], [642, 500], [695, 527], [695, 540], [555, 542], [532, 553], [563, 571], [490, 567], [455, 555], [425, 530], [408, 500]];
  async function load() {
 for(const [key,file] of Object.entries({saludo:"mugi_saludo_zurdo_sp",cartel05:"sumi_cartel_vacio",duo05:"duo_tomar_foto_juntos",ic05:"sumi_mostrar_ic",tren05:"05C",libro05:"sumi_abrir_album",quieto05:"mugi_relajado_sp"}))I[key]=await loadImage("art/v05/"+file+"_contacto.png");
    await Promise.all([...PNG.map(async (n) => { I[n] = await loadImage(`art/v03/${n}.png`); }), ...JPG.map(async (n) => { I[n] = await loadImage(`art/v03/${n}.jpg`); })]);
    const poli = (g, l) => { g.beginPath(); for (const [x, y] of l) g.lineTo(x, y); g.closePath(); };
    // cabina con la ventanilla abierta, y el ala aparte para que flexione
    const c = I.cabina = canvas(1344, 756), g = c.getContext("2d"); g.drawImage(I.avion, 0, 0); g.globalCompositeOperation = "destination-out"; poli(g, VENTANA); g.fill();
    const a = I.ala = canvas(1344, 756), h = a.getContext("2d"); poli(h, ALA); h.save(); h.clip(); h.drawImage(I.avion, 0, 0); h.restore();
    // un grupo de nubes con borde blando, para que se deslicen
    const n = I.nubes = canvas(330, 170), q = n.getContext("2d"); q.drawImage(I.avion_cielo, 400, 285, 330, 170, 0, 0, 330, 170); q.globalCompositeOperation = "destination-in"; const m = q.createRadialGradient(165, 100, 20, 165, 100, 165); m.addColorStop(0, "#000"); m.addColorStop(.55, "rgba(0,0,0,.9)"); m.addColorStop(1, "rgba(0,0,0,0)"); q.fillStyle = m; q.setTransform(1, 0, 0, .62, 0, 38); q.fillRect(0, -80, 330, 340);
    I.foto18 = canvas(1920, 1080); foto18(I.foto18.getContext("2d"));
  }
  const px = (g, im, x, y, w = im.width * 2, h = im.height * 2) => { g.imageSmoothingEnabled = false; g.drawImage(im, x, y, w, h); };
  const fondo = (g, im, x = 0, y = 0, w = W, h = H) => { g.imageSmoothingEnabled = true; g.imageSmoothingQuality = "high"; g.drawImage(im, x, y, w, h); };
  const camara = (g, cx, cy, z, fn) => { g.save(); g.translate(W / 2, H / 2); g.scale(z, z); g.translate(-cx, -cy); fn(); g.restore(); };
  const girado = (g, x, y, r, fn) => { g.save(); g.translate(x, y); g.rotate(r); fn(); g.restore(); };
  const velo = (g, a, c = "15,22,34") => { g.fillStyle = `rgba(${c},${a})`; g.fillRect(-400, -400, W + 800, H + 800); };
  const texto = (g, s, x, y, tam, col = "#22303F", peso = 800) => { g.fillStyle = col; g.textAlign = "center"; g.font = `${peso} ${tam}px ${F}`; g.fillText(s, x, y); };
  const brillo = (g, x, y, r, col, a) => { if (a <= 0) return; const q = g.createRadialGradient(x, y, 1, x, y, r); q.addColorStop(0, `rgba(${col},${a})`); q.addColorStop(1, `rgba(${col},0)`); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); };

  // ---- actores vivos
  function reposo(t) { const A = 13 * .12, q = t % (A * 2 + .165); if (q < A) { const i = Math.floor(q / .12); return i < 6 ? i : i + 3; } const p = q - A, base = Math.floor(p / .12); if (p < .72) return base; if (p < .885) return 6 + Math.floor((p - .72) / .055); return Math.min(15, 9 + Math.floor((p - .885) / .12)); }
  function cuadroClip(id, t, bucle) { const fr = SPR.state.clips[id].frames, T = fr.reduce((a, f) => a + f.d, 0); let q = t * 1000; q = bucle ? q % T : Math.min(q, T - 1); for (let i = 0; i < fr.length; i++) { if (q < fr[i].d) return i; q -= fr[i].d; } return fr.length - 1; }
  // o: { sp, talk, camina: distancia, clip, ct, izq }
  function mugi(g, x, y, t, o = {}) {
    const sp = o.sp !== false; ACT.shadow(g, x, y, 72);
    if (o.clip) return SPR.draw(g, o.clip + (sp ? "_sp" : ""), cuadroClip(o.clip, o.ct ?? t, o.bucle), x, y, o.izq ? -1 : 1);
    if (o.izq) return SPR.draw(g, (o.camina !== undefined ? "walk_left" : "idle_left") + (sp ? "_sp" : ""), o.camina !== undefined ? paso(o.camina) : cuadroClip("idle_left", t, true), x, y, -1);
    ACT.drawMugi(g, o.camina !== undefined ? { kind: "walk", f: paso(o.camina) } : { kind: "idle", f: reposo(t) }, x, y, t, { sp, talk: o.talk });
  }
  const paso = (d) => ((Math.floor(Math.abs(d) / STRIDE) % 12) + 12) % 12;
  function sumi(g, x, y, t, o = {}) { ACT.shadow(g, x, y, 66); ACT.drawSumi(g, x, y - (o.alza || 0), { frame: o.camina !== undefined ? paso(o.camina) : 11, mood: o.mood || "normal", talk: o.talk, callada: o.callada, clock: t, face: o.der ? 1 : -1 }); }
  // Pasajeros: siluetas que caminan, en dos planos
  function persona(g, x, y, h, col, fase, o = {}) {
    const k = h / 100, w = 60 * k; ESC.pixelate(g, x - w, y - h - 4, w * 2, h + 8, (q) => {
      q.translate(w, h + 4); q.scale((o.dir || 1) * k, k); q.fillStyle = col; q.strokeStyle = col; q.lineCap = "round"; q.lineJoin = "round"; const s = Math.sin(fase), b = Math.abs(Math.cos(fase)) * 1.6; q.translate(0, -b);
      q.lineWidth = 9; q.beginPath(); q.moveTo(-2, -40); q.lineTo(s * 11, -18); q.lineTo(s * 14 - 3, b); q.moveTo(2, -40); q.lineTo(-s * 11, -18); q.lineTo(-s * 14 - 3, b); q.stroke();
      q.beginPath(); q.moveTo(-11, -72); q.quadraticCurveTo(0, -80, 11, -72); q.lineTo(o.falda ? 15 : 12, -34); q.lineTo(o.falda ? -15 : -12, -34); q.closePath(); q.fill();
      q.lineWidth = 6; q.beginPath(); q.moveTo(0, -70); q.lineTo(-s * 9, -52); q.lineTo(-s * 12 + 4, -38); q.stroke(); q.fillRect(-4, -82, 9, 12); q.beginPath(); q.arc(1, -88, 9.5, 0, 7); q.fill(); if (o.pelo) { q.beginPath(); q.ellipse(-4, -84, 9, 12, .2, 0, 7); q.fill(); }
      if (o.bolso) { q.lineWidth = 2.5; q.beginPath(); q.moveTo(-14, -42); q.lineTo(-26, -26); q.stroke(); q.fillRect(-36, -28, 17, 27); }
    }, h > 250 ? 4 : 2);
  }
  const PAS = [[0, 34, 168, { bolso: 1 }], [260, 29, 158, { pelo: 1, falda: 1 }], [560, 38, 172, {}], [830, 31, 150, { pelo: 1, bolso: 1 }]];
  function gente(g, t, plano) {
    if (plano === "fondo") for (const [x, v, h, o] of PAS) { const q = ((x + t * v) % 1180) - 110; persona(g, q, 432, h * .8, "rgba(104,128,156,.75)", (x + t * v) / 9, o); const r = 1070 - ((x * 1.3 + 140 + t * v * .8) % 1200); persona(g, r, 424, h * .72, "rgba(126,150,176,.7)", (x + t * v) / 9, { ...o, dir: -1 }); }
    else for (const [x, v, h, o, dir] of [[-60, 330, 400, { bolso: 1 }, 1], [1010, 300, 380, { pelo: 1, falda: 1 }, -1]]) { const q = x + dir * t * v; if (q > -200 && q < 1200) persona(g, q, 590, h, "rgba(40,56,78,.93)", q / 24, { ...o, dir }); }
  }
  function maleta(g, x, y, r = 0) { girado(g, x, y, r, () => px(g, I.maleta_mugi, -42, -112)); }
  function vestibulo(g) { fondo(g, I.vestibulo); }

  // ---- fotografía de los dos: la misma composición en la escena 3 y en la 17
  function fotoDos(g, x, y, w, t, o) {
    const h = w * .6; girado(g, x, y, o.rot || 0, () => {
      g.fillStyle = "rgba(10,14,24,.45)"; g.fillRect(-w / 2 - 12, -h / 2 - 10, w + 36, h + 36); g.fillStyle = "#FFFDF6"; g.fillRect(-w / 2 - 16, -h / 2 - 16, w + 32, h + 32); g.strokeStyle = "#161F2B"; g.lineWidth = 2; g.strokeRect(-w / 2 - 16, -h / 2 - 16, w + 32, h + 32);
      g.save(); g.beginPath(); g.rect(-w / 2, -h / 2, w, h); g.clip(); fondo(g, o.fondo, -w * 1.05 + (o.dx || 0) * w, -h * .92, w * 2, w * 2 * 756 / 1344);
      g.drawImage(I.duo05,-w*.39,-h*.51,w*.78,w*.585);
      if (o.revela < 1) { g.fillStyle = `rgba(255,253,246,${1 - o.revela})`; g.fillRect(-w / 2, -h / 2, w, h); } g.restore();
    });
  }
  function pulsos(g, x, y, t, ini) { for (let i = 0; i < 3; i++) { const k = (t - ini - i * .75) / .3; if (k > 0 && k < 1) { brillo(g, x, y, 90, "220,255,246", .9 * (1 - k)); g.fillStyle = `rgba(235,255,250,${1 - k})`; g.fillRect(x - 3, y - 16, 6, 32); g.fillRect(x - 16, y - 3, 32, 6); } } }
  const disparo = (g, t, en) => { const k = t - en; if (k > 0 && k < .5) { g.fillStyle = `rgba(255,255,255,${k < .08 ? 1 : 1 - (k - .08) / .42})`; g.fillRect(-10, -10, W + 20, H + 20); } };

  // ---- andén de la pared: coordenadas del nivel
  const PISO = ESC.GROUND;
  function anden(g, cx, cy, z, fn) { camara(g, cx, cy, z, () => { ESC.drawAnden(g, 0); if (fn) fn(); }); }
  function album(g, x, y, o = {}) { ESC.drawAlbumMini(g, x, y, !o.sin); }
  const BANCA_Y = 372;
  function enBanca(g, o = {}) { px(g, I.telefono_pequeno, 270, BANCA_Y - 27, 18, 27); if (!o.sinAlbum) album(g, 330, BANCA_Y, o); }
  // un kana trazado: fr es cuánto del signo se ve (0..1)
  function kana(g, k, x, y, tam, fr, col, ancho = .075) { const K = root.MUGI_KANA[k], n = K.strokes.length; g.save(); g.translate(x, y); g.scale(tam / 109, tam / 109); g.strokeStyle = col; g.lineWidth = 109 * ancho; g.lineCap = g.lineJoin = "round"; let fin = null; K.strokes.forEach((d, i) => { const p = root.MugiRecognizer.parsePath(d, 2), q = clamp(fr * n - i), m = Math.floor(q * (p.length - 1)); if (q <= 0) return; g.beginPath(); for (let j = 0; j <= m; j++) j ? g.lineTo(p[j].x, p[j].y) : g.moveTo(p[j].x, p[j].y); g.stroke(); fin = { x: x + p[m].x * tam / 109, y: y + p[m].y * tam / 109 }; }); g.restore(); return fin; }
  // La pata de Mugi que señala: el mismo color y contorno del sprite


  // ================= planos =================
  const P = {};
  // 01 · El asiento de la ventana
  function cabina(g, t, refl) {
    const v = E.quieto ? 0 : 1, tb = Math.sin(t * 1.7) * 1.2 * v; camara(g, 490 + t * 1.6, 268, 1.05 + Math.min(.09, t * .012), () => {
      fondo(g, I.avion_cielo, 271.4 - t * .7, 100, 528.6, 328.6); g.save(); g.beginPath(); g.rect(280, 100, 520, 340); g.clip(); for (const [x0, y, s, vel, a] of [[360, 285, .85, 9, .55], [690, 300, 1, 15, .85]]) { g.globalAlpha = a; const x = ((x0 - t * vel + 900) % 900) - 40; fondo(g, I.nubes, x, y, 236 * s, 121 * s); } g.globalAlpha = 1; g.restore();
      g.save();g.translate(1090,0);g.scale(-1,1);fondo(g,I.ala,0,tb*.5);g.restore();
      if (refl > 0) { g.save(); g.beginPath(); for (const [x, y] of VENTANA) g.lineTo(x * .7143, y * .7143); g.clip(); g.globalAlpha = .46 * refl; const hab = t > 1 && t < 2.3 || t > 2.8 && t < 3.6; ACT.cara(g, "mugi", 505, 168 + Math.sin(t * 1.4) * 2 - (hab ? Math.abs(Math.sin(t * 7)) * 3 : 0), 250, { cara: t > 2.6 ? "alegria" : "neutral", talk: hab, clock: t }); g.restore(); }
      const d = 640 + Math.sin(t * .5) * 14; g.save(); g.globalAlpha = .9; fondo(g, I.cristal_ventana, (d - 640) * .5, 0); g.restore(); fondo(g, I.cabina);
      brillo(g, 640, 300, 420, "255,206,140", .10 + .03 * Math.sin(t));
    });
  }
  P["01A"] = (g, t) => cabina(g, t, 0);
  P["01B"] = (g, t) => cabina(g, t + 5, tr(t, .1, 1.1));
  P["01C"] = (g, t) => {
    const z = 1 + .55 * tr(t, 1.6, 3.6), k = tr(t, 1.6, 3.6), v = E.quieto ? 0 : Math.round(Math.sin(t * 9) * .6); camara(g, lerp(480, 640, k), lerp(270, 322, k), z, () => {
      px(g, I.bandeja_avion_fondo, 0, 0); g.save(); g.translate(-19, v - 12); g.scale(1.2, 1.2); const lim = clamp(t / 1.5); // las correcciones aparecen renglón por renglón
      g.fillStyle = "rgba(20,24,36,.25)"; g.fillRect(172, 74, 500, 324); px(g, I.libreta_abierta_avion, 156, 56);
      const oculta = (x, y, w, h) => { g.fillStyle = "#F7F0DF"; g.fillRect(x, y, w, h); }; for (let i = 0; i < 11; i++) { const izq = i < 8, y = 56 + 38 + (izq ? i : i - 8) * 24, q = clamp(lim * 11 - i); if (q < 1) oculta((izq ? 176 : 412) + 230 * q, y - 6, 230 * (1 - q) - (izq ? 0 : 20), 13); }
      const s = clamp((t - 1.5) / .9); g.save(); g.beginPath(); g.rect(156 + 316, 56 + 140, 130 * s, 120); g.clip(); px(g, I.boceto_mugi_dormido, 156, 56); g.restore();
      const raya = s > 0 && s < 1 ? { x: -120 + 120 * s + Math.sin(t * 34) * 6, y: Math.cos(t * 27) * 14 - 20 * (1 - s) } : { x: s ? 0 : -30, y: s ? 0 : -10 }; px(g, I.lapiz_libreta, 156 + raya.x, 56 + raya.y); g.restore(); px(g, I.luz_ventana_libreta, Math.sin(t * .6) * 10, 0);
    });
  };
  // 02 · Llegadas
  const cartel = (g, x, y, r = 0) => girado(g, x, y, r, () => { g.fillStyle = "#6B4A2E"; g.fillRect(-4, 10, 8, 54); px(g, I.cartel_llegadas_vacio, -56, -42); texto(g, "MUGI", 0, -6, 29); });
  P["02A"] = (g, t) => {
    camara(g, 480 + tr(t, 0, 5) * 8, 285, 1.08, () => { vestibulo(g); gente(g, t, "fondo");
      const x = lerp(-70, 206, clamp(t / 2.7)), anda = t < 2.7; if (!anda || x > 0) maleta(g, x - 84, 474, anda ? -.12 + Math.sin(t * 16) * .02 : 0); mugi(g, x, 476, t, anda ? { camina: x + 70 } : { talk: E.habla("mugi") });
      const punt = E.quieto ? 8 : Math.max(0, Math.sin(t * 2.3)) * 20; sumi(g, 674, 476, t, { alza: Math.round(punt / 2) * 2, camina: punt > 3 ? 11 * STRIDE : undefined }); cartel(g, 646, 372 + (t > 2.9 ? 10 * tr(t, 2.9, 3.4) : 0), Math.sin(t * 2.3) * .02); });
    gente(g, t, "frente");
  };
  P["02B"] = (g, t) => camara(g, 500, 340, 1.38 + t * .006, () => { vestibulo(g); gente(g, t + 5, "fondo"); maleta(g, 250, 474); mugi(g, 340, 476, t, { clip: "expression_happy", ct: t % 2.4 * 1.5 }); const b = tr(t, .15, .6); sumi(g, 612, 476 - (t > .5 && !E.quieto ? Math.abs(Math.sin((t - .5) * 7)) * 7 * Math.max(0, 1 - (t - .5) / 1.8) : 0), t, { mood: "alegria", talk: E.habla("sumi") }); cartel(g, lerp(586, 676, b), lerp(372, 420, b), .1 + b * .5); });
  P["02C"] = (g, t) => camara(g, 480, 345, 1.42, () => { vestibulo(g); gente(g, t + 11, "fondo");
    const tira = t > .35 && t < 1.9 ? Math.sin((t - .35) * 13) ** 3 : 0, libre = tr(t, 2.35, 2.6), x = 420 + tira * 5; maleta(g, 338 + tira * 7, 474, -.10 * (1 - libre) - Math.max(0, tira) * .1 + (libre > 0 && t < 3.1 ? Math.sin((t - 2.5) * 16) * .05 * (3.1 - t) : 0));
    if (libre < 1) { g.strokeStyle = "#2B3352"; g.lineWidth = 5; g.beginPath(); g.moveTo(x - 46, 388); g.quadraticCurveTo(x - 62, 372, 340 + tira * 7, 372); g.stroke(); }
    const sx = lerp(690, 542, clamp((t - .7) / 1.3)), anda = t > .7 && t < 2, gesto = t > 2.1 && t < 2.8; mugi(g, x, 476, t, { talk: E.habla("mugi") }); sumi(g, sx - (gesto ? Math.sin((t - 2.1) / .7 * 3.14) * 16 : 0), 476, t, { camina: anda ? 690 - sx : undefined, mood: gesto ? "concentracion" : t > 2.8 ? "alegria" : "normal", talk: E.habla("sumi"), callada: !E.habla("sumi") });
    if (t > 2.3 && t < 2.7) for (let i = 0; i < 5; i++) { const a = i * 1.25, k = (t - 2.3) / .4; g.fillStyle = "#F2C46D"; g.fillRect(350 + Math.cos(a) * 30 * k, 368 + Math.sin(a) * 26 * k, 5, 5); } });
  // 03 · Una para el recuerdo
  P["03A"] = (g, t) => { camara(g, 530, 300, 1.12, () => { vestibulo(g); gente(g, t + 16, "fondo"); mugi(g, 400, 476, t, t < .9 ? { clip: "expression_happy", ct: 0 } : {}); const x = lerp(800, 552, clamp((t - .35) / 1.45)), anda = t > .35 && t < 1.8; sumi(g, x, 476, t, { camina: anda ? (800 - x) * 1.1 : undefined, mood: "alegria" }); px(g, I.telefono_repisa, 852, 292, 72, 120); pulsos(g, 888, 318, t, .55); }); disparo(g, t, 2.8); };
  P["03B"] = (g, t) => { camara(g, 530, 300, 1.12, () => vestibulo(g)); velo(g, .5); const k = rebote(t / .35); fotoDos(g, 480, 262, 520 * (.92 + .08 * k), t, { fondo: I.vestibulo, abiertos: false, revela: tr(t, .1, .8), rot: -.015 * (1 - tr(t, 0, .6)) }); };
  P["03C"] = (g, t) => { const k = tr(t, 0, .7); camara(g, lerp(530, 628, k), lerp(300, 235, k), lerp(1.12, 1.45, k), () => { vestibulo(g); const p = .5 + .5 * Math.sin(t * 5); brillo(g, 890, 163, 90, "255,226,150", k * (.35 + .3 * p)); g.strokeStyle = `rgba(242,196,109,${k * (.5 + .5 * p)})`; g.lineWidth = 4; g.beginPath(); g.arc(890, 163, 33, 0, 7); g.stroke(); }); velo(g, .5 * (1 - k)); fotoDos(g, lerp(480, 325, k), lerp(262, 290, k), lerp(520, 420, k), t, { fondo: I.vestibulo, abiertos: false, revela: 1, rot: -.05 * k }); };
  // 04 · El sonido de la entrada. ev: acierto de tarjeta en el lector
  function lector(g, t, o) {
    camara(g, lerp(440, 410, o.z || 0), lerp(330, 352, o.z || 0), 1.35 + (o.z || 0) * .25, () => { fondo(g, I.entrada); px(g, I.modulo_lejano, 384, 236); const a = o.abre || 0;
      g.save(); g.beginPath(); g.rect(470, 260, 130, 180); g.clip(); px(g, I.aleta_lejana, 480 + a * 60, 292); px(g, I.aleta_cercana, 516 - a * 66, 304); g.restore(); px(g, I.modulo_cercano, 332, 316);
      px(g, o.verde ? I.senal_autorizado : I.senal_cerrado, 334, 388); brillo(g, 362, 346, 60, "90,170,255", .22 + .1 * Math.sin(t * 4)); if (o.verde > 0) { brillo(g, 362, 352, 130, "120,255,190", .6 * o.verde); brillo(g, 358, 418, 60, "79,208,138", .5 * o.verde); } if (o.cosa) o.cosa(); });
  }
  const tarjeta = (g, im, x, y, r = 0, k = 2.4) => girado(g, x, y, r, () => px(g, im, -21 * k, -17 * k, 42 * k, 34 * k));
  const acerca = (t, a, b, x0, y0) => { const k = tr(t, a, b); return [lerp(x0, 342, k), lerp(y0, 300, k) - Math.sin(k * 3.14) * 22]; };
  P["04A"] = (g, t) => { const v = t > 1 ? Math.max(0, 1 - (t - 1) / 1.6) : 0, [x, y] = acerca(t, .2, .95, 70, 470), s = tr(t, 1.5, 2.2); lector(g, t, { verde: v, abre: tr(t, 1.1, 1.4) * (1 - tr(t, 2.1, 2.4)), cosa: () => tarjeta(g, I.tarjeta_sumi, x + s * 250, y - s * 60, -.1 + (t > 1 && t < 1.1 ? .06 : 0)) }); };
  P["04B"] = (g, t) => { const k = tr(t, .2, 1), q = tr(t, 2.5, 3.1), duda = t > 1 && t < 2.5 ? Math.sin((t - 1) * 5) * 5 * (t % 1 < .6 ? 1 : 0) : 0; lector(g, t, { verde: 0, cosa: () => { girado(g, lerp(60, 350, k) - q * 320, lerp(480, 292, k) + q * 190 + duda, -.06 * k, () => px(g, I.libreta_pequena, -92, -60, 185, 120)); if (t > 1.2 && t < 2.5) for (let i = 0; i < 3; i++) { g.globalAlpha = clamp((t - 1.3 - i * .3) * 5) * (1 - tr(t, 2.3, 2.5)); g.fillStyle = "#F4F1E9"; g.strokeStyle = "#161F2B"; g.lineWidth = 3; g.beginPath(); g.arc(470 + i * 22, 236, 6, 0, 7); g.stroke(); g.fill(); g.globalAlpha = 1; } } }); };
  P["04C"] = (g, t) => { const v = t > .95 ? 1 - .5 * tr(t, 1.6, 2.4) : 0, [x, y] = acerca(t, .15, .9, 70, 470); lector(g, t, { verde: v, z: tr(t, 1.1, 2), abre: tr(t, 1.15, 1.55), cosa: () => tarjeta(g, I.tarjeta_mugi, x, y, -.1 + (t > .95 && t < 1.05 ? .06 : 0)) }); };
  // corte por movimiento: las aletas que se abren dan paso a las hojas que se cierran
  P["04D"] = (g, t) => { const im = ESC.IMG.tren_hoja, a = 1 - tr(t, .05, .55), w = 300, h = w * im.height / im.width; g.fillStyle = "#3A4354"; g.fillRect(0, 0, W, H); ESC.drawVagon(g, W, t, 0, 0, () => {}); velo(g, .25); for (const s of [-1, 1]) { g.save(); g.translate(480, 0); if (s > 0) g.scale(-1, 1); px(g, im, -w - a * 270, -190, w, h); g.fillStyle = "#59647A"; g.fillRect(-W, 0, W - w - a * 270 + 480 - 480, H); g.restore(); } g.fillStyle = "#2A3142"; g.fillRect(478, 0, 4, a < .02 ? H : 0); if (t > .55 && t < .7) { g.fillStyle = "rgba(255,255,255,.08)"; g.fillRect(0, 0, W, H); } };
  // 05 · La ventana
  function mapa(g, x, y, k, t, o = {}) { const w = 320 * k, h = 76 * k; g.fillStyle = "rgba(15,22,34,.35)"; g.fillRect(x + 5 * k, y + 6 * k, w, h); px(g, I.mapa_ruta_vacio, x, y, w, h); texto(g, "あさがお", x + 232 * k, y + 29 * k, 20 * k, "#22303F"); if (o.marca) { g.fillStyle = `rgba(234,160,120,${.35 + .25 * Math.sin(t * 5)})`; g.fillRect(x + (232 - 41) * k, y + 11 * k, 21 * k, 24 * k); texto(g, "あさがお", x + 232 * k, y + 29 * k, 20 * k, "#22303F"); } }
  const vagon = (g, t, fn) => ESC.drawVagon(g, W, t, .12, 2.6, fn);
  const bache = (t) => E.quieto ? 0 : Math.sin(t * 9) > .93 ? -1 : 0;
  P["05A"] = (g, t) => camara(g, 470, 262 + tr(t, 0, 2.4) * 4, 1.06, () => { vagon(g, t, () => { g.save(); g.translate(0, bache(t)); mugi(g, 262, 452, t, { talk: E.habla("mugi") }); sumi(g, 610, 452, t, { talk: E.habla("sumi"), mood: "normal" }); g.restore(); }); mapa(g, 300, 14, 1, t); });
  P["05B"] = (g, t) => { const codo = E.linea === 2 && E.lt > 1.1 && E.lt < 1.55 ? Math.sin((E.lt - 1.1) / .45 * 3.14) : 0; camara(g, 440, 330, 1.42, () => vagon(g, t + 6, () => { g.save(); g.translate(0, bache(t)); sumi(g, 578 + codo * 9, 498, t, { talk: E.habla("sumi"), mood: E.linea === 2 ? "alegria" : "normal", callada: !E.habla("sumi") }); mugi(g, 330 + codo * 22 + (E.linea === 2 ? 60 * tr(E.lt, .5, 1.1) : 0), 498, t, { talk: E.habla("mugi"), camina: E.linea === 2 && E.lt > .5 && E.lt < 1.1 ? E.lt * 70 : undefined }); g.restore(); }));
    const s = tr(t, 0, .35), y = lerp(-190, 26, s), lee = clamp((t - .5) / 1.1), dx = E.linea >= 1 ? 0 : 0; mapa(g, 130, y, 2.15, t, { marca: t > 1.7 }); if(t>0.5){g.fillStyle="#e89960";g.fillRect(130+lerp(82,201,suave(lee))*2.15,y+77,25,5)} };
  P["05C"] = (g, t) => { camara(g, 474, 224, 2.35, () => vagon(g, t + 14, () => {})); const luz = t < .3 ? 0 : t < .4 ? .8 : t < .5 ? .2 : 1; velo(g, .28 * (1 - luz)); if (luz) { g.fillStyle = `rgba(255,236,190,${.10 * luz})`; g.fillRect(0, 0, W, H); }
    g.save(); g.beginPath(); g.rect(196, 96, 566, 318); g.clip(); g.globalAlpha = .34 * tr(t, .4, 1.1); ACT.cara(g, "mugi", 205, 170, 270, { cara: "concentracion", clock: t }); g.globalAlpha = .26 * tr(t, .4, 1.1); ACT.cara(g, "sumi", 530, 182, 250, { cara: "alegria", talk: E.habla("sumi"), clock: t }); g.globalAlpha = 1;
    const fr = clamp((t - 1.1) / 3.2), q = kana(g, "あ", 392, 128, 190, fr, "rgba(142,217,203,.28)", .13); kana(g, "あ", 392, 128, 190, fr, "rgba(233,255,243,.85)", .05); g.restore(); if(q && fr < 1) brillo(g,q.x,q.y,9,"142,217,203",.85); };
  // 06 · Último asiento (06A se actúa en el andén con el tren real)
  P["06B"] = (g, t) => { const baja = tr(E.lt, .1, .8) * (E.linea >= 0 ? 1 : 0), z = 1.3, ox = E.quieto ? 0 : Math.sin(t * 1.3) * 5 * (1 - baja), oy = E.quieto ? 0 : Math.cos(t * 1.7) * 4 * (1 - baja), acomoda = t > .5 && t < 1.6;
    anden(g, 505 + ox - 20 * baja, 318 + oy, z, () => { enBanca(g); mugi(g, 483, PISO, t, acomoda ? { clip: "expression_happy", ct: (t - .5) * 1.4 } : { talk: E.habla("mugi") }); sumi(g, 760, PISO, t, { talk: E.habla("sumi"), mood: E.linea === 0 ? "sorpresa" : "normal" }); const fy = PISO - 92 + 34 * baja; px(g, I.telefono_pequeno, 688, fy, 22, 33); });
    // visor del teléfono: enfoca, descubre el álbum detrás de Mugi y baja
    const a = 1 - baja; if (a > 0) { g.save(); g.globalAlpha = a; const y = baja * 210; g.strokeStyle = "#F4F1E9"; g.lineWidth = 5; for (const [x0, y0, sx, sy] of [[60, 44, 1, 1], [900, 44, -1, 1], [60, 496, 1, -1], [900, 496, -1, -1]]) { g.beginPath(); g.moveTo(x0 + 46 * sx, y0 + y); g.lineTo(x0, y0 + y); g.lineTo(x0, y0 + 46 * sy + y); g.stroke(); } g.strokeStyle = "#F2C46D"; g.lineWidth = 3; const f = tr(t, 1.5, 2.1), cx = lerp(452, 254, f), cy = lerp(300, 322, f), r = lerp(62, 40, f) + Math.sin(t * 6) * 2; g.strokeRect(cx - r, cy - r + y, r * 2, r * 2); g.fillStyle = "#F4F1E9"; g.fillRect(926, 250 + y, 20, 24); g.restore(); } };
  function albumGrande(g, x, y, k, t, o = {}) { // tapa, pincel sujeto y cinta que todavía se balancea
    girado(g, x, y, o.rot || 0, () => { g.fillStyle = "rgba(10,14,24,.35)"; g.fillRect(-100 * k + 12, 104 * k, 200 * k, 12 * k); px(g, I.tapa_cerrada_base, -128 * k, -128 * k, 256 * k, 256 * k); if (o.pincel !== 0) girado(g, -92 * k + (o.px || 0), (o.py || 0), o.pr || 0, () => px(g, I.pincel_removible, -20 * k, -126 * k, 40 * k, 236 * k)); if (o.cinta !== 0) px(g, I.cinta_sujecion, -128 * k, -128 * k, 256 * k, 256 * k);
      const s = Math.sin(t * 2.4) * .5 * Math.exp(-t * .22) + (o.suelta || 0); g.save(); g.translate(-108 * k, 62 * k); g.rotate(s * .5 + .2); g.fillStyle = "#161F2B"; g.fillRect(-7 * k, 0, 14 * k, 52 * k); g.fillStyle = "#C97B4A"; g.fillRect(-4 * k, 0, 8 * k, 49 * k); g.translate(0, 48 * k); g.rotate(s * .6); g.fillStyle = "#161F2B"; g.fillRect(-7 * k, 0, 14 * k, 44 * k); g.fillStyle = "#E09A63"; g.fillRect(-4 * k, 0, 8 * k, 34 * k); g.fillStyle = "#161F2B"; g.fillRect(-2 * k, 34 * k, 4 * k, 7 * k); g.restore(); });
  }
  P["06C"] = (g, t) => { const z = 2.7 + t * .03; anden(g, 330, 336, z, () => px(g, I.telefono_pequeno, 262, BANCA_Y - 24, 17, 25)); brillo(g, 520, 210, 420, "255,190,120", .10); albumGrande(g, 520, 262, 1, t); };
  // 07 · ¿De quién es?
  P["07A"] = (g, t) => anden(g, 560, 322, 1.32, () => { enBanca(g); const l = E.linea, gira = l === 2; const x = gira ? lerp(500, 440, clamp((E.lt - .9) / .5)) : 500; if (l === 0) for (let i = 0; i < 3; i++) { const q = (E.lt * 1.4 + i / 3) % 1; g.globalAlpha = 1 - q; g.strokeStyle = "#F4F1E9"; g.lineWidth = 3; g.beginPath(); g.arc(x + 30, PISO - 104, 22 + q * 34, -.5, .3); g.stroke(); g.globalAlpha = 1; } mugi(g, x, PISO, t, gira && E.lt > .9 ? { izq: 1, camina: E.lt < 1.4 ? E.lt * 120 : undefined } : { talk: E.habla("mugi") }); sumi(g, 742, PISO, t, { talk: E.habla("sumi"), der: l < 1 && t < 1.2, mood: "normal" }); });
  P["07B"] = (g, t) => { // la cinta cede, el pincel rueda y la izquierda lo atrapa
    const vuela = clamp((t - .75) / .85), ya = t >= 1.6, z = lerp(2, 2.75, tr(t, 1.1, 2)), cx = lerp(395, 452, tr(t, .7, 1.7)); anden(g, cx, lerp(330, 352, tr(t, .7, 1.7)), z, () => { enBanca(g, { sin: t > .7 }); const luz = clamp((t - 2) / .35), hx = 430 + 42, hy = PISO - 74; mugi(g, 430, PISO, t, { sp: !ya, talk: E.habla("mugi"), ...(ya && t > 2.1 && t < 3 ? { clip: "expression_surprised", ct: t - 2.1 } : {}) });
      if (t > .7 && !ya) { const k = suave(vuela), x = lerp(312, hx, k), y = lerp(BANCA_Y - 20, hy - 8, k) - Math.sin(vuela * 3.14) * 34; girado(g, x, y, -.2 - vuela * 5.7 + .75 * vuela, () => px(g, ESC.IMG.pincel, -ESC.IMG.pincel.width * .5, -ESC.IMG.pincel.height * .5, ESC.IMG.pincel.width, ESC.IMG.pincel.height)); }
      if (luz > 0 && luz < 1) { const x = lerp(478, 500, luz), y = lerp(PISO - 76, PISO - 112, luz); brillo(g, x, y, 26, "142,217,203", .9); g.fillStyle = "#FFFFFF"; g.fillRect(x - 3, y - 3, 6, 6); } if (t > 1.55 && t < 1.8) brillo(g, hx, hy, 24, "244,241,233", (1.8 - t) * 2.4); });
  };
  P["07C"] = (g, t) => { const ab = E.linea === 1 ? E.lt : -1; anden(g, 590, 320, 1.5, () => { enBanca(g, { sin:true, sinAlbum: ab > 0 }); const mira = t > .3 && t < 2.6; mugi(g, 470, PISO, t, { sp: false, ...(mira ? { clip: "expression_focus", ct: t - .3 } : {}) }); sumi(g, 716, PISO, t, { mood: E.linea === 0 ? "sorpresa" : "normal", talk: E.habla("sumi") }); brillo(g, 498, PISO - 210, 70, "255,226,160", .3); });
    if (ab > 0) { const k = tr(ab, 0, .3); velo(g, .6 * k); if (ab < .4) albumGrande(g, 480, lerp(330, 262, k), .7 + .3 * k, 9, { pincel: 0, cinta: 0 }); else if (ab < .62) px(g, I.pose_intermedia_apertura, 330, 92, 320, 342); else { const e = tr(ab, .62, .85); g.save(); g.translate(480, 262); g.scale(lerp(.72, 1, e), 1); px(g, I.portada_interior_gastada, -320, -184); if (E.lt > 1.4) { g.fillStyle = "rgba(200,180,140,.5)"; } g.restore(); } } };
  // 08 · Encuentra la diferencia
  const GRIETA = { x: 425, y: 372, z: 1.04 * 9.35 * 262 / 700 }; // el mismo encuadre en la foto y en el andén
  const PH3 = { x: 634, y: 236, w: 262 };
  function giraPagina(g, k) { if (k <= 0 || k >= 1) return; const c = Math.cos(k * 3.14159), w = 290 * Math.abs(c), im = I.pagina_girando; g.save(); g.fillStyle = `rgba(10,14,24,${.22 * Math.sin(k * 3.14)})`; g.fillRect(c > 0 ? 480 : 480 - w - 14, 96, w + 14, 332); if (c > 0) px(g, im, 480, 82 - 14 * Math.sin(k * 3.14), w, 356); else { g.translate(480, 0); g.scale(-1, 1); px(g, im, 0, 82 - 14 * Math.sin(k * 3.14), w, 356); } g.restore(); }
  P["08A"] = (g, t) => { const z = tr(E.z || 0, 0, 1); // al final la cámara entra en la grieta de la maceta de la foto
    const mz = PH3.w / 700, cx = PH3.x + (GRIETA.x - 722) * mz, cy = PH3.y + (GRIETA.y - 285.5) * mz; camara(g, lerp(480, cx, z), lerp(262, cy, z), lerp(1.04, 1.04 * 9.35, z), () => { velo(g, 1, "26,34,50"); if (z < .4) anden(g, 560, 322, 1.3); velo(g, .62); px(g, I.portada_interior_gastada, 160, 78);
      g.save();g.filter="grayscale(100%)";if (t < 1.05) ESC.drawViaje(g, "puente", 634, 240, 250); else if (t < 2.1) { ESC.drawViaje(g, "puente", 300, 176, 158, -.03); ESC.drawViaje(g, "faroles", 634, 240, 250); } else { ESC.drawViaje(g, "puente", 300, 176, 158, -.03); ESC.drawViaje(g, "faroles", 344, 330, 158, .03); ESC.drawFoto(g, PH3.x, PH3.y, PH3.w, { rot: 0 }); if (t > 3 && z <= 0) { const p = .5 + .5 * Math.sin(t * 4); g.strokeStyle = `rgba(234,160,120,${.25 + .5 * p * (E.linea >= 0 ? 1 : 0)})`; g.lineWidth = 3; g.strokeRect(cx - 14, cy - 14, 28, 28); } }
      g.restore();giraPagina(g, (t - .85) / .4); giraPagina(g, (t - 1.9) / .4); }); };

  // ---- 15 y desenlace
  P["15C"] = (g, t) => { anden(g, 455, 322, 1.3, () => { mugi(g, 392, PISO, t, { sp: false }); ESC.drawJar(g, 470, PISO - 2, 0, ""); sumi(g, 560, PISO, t, { mood: "alegria", callada: false, talk: t < 2.2 }); }); velo(g, .18); };
  function letrero(g, s) { g.save(); g.transform(1, -.126, 0, 1, 718, 97); texto(g, s, 0, 0, 18.5, "#5A3A22"); g.restore(); }
  function perdidos(g) { fondo(g, I.perdidos); letrero(g, "忘れ物承り所"); }
  P["17B"] = (g, t) => camara(g, lerp(430, 480, tr(t, 0, 2.2)), 292, 1.1, () => { perdidos(g); const x = lerp(20, 392, clamp(t / 2)), s = lerp(150, 560, clamp(t / 2.4)), a = t < 2, b = t < 2.4; if (t > 2.4) album(g, 664, 352,{sin:true}); sumi(g, s, b ? 462 : 470, t, b ? { der: 1, camina: s + 10 } : { talk: E.habla("sumi"), mood: "normal" }); mugi(g, x, 482, t, a ? { sp: false, camina: x } : { sp: false, talk: E.habla("mugi") }); });
  P["17C"] = (g, t) => { if (t < 3.05) { camara(g, 500, 292, 1.12, () => { perdidos(g); album(g, 664, 352,{sin:true}); const x = lerp(760, 540, clamp((t - .3) / 1.2)); px(g, I.telefono_repisa, 804, 268, 46, 78); mugi(g, 392, 482, t, { sp: false, ...(t > 1.6 ? { clip: "expression_happy", ct: 0 } : {}) }); sumi(g, x, 474, t, { camina: t > .3 && t < 1.5 ? 760 - x : undefined, mood: "alegria" }); pulsos(g, 827, 288, t, .7); }); disparo(g, t, 2.95); return; }
    const q = t - 2.95; camara(g, 500, 292, 1.12, () => { perdidos(g); album(g, 664, 352); }); velo(g, .5); fotoDos(g, 480, 262, 520 * (.92 + .08 * rebote(q / .35)), t, { fondo: I.perdidos, dx: .35, abiertos: true, revela: tr(q, .1, .8) }); disparo(g, t, 2.95); };
  P["18A"] = (g, t) => { const s = tr(t, 1.7, 2.9), suelta = tr(t, .2, .9), pinc = tr(t, .7, 1.4); camara(g, 684, 300, 1.75, () => fondo(g, I.perdidos)); g.fillStyle = "rgba(20,16,20,.18)"; g.fillRect(0, 0, W, H);
    girado(g, lerp(470, 668, s), lerp(330, 372, s), .05 * s, () => { const w = 230, h = w * 9 / 16; g.fillStyle = "rgba(20,14,16,.35)"; g.fillRect(-w / 2 - 2, -h / 2, w + 18, h + 18); g.fillStyle = "#FFFDF6"; g.fillRect(-w / 2 - 8, -h / 2 - 8, w + 16, h + 16); if (s > .5) fondo(g, I.foto18, -w / 2, -h / 2, w, h); else { g.fillStyle = "#E9DFC9"; g.fillRect(-w / 2, -h / 2, w, h); } });
    albumGrande(g, 400, 288, 1, 3 + t, { suelta: suelta * .7, pincel: 1, cinta: suelta > .5 && pinc < 1 ? 0 : 1, px: (1 - pinc) * -46 * (t < .7 ? 0 : 1), py: 0, pr: (1 - pinc) * -.12 * (t < .7 ? 0 : 1) }); };
  // La toma desde el otro lado de las vías: una fotografía, por eso los personajes no se mueven.
  function foto18(g) { g.save(); g.scale(2, 2); fondo(g, I.contraplano); for (const n of ["album_en_banca_18", "telefono_en_banca_18", "mugi_sumi_cuatro_manos"]) px(g, I[n], 0, 0); brillo(g, 421, 322, 14, "180,255,236", .9); g.fillStyle = "#FFF"; g.fillRect(419, 316, 4, 12); g.fillRect(415, 320, 12, 4); g.restore(); }
  function toma18(g, z, flor, t) { g.fillStyle = "#161F2B"; g.fillRect(0, 0, W, H); camara(g, lerp(480, 530, (z - 1) * 6), 270, z, () => { g.fillStyle = "#FFFDF6"; g.fillRect(52, 22, 856, 496); g.save(); g.beginPath(); g.rect(66, 36, 828, 466); g.clip(); fondo(g, I.foto18, 66, 36, 828, 466); if (flor > 0) { g.globalAlpha = flor * (.72 + .12 * Math.sin((t || 0) * 2)); px(g, I.reflejo_flor_expendedora, 66 + 791 * .8625 - 11, 36 + 251 * .8625 - 11, 22, 22); g.globalAlpha = 1; } g.restore(); }); }
  P["18B"] = (g, t) => { toma18(g, 1 + Math.min(.02, t * .004), 0); const k = 1 - tr(t, 0, .5); if (k > 0) velo(g, k * .6); };
  P["18C"] = (g, t) => toma18(g, 1.02 + .05 * tr(t, 0, 7), tr(t, 1.2, 3), t);
  P.foto = (g, t) => toma18(g, 1, 1, t);

  // E: lo que el plano sabe del juego (quién habla, línea actual y hace cuánto empezó, movimiento reducido)
  let E = { habla: () => false, linea: -1, lt: 0, quieto: false };
  function encuentro(g,t,id){
 vestibulo(g);g.imageSmoothingEnabled=false;
 const cartel=id==="02A",ic=id==="03C";
 g.drawImage(id==="02B"?I.saludo:I.quieto05,160,200,292,292);
 if(cartel){g.drawImage(I.cartel05,510,200,292,292);g.fillStyle="#212a40";g.font="bold 24px sans-serif";g.textAlign="center";g.fillText("ムギ",630,338)}
 else if(ic)g.drawImage(I.ic05,510,200,292,292);
 else {g.save();g.translate(637,475);g.scale(1.32,1.32);sumi(g,0,0,0,{mood:"normal",talk:E.habla("sumi")});g.restore()}
}
for(const id of ["02A","02B","02C","03C"])P[id]=(g,t)=>encuentro(g,t,id);
P["05C"]=(g,t)=>{g.imageSmoothingEnabled=false;g.drawImage(I.tren05,0,0,W,H);kana(g,"あ",370,130,155,tr(t,.15,1.85),"rgba(222,255,253,.95)",.05)};
P["05A"]=(g,t)=>vagon(g,t,()=>{g.drawImage(I.quieto05,147,252,220,220);sumi(g,595,459,0,{talk:E.habla("sumi")})});
P["06B"]=g=>anden(g,330,336,2,()=>album(g,330,BANCA_Y));
P["06C"]=(g,t)=>{anden(g,330,336,2.7);velo(g,.4);albumGrande(g,520,262,1,t)};
P["07A"]=g=>anden(g,470,340,1.2,()=>{album(g,330,BANCA_Y);g.drawImage(I.quieto05,340,PISO-225,240,240);sumi(g,668,PISO,0,{talk:E.habla("sumi")})});
function draw(g, id, t, e) { E = e; g.save(); g.fillStyle = "#161F2B"; g.fillRect(0, 0, W, H); P[id](g, t); g.restore(); }
  root.MugiVinetas = { load, draw, planos: P, IMG: I, GRIETA, persona };
})(self);

/*v04*/