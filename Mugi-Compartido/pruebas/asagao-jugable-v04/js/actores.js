/*
 * Mugi y Sumi v11, tal como se montaron en mugi-sumi-caminata-v05/encuentro01.html:
 * 12 poses de caminata, frenado aparte, reposo de 16 cuadros, expresiones y parpadeo.
 * La pose sale de la distancia recorrida: 14 px del dibujo por pose, sin patinar.
 * Mugi hacia la izquierda usa los clips propios de v14 (walk_left, idle_left): nunca se espeja.
 */
(function (root) {
  const CELL = 384, U = 540 / 1024;            // px lógicos por px del dibujo (mismo encuadre que el montaje)
  const STRIDE = 14 * U;                       // distancia por pose
  const BASE = "art/v11/";
  const FILES = { walk: "ciclo11", faces: "gestos11", idle: "reposo09", stop: "Mugi-paso-v08", sumi: "Sumi", half: "medio", shut: "cerrado", alegria: "alegria", sorpresa: "sorpresa", concentracion: "concentracion" };
  // Arte de la v02 (arte-fuente/): Mugi antes de tomar el pincel, Mugi hablando y Sumi hacia la izquierda.
  const V2 = { idle_sp: "mugi_idle_sp", walk_sp: "mugi_walk_sp", stop_sp: "mugi_stop_sp", happy_sp: "mugi_happy_sp", habla: "mugi_habla", habla_sp: "mugi_habla_sp", idle_left_sp: "mugi_idle_left_sp", walk_left_sp: "mugi_walk_left_sp", sumi_izq: "sumi_izq_sumi", half_izq: "sumi_izq_medio", shut_izq: "sumi_izq_cerrado", alegria_izq: "sumi_izq_alegria", sorpresa_izq: "sumi_izq_sorpresa", concentracion_izq: "sumi_izq_concentracion" };
  const IMG = {};
  const canvas = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return c; };
  const loadImage = (src) => new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => rej(new Error("no cargó " + src)); i.src = src; });

  // Retratos con expresión: base fija y ojos, cejas y boca por separado (asagao_gemini_03/05_retratos).
  const CARA = { ojos: ["abiertos", "medio", "cerrados", "alegria", "sorpresa", "concentracion"], cejas: ["neutral", "alegria", "sorpresa", "concentracion", "preocupacion"], boca: ["cerrada", "abierta", "entreabierta", "redondeada", "concentracion", "preocupacion"] };
  const CARAS = { mugi: {}, sumi: {} };

  let lids = null, tips = null;
  async function load() {
    await Promise.all([...Object.entries(FILES).map(async ([k, f]) => { IMG[k] = await loadImage(BASE + f + ".png"); }), ...Object.entries(V2).map(async ([k, f]) => { IMG[k] = await loadImage("art/v02/" + f + ".png"); }),
      ...["mugi", "sumi"].flatMap((q) => [["base", "base_limpia"], ...Object.entries(CARA).flatMap(([k, l]) => l.map((n) => [k + "_" + n, k + "_" + n]))].map(async ([k, f]) => { CARAS[q][k] = await loadImage(`art/v03/${q}/${f}.png`); }))]);
    // Parpadeo de Sumi con la boca de cada expresión
    const mouthY = [144, 141, 140, 140, 144, 147, 147, 143, 141, 141, 144, 146];
    lids = {};
    for (const z of ["", "_izq"]) lids["normal" + z] = [IMG["half" + z], IMG["shut" + z]];
    for (const z of ["", "_izq"]) for (const mood of ["alegria", "sorpresa", "concentracion"]) lids[mood + z] = lids["normal" + z].map((eyes) => {
      const c = canvas(IMG.sumi.width, IMG.sumi.height), g = c.getContext("2d");
      g.drawImage(eyes, 0, 0);
      for (let k = 0; k < 12; k++) { const x = k % 4 * CELL + (z ? CELL - 215 - 62 : 215), y = Math.floor(k / 4) * CELL + mouthY[k]; g.drawImage(IMG[mood + z], x, y, 62, 38, x, y, 62, 38); }
      return c;
    });
    for(const k of ["idle_sp","walk_sp","stop_sp","happy_sp","habla_sp"]) IMG[k]=Tinta04.libreta(IMG[k]);
    tips = { walk: findTips(IMG.walk, 12), idle: findTips(IMG.idle, 16), stop: findTips(IMG.stop, 12) };
  }
  // Punta del pincel: el píxel opaco más a la derecha de cada pose.
  function findTips(img, n) {
    try {
      const c = canvas(CELL, CELL), g = c.getContext("2d", { willReadFrequently: true }), out = [];
      for (let f = 0; f < n; f++) {
        g.clearRect(0, 0, CELL, CELL); g.drawImage(img, f % 4 * CELL, (f >> 2) * CELL, CELL, CELL, 0, 0, CELL, CELL);
        const d = g.getImageData(0, 0, CELL, CELL).data; let p = null;
        for (let x = CELL - 1; x > 0 && !p; x--) for (let y = 0; y < CELL; y++) if (d[(y * CELL + x) * 4 + 3] > 200) { p = { x: x - 1, y: y + 1 }; break; }
        out.push(p);
      }
      return out;
    } catch (e) { return null; }
  }

  // Dibuja una celda apoyada en (x, y), en píxeles enteros del dispositivo y sin suavizado.
  function cell(ctx, img, f, x, y, floor, ox = f % 4 * CELL, oy = (f >> 2) * CELL) {
    const m = ctx.getTransform(), k = U * m.a, size = Math.round(CELL * k);
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.imageSmoothingEnabled = false;
    ctx.drawImage(img, ox, oy, CELL, CELL, Math.round(m.a * x + m.e - 192 * k), Math.round(m.d * y + m.f - floor * k), size, size);
    ctx.restore();
  }
  function shadow(ctx, x, y, r = 72) { ctx.fillStyle = "#0a0e2455"; ctx.beginPath(); ctx.ellipse(x, y, r, r / 8, 0, 0, 7); ctx.fill(); }

  // Gestos de Mugi sobre la caminata (misma función del montaje v11).
  function paintFace(g, x, y, k, blink) {
    const faces = IMG.faces;
    const patch = (row, sx, sy, w, h, tx, ty, W, H) => g.drawImage(faces, sx, 145 * row + sy, w, h, x + tx, y + ty, W, H);
    if (k !== 1) patch(0, 59, 80, 49, 31, 72, 78, 49, 31);
    if (k === 3) patch(3, 86, 73, 30, 30, 81, 78, 31, 28);
    if (blink || k === 2 || k === 4) {
      g.save(); g.beginPath();
      for (const [a, b] of [[20, 56], [54, 16], [82, 30], [94, 32], [108, 12], [136, 51], [129, 72], [116, 76], [86, 76], [64, 85], [32, 80]]) g.lineTo(x + a, y + b);
      g.closePath(); g.clip(); patch(1, 0, 0, 128, 90, 13, -6, 128, 90);
      patch(0, 80, 66, 22, 14, 93, 62, 22, 14);
      if (!blink && k === 2) { patch(2, 33, 91, 52, 29, 31, 41, 52, 34); patch(2, 106, 92, 30, 27, 100, 37, 30, 27); }
      if (!blink && k === 4) { patch(4, 28, 26, 51, 31, 30, 39, 51, 31); patch(4, 97, 19, 33, 26, 99, 33, 33, 26); }
      g.restore();
    } else if (k === 3) { patch(3, 39, 26, 43, 46, 37, 29, 43, 46); patch(3, 105, 22, 29, 43, 100, 26, 29, 43); }
  }
  const FLOOR_IDLE = [361, 361, 361, 361, 360, 360, 360, 360, 360, 360, 360, 360, 360, 360, 360, 360];
  const FLOOR_STOP = { 9: 360, 10: 359, 11: 360 };
  let live = null, liveKey = "";
  // view: { kind: "walk" | "stop" | "idle", f }; o: { sp: sin pincel, talk: habla }
  const boca = (clock) => { const q = Math.floor(clock * 9); return q % 2 === 0 && q % 7 !== 0; };
  function drawMugi(ctx, view, x, y, clock, o = {}) {
    const f = view.f, z = o.sp ? "_sp" : "";
    if (view.kind === "idle") return cell(ctx, o.talk && boca(clock) ? IMG["habla" + z] : IMG["idle" + z], f, x, y, FLOOR_IDLE[f]);
    if (view.kind === "stop") return cell(ctx, IMG["stop" + z], f, x, y, FLOOR_STOP[f] || 360);
    const mc = (clock * 1000 + 750) % 14300;
    const k = mc < 2700 ? 1 : mc < 4700 ? 0 : mc < 6700 ? 2 : mc < 9200 ? 1 : mc < 10100 ? 3 : mc < 11500 ? 4 : 0;
    const blink = [1500, 4530, 7880, 12600].some((z) => Math.abs(mc - z) < 63), key = f + "|" + k + "|" + blink + z;
    live = live || canvas(CELL, CELL);
    if (key !== liveKey) {
      const g = live.getContext("2d"); g.imageSmoothingEnabled = false; g.clearRect(0, 0, CELL, CELL);
      g.drawImage(IMG["walk" + z], f % 4 * CELL, (f >> 2) * CELL, CELL, CELL, 0, 0, CELL, CELL);
      paintFace(g, 135 + (f >= 8 && f <= 10 ? 1 : 0), 86 + [0, -3, -6, -6, -4, -1, 2, 4, 6, 7, 7, 3][f], k, blink);
      liveKey = key;
    }
    cell(ctx, live, 0, x, y, 362, 0, 0);
  }
  function mugiTip(view, x, y) {
    const p = tips && tips[view.kind] && tips[view.kind][view.f];
    const floor = view.kind === "walk" ? 362 : view.kind === "idle" ? FLOOR_IDLE[view.f] : 360;
    return p ? { x: x + (p.x - 192) * U, y: y + (p.y - floor) * U } : null;
  }

  // o: { frame, mood, talk, clock, face }. Hacia la izquierda el puntero sigue en la mano derecha y el libro en la izquierda.
  function sumiImage(o) {
    const c = (o.clock * 1000) % 15600, delta = Math.min(...[1800, 5200, 7820, 10400, 13000, 14900].map((z) => Math.abs(c - z))), z = o.face < 0 ? "_izq" : "";
    let mood = o.mood || "normal";
    if (o.talk) { if (mood === "normal" || mood === "alegria") mood = boca(o.clock) ? "alegria" : "normal"; }
    else if (o.callada && mood === "alegria") mood = "normal"; // la boca es solo de quien habla
    return delta < 48 ? lids[mood + z][1] : delta < 96 ? lids[mood + z][0] : mood === "normal" ? IMG["sumi" + z] : IMG[mood + z];
  }
  // En reposo respira: el torso baja y sube un par de píxeles del dibujo, con los pies quietos.
  function drawSumi(ctx, x, y, o) {
    const img = sumiImage(o), f = o.frame, q = o.quieta === false || f !== 11 ? 0 : Math.round(1 - Math.cos((o.clock % 3.1) / 3.1 * 6.283));
    if (!q) return cell(ctx, img, f, x, y, 362);
    const m = ctx.getTransform(), k = U * m.a, ox = f % 4 * CELL, oy = (f >> 2) * CELL, l = Math.round(m.a * x + m.e - 192 * k), t = m.d * y + m.f - 362 * k, ancho = Math.round(CELL * k), CORTE = 286;
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.imageSmoothingEnabled = false; const yc = Math.round(t + CORTE * k);
    ctx.drawImage(img, ox, oy + CORTE, CELL, CELL - CORTE, l, yc, ancho, Math.round(t + CELL * k) - yc);
    const d = Math.max(1, Math.round(q * k)), t0 = Math.round(t); ctx.drawImage(img, ox, oy, CELL, CORTE, l, t0 + d, ancho, yc - t0);
    ctx.restore();
  }

  // Retrato para la caja de diálogo. o: { cara, talk, clock, ojos }. Pestañea y mueve la boca solo quien habla.
  const EXPR = {
    neutral: { ojos: "abiertos", cejas: "neutral", boca: "cerrada" }, alegria: { ojos: "abiertos", cejas: "alegria", boca: "entreabierta" },
    sorpresa: { ojos: "sorpresa", cejas: "sorpresa", boca: "redondeada" }, concentracion: { ojos: "concentracion", cejas: "concentracion", boca: "concentracion" }, preocupacion: { ojos: "abiertos", cejas: "preocupacion", boca: "preocupacion" }, feliz: { ojos: "abiertos", cejas: "alegria", boca: "abierta" }
  };
  const HABLA = ["entreabierta", "abierta", "redondeada", "abierta", "cerrada", "abierta", "entreabierta", "cerrada"];
  function cara(g, who, x, y, w, o) {
    const I = CARAS[who], e = EXPR[o.cara] || EXPR.neutral, q = (o.clock * 1000 + (who === "sumi" ? 900 : 0)) % 4300;
    const ojos = o.ojos || (e.ojos === "alegria" ? "alegria" : q < 60 || q > 150 && q < 210 ? "medio" : q <= 150 ? "cerrados" : e.ojos), boca = o.boca || (o.talk ? HABLA[Math.floor(o.clock * 10) % 8] : e.boca);
    g.save(); g.imageSmoothingEnabled = !!o.suave; for (const k of ["base", "ojos_" + ojos, "cejas_" + e.cejas, "boca_" + boca]) if (I[k]) g.drawImage(I[k], 0, 0, 192, 188, x, y, w, w * 188 / 192); g.restore();
  }
  function retrato(g, who, o) { const w = g.canvas.width; g.clearRect(0, 0, w, g.canvas.height); if (CARAS[who]) cara(g, who, 0, w * .02, w, o); }

  root.MugiActores = { load, loadImage, canvas, cell, shadow, drawMugi, mugiTip, drawSumi, retrato, cara, U, STRIDE, IMG };
})(self);
