/*
 * Mugi Aprende Japonés · Asagao, segunda versión: prólogo jugable, tren, pistas de Sumi y salida que se restaura.
 * Reúne las mecánicas de la demo v14 (salto, vida, tinta, precisión, ulti, escritura en cámara lenta, álbum e IC Card),
 * las animaciones v11 (js/actores.js), el arte de Asagao (js/escena.js) y un ataque por vocal (js/vowel-fx.js).
 */
{
  const ART = self.MUGI_ART, KANA = self.MUGI_KANA, REC = self.MugiRecognizer, SPR = self.MugiSprites;
  const ACT = self.MugiActores, ESC = self.MugiEscena, VOC = self.MugiVocales, PREC = self.MugiPrecision;
  const VOWELS = ["あ", "い", "う", "え", "お"];
  const W = 960, H = 540, GROUND = ESC.GROUND, U = ACT.U, SLOW = 0.15;
  const MUGI_H = 315 * U, GOTA_H = 216 * U, JEFE_H = 1.45 * MUGI_H;
  const SPEED = 185, BRAKE = 0.24, SUMI_GAP = 138;
  const $ = (id) => document.getElementById(id);
  const cv = $("game"), ctx = cv.getContext("2d");
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const ease = (t) => t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2;
  const reduced = () => !!(self.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);
  const coarse = () => matchMedia("(pointer: coarse)").matches;

  // ---------------- nivel ----------------
  // Frasco i en jars[i].x; la Gota brota más adelante. Entre encuentros hay un obstáculo.
  const jars = [
    { x: 797, y: GROUND - 38 - 62 }, { x: 1357, y: GROUND - 60 }, { x: 1917, y: GROUND - 96 },
    { x: 2477, y: GROUND - 60 }, { x: 3037, y: GROUND - 104 }
  ];
  const FOE_AHEAD = 335, FOE_BACK = 125;
  const PATH = {
    w: ESC.PATH_W, start: 600,
    solids: [
      { x: ESC.BANCO + 7, w: 109, h: 38, painted: true }, // banco del andén
      { x: 1237, w: 66, h: 74, kind: "bags" },
      { x: 2337, w: 66, h: 74, kind: "bags" }
    ],
    puddles: [{ x: 1787, w: 84 }, { x: 2897, w: 84 }]
  };
  const ARENA = { w: ESC.ARENA_W, start: 365, bossX: 850, gateX: 960, solids: [], puddles: [] };
  const LLEGADA = { w: ESC.LLEGADA_W, solids: [], puddles: [] }, VAGON = { w: W, solids: [], puddles: [] };
  const PARADA = 540; // dónde queda la trompa del tren en Asagao; la puerta está 174 más atrás
  const PUERTA = ESC.TREN.puerta;

  // ---------------- progreso: clave propia de esta demo ----------------
  const KEY = "mugi-asagao-jugable-v02";
  const store = { v: 1, stage: "", solved: 0, done: false, visto: false, best: {}, level: "suave" };
  try { Object.assign(store, JSON.parse(localStorage.getItem(KEY) || "{}")); } catch (e) { /* sin almacenamiento */ }
  function save(patch) { Object.assign(store, patch); try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) { /* sin almacenamiento */ } }

  // ---------------- estado ----------------
  let S;
  function freshState() {
    return {
      scene: "title", world: "path", t: 0, gt: 0, timeScale: 1, targetScale: 1, camX: 0, shake: 0, fade: 0, fadeTo: null,
      mugi: { x: PATH.start, y: GROUND, vx: 0, vy: 0, f: 1, ground: true, hearts: 3, inv: 0, flash: 0, walk: 0, road: 0, brakeT: 0, puerta: 0, dentro: false },
      sumi: { x: PATH.start - SUMI_GAP, y: GROUND, vy: 0, vx: 0, ground: true, road: 0, walk: 0, go: false, mood: "normal", f: 1, lado: 1, giro: 0, salto: null, mira: 0, meta: null, puerta: 0, dentro: false, reac: null },
      solved: 0, got: 0, ask: "あ", misses: 0, order: [], broken: [],
      foe: null, blobs: [], waves: [], parts: [], texts: [], projectiles: [], attack: null, finalInk: null,
      photoC: 0, gota: null, painting: false, tinta: "", mano: null, forma: 0, gateOpen: 0, luz: false, card: null, emerge: null, autoWalk: null,
      pincel: true, tren: null, album: "", hoja: null, vuelo: null, brillo: null, escape: null, frasco: true, guion: null, libre: true, tope: 0, toque: false, viaje: 0, lift: 0, grace: 0, golpe: 0, zonas: [], corazon: null, soloVer: false,
      flash: 0, impactStop: 0, fightId: 0, execSeq: 0, standardSeq: 0, writing: false, talkT: 0, speaker: "", paused: false
    };
  }
  const world = () => S.world === "path" ? PATH : S.world === "arena" ? ARENA : S.world === "llegada" ? LLEGADA : VAGON;

  // ---------------- lienzo ----------------
  function resize() {
    const r = cv.getBoundingClientRect(), dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(16, Math.round(r.width * dpr)), h = Math.round(w * H / W);
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    ctx.setTransform(cv.width / W, 0, 0, cv.width / W, 0, 0); ctx.imageSmoothingEnabled = false;
  }
  new ResizeObserver(() => { resize(); sizePad(); }).observe(cv);
  addEventListener("resize", () => sizePad());

  let audio = null;
  function beep(freq, dur, type, vol) {
    try {
      audio = audio || new (window.AudioContext || window.webkitAudioContext)();
      const o = audio.createOscillator(), g = audio.createGain();
      o.type = type || "sine"; o.frequency.value = freq; g.gain.value = vol || 0.08;
      g.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + dur);
      o.connect(g).connect(audio.destination); o.start(); o.stop(audio.currentTime + dur);
    } catch (e) { /* sin sonido */ }
  }

  // ---------------- entrada ----------------
  const input = { left: false, right: false, jump: false, act: false, jumpQ: 0 };
  const releaseAll = () => { input.left = input.right = input.jump = input.act = false; input.jumpQ = 0; };
  const KEYMAP = { ArrowLeft: "left", KeyA: "left", ArrowRight: "right", KeyD: "right", ArrowUp: "jump", KeyW: "jump", Space: "jump", KeyE: "act" };
  addEventListener("keydown", (e) => {
    if (!S || e.ctrlKey && e.code !== "KeyZ" || e.altKey || e.metaKey) return;
    const onButton = e.target.tagName === "BUTTON" || e.target.tagName === "A", enter = e.code === "Enter" && !onButton;
    if (!$("lesson").hidden) { if (enter && !e.repeat) lessonDone(); return; }
    if (!$("write").hidden) {
      if (e.code === "Escape") { if (demo) endDemo(); else closeWriting(); } else if (enter && !e.repeat) cast(); else if (e.code === "KeyZ" && e.ctrlKey) undo();
      return;
    }
    if (e.code === "KeyP" && !e.repeat) { e.preventDefault(); togglePause(); return; }
    if (S.paused) { if (e.code === "Escape" || enter) togglePause(); return; }
    if (cinematic.active) { e.preventDefault(); if (e.code === "Escape") cinematic.skip(); return; }
    if (S.scene === "defeat") { if (enter) retry(); return; }
    if (!$("dialog").hidden) { if ((enter || e.code === "Space" && !onButton || e.code === "KeyE") && !e.repeat) { e.preventDefault(); advance(); } return; }
    if (S.scene === "prologo" && (enter || e.code === "Space") && !e.repeat) S.toque = true;
    if (e.code === "Escape" && !e.repeat) { togglePause(); return; }
    const k = KEYMAP[e.code];
    if (k && playing()) {
      e.preventDefault();
      if (k === "jump" && !input.jump) input.jumpQ = 0.15;
      if (k === "act" && !input.act) action();
      input[k] = true;
    }
  });
  addEventListener("keyup", (e) => { const k = KEYMAP[e.code]; if (k) input[k] = false; });
  addEventListener("blur", releaseAll);
  document.addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) b.blur(); });
  // Tras un trazo rápido el navegador puede tragarse el primer toque sobre un botón: si no llega el clic, se repone.
  let downOn = null, missing = 0, replaced = 0, replacedOn = null;
  document.addEventListener("pointerdown", (e) => { downOn = e.pointerType === "touch" ? e.target.closest("button:not(.ctl)") : null; }, true);
  document.addEventListener("pointercancel", () => { downOn = null; }, true);
  document.addEventListener("pointerup", (e) => {
    const b = downOn; downOn = null; if (!b || document.elementFromPoint(e.clientX, e.clientY)?.closest("button") !== b) return;
    clearTimeout(missing); missing = setTimeout(() => { missing = 0; if (b.disabled || !b.offsetParent) return; b.click(); replaced = performance.now(); replacedOn = b; }, 80);
  }, true);
  document.addEventListener("click", (e) => {
    if (e.isTrusted && replacedOn && replacedOn.contains(e.target) && performance.now() - replaced < 400) { e.stopPropagation(); e.preventDefault(); return; }
    if (e.isTrusted) { clearTimeout(missing); missing = 0; }
  }, true);
  for (const b of document.querySelectorAll(".ctl")) {
    const k = b.dataset.key;
    b.addEventListener("pointerdown", (e) => {
      e.preventDefault(); b.classList.add("on");
      if (!S || S.paused) return;
      if (k === "act") action();
      if (!$("dialog").hidden) { if (k === "jump") advance(); return; }
      if (k === "jump") input.jumpQ = 0.15;
      input[k] = true;
    });
    const up = () => { b.classList.remove("on"); input[k] = false; };
    for (const n of ["pointerup", "pointercancel", "pointerleave"]) b.addEventListener(n, up);
    b.addEventListener("contextmenu", (e) => e.preventDefault());
  }
  const playing = () => S && !["title", "end", "defeat"].includes(S.scene);
  // Sobre el lienzo: avanzar el diálogo, o llevar la tinta del frasco a la foto (tocando o arrastrando).
  const toLogical = (e) => { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) * W / r.width, y: (e.clientY - r.top) * H / r.height }; };
  const enFrasco = (p) => Math.hypot(p.x - FRASCO.x, p.y - FRASCO.y + 24) < 62, enFoto = (p) => Math.abs(p.x - PHOTO.x) < PHOTO.w / 2 + 12 && Math.abs(p.y - PHOTO.y) < PHOTO.w * .372 + 12;
  cv.addEventListener("pointerdown", (e) => {
    if (!S || S.paused) return;
    if (!$("dialog").hidden) { advance(); return; }
    S.toque = true;
    if (S.painting) { const p = toLogical(e); S.mano = p; if (S.tinta === "frasco" && enFrasco(p)) tomarTinta(); else if (S.tinta === "cargado" && enFoto(p)) aplicarTinta(p); else if (S.tinta === "frasco") toast("Primero mojá el pincel en el frasco.", 2); try { cv.setPointerCapture(e.pointerId); } catch (err) { /* sin captura */ } }
  });
  cv.addEventListener("pointermove", (e) => { if (S && S.painting) S.mano = toLogical(e); });
  cv.addEventListener("pointerup", (e) => { if (S && S.painting && S.tinta === "cargado") { const p = toLogical(e); if (enFoto(p)) aplicarTinta(p); } });

  const canWrite = () => (S.scene === "fight" || S.scene === "boss") && !S.writing && !busy() && S.foe && !S.foe.dying && S.foe.rise >= 1 && $("dialog").hidden;
  function action() {
    if (!playing() || S.paused) return;
    if (canWrite()) openWriting();
    else if (S.painting) { if (S.tinta === "frasco") tomarTinta(); else if (S.tinta === "cargado") aplicarTinta({ x: PHOTO.x, y: PHOTO.y }); }
    else if (S.scene === "gate" && nearReader() && !S.card) useCard();
  }

  // ---------------- pausa ----------------
  function togglePause() {
    if (!playing() || S.writing || !$("lesson").hidden) return;
    S.paused = !S.paused; releaseAll(); $("pause").hidden = !S.paused;
    $("p-retry").hidden = !(S.scene === "fight" || S.scene === "boss");
  }
  $("btn-pause").addEventListener("click", togglePause);
  $("p-go").addEventListener("click", togglePause);
  $("p-retry").addEventListener("click", retry);
  $("p-restart").addEventListener("click", newGame);
  document.addEventListener("visibilitychange", () => { if (document.hidden && S && !S.paused && playing() && !S.writing) togglePause(); });

  // ---------------- diálogo ----------------
  let queue = [], onDone = null;
  const NAMES = { mugi: "Mugi", sumi: "Sumi", sumimori: "Sumimori", narrador: "" };
  // Primer toque: completa la línea. Segundo: avanza. Un mismo toque nunca cierra dos líneas.
  let texto = "", letras = 0, abierto = 0;
  const pcv = $("retrato"), pg = pcv.getContext("2d");
  function say(lines, done) { queue = lines.slice(); onDone = done || null; showLine(); }
  function endDialog() { $("dialog").hidden = true; $("stage").classList.remove("hablando"); document.body.classList.remove("hablando"); S.speaker = ""; S.talkT = 0; S.sumi.mood = "normal"; const d = onDone; onDone = null; if (d) d(); }
  function pintaLinea() { $("line-on").textContent = texto.slice(0, Math.floor(letras)); $("line-off").textContent = texto.slice(Math.floor(letras)); $("dialog").classList.toggle("lista", letras >= texto.length); }
  function showLine() {
    const l = queue.shift(); if (!l) return endDialog();
    releaseAll(); abierto = performance.now();
    $("dialog").hidden = false; $("stage").classList.add("hablando"); document.body.classList.add("hablando"); $("who").textContent = NAMES[l[0]]; $("dialog").dataset.who = l[0]; texto = l[1]; letras = reduced() ? texto.length : 0; $("line").setAttribute("aria-label", texto);
    $("dialog-skip").hidden = !queue.length || S.scene === "prologo";
    S.speaker = l[0]; S.talkT = reduced() ? 0.8 : 1; S.sumi.mood = l[3] || "normal"; pintaLinea(); drawRetrato();
    if (l[2]) l[2](false);
  }
  function tickDialog(rdt) {
    if ($("dialog").hidden) return;
    if (letras < texto.length) { const c = texto[Math.floor(letras)]; letras = Math.min(texto.length, letras + rdt * (/[.…,:¿¡]/.test(c) ? 14 : 44)); S.talkT = letras < texto.length ? 0.12 : 0; pintaLinea(); }
    else S.talkT = Math.max(0, S.talkT - rdt);
    drawRetrato();
  }
  function drawRetrato() {
    const o = { clock: S.t, talk: S.talkT > 0, mood: S.sumi.mood };
    if (S.speaker === "sumimori") { const i = ESC.IMG.jefe_asagao, w = i.width * .62; pg.imageSmoothingEnabled = false; pg.clearRect(0, 0, 210, 210); pg.drawImage(i, i.width * .19, i.height * .0, w, w, 0, 0, 210, 210); }
    else ACT.retrato(pg, S.speaker, o);
  }
  function advance() {
    if ($("dialog").hidden || performance.now() - abierto < 130) return;
    if (letras < texto.length) { letras = texto.length; S.talkT = 0; abierto = performance.now(); pintaLinea(); return; }
    showLine();
  }
  function skipDialog() { for (const l of queue) if (l[2]) l[2](true); queue = []; endDialog(); }
  $("dialog").addEventListener("click", (e) => { e.stopPropagation(); if (e.target.id === "dialog-skip") skipDialog(); else advance(); });
  function hint(text) { $("hint").hidden = !text; $("hint").textContent = text || ""; }
  let toastTimer = 0;
  function toast(text, secs) { $("toast").textContent = text; $("toast").hidden = false; toastTimer = secs || 3; }

  // ---------------- escenas ----------------
  function go(scene) {
    S.scene = scene;
    $("title").hidden = scene !== "title"; $("end").hidden = scene !== "end"; $("defeat").hidden = scene !== "defeat";
    $("btn-pause").hidden = ["title", "end", "defeat"].includes(scene);
    hint("");
  }
  function reset() {
    cancelActions(); casting = false; demo = null; releaseAll();
    lessonTimers.forEach(clearTimeout); toastTimer = 0; queue = []; onDone = null;
    for (const id of ["dialog", "lesson", "write", "toast", "pause", "defeat"]) $(id).hidden = true;
    $("stage").classList.remove("hablando"); document.body.classList.remove("hablando"); $("cine-skip").hidden = true;
    const id = S ? S.fightId + 1 : 1; S = freshState(); S.fightId = id;
  }
  function newGame() { save({ stage: "", solved: 0 }); reset(); startPrologo(); }
  function resume() {
    reset(); S.solved = S.got = clamp(store.solved, 0, 5);
    if (store.stage === "jefe") return startArena(startBoss);
    if (store.stage === "foto") return startArena(startRestore);
    if (store.stage === "puerta") return startArena(startGate);
    if (store.stage === "camino") {
      if (S.solved > 0) { S.mugi.x = Math.min(PATH.w - 200, jars[S.solved - 1].x + 150); S.sumi.x = S.mugi.x - SUMI_GAP; S.camX = clamp(S.mugi.x - 360, 0, PATH.w - W); }
      else S.tren = { x: PARADA, abre: 0, giro: 0 };
      return startWalk();
    }
    startPrologo();
  }

  // ---------------- guion: escenas actuadas ----------------
  // Un guion es un generador: entrega segundos o una condición, y sigue cuando se cumplen.
  function correGuion(rdt) {
    const g = S.guion; if (!g) return;
    if (typeof g.w === "number") { g.w -= rdt; if (g.w > 0) return; } else if (g.w && !g.w(rdt)) return;
    const n = g.it.next(); if (S.guion !== g) return; if (n.done) S.guion = null; else g.w = n.value;
  }
  function guion(it) { S.guion = { it, w: 0 }; }
  function* dice(lines) { let ok = false; say(lines, () => { ok = true; }); yield () => ok; }
  function tramo(secs, fn) { let t = 0; return (dt) => { t = Math.min(1, t + dt / secs); fn(t); return t >= 1; }; }
  function* camina(quien, x) { if (quien === S.mugi) { S.autoWalk = x; yield () => Math.abs(S.mugi.x - x) < 26 && !S.mugi.vx; S.autoWalk = null; } else { quien.meta = x; yield () => Math.abs(quien.x - x) < 4; quien.go = false; } }
  // El tren entra rápido, frena de a poco, se acomoda y recién ahí abre las puertas.
  function* llegaTren(fin) {
    const D = 1750, T = 4.4; S.tren = { x: fin - D, abre: 0, giro: 0 }; const tr = S.tren;
    yield tramo(T, (k) => { tr.x = fin - D * (1 - k) ** 2.2; llevaPasajeros(); if (Math.random() < .3 * (1 - k)) beep(70 + 50 * (1 - k), 0.07, "triangle", 0.018 * (1 - k)); });
    beep(210, 0.25, "sawtooth", 0.012);
    yield tramo(0.55, (k) => { tr.x = fin + (reduced() ? 0 : Math.round(Math.sin(k * Math.PI * 2) * 2.4 * (1 - k))); llevaPasajeros(); }); tr.x = fin; llevaPasajeros();
    yield 0.3; yield* puertas(1);
  }
  function* puertas(a) { const tr = S.tren, d = tr.abre; beep(a ? 990 : 740, 0.16, "sine", 0.05); yield 0.18; beep(a ? 1320 : 590, 0.2, "sine", 0.045); yield tramo(0.85, (k) => { tr.abre = lerp(d, a, ease(k)); }); }
  function llevaPasajeros() { const c = S.tren.x - PUERTA; if (S.mugi.dentro) S.mugi.x = c + 4; if (S.sumi.dentro) S.sumi.x = c - 6 - (S.mugi.dentro ? 118 : 0); }
  // Cruza el umbral: los pies pasan de la línea del andén a la del piso del tren. `puerta` recorta lo que tapa el marco.
  function* cruza(q, entra) {
    const c = S.tren.x - PUERTA, x0 = q.x, a = entra ? GROUND : ESC.TREN.piso, b = entra ? ESC.TREN.piso : GROUND; q.fijo = true; q.walk = 1; if (!entra) { q.dentro = false; q.puerta = 1; }
    let prev = 0; yield tramo(0.62, (k) => { q.x = lerp(x0, c, Math.min(1, k * 1.6)); q.y = lerp(a, b, k); q.puerta = entra ? k : 1 - k; q.road += Math.abs(k - prev) * 62; prev = k; });
    q.walk = 0; q.y = b; if (entra) { q.dentro = true; q.puerta = 0; } else { q.puerta = 0; q.fijo = false; q.ground = true; q.vy = 0; q.vx = 0; }
  }

  // ---------------- prólogo ----------------
  function startPrologo(soloVer) {
    S.soloVer = !!soloVer; go("prologo"); $("cine-skip").textContent = "Saltar prólogo"; $("cine-skip").hidden = false; guion(prologo());
  }
  function saltaPrologo() { if (S.scene !== "prologo") return; queue = []; onDone = null; $("dialog").hidden = true; endDialog(); S.guion = null; fadeTo(finPrologo); }
  function finPrologo() {
    const ver = S.soloVer; $("cine-skip").hidden = true; save({ visto: true });
    if (ver) { reset(); portada(); return; }
    const mu = S.mugi, listo = S.world === "path" && S.pincel && S.escape && S.escape.t >= 1;
    if (!listo) { reset(); S.mugi.x = 640; S.sumi.x = 640 - SUMI_GAP; S.tren = { x: PARADA, abre: 0, giro: 0 }; }
    else { S.album = ""; S.hoja = null; S.libre = true; S.sumi.meta = null; S.sumi.mira = 0; S.autoWalk = null; mu.fijo = false; }
    startWalk();
  }
  function* prologo() {
    const mu = S.mugi, su = S.sumi;
    // 1 · la estación de llegada
    S.world = "llegada"; S.pincel = false; S.camX = 0; S.libre = false; mu.x = 110; su.x = 770; su.f = -1; su.mira = -1; su.meta = 770; S.fade = 1;
    yield 0.7; su.reac = { mood: "alegria", t: 9 };
    S.libre = true; S.tope = 596; hint(coarse() ? "Caminá con ▶ hasta Sumi." : "Caminá con → hasta Sumi.");
    yield () => mu.x >= 590; S.libre = false; hint(""); yield () => !mu.vx; su.reac = null;
    MA.happyT = happyDuration(); yield 0.5;
    yield* dice([["mugi", "¡Sumi! ¡Al fin llegué a Japón!"]]);
    su.vy = -430; su.ground = false; yield 0.35;
    yield* dice([["sumi", "¡Mugi! Qué bueno verte. Vení, que ya sale nuestro tren.", null, "alegria"]]);
    su.mira = 0; yield* llegaTren(459 + PARADA); yield 0.25;
    // 2 · suben: primero Sumi, después Mugi cuando el jugador llega a la puerta
    const c = S.tren.x - PUERTA; yield* camina(su, c); yield* cruza(su, true); su.meta = c - 100; yield tramo(0.5, (k) => { su.x = lerp(c, c - 100, k); su.road -= 1.6; su.f = -1; su.walk = 1; }); su.walk = 0; su.f = 1;
    S.libre = true; S.tope = c; hint(coarse() ? "Subí al tren con ▶." : "Subí al tren con →."); yield () => mu.x >= c - 8; S.libre = false; hint("");
    yield* cruza(mu, true); yield 0.35; yield* puertas(0); yield 0.35;
    { const x0 = S.tren.x; yield tramo(2.1, (k) => { S.tren.x = x0 + 980 * k ** 2.3; llevaPasajeros(); }); }
    // 3 · el viaje: la tarde cae detrás de la ventana
    yield* fundido(() => { S.world = "vagon"; S.tren = null; S.camX = 0; S.viaje = 0; mu.dentro = su.dentro = false; mu.fijo = su.fijo = false; mu.y = su.y = GROUND; mu.x = 300; mu.f = 1; su.x = 462; su.f = -1; su.mira = -1; su.meta = 462; });
    S.toque = false; let n = 0; yield (dt) => { S.viaje += dt / 8; if (S.viaje > .35 && !n) { n = 1; su.reac = { mood: "alegria", t: 1.6 }; } if (S.viaje > .6 && n === 1) { n = 2; MA.happyT = happyDuration(); } return S.viaje >= 1 || S.toque && S.viaje > .08; };
    // 4 · Asagao: frena, abre y bajan
    yield* fundido(() => { S.world = "path"; S.frasco = false; S.album = "pincel"; S.camX = 0; S.viaje = 0; mu.dentro = su.dentro = true; mu.y = su.y = ESC.TREN.piso; mu.fijo = su.fijo = true; mu.f = 1; su.f = 1; su.mira = 0; su.meta = null; S.tren = { x: -1200, abre: 0, giro: 0 }; llevaPasajeros(); });
    yield* llegaTren(PARADA); const d = PARADA - PUERTA;
    // baja Mugi primero (está del lado de la puerta) y le hace lugar a Sumi
    yield* cruza(mu, false); yield* camina(mu, 560); yield tramo(0.45, (k) => { su.x = lerp(d - 124, d, k); su.road += 1.8; su.walk = 1; }); su.walk = 0; su.meta = d; yield* cruza(su, false); su.meta = 420; yield 0.4;
    yield* dice([["mugi", "¿Ese álbum es tuyo?"]]);
    // Sumi se acerca al banco: rodea a Mugi con un salto y sigue por adelante
    S.camPro = 54; yield* saltaAl(560 + 150); yield* camina(su, 905); su.mira = -1; yield 0.25;
    yield* dice([["sumi", "No… Alguien se lo debe haber dejado. Llevémoslo a objetos perdidos."]]);
    S.libre = true; S.tope = 706; hint(coarse() ? "Acercate al banco con ▶." : "Acercate al banco con →."); yield () => mu.x >= 702; S.libre = false; hint(""); yield () => !mu.vx; mu.f = 1; yield 0.2;
    yield* dice([["mugi", "Mirá, tiene un pincel."]]);
    // 5 · el pincel llega a la mano izquierda, y una gota de luz recorre las cerdas
    S.album = "cerrado"; S.vuelo = { t: 0 }; beep(660, 0.12, "sine", 0.04); yield tramo(0.6, (k) => { S.vuelo.t = k; }); S.vuelo = null; S.pincel = true; beep(990, 0.18, "sine", 0.05);
    for (let i = 0; i < 10; i++) { const p = brushTip() || { x: mu.x + 60, y: mu.y - 90 }; spark(p.x - 12, p.y + 20, "#F4F1E9", 90, 0.4); }
    yield 0.3; S.brillo = { t: 0 }; yield tramo(1.1, (k) => { S.brillo.t = k; if (Math.random() < .3) { const p = brushTip(); if (p) spark(p.x - 26 * (1 - k), p.y + 40 * (1 - k), "#8ED9CB", 40, 0.4); } }); beep(1320, 0.3, "sine", 0.05);
    S.album = "abierto"; for (let i = 0; i < 26; i++) spark(794, 372, i % 2 ? "#8ED9CB" : "#F2C46D", 210, 0.8); S.shake = reduced() ? 0 : 2; su.reac = { mood: "sorpresa", t: 1.4 }; playAction("expression_surprised"); yield 1; S.brillo = null;
    yield* dice([["sumi", "¿Viste eso? ¡El pincel te eligió!", null, "sorpresa"]]);
    // 6 · las fotos
    S.hoja = { tipo: "fotos", k: 0, t: 0 }; beep(420, 0.12, "triangle", 0.03); yield tramo(0.45, (k) => { S.hoja.k = ease(k); }); S.toque = false; { let t = 0; yield (dt) => (t += dt) > 2.2 || S.toque; }
    yield* dice([["mugi", "Esa es nuestra estación… ¿Por qué le falta el color?"]]);
    S.hoja.tipo = "comparar"; S.hoja.t = 0; yield tramo(1.1, (k) => { S.hoja.t = k; }); yield 0.7;
    yield* dice([["sumi", "¡Mugi, la salida tampoco está acá!", null, "sorpresa"]]);
    // 7 · la gota escapa de la página y termina en el primer frasco
    S.hoja.tipo = "fotos"; S.escape = { t: 0, de: { x: PHOTO.x, y: PHOTO.y + 40 } }; beep(300, 0.2, "sine", 0.04);
    yield tramo(0.7, (k) => { S.escape.t = k * .3; }); yield tramo(0.4, (k) => { S.hoja.k = 1 - k; S.escape.t = .3 + k * .1; }); S.hoja = null; S.album = "";
    yield tramo(1.4, (k) => { S.escape.t = .4 + k * .6; }); S.frasco = true; for (let i = 0; i < 16; i++) spark(jars[0].x, jars[0].y - 20, i % 2 ? "#26457A" : "#8ED9CB", 140, 0.6); beep(780, 0.14, "sine", 0.05);
    yield* dice([["sumi", "¡Se mueve! Probá escribir あ con el pincel. Yo te enseño.", null, "sorpresa"]]);
    finPrologo();
  }
  function* fundido(fn) { let ok = false; fadeTo(() => { fn(); ok = true; }); yield () => ok; }
  function* saltaAl(x) { const s = S.sumi; empiezaSalto(x); yield () => !s.salto; s.meta = x; }

  function startWalk() {
    go("walk"); S.foe = null; save({ stage: "camino", solved: S.solved });
    if (S.solved >= 5) hint("La placa está completa. Seguí hasta el final del andén.");
    else if (S.solved === 0) hint(coarse() ? "Caminá con ◀ ▶ y saltá al banco: la gota se metió en el frasco." : "Caminá con ← → y saltá al banco con Espacio: la gota se metió en el frasco.");
    else hint(`Buscá el frasco de «${KANA[VOWELS[S.solved]].romaji}».`);
  }
  // Cada frasco activa su vocal; Sumi la enseña y aparece una Gota.
  const INTRO = {
    "あ": [["sumi", "¡Atrapaste la gota! Trae la tinta de あ, el sonido «a».", null, "alegria"], ["mugi", "¡Uy! Algo se mueve en el suelo…"]],
    "い": [["sumi", "Este es い, el sonido «i». Son dos trazos: salen dos proyectiles.", null, "alegria"]],
    "う": [["sumi", "う, el sonido «u». Su curva grande levanta una onda.", null, "alegria"]],
    "え": [["sumi", "え, el sonido «e». Su diagonal corta como un filo.", null, "concentracion"]],
    "お": [["sumi", "お, el sonido «o». Tiene una vuelta, como una espiral.", null, "alegria"]]
  };
  function takeJar(i) {
    const j = jars[i], k = VOWELS[i];
    S.got = i + 1; S.ask = k; S.misses = 0; beep(780, 0.14, "sine", 0.05); beep(1040, 0.2, "sine", 0.04);
    for (let n = 0; n < 16; n++) spark(j.x, j.y - 20, n % 2 ? "#8ED9CB" : "#F2C46D", 130, 0.6);
    go("intro"); spawnGota(i);
    say(INTRO[k], () => openLesson(k, startFight));
  }
  const foe = (type, x, hp) => ({ type, x, baseX: x, y: GROUND, h: type === "jefe" ? JEFE_H : GOTA_H, hp, max: hp, cd: 4.5, charge: 0, hurt: 0, dying: 0, rise: 0, recoil: 0, t: 0, n: 0 });
  function spawnGota(i) { S.foe = foe("gota", jars[i].x + FOE_AHEAD, 50); }
  function startFight() {
    if (!S.foe) spawnGota(S.got - 1);
    S.fightId++; S.foe.cd = 4.5; limpiaPeligros(); go("fight");
    hint(`${coarse() ? "Tocá «Escribir»" : "Apretá E"} y escribí «${KANA[S.ask].romaji}» de memoria. Esquivá la tinta.`);
  }
  function winFight() {
    const i = S.solved, f = S.foe;
    for (let n = 0; n < 26; n++) S.parts.push({ x: f.x - S.camX + (Math.random() - .5) * 90, y: f.y - Math.random() * 90, life: 1.1, max: 1.1, c: n % 3 ? "#26457A" : "#8ED9CB", r: 4, pull: { x: 480 + (i - 2) * 38, y: 34 }, screen: true });
    S.solved = i + 1; S.foe = null; S.mugi.hearts = 3; startWalk(); S.sumi.reac = { mood: "alegria", t: 1.8 };
    MA.happyT = happyDuration(); toast(`${VOWELS[i]} ya está en la placa.`, 2.4);
  }

  function startArena(next) {
    S.world = "arena"; S.foe = null; S.tren = null; limpiaPeligros(); S.camX = ARENA.w - W - 70;
    Object.assign(S.mugi, { x: ARENA.start, y: GROUND, vx: 0, vy: 0, f: 1, ground: true, hearts: 3 });
    Object.assign(S.sumi, { x: ARENA.start - SUMI_GAP, y: GROUND, vy: 0, f: 1, lado: 1, giro: 0, salto: null, meta: null });
    next();
  }
  function startBossIntro() {
    save({ stage: "jefe", solved: 5 }); go("bossintro"); S.foe = foe("jefe", ARENA.bossX, 5);
    say([
      ["mugi", "Acá tendría que estar la salida, como en la foto…"],
      ["sumimori", "Esa tinta ahora es mía. ¿O te la sabés de memoria?"],
      ["sumi", "Es Sumimori. Tiene cinco sellos: uno por vocal, en cualquier orden. ¡Vos podés, Mugi!", null, "concentracion"]
    ], startBoss);
  }
  function startBoss() {
    save({ stage: "jefe", solved: 5 });
    if (!S.foe) S.foe = foe("jefe", ARENA.bossX, 5);
    S.solved = S.got = 5; S.fightId++; S.broken = []; limpiaPeligros(); S.misses = 0; S.foe.hp = 5; S.foe.cd = 4;
    do { S.order = VOWELS.map((k) => [Math.random(), k]).sort((a, b) => a[0] - b[0]).map((q) => q[1]); } while (S.order.join("") === VOWELS.join(""));
    S.ask = S.order[0]; go("boss"); bossHint();
  }
  function bossHint() { hint(`Sello ${S.broken.length + 1} de 5: escribí el sonido «${KANA[S.ask].romaji}».`); }

  function lose() {
    cancelActions(); limpiaPeligros(); closeWriting(); S.lostIn = S.scene; go("defeat"); beep(150, 0.4, "triangle", 0.05);
  }
  function retry() {
    const boss = S.scene === "boss" || S.lostIn === "boss" && S.scene === "defeat", i = S.solved, got = S.got;
    reset();
    if (boss) return startArena(startBoss);
    S.solved = i; S.got = got; S.ask = VOWELS[got - 1];
    S.mugi.x = jars[i].x + (i ? 40 : 110); S.sumi.x = S.mugi.x - SUMI_GAP; S.mugi.y = groundAt(S.mugi.x, 0); S.sumi.y = groundAt(S.sumi.x, 0); S.camX = clamp(S.mugi.x - 300, 0, PATH.w - W);
    spawnGota(i); startFight();
  }
  $("retry").addEventListener("click", retry);

  // ---------------- lección ----------------
  const svg = $("lesson-svg"); let lessonTimers = [], lessonKana = "あ", lessonNext = null;
  function openLesson(k, next) { lessonKana = k; lessonNext = next; releaseAll(); $("lesson").hidden = false; playLesson(); }
  function lessonDone() { if ($("lesson").hidden) return; lessonTimers.forEach(clearTimeout); $("lesson").hidden = true; const n = lessonNext; lessonNext = null; if (n) n(); }
  function playLesson() {
    lessonTimers.forEach(clearTimeout); lessonTimers = [];
    const K = KANA[lessonKana], NS = "http://www.w3.org/2000/svg", n = K.strokes.length;
    $("lesson-kana").textContent = lessonKana; $("lesson-sub").textContent = `Se lee «${K.romaji}». Tiene ${n} trazos, en este orden.`;
    svg.textContent = ""; $("lesson-tip").textContent = "Mirá el orden de los trazos.";
    const el = (tag, at) => { const e = document.createElementNS(NS, tag); for (const a in at) e.setAttribute(a, at[a]); svg.appendChild(e); return e; };
    for (const d of K.strokes) el("path", { d, fill: "none", stroke: "#D9D2C3", "stroke-width": 5, "stroke-linecap": "round" });
    K.strokes.forEach((d, i) => {
      const p = el("path", { d, fill: "none", stroke: "#161F2B", "stroke-width": 5.5, "stroke-linecap": "round", "stroke-linejoin": "round" }), L = p.getTotalLength();
      p.style.strokeDasharray = L; p.style.strokeDashoffset = L; p.style.opacity = 0;
      const q = REC.parsePath(d, 2)[0], dot = el("circle", { cx: q.x, cy: q.y, r: 3.2, fill: "#E8734A" });
      const num = el("text", { x: q.x - 9, y: q.y - 3, "font-size": 8, fill: "#E8734A", "font-weight": 800 }); num.textContent = i + 1;
      dot.style.opacity = num.style.opacity = 0;
      lessonTimers.push(setTimeout(() => {
        dot.style.opacity = num.style.opacity = p.style.opacity = 1; $("lesson-tip").textContent = K.tips[i];
        p.style.transition = reduced() ? "none" : "stroke-dashoffset 1.3s ease-in-out"; p.getBoundingClientRect(); p.style.strokeDashoffset = 0;
      }, 400 + i * 1900));
    });
    lessonTimers.push(setTimeout(() => { $("lesson-tip").textContent = K.detail; }, 400 + n * 1900));
  }
  $("lesson-again").addEventListener("click", playLesson);
  $("lesson-go").addEventListener("click", lessonDone);

  // ---------------- escritura ----------------
  const templateGlyph = (k) => REC.normalize(KANA[k].strokes.map((d) => REC.parsePath(d))).strokes;
  const pad = $("pad"), pctx = pad.getContext("2d");
  let strokes = [], cur = null, activeId = null, padRect = null, casting = false;
  function sizePad() {
    if ($("write").hidden) return;
    const r = pad.getBoundingClientRect(), dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(1, Math.round(r.width * dpr));
    if (padRect && padRect.width && Math.abs(padRect.width - r.width) > 1) { const k = r.width / padRect.width; for (const s of strokes) for (const p of s) { p.x *= k; p.y *= k; } }
    padRect = r; pad.width = w; pad.height = Math.max(1, Math.round(r.height * dpr)); redrawPad();
  }
  function redrawPad() {
    const r = pad.getBoundingClientRect(), k = pad.width / (r.width || 1);
    pctx.setTransform(k, 0, 0, k, 0, 0); pctx.clearRect(0, 0, r.width, r.height);
    pctx.strokeStyle = "#D8CDB8"; pctx.lineWidth = 2; pctx.setLineDash([8, 8]); pctx.beginPath(); pctx.moveTo(r.width / 2, 8); pctx.lineTo(r.width / 2, r.height - 8); pctx.moveTo(8, r.height / 2); pctx.lineTo(r.width - 8, r.height / 2); pctx.stroke(); pctx.setLineDash([]);
    if (demo) return drawDemo(r.width);
    pctx.strokeStyle = pctx.fillStyle = "#161F2B"; pctx.lineCap = pctx.lineJoin = "round"; pctx.lineWidth = Math.max(6, r.width * 0.04);
    for (const s of strokes) {
      pctx.beginPath();
      if (s.length === 1) { pctx.arc(s[0].x, s[0].y, pctx.lineWidth / 2, 0, 7); pctx.fill(); continue; }
      pctx.moveTo(s[0].x, s[0].y);
      for (let i = 1; i < s.length - 1; i++) pctx.quadraticCurveTo(s[i].x, s[i].y, (s[i].x + s[i + 1].x) / 2, (s[i].y + s[i + 1].y) / 2);
      pctx.lineTo(s.at(-1).x, s.at(-1).y); pctx.stroke();
    }
  }
  const ptOf = (e) => ({ x: e.clientX - padRect.left, y: e.clientY - padRect.top });
  pad.addEventListener("pointerdown", (e) => {
    if (activeId !== null || casting || demo) return;
    e.preventDefault(); activeId = e.pointerId; padRect = pad.getBoundingClientRect();
    try { pad.setPointerCapture(e.pointerId); } catch (err) { /* sin captura */ }
    cur = [ptOf(e)]; strokes.push(cur); feedback("", ""); cuentaTrazos(); redrawPad();
  });
  pad.addEventListener("pointermove", (e) => {
    if (e.pointerId !== activeId || !cur) return;
    const list = e.getCoalescedEvents ? e.getCoalescedEvents() : [e];
    for (const c of (list.length ? list : [e])) cur.push(ptOf(c));
    redrawPad();
  });
  for (const n of ["pointerup", "pointercancel"]) pad.addEventListener(n, (e) => { if (e.pointerId === activeId) { activeId = null; cur = null; } });

  const levelBtns = [...document.querySelectorAll("[data-level]")];
  function setLevel(name) { const lv = REC.setLevel(name); for (const b of levelBtns) b.setAttribute("aria-checked", String(b.dataset.level === lv)); save({ level: lv }); }
  setLevel(store.level);
  for (const b of levelBtns) b.addEventListener("click", () => { setLevel(b.dataset.level); feedback("Exigencia: " + b.textContent + ".", ""); });
  function feedback(text, cls) { $("feedback").textContent = text; $("feedback").className = cls || ""; }
  function clearPad() { if (casting || demo) return; strokes = []; cur = null; activeId = null; feedback("", ""); cuentaTrazos(); redrawPad(); }
  function undo() { if (casting || demo || activeId !== null) return; strokes.pop(); feedback("", ""); cuentaTrazos(); redrawPad(); }
  function cuentaTrazos() { $("w-count").textContent = strokes.length ? `Trazos: ${strokes.length}` : "Empezá cuando quieras"; }
  let intento = "";
  function openWriting() {
    S.writing = true; S.targetScale = SLOW; S.mugi.f = 1; S.mugi.vx = 0; releaseAll();
    const id = S.fightId + S.ask; if (intento !== id) { strokes = []; S.ayudas = 0; intento = id; } // si volvés al mismo encuentro, tu intento sigue ahí
    cur = null; activeId = null; padRect = null; demo = null;
    $("write-title").textContent = `Sonido «${KANA[S.ask].romaji}»`;
    const boss = S.scene === "boss"; $("w-prog").textContent = boss ? `Sello ${S.broken.length + 1} de 5` : `Vocal ${S.solved + 1} de 5`;
    $("write").hidden = false; modoDemo(false); feedback(S.misses >= 2 ? OFERTA : "", ""); cuentaTrazos(); llamaPista(); sizePad();
  }
  function closeWriting() { $("write").hidden = true; if (S.writing) S.grace = Math.max(S.grace, 1.1); S.writing = false; S.targetScale = 1; activeId = null; cur = null; demo = null; }
  function cast() {
    if (!S.writing || casting || demo || activeId !== null) return; // nunca mientras se captura un trazo o Sumi muestra el orden
    if (!strokes.length) { feedback("El lienzo está vacío. Escribí o pedí una pista.", ""); return; }
    const r = REC.judge(strokes, S.ask, KANA), p = PREC.evaluate(r);
    if (!p.accepted) {
      S.misses++; life.retry(); S.sumi.reac = { mood: "concentracion", t: 1.4 }; llamaPista();
      const que = r.hints[0] || "La forma todavía no se reconoce."; feedback((S.misses >= 2 ? `${que} ${OFERTA}` : `Casi. ${que}`) + (r.reason === "shape" ? ` (${r.score} %)` : ""), "bad"); return;
    }
    const best = Math.max(store.best[S.ask] || 0, r.score); save({ best: { ...store.best, [S.ask]: best } });
    feedback((p.grade === "perfect" ? "¡Trazo brillante!" : r.hints[0] || (p.partial ? "¡Sale! Afiná la forma en el próximo." : "¡Bien!")) + ` Precisión ${r.score} %.`, p.partial ? "partial" : "ok");
    const total = strokes.reduce((a, s) => a + len(s), 0), glyph = REC.normalize(strokes.filter((s) => len(s) > Math.max(3, total * 0.03))).strokes;
    casting = true; const id = S.fightId;
    setTimeout(() => { casting = false; if (!S.writing || S.fightId !== id) return; closeWriting(); S.misses = 0; intento = ""; startAttack(S.ask, glyph, r.score); }, 650);
  }

  // ---------------- pistas de Sumi ----------------
  const OFERTA = "¿Te muestro cómo va? Tocá «Pista de Sumi».";
  const PISTA = {
    "あ": "Son 3 trazos: uno acostado, uno que baja y una vuelta grande que cruza a los dos.",
    "い": "Son 2 trazos sueltos: el de la izquierda es más largo y termina en gancho.",
    "う": "Son 2 trazos: una rayita arriba y una curva grande que se abre hacia la derecha.",
    "え": "Son 2 trazos: una rayita arriba y un zigzag que termina como una ola.",
    "お": "Son 3 trazos: uno acostado, uno que baja y da la vuelta, y una rayita suelta a la derecha."
  };
  let demo = null;
  function llamaPista() { $("w-help").classList.toggle("call", S.misses >= 2); $("w-help").textContent = S.ayudas ? "Ver los trazos" : "Pista de Sumi"; }
  function modoDemo(on) { $("write").classList.toggle("demo", on); $("w-tag").textContent = on ? "Mirá a Sumi" : "Tu intento"; for (const id of ["w-undo", "w-clear", "w-cast", "w-cancel"]) $(id).disabled = on; $("w-help").textContent = on ? "Seguir con mi intento" : S.ayudas ? "Ver los trazos" : "Pista de Sumi"; }
  // La primera ayuda es hablada. Las siguientes muestran orden y dirección en el mismo lienzo; al volver, el modelo desaparece y tu intento sigue.
  $("w-help").addEventListener("click", () => {
    if (casting || activeId !== null) return; if (demo) return endDemo();
    S.ayudas = (S.ayudas || 0) + 1;
    if (S.ayudas === 1) { feedback(PISTA[S.ask], "pista"); llamaPista(); return; }
    const K = KANA[S.ask]; demo = { t: -0.35, trazos: K.strokes.map((d) => REC.parsePath(d, 2)), tips: K.tips, paso: -1 }; modoDemo(true); redrawPad();
  });
  function endDemo() { demo = null; modoDemo(false); S.grace = Math.max(S.grace, 1.1); feedback("Ahora vos, de memoria.", ""); redrawPad(); }
  const TRAZO = 1.25, PAUSA = 0.4;
  function tickDemo(rdt) {
    if (!demo) return; demo.t += rdt; const n = demo.trazos.length, i = clamp(Math.floor(demo.t / (TRAZO + PAUSA)), 0, n - 1);
    if (i !== demo.paso && demo.t >= 0) { demo.paso = i; feedback(demo.tips[i], "pista"); }
    if (demo.t > n * (TRAZO + PAUSA) + 1) return endDemo(); redrawPad();
  }
  function drawDemo(size) {
    const q = size / 109; pctx.lineCap = pctx.lineJoin = "round"; pctx.fillStyle = "rgba(142,217,203,.16)"; pctx.fillRect(0, 0, size, size);
    demo.trazos.forEach((pts, i) => {
      const k = clamp((demo.t - i * (TRAZO + PAUSA)) / TRAZO, 0, 1), m = Math.max(1, Math.round(ease(k) * (pts.length - 1))); if (demo.t < i * (TRAZO + PAUSA)) return;
      pctx.strokeStyle = i === demo.paso ? "#2C6F68" : "#5C8F88"; pctx.lineWidth = size * 0.045; pctx.beginPath(); pts.slice(0, m + 1).forEach((p, j) => j ? pctx.lineTo(p.x * q, p.y * q) : pctx.moveTo(p.x * q, p.y * q)); pctx.stroke();
      const a = pts[0], b = pts[m]; pctx.fillStyle = "#D9623A"; pctx.beginPath(); pctx.arc(a.x * q, a.y * q, size * 0.022, 0, 7); pctx.fill(); pctx.font = `800 ${Math.round(size * 0.075)}px 'M PLUS Rounded 1c', sans-serif`; pctx.textAlign = "center"; pctx.fillText(i + 1, a.x * q - size * 0.06, a.y * q - size * 0.02);
      if (k < 1) { const c = pts[Math.max(0, m - 3)], an = Math.atan2(b.y - c.y, b.x - c.x); pctx.save(); pctx.translate(b.x * q, b.y * q); pctx.rotate(an); pctx.beginPath(); pctx.moveTo(size * 0.05, 0); pctx.lineTo(-size * 0.015, -size * 0.035); pctx.lineTo(-size * 0.015, size * 0.035); pctx.fill(); pctx.restore(); }
    });
  }
  const len = (s) => { let L = 0; for (let i = 1; i < s.length; i++) L += Math.hypot(s[i].x - s[i - 1].x, s[i].y - s[i - 1].y); return L; };
  $("w-cast").addEventListener("click", cast);
  $("w-clear").addEventListener("click", clearPad);
  $("w-undo").addEventListener("click", undo);
  $("w-cancel").addEventListener("click", () => { if (!casting) closeWriting(); });
  // ---------------- animación de Mugi ----------------
  const anim = new SPR.Player(), life = new self.MugiLife.Controller(), cinematic = new self.MugiCinematic.Controller();
  const spellFX = new self.MugiSpellImpact.Controller(), impacts = new VOC.Impacts();
  const attackMotion = new PREC.Motion(), jumpAnim = new self.MugiJump.JumpDirector();
  const MA = { action: null, queue: [], happyT: 0, state: "idle", view: { kind: "idle", f: 0 } };
  function playAction(name, opts = {}) {
    if (MA.action) { MA.queue.push({ name, opts }); return; }
    MA.happyT = 0; S.mugi.f = 1; // las acciones miran a la escena; el pincel queda siempre en la izquierda anatómica
    const a = MA.action = { name, opts, fired: false }, rel = SPR.state.clips[name].cal.releaseFrame;
    anim.set(name, {
      restart: true, loop: false,
      onFrame: (fr, seq) => { if (MA.action === a && seq === a.seq && fr === rel && !a.fired) { a.fired = true; if (opts.onRelease) opts.onRelease(); } },
      onEnd: (seq) => { if (MA.action === a && seq === a.seq) finishAction(); }
    });
    a.seq = anim.seq;
  }
  function finishAction() {
    const a = MA.action; MA.action = null; anim.clip = null; anim.onFrame = null; anim.onEnd = null;
    if (a.opts.onEnd) a.opts.onEnd();
    if (!MA.action && MA.queue.length) { const n = MA.queue.shift(); playAction(n.name, n.opts); }
  }
  function cancelActions() {
    life.reset(); jumpAnim.reset(); attackMotion.reset(); cinematic.reset(); spellFX.reset(); impacts.reset();
    $("cine-skip").hidden = true; $("stage").classList.remove("cinematic-playing");
    if (S) { S.attack = null; S.projectiles = []; S.impactStop = 0; }
    MA.action = null; MA.queue = []; MA.happyT = 0; anim.clip = null; anim.onFrame = null; anim.onEnd = null; anim.seq++;
  }
  const busy = () => !!S.attack || S.projectiles.length > 0 || !!MA.action && /^attack/.test(MA.action.name);
  const happyDuration = () => SPR.state.clips.expression_happy.frames.reduce((n, f) => n + f.d, 0) / 1000 / self.MugiLife.SETTINGS.happyRate;

  // Elige la pose. Hacia la derecha manda v11; saltos, gestos, ataques y la izquierda usan los clips de v14.
  function updateMugiAnim(rdt) {
    const ms = rdt * 1000, mu = S.mugi, frame12 = ((Math.floor(mu.road / ACT.STRIDE) % 12) + 12) % 12;
    MA.view = null;
    if (MA.action) { MA.state = MA.action.name; anim.advance(ms * (MA.action.name === "expression_happy" ? self.MugiLife.SETTINGS.happyRate : 1)); return; }
    MA.happyT = Math.max(0, MA.happyT - rdt); if (mu.walk) MA.happyT = 0;
    const golpe = S.golpe > 0 && mu.f > 0 && mu.ground && !S.writing; // la reacción manda sobre la expresión automática
    const st = golpe ? "golpe" : S.writing ? "focus" : jumpAnim.pose ? "air" : mu.walk ? "walk" : MA.happyT > 0 ? "happy" : "idle", z = S.pincel ? "" : "_sp";
    MA.state = st;
    if (st === "golpe") { if (MA.previo !== "golpe") anim.set("expression_surprised", { restart: true, loop: false }); anim.advance(ms * 1.6); }
    else if (st === "focus") {
      mu.f = 1;
      if (life.retryPending) { life.retryPending = false; life.retrying = true; anim.set("expression_focus", { restart: true, loop: false }); }
      if (life.retrying) { anim.advance(ms * self.MugiLife.SETTINGS.retryRate); if (anim.done) life.retrying = false; }
      else { anim.set("expression_focus", { loop: true }); anim.advance(ms); }
    } else if (st === "air") { anim.set(jumpAnim.pose.clip, { loop: true }); anim.frame = jumpAnim.pose.frame; anim.t = 0; }
    else if (st === "happy") { mu.f = 1; anim.set("expression_happy" + z, { loop: false }); anim.advance(ms * self.MugiLife.SETTINGS.happyRate); }
    else if (st === "walk") {
      if (mu.f < 0) { anim.set("walk_left" + z, { loop: true }); anim.frame = mu.brakeT > 0 ? [10, 11, 0][Math.min(2, Math.floor(mu.brakeT / 0.08))] : frame12; anim.t = 0; } // frena hacia la izquierda con sus propios apoyos
      else if (mu.brakeT > 0) MA.view = { kind: "stop", f: Math.min(11, 9 + Math.floor(mu.brakeT / 0.08)) };
      else MA.view = { kind: "walk", f: frame12 };
    } else {
      const id = mu.f < 0 ? "idle_left" : "idle", fr = life.idle.sample(ms, id); if (mu.ground) mu.road = 0; // la próxima caminata arranca desde el apoyo
      if (mu.f < 0) { anim.set(id + z, { loop: true }); anim.frame = fr; } else MA.view = { kind: "idle", f: fr };
    }
    MA.previo = st; if (MA.view) anim.clip = null;
  }
  function brushTip() {
    const mu = S.mugi; if (!S.pincel) return null;
    if (MA.view) return ACT.mugiTip(MA.view, mu.x, mu.y);
    const pose = anim.clip && anim.info().frames[anim.frame]; if (!pose) return null;
    const pts = self.MUGI_BRUSH_TRACKS[pose.sourceClip || anim.clip]; let p = pts && pts[pose.sourceFrame ?? anim.frame];
    if (!p && life.brush.flashT > 0 && /^attack/.test(anim.clip)) { const r = anim.info().cal.releasePoint; if (r) p = { x: r[0], y: r[1] }; }
    if (!p) return null;
    const q = SPR.clipToFoot(anim.clip, p.x, p.y); return { x: mu.x + q.x + attackMotion.offset.x, y: mu.y + q.y + attackMotion.offset.y };
  }
  function bodyAt(mu) { const b = SPR.bodyBox(); return mu.f >= 0 ? { l: mu.x + b.left, r: mu.x + b.right, t: mu.y + b.top, b: mu.y } : { l: mu.x - b.right, r: mu.x - b.left, t: mu.y + b.top, b: mu.y }; }

  // ---------------- ataques ----------------
  function foeCenter() { const f = S.foe; return { x: f.x, y: f.y - f.h * (f.type === "jefe" ? 0.34 : 0.45) }; }
  function startAttack(kana, glyph, score) {
    if (busy() || S.writing || !S.foe || S.foe.dying) return false;
    const kind = score >= 90 ? "attack_perfect" : S.standardSeq++ % 2 ? "attack_standard_b" : "attack_standard_a";
    const profile = PREC.profile(score, kind), exec = { id: ++S.execSeq, kind, kana, glyph, score, shots: 0, hit: false, fightId: S.fightId, profile, reduced: reduced() };
    exec.ink = self.MugiCinematic.prepareGlyph(glyph);
    S.attack = exec; S.mugi.f = 1; S.mugi.vx = 0; releaseAll(); MA.happyT = 0;
    beep(profile.grade === "perfect" ? 480 : 310, 0.12, "triangle", 0.025);
    const begin = () => {
      if (exec.fightId !== S.fightId || S.attack !== exec) return;
      exec.handoff = !!exec.cine; attackMotion.start(exec);
      playAction(kind, { onRelease: () => fire(exec), onEnd: () => { if (S.attack === exec) S.attack = null; } });
    };
    if (profile.grade === "perfect") {
      const p = exec.anchor = origin(exec);
      if (cinematic.start(exec, glyph, begin, { reducedMotion: exec.reduced, exitTarget: { x: p.x - S.camX, y: p.y } })) { exec.cine = true; $("cine-skip").hidden = false; $("stage").classList.add("cinematic-playing"); return true; }
    }
    begin(); return true;
  }
  function origin(exec) { const c = SPR.state.clips[exec.kind].cal.releasePoint, q = SPR.clipToFoot(exec.kind, c[0], c[1]); return { x: S.mugi.x + q.x, y: S.mugi.y + q.y }; }
  function fire(exec) {
    if (exec.shots || exec.fightId !== S.fightId || !S.foe) return;
    exec.shots = 1; exec.handoff = false; life.brush.flash(exec.profile.flashStrength); attackMotion.release(exec);
    const from = exec.anchor || origin(exec);
    S.projectiles.push(...VOC.make(exec.kana, exec, from, foeCenter(), GROUND));
    if (exec.profile.grade === "perfect") spellFX.launch(from.x, from.y, exec.reduced);
    toast(`${exec.kana} · ${exec.score} % · ${VOC.INFO[exec.kana].name}${exec.profile.grade === "perfect" ? " ¡ulti!" : ""}`, 2.2);
    beep(exec.profile.grade === "perfect" ? 520 : 360, 0.15, "sawtooth", 0.025);
    for (let i = 0; i < exec.profile.launchParticles; i++) spark(from.x, from.y, "#8ED9CB", 160, 0.35);
  }
  function updateProjectiles(dt) {
    for (const p of S.projectiles) {
      if (S.foe && !S.foe.dying) { const c = foeCenter(); p.tx = c.x; p.ty = c.y; }
      if (!VOC.step(p, dt)) continue;
      p.done = true; impacts.hit(p, p.exec.reduced);
      if (p.exec.fightId === S.fightId && !p.exec.hit) { p.exec.hit = true; hitFoe(p.exec); }
      else if (S.foe) S.foe.hurt = Math.max(S.foe.hurt, 0.5);
    }
    S.projectiles = S.projectiles.filter((p) => !p.done);
  }
  function hitFoe(exec) {
    const f = S.foe, perfect = exec.profile.grade === "perfect"; if (!f || f.dying) return;
    const c = foeCenter();
    f.hurt = 1; f.recoil = 0.24; f.charge = 0; S.shake = exec.reduced ? 0 : perfect ? 6 : 3; S.flash = perfect ? 0 : 0.03;
    if (perfect) { spellFX.hit(c.x, c.y, exec.reduced); S.impactStop = exec.reduced ? 0 : 0.055; }
    beep(perfect ? 130 : 180, 0.18, "square", 0.035);
    for (let i = 0; i < 12; i++) spark(c.x, c.y, i % 3 ? "#1B2F63" : perfect ? "#F2C46D" : "#8ED9CB", perfect ? 260 : 170, 0.5, 500);
    S.texts.push({ x: c.x, y: f.y - f.h - 6, text: f.type === "jefe" ? "¡Sello roto!" : "-" + exec.profile.damage, life: 1.1 });
    if (perfect) S.texts.push({ x: c.x, y: f.y - f.h - 38, text: "¡Trazo brillante!", life: 1.3 });
    S.sumi.reac = { mood: perfect ? "sorpresa" : "alegria", t: 1.5 }; f.next = null;
    if (f.type === "jefe") { // cada acierto rompe un solo sello; la ulti lo aturde más tiempo
      f.hp--; S.broken.push(exec.kana); f.cd = perfect ? 5.5 : 3.4; f.flower = 0.8; S.sello = { i: S.broken.length - 1, t: 0.9 };
      if (f.hp > 0) { S.ask = S.order[S.broken.length]; bossHint(); }
    } else { f.hp = Math.max(0, f.hp - exec.profile.damage); f.cd = Math.max(f.cd, 2.6); }
    if (f.hp <= 0) { f.dying = 0.001; f.charge = 0; limpiaPeligros(); hint(""); if (MA.action) MA.queue.push({ name: "expression_happy", opts: {} }); else playAction("expression_happy"); }
  }
  function spark(x, y, c, speed, time, g) { const a = Math.random() * 6.28, v = speed * (0.4 + Math.random() * 0.6); S.parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: time, max: time, c, r: 3, g }); }
  // La letra (o el trazo que le toca, en い) con la tinta de la ulti o la pincelada estándar.
  function paintGlyph(p, x, y, size) {
    const ink = p.exec.ink, list = p.kana === "い" && ink.length === 2 ? [ink[p.part]] : ink;
    if (p.perfect) return paintInk(list, x, y, size);
    ctx.save(); ctx.translate(x - size / 2, y - size / 2); ctx.lineCap = ctx.lineJoin = "round";
    for (const [col, w] of [["#8ED9CB", 0.15], ["#0B0F16", 0.1], ["#CFF5E8", 0.022]]) for (const s of list) { ctx.strokeStyle = col; ctx.lineWidth = size * w; ctx.beginPath(); s.points.forEach((q, i) => i ? ctx.lineTo(q.x * size, q.y * size) : ctx.moveTo(q.x * size, q.y * size)); ctx.stroke(); }
    ctx.restore();
  }
  function paintInk(list, x, y, size) { ctx.save(); cinematic.drawInk.call({ strokes: list }, ctx, { fractions: list.map(() => 1) }, { x: x - size / 2, y: y - size / 2, size }, self.MugiCinematic.WRITE_END + 0.3); ctx.restore(); }

  // ---------------- enemigos ----------------
  const safe = () => S.writing || S.grace > 0 || busy() || !$("dialog").hidden || !$("lesson").hidden; // aprender y atacar nunca cuesta corazones
  function updateFoe(gdt, rdt) {
    const f = S.foe; if (!f) return;
    f.t += gdt; f.hurt = Math.max(0, f.hurt - rdt * 2.6); f.recoil = Math.max(0, f.recoil - gdt); f.flower = Math.max(0, (f.flower || 0) - rdt);
    f.x = f.baseX + (f.recoil > 0 ? Math.sin(f.recoil / 0.24 * Math.PI) * 16 : 0);
    if (f.rise < 1) { f.rise = Math.min(1, f.rise + rdt / (f.type === "jefe" ? 1.4 : 0.8)); return; }
    if (f.dying) {
      f.dying += rdt / (f.type === "jefe" ? 2 : 1.1);
      if (Math.random() < 0.7) spark(f.x + (Math.random() - 0.5) * f.h * 0.7, f.y - Math.random() * f.h, "#26457A", 90, 0.7, 400);
      if (f.dying >= 1 && !busy() && !MA.action) { if (f.type === "jefe") dropFinalInk(); else winFight(); }
      return;
    }
    if (S.scene !== "fight" && S.scene !== "boss") return;
    if (!busy() && !S.writing && S.grace <= 0) f.cd -= gdt;
    f.rest = Math.max(0, (f.rest || 0) - gdt);
    const jefe = f.type === "jefe", warn = jefe ? 1.05 : 0.95; f.charge = clamp(1 - f.cd / warn, 0, 1);
    if (f.cd > warn) f.next = null;
    else if (!f.next) planea(f, jefe);                         // anticipación: marca dónde va a caer
    if (f.cd <= 0) { ataca(f, jefe); f.n++; f.charge = 0; f.rest = 1.15; f.next = null; f.cd = jefe ? 3.9 - S.broken.length * 0.15 : 4 + Math.random() * 0.6; }
  }
  // Tres ataques: arco con zona marcada, ola baja para saltar y ráfaga espaciada con lugar para escapar.
  function planea(f, jefe) {
    const x = S.mugi.x, n = S.broken.length, tipo = !jefe ? "arco" : ["arco", "ola", n >= 2 ? "rafaga" : "arco"][f.n % 3]; f.next = { tipo };
    const lim = jefe ? [300, ARENA.bossX - 140] : [jars[Math.max(0, S.got - 1)].x - FOE_BACK, jars[Math.max(0, S.got - 1)].x + FOE_AHEAD - 70];
    const pone = (q, i) => S.zonas.push({ x: clamp(q, lim[0], lim[1]), t: 0, r: 30, espera: i * 0.42, fin: warnDe(jefe) + VUELO + i * 0.42 });
    if (tipo === "arco") pone(x, 0); else if (tipo === "ola") S.zonas.push({ ola: true, x: f.x - 100, t: 0, fin: warnDe(jefe) });
    else { const c = clamp(x, lim[0] + 150, lim[1] - 150); [c, c - 150, c + 150].forEach(pone); }
  }
  const warnDe = (jefe) => jefe ? 1.05 : 0.95, VUELO = 1.15;
  function ataca(f, jefe) {
    const from = { x: f.x - f.h * 0.3, y: f.y - f.h * 0.6 };
    if (f.next.tipo === "ola") { S.waves.push({ x: f.x - 90, t: 0 }); beep(120, 0.3, "sawtooth", 0.03); return; }
    for (const z of S.zonas) if (!z.ola && !z.lanzada) { z.lanzada = true; const g = 1080, T = VUELO, ty = GROUND - 8; S.blobs.push({ x: from.x, y: from.y, x0: from.x, x1: z.x, T, vy: (ty - from.y) / T - 0.5 * g * T, g, t: -z.espera, zona: z }); }
    beep(230, 0.14, "triangle", 0.03);
  }
  const limpiaPeligros = () => { S.blobs = []; S.waves = []; S.zonas = []; };
  function updateHazards(gdt) {
    const box = bodyAt(S.mugi);
    for (const z of S.zonas) z.t += gdt; S.zonas = S.zonas.filter((z) => z.t < z.fin + 0.4 && !z.fuera);
    for (const b of S.blobs) {
      b.t += gdt; if (b.t < 0) continue;
      b.vy += b.g * gdt; b.y += b.vy * gdt; const k = Math.min(1, b.t / (b.T * 0.68)); b.x = lerp(b.x0, b.x1, k * (2 - k)); // la última parte cae a plomo sobre la marca: lo que se ve es lo que pega
      const toca = b.vy > 0 && b.x > box.l + 6 && b.x < box.r - 6 && // sube lejos de Mugi y solo pega al caer, con un margen a favor del jugador
        b.y + 9 > box.t && b.y - 9 < box.b;
      if (toca || b.y >= GROUND - 4) { b.dead = true; if (b.zona) b.zona.fuera = true; if (toca) hurtMugi(); splash(b.x, Math.min(b.y, GROUND - 4)); }
    }
    S.blobs = S.blobs.filter((b) => !b.dead);
    for (const w of S.waves) { w.t += gdt; w.x -= 250 * gdt; if (!w.hit && Math.abs(w.x - S.mugi.x) < 34 && box.b > GROUND - 30) { w.hit = true; hurtMugi(); } }
    S.waves = S.waves.filter((w) => w.x > S.camX - 80);
  }
  const splash = (x, y) => { for (let i = 0; i < 9; i++) S.parts.push({ x, y, vx: (Math.random() - 0.5) * 200, vy: -Math.random() * 190, life: 0.55, max: 0.55, c: "#14264D", r: 3, g: 600 }); };
  function hurtMugi() {
    const mu = S.mugi; if (mu.inv > 0 || safe() || S.scene !== "fight" && S.scene !== "boss") return;
    mu.hearts--; mu.inv = 1.6; mu.flash = 1; S.golpe = 0.5; S.corazon = { i: mu.hearts, t: 0 }; S.sumi.reac = { mood: "sorpresa", t: 0.9 }; S.shake = reduced() ? 0 : 5; beep(140, 0.2, "square", 0.05);
    if (mu.hearts <= 0) lose();
  }

  // ---------------- tinta final, álbum, puerta ----------------
  function dropFinalInk() {
    S.finalInk = { x: S.foe.x - 60, y: GROUND - 180, vy: -160 }; S.foe = null; go("collect"); S.mugi.hearts = 3;
    say([["sumi", "¡Los cinco sellos! Mirá: dejó la tinta de la foto.", null, "alegria"]], () => hint("Recogé la tinta final."));
  }
  const PHOTO = { x: 612, y: 212, w: 236 }, FRASCO = { x: 338, y: 330 };
  const HOJA = { x: 480, y: 214, k: 0.92 };
  function startRestore() {
    save({ stage: "foto", solved: 5 }); S.solved = S.got = 5; S.forma = 0; go("restore"); S.photoC = 0; S.gota = null;
    S.hoja = { tipo: "foto", k: 0, t: 0 };
    guion((function* () {
      yield tramo(0.45, (k) => { S.hoja.k = ease(k); });
      yield* dice([["sumi", "Devolvele la tinta a la foto, Mugi. Mojá el pincel y apoyalo donde falta el color."]]);
      S.painting = true; S.tinta = "frasco"; S.mano = null; hint(coarse() ? "Tocá el frasco para tomar la tinta." : "Tocá el frasco para tomar la tinta (o apretá E).");
    })());
  }
  function tomarTinta() { S.tinta = "cargado"; $("toast").hidden = true; beep(620, 0.12, "sine", 0.05); for (let i = 0; i < 12; i++) S.parts.push({ x: FRASCO.x, y: FRASCO.y - 40, vx: (Math.random() - 0.5) * 130, vy: -60 - Math.random() * 90, g: 380, life: 0.5, max: 0.5, c: i % 2 ? "#26457A" : "#8ED9CB", r: 3, screen: true }); hint(coarse() ? "Ahora tocá la foto." : "Ahora tocá la foto (o apretá E)."); }
  function aplicarTinta(p) {
    S.tinta = "abriendo"; S.painting = false; hint(""); beep(880, 0.3, "triangle", 0.05);
    S.gota = { x: clamp((p.x - PHOTO.x) / PHOTO.w + 0.5, 0.05, 0.95), y: clamp((p.y - PHOTO.y) / (PHOTO.w * ESC.FOTO.h / ESC.FOTO.w) + 0.5, 0.05, 0.95) };
    guion((function* () {
      yield tramo(2.1, (k) => { S.photoC = k * k * (3 - 2 * k); }); beep(1040, 0.3, "sine", 0.05);
      for (let i = 0; i < 20; i++) S.parts.push({ x: PHOTO.x, y: PHOTO.y, vx: (Math.random() - 0.5) * 300, vy: (Math.random() - 0.5) * 240, life: 0.6, max: 0.6, c: i % 2 ? "#F2C46D" : "#8ED9CB", r: 3, screen: true });
      yield 0.25; yield* dice([["mugi", "¡La foto recuperó su color!"], ["sumi", "Mirá… ¡la salida se está despegando de la página!", null, "sorpresa"]]);
      // el dibujo se desprende, viaja hasta su lugar exacto y ahí toma volumen
      go("emerge"); S.emerge = { t: 0, vuelo: 0 }; yield tramo(0.7, (k) => { S.emerge.t = k; }); beep(520, 0.4, "sine", 0.04);
      yield tramo(1.7, (k) => { S.emerge.vuelo = ease(k); S.hoja.k = 1 - Math.min(1, k * 2.4); if (Math.random() < 0.5) { const q = posRecorte(); S.parts.push({ x: q.x + (Math.random() - 0.5) * 120 * q.k, y: q.y - 30 * q.k, vx: 0, vy: 30, life: 0.6, max: 0.6, c: Math.random() < 0.5 ? "#8ED9CB" : "#F2C46D", r: 3, screen: true }); } });
      S.hoja = null; S.shake = reduced() ? 0 : 3; S.sumi.reac = { mood: "sorpresa", t: 2.6 }; beep(300, 0.3, "triangle", 0.05);
      yield tramo(2.6, (k) => { S.forma = k * 0.999; if (Math.random() < 0.35) { spark(ARENA.gateX + (Math.random() - 0.5) * 150, GROUND - 10 - k * 80, Math.random() < 0.5 ? "#8ED9CB" : "#26457A", 70, 0.5); beep(360 + k * 500, 0.05, "sine", 0.014); } });
      yield 0.25; S.forma = 1; S.emerge = null; beep(1200, 0.12, "sine", 0.05); yield 0.14; beep(1600, 0.2, "sine", 0.05); // el lector se enciende al final
      for (let i = 0; i < 40; i++) spark(ARENA.gateX, GROUND - 60, i % 2 ? "#F2C46D" : "#8ED9CB", 300, 0.9); playAction("expression_victory"); yield 0.8;
      yield* dice([["sumi", "¡La salida volvió! Pasá tu tarjeta IC por el lector.", null, "alegria"]]); startGate();
    })());
  }
  const FOTO_K = PHOTO.w / 396; // escala del dibujo dentro de la foto
  function posRecorte() { const q = S.emerge ? S.emerge.vuelo : 0, k = lerp(FOTO_K, 1, q); return { k, x: lerp(PHOTO.x + (ARENA.gateX - 762 - 198) * FOTO_K, ARENA.gateX - S.camX, q), y: lerp(PHOTO.y + (GROUND - 24 - 128 - 147) * FOTO_K, GROUND - S.lift, q) - Math.sin(q * Math.PI) * 70, r: Math.sin(q * 7) * 0.12 * (1 - q) }; }
  let recorteCv = null;
  function drawRecorte() {
    if (!recorteCv) { // la misma imagen de la foto, plana y con borde de papel
      const c = ACT.canvas(420, 260), g = c.getContext("2d"); g.setTransform(2, 0, 0, 2, 0, 0); ESC.salidaLejos(g, 105, 108, 1, 0, 0); ESC.salidaCerca(g, 105, 108, 1, 0, 0, false);
      const b = ACT.canvas(420, 260), h = b.getContext("2d"); for (const [x, y] of [[-6, 0], [6, 0], [0, -6], [0, 6], [-4, -4], [4, 4], [4, -4], [-4, 4]]) h.drawImage(c, x, y); h.globalCompositeOperation = "source-in"; h.fillStyle = "#FFFDF6"; h.fillRect(0, 0, 420, 260); h.globalCompositeOperation = "source-over"; h.drawImage(c, 0, 0); recorteCv = b;
    }
    const e = S.emerge, p = posRecorte(), a = S.forma > 0 ? Math.max(0, 1 - S.forma * 2.2) : e.t; if (a <= 0) return;
    ctx.save(); ctx.globalAlpha = a; ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.scale(p.k, p.k); ctx.imageSmoothingEnabled = false; ctx.drawImage(recorteCv, -105, -108, 210, 130); ctx.restore();
  }
  function startGate() { save({ stage: "puerta", solved: 5 }); S.solved = S.got = 5; S.forma = 1; S.photoC = 1; S.emerge = null; S.hoja = null; go("gate"); hint("Acercate al lector y pasá la tarjeta IC."); }
  const gateStop = () => ARENA.gateX - 150; // la salida cierra el paso hasta que se abre
  function nearReader() { return S.scene === "gate" && !S.pasan && S.mugi.x > gateStop() - 70 && S.mugi.ground; }
  function useCard() {
    S.card = { t: 0 }; hint(""); releaseAll(); S.mugi.f = 1;
    guion((function* () {
      yield tramo(0.6, (k) => { S.card.t = k * 0.6; }); beep(2000, 0.12, "sine", 0.08); S.luz = true; S.texts.push({ x: ARENA.gateX - 60, y: GROUND - 130, text: "ピッ", life: 1 });
      yield tramo(0.5, (k) => { S.card.t = 0.6 + k * 0.8; }); yield tramo(0.55, (k) => { S.gateOpen = ease(k); }); S.card = null; yield 0.15;
      S.pasan = true; yield* camina(S.mugi, 1094); yield () => !S.sumi.walk; yield 0.25;
      // la promesa del principio
      yield* dice([["mugi", "¡Volvió la salida! Y el álbum tiene todos sus colores."], ["sumi", "Nos falta cumplir algo: llevarlo a objetos perdidos.", null, "alegria"], ["mugi", "Cierto. Alguien lo debe estar buscando. ¡Vamos!"]]);
      S.autoWalk = ARENA.w + 160; yield () => S.mugi.x > ARENA.w + 60; fadeTo(finish);
    })());
  }
  function finish() { save({ stage: "", solved: 0, done: true }); go("end"); $("end-best").textContent = "Mejor precisión: " + VOWELS.map((k) => `${k} ${store.best[k] || 0} %`).join(" · "); }
  $("again").addEventListener("click", newGame);
  $("ver").addEventListener("click", () => { reset(); startPrologo(true); });
  $("start").addEventListener("click", newGame);
  $("continue").addEventListener("click", resume);

  // ---------------- física ----------------
  function groundAt(x, prevY, l = 14, r = 14) { let g = GROUND; for (const s of world().solids) if (x > s.x - l && x < s.x + s.w + r && prevY <= GROUND - s.h + 2) g = Math.min(g, GROUND - s.h); return g; }
  function moveMugi(dt, control, minX, maxX) {
    const m = S.mugi; if (dt <= 0) return;
    let dir = control ? (input.right ? 1 : 0) - (input.left ? 1 : 0) : 0;
    if (S.autoWalk !== null) { const d = S.autoWalk - m.x; dir = Math.abs(d) > 22 ? Math.sign(d) : 0; } // frena sobre la marca
    const puddle = m.ground && world().puddles.some((p) => m.x > p.x && m.x < p.x + p.w), top = SPEED * (puddle ? 0.4 : 1);
    if (puddle && Math.abs(m.vx) > 20 && Math.random() < dt * 14) S.parts.push({ x: m.x, y: GROUND - 2, vx: (Math.random() - 0.5) * 90, vy: -90, life: 0.4, max: 0.4, c: "#26457A", r: 3, g: 500 });
    if (dir) { m.f = dir; m.brakeT = 0; m.vx = clamp((m.vx * dir < 0 ? 0 : m.vx) + dir * SPEED / 0.08 * dt, -top, top); }
    else if (m.vx) { m.brakeT += dt; const v = Math.max(0, Math.abs(m.vx) - SPEED / BRAKE * dt); m.vx = v * Math.sign(m.vx); }
    if (!m.vx) m.brakeT = 0;
    let nx = clamp(m.x + m.vx * dt, minX, maxX);
    const bb = SPR.bodyBox(), L = m.f >= 0 ? bb.left : -bb.right, R = m.f >= 0 ? bb.right : -bb.left;
    for (const s of world().solids) if (m.y > GROUND - s.h + 2 && nx + R > s.x && nx + L < s.x + s.w) {
      if (m.x + R <= s.x + 0.5) nx = s.x - R; else if (m.x + L >= s.x + s.w - 0.5) nx = s.x + s.w - L;
      else { const out = m.x < s.x + s.w / 2 ? s.x - R : s.x + s.w - L; nx = m.x + clamp(out - m.x, -SPEED * dt, SPEED * dt); } // ya solapado (al girarse): sale de a poco, sin saltos de posición
    }
    const dx = nx - m.x; m.x = nx; if (Math.abs(dx) < 1e-4) m.vx = 0;
    m.road += Math.abs(dx); m.walk = m.ground && Math.abs(dx) > 1e-4 ? 1 : 0;
    input.jumpQ -= dt;
    if (control && input.jumpQ > 0 && m.ground) { m.vy = -780; m.ground = false; input.jumpQ = 0; beep(520, 0.08, "sine", 0.03); }
    const prevY = m.y; m.vy += 2200 * dt; m.y += m.vy * dt;
    const g = groundAt(m.x, prevY, R, -L); if (m.y >= g) { m.y = g; m.vy = 0; m.ground = true; } else m.ground = false;
    m.inv = Math.max(0, m.inv - dt); m.flash = Math.max(0, m.flash - dt * 3);
  }
  // Sumi acompaña desde atrás. `lado` es hacia dónde va Mugi (1 derecha, -1 izquierda): su lugar está del otro lado.
  // Solo cambia cuando Mugi avanzó un tramo real en el nuevo sentido; si tiene que cruzarlo, salta por encima, atrás de escena.
  const ZONA = 26, CAMBIO = 22, ALTO_SALTO = 186;
  const pisaSolido = (x) => world().solids.find((q) => x > q.x - 62 && x < q.x + q.w + 62);
  function lugarSeguro(x) { const q = pisaSolido(x); return q ? (x < q.x + q.w / 2 ? q.x - 62 : q.x + q.w + 62) : x; }
  function empiezaSalto(x) { const s = S.sumi; s.salto = { k: 0, x0: s.x, x1: x }; s.f = Math.sign(x - s.x) || 1; s.walk = 0; beep(430, 0.08, "sine", 0.02); }
  function sigueSumi(lim) { // lim: [mínimo, máximo] donde Sumi puede pararse
    const s = S.sumi, m = S.mugi, d = m.x - (s.mx ?? m.x); s.mx = m.x; if (s.salto) return s.x;
    if (Math.abs(d) > 1e-3) s.giro = Math.sign(d) === s.lado ? 0 : s.giro + Math.abs(d);
    if (s.giro > CAMBIO) { s.lado = -s.lado; s.giro = 0; }
    const detras = m.x - s.lado * SUMI_GAP, aca = Math.sign(m.x - s.x) || 1;
    if (aca !== s.lado) { // quedó adelante
      const q = lugarSeguro(clamp(detras, lim[0], lim[1])), entra = (m.x - q) * s.lado > 96;
      if (entra && m.ground && s.ground && Math.abs(m.x - s.x) < 175) { empiezaSalto(q); return s.x; }
      return clamp(m.x - aca * SUMI_GAP, lim[0], lim[1]); // sin lugar: espera de su lado, sin taparle el paso
    }
    let q = clamp(detras, lim[0], lim[1]); const l = lugarSeguro(q); if (l !== q) q = (m.x - l) * s.lado > 100 ? l : lugarSeguro(l - s.lado * 90);
    return clamp(q, lim[0], lim[1]);
  }
  function moveSumi(dt, target) {
    const s = S.sumi; if (dt <= 0) return; if (s.reac) { s.reac.t -= dt; if (s.reac.t <= 0) s.reac = null; }
    if (s.fijo) return;
    if (s.salto) { // arco alto y parejo: nunca se superpone con Mugi
      const j = s.salto; j.k = Math.min(1, j.k + dt / 0.72); if (S.scene !== "prologo") { const m = S.mugi, q = m.x - s.lado * SUMI_GAP; if (j.k < 0.75 && Math.abs(q - j.x1) < 90 && !pisaSolido(q)) j.x1 = lerp(j.x1, q, Math.min(1, dt * 8)); }
      s.x = lerp(j.x0, j.x1, j.k * j.k * (3 - 2 * j.k)); const alto = ALTO_SALTO * (1 - Math.abs(2 * j.k - 1) ** 5) + Math.max(0, GROUND - S.mugi.y) * Math.min(1, Math.sin(j.k * Math.PI) * 3); s.y = GROUND - alto; s.ground = false; s.road = 5 * ACT.STRIDE;
      if (j.k >= 1) { s.salto = null; s.quieta = 0; s.y = GROUND; s.ground = true; s.vy = 0; s.vx = 0; s.go = false; s.road = 0; for (let i = 0; i < 5; i++) S.parts.push({ x: s.x + (Math.random() - 0.5) * 50, y: GROUND - 2, vx: (Math.random() - 0.5) * 70, vy: -30, life: 0.3, max: 0.3, c: "#CFC7B2", r: 2, g: 200 }); }
      return;
    }
    const d = target - s.x; if (!s.go && Math.abs(d) > (s.meta !== null ? 2 : ZONA)) s.go = true; if (s.go && Math.abs(d) < 3) s.go = false;
    const v = s.go ? clamp(d * 3 + Math.sign(d) * 12, -SPEED * 1.12, SPEED * 1.12) : 0; s.vx = Math.abs(v) < Math.abs(s.vx) ? v : s.vx + clamp(v - s.vx, -900 * dt, 900 * dt);
    const dx = clamp(s.vx * dt, -Math.abs(d), Math.abs(d)); s.x += dx; s.road += Math.abs(dx); s.walk = Math.abs(dx) > 1e-4 ? 1 : 0;
    if (s.walk) { s.f = Math.sign(dx); s.quieta = 0; } else { s.vx = 0; if (s.ground) s.road = 0; s.quieta = (s.quieta || 0) + dt; if (s.quieta > 0.22 || s.mira) s.f = s.mira || Math.sign(S.mugi.x - s.x) || s.f; } // al parar espera un momento antes de darse vuelta
    const ahead = S.scene !== "prologo" && world().solids.some((q) => s.y > GROUND - q.h + 2 && s.x + Math.sign(dx) * 52 > q.x - 14 && s.x + Math.sign(dx) * 52 < q.x + q.w + 14);
    if (s.ground && s.walk && ahead) { s.vy = -720; s.ground = false; }
    const prevY = s.y; s.vy += 2200 * dt; s.y += s.vy * dt;
    const g = S.scene === "prologo" ? GROUND : groundAt(s.x, Math.min(prevY, s.ground ? prevY : GROUND)); if (s.y >= g) { s.y = g; s.vy = 0; s.ground = true; } else s.ground = false;
  }

  // ---------------- bucle ----------------
  let last = 0;
  function frame(now) {
    const rdt = Math.min(0.05, (now - (last || now)) / 1000); last = now;
    if (!S.paused) { S.t += cinematic.active || S.impactStop ? 0 : rdt; tick(rdt); }
    draw(); requestAnimationFrame(frame);
  }
  // Con la caja de diálogo abierta la escena sube, así no tapa los pies. En vertical la caja va debajo de la escena.
  const LIFT = () => innerWidth < 700 && innerHeight > innerWidth ? 0 : 66;
  function fadeTo(fn) { S.fadeTo = fn; }
  function tick(rdt) {
    if (S.fadeTo) { S.fade = Math.min(1, S.fade + rdt * 3); if (S.fade >= 1) { const f = S.fadeTo; S.fadeTo = null; f(); } }
    else S.fade = Math.max(0, S.fade - rdt * 2.5);
    if (cinematic.active) { cinematic.update(rdt); $("cine-skip").textContent = "Saltar cinemática · Esc"; $("cine-skip").hidden = !cinematic.active; $("stage").classList.toggle("cinematic-playing", cinematic.active); return; }
    if (S.impactStop > 0) { S.impactStop = Math.max(0, S.impactStop - rdt); return; }
    S.timeScale = lerp(S.timeScale, S.targetScale, Math.min(1, rdt * 12));
    const gdt = $("lesson").hidden ? rdt * S.timeScale : 0; S.gt += gdt;
    if (toastTimer > 0) { toastTimer -= rdt; if (toastTimer <= 0) $("toast").hidden = true; }
    tickDialog(rdt); tickDemo(rdt); if (!S.writing) S.grace = Math.max(0, S.grace - gdt); S.golpe = Math.max(0, S.golpe - rdt);
    if (S.corazon) { S.corazon.t += rdt; if (S.corazon.t > 0.9) S.corazon = null; } if (S.sello) { S.sello.t -= rdt; if (S.sello.t <= 0) S.sello = null; }
    if (S.hoja) S.hoja.reloj = (S.hoja.reloj || 0) + rdt; correGuion(rdt);
    const sc = S.scene, mu = S.mugi, free = $("dialog").hidden && $("lesson").hidden && !S.writing && !MA.action && !S.attack && !S.fadeTo;
    let minX = 60, maxX = world().w - 60, lim = [64, world().w - 64];
    if (sc !== "title" && sc !== "end" && sc !== "defeat") {
      if (sc === "walk") {
        minX = S.solved ? jars[S.solved - 1].x - 200 : 240; if (S.tren && S.camX > PARADA + 30) S.tren = null;
        const j = jars[S.solved];
        if (j) {
          maxX = j.x + 30; // no se puede dejar atrás un frasco
          const b = bodyAt(mu);
          if (Math.abs(j.x - mu.x) < 44 && j.y > b.t && j.y - 40 < b.b) takeJar(S.solved);
          else if (mu.x >= maxX - 1 && toastTimer <= 0) toast("Sumi: «¡Nos falta ese frasco! Probá saltar».", 2.5);
        } else if (mu.x > PATH.w - 130) fadeTo(() => startArena(startBossIntro));
      } else if (sc === "prologo") { minX = 70; maxX = S.tope || maxX; if (S.autoWalk !== null) maxX = Math.max(maxX, S.autoWalk + 30); }
      else if (S.world === "path") {
        const i = Math.max(0, S.got - 1); minX = jars[i].x - FOE_BACK; maxX = jars[i].x + FOE_AHEAD - 100; lim = [Math.max(64, jars[i].x - 245), jars[i].x + 200];
      } else if (S.world === "arena") {
        const abierta = sc === "gate" && S.pasan; minX = S.foe ? 335 : 210; lim = [S.foe ? 206 : 70, abierta ? ARENA.w + 80 : gateStop()]; maxX = abierta ? ARENA.w + 170 : S.foe ? ARENA.bossX - 175 : gateStop();
      }
      const manda = sc === "prologo" ? S.libre && free : free && !S.card && !S.pasan && !["bossintro", "restore", "emerge"].includes(sc) && !S.painting;
      if (!mu.fijo) moveMugi(gdt, manda, minX, maxX);
      const enPelea = S.foe && ["intro", "fight", "boss", "bossintro"].includes(sc); // en combate no cruza: cuida su lugar seguro
      if (enPelea) { S.sumi.lado = 1; S.sumi.giro = 0; }
      moveSumi(gdt, sc === "prologo" ? S.sumi.meta ?? S.sumi.x : sigueSumi(lim));
      updateFoe(gdt, rdt); if (S.scene === sc) updateHazards(gdt);
      if (sc === "collect" && S.finalInk) {
        const q = S.finalInk; q.vy += 700 * gdt; q.y = Math.min(GROUND - 14, q.y + q.vy * gdt);
        if (free && q.y >= GROUND - 15 && Math.abs(q.x - mu.x) < 46) { S.finalInk = null; beep(900, 0.2, "sine", 0.05); MA.happyT = happyDuration(); startRestore(); }
      }
    }
    updateProjectiles(rdt); spellFX.update(rdt); impacts.update(rdt);
    jumpAnim.update(gdt, mu); updateMugiAnim(S.writing ? rdt : $("lesson").hidden ? rdt : 0); attackMotion.update(rdt);
    life.update(rdt, { tip: brushTip(), floor: mu.y, idle: MA.state === "idle", ground: mu.ground, walk: MA.state === "walk", writing: S.writing, vx: mu.vx });
    S.flash = Math.max(0, S.flash - rdt); S.shake = Math.max(0, S.shake - rdt * 22);
    const inFight = S.world === "path" && ["intro", "fight"].includes(S.scene);
    const cam = S.world === "vagon" ? 0 : S.world === "arena" ? clamp(mu.x - 420, 0, ARENA.w - W) : S.world === "llegada" ? clamp(mu.x - 360, 0, LLEGADA.w - W) : sc === "prologo" ? S.camPro || 0 : inFight ? clamp(jars[S.got - 1].x - 300, 0, PATH.w - W) : clamp(mu.x - 360, 0, PATH.w - W);
    S.camX = lerp(S.camX, S.world === "arena" && S.foe ? ARENA.w - W - 70 : cam, Math.min(1, rdt * 4));
    S.lift = lerp(S.lift, !$("dialog").hidden && !S.hoja ? LIFT() : 0, Math.min(1, rdt * 7)); if (Math.abs(S.lift) < 0.3) S.lift = 0;
    for (const p of S.parts) {
      p.life -= p.screen ? rdt : gdt;
      if (p.pull) { p.x = lerp(p.x, p.pull.x, Math.min(1, rdt * 4)); p.y = lerp(p.y, p.pull.y, Math.min(1, rdt * 4)); continue; }
      const d = p.screen ? rdt : gdt; p.vy += (p.g || 0) * d; p.x += p.vx * d; p.y += p.vy * d;
    }
    S.parts = S.parts.filter((p) => p.life > 0);
    for (const t of S.texts) { t.y -= 40 * rdt; t.life -= rdt; } S.texts = S.texts.filter((t) => t.life > 0);
  }

  // ---------------- dibujo ----------------
  function draw() {
    resize(); syncHud(); ctx.save(); ctx.clearRect(0, 0, W, H);
    const kd = cv.width / W, snap = (v) => Math.round(v * kd) / kd, cam = snap(S.camX), mu = S.mugi, t = S.t;
    if (S.shake) ctx.translate(snap((Math.random() - 0.5) * S.shake), snap((Math.random() - 0.5) * S.shake));
    const alto = snap(S.lift); ctx.save(); ctx.translate(0, -alto);
    if (S.world === "vagon") { const b = reduced() ? 0 : (Math.sin(t * 9) > 0.93 ? -1 : 0); ESC.drawVagon(ctx, W, t, 1 - ease(clamp((S.viaje - 0.12) / 0.8, 0, 1)), 2.6, () => { ctx.save(); ctx.translate(0, b); personajes(t); ctx.restore(); }); ctx.restore(); return remate(t); }
    if (S.world === "arena") ESC.drawArena(ctx, cam, S.forma); else if (S.world === "llegada") ESC.drawLlegada(ctx, cam, W, t); else ESC.drawPath(ctx, cam, W);
    if (S.tren && S.world !== "arena") {
      ESC.drawTren(ctx, S.tren.x - cam, S.tren.abre, W, () => { ctx.save(); ctx.translate(-cam, 0); if (S.sumi.dentro) unaSumi(t); if (mu.dentro) unMugi(t); ctx.restore(); }, S.world === "llegada");
      if (S.world === "llegada") ESC.drawLlegada(ctx, cam, W, t, "frente"); else ESC.drawPath(ctx, cam, W, "frente");
      ESC.luzTren(ctx, S.tren.x - cam, S.tren.abre, W);
    }
    if (S.world === "path") { ESC.drawBanco(ctx, cam); if (S.album) { const im = S.album === "pincel" ? "album_con_pincel" : "album_cerrado", q = S.album === "abierto" ? Math.round(Math.sin(t * 22) * 1.5) : 0; ESC.pon(ctx, ESC.IMG[im], 766 - cam + q, 399 - 42 * ESC.A); } }
    ctx.save(); ctx.translate(-cam, 0);
    for (const p of world().puddles) drawPuddle(p, t);
    for (const s of world().solids) if (!s.painted) ESC.drawValijas(ctx, s.x, s.w);
    if (S.world === "path") jars.forEach((j, i) => { if (S.frasco && i >= S.got && i >= S.solved) { ACT.shadow(ctx, j.x, i === 0 ? GROUND - 38 : GROUND, 16); ESC.drawJar(ctx, j.x, j.y, t + i, VOWELS[i]); } });
    else if (S.world === "arena") ESC.salidaLejos(ctx, ARENA.gateX, GROUND, S.forma, S.gateOpen, t);
    if (S.finalInk) { ACT.shadow(ctx, S.finalInk.x, GROUND, 18); ESC.drawJar(ctx, S.finalInk.x, S.finalInk.y, t, ""); }
    // enemigo, detrás de los personajes
    const f = S.foe;
    if (f && f.dying < 1) drawFoe(f);
    personajes(t);
    for (const z of S.zonas) drawZona(z, t);
    if (S.world === "arena") ESC.salidaCerca(ctx, ARENA.gateX, GROUND, S.forma, S.gateOpen, t, S.luz);
    if (S.card) { const k = ease(Math.min(1, S.card.t / 0.6)), v = Math.max(0, (S.card.t - 0.9) / 0.5); ctx.globalAlpha = 1 - clamp(v, 0, 1); ESC.pixelate(ctx, lerp(mu.x + 34, ARENA.gateX - 54, k) - 36, lerp(mu.y - 90, GROUND - 74, k) - 30, 72, 60, (g) => { g.translate(36, 30); ART.icCard(g, 0, 0, -0.3 + k * 0.3); }); ctx.globalAlpha = 1; }
    if (S.vuelo) { const k = ease(S.vuelo.t), h = { x: mu.x + 44, y: mu.y - 78 }; ESC.pon(ctx, ESC.IMG.pincel, lerp(770, h.x, k), lerp(356, h.y - 20, k) - Math.sin(k * Math.PI) * 46); }
    if (S.brillo) { const p = brushTip(); if (p) { const k = S.brillo.t, x = p.x - 26 * (1 - k), y = p.y + 42 * (1 - k); for (const [q, c] of [[13, "rgba(142,217,203,.35)"], [8, "#8ED9CB"], [4, "#FFFFFF"]]) ctx.fillRect(Math.round(x - q / 2), Math.round(y - q / 2), q, q, ctx.fillStyle = c); } }
    for (const b of S.blobs) if (b.t >= 0) drawGotita(b.x, b.y - 4, 14, b.vy > 0);
    for (const w of S.waves) VOC.wave(ctx, w.x, GROUND + 2, 40, 44, w.t, "#7C6BE0");
    for (const p of S.projectiles) VOC.drawProjectile(ctx, p, paintGlyph);
    if (S.attack && S.attack.handoff) paintInk(S.attack.ink, S.attack.anchor.x, S.attack.anchor.y, 120);
    impacts.draw(ctx); spellFX.draw(ctx);
    for (const p of S.parts) if (!p.screen) dot(p);
    ctx.globalAlpha = 1;
    for (const q of S.texts) { ctx.globalAlpha = Math.min(1, q.life * 2); ctx.fillStyle = "#F4F1E9"; ctx.strokeStyle = "#161F2B"; ctx.lineWidth = 5; ctx.lineJoin = "round"; ctx.font = "800 28px 'M PLUS Rounded 1c', sans-serif"; ctx.textAlign = "center"; const x = clamp(q.x, cam + 140, cam + W - 140); ctx.strokeText(q.text, x, q.y); ctx.fillText(q.text, x, q.y); }
    ctx.globalAlpha = 1; ctx.restore();
    if (alto > 0) { ctx.fillStyle = "#241F1D"; ctx.fillRect(0, H, W, alto + 1); }
    ctx.restore();
    if (S.timeScale < 0.9) {
      ctx.fillStyle = `rgba(22,31,43,${0.35 * Math.min(1, (1 - S.timeScale) / (1 - SLOW))})`; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = "#8ED9CB"; ctx.font = "700 18px 'M PLUS Rounded 1c', sans-serif"; ctx.textAlign = "left"; ctx.fillText(`Tiempo ×${S.timeScale.toFixed(2)}`, 18, 78);
    }
    if (S.flash > 0) { ctx.fillStyle = `rgba(244,241,233,${S.flash * 6})`; ctx.fillRect(0, 0, W, H); }
    remate(t);
  }
  // Lo que va por encima de la escena: álbum, chispas de pantalla, corazones y fundido.
  function remate(t) {
    const mu = S.mugi;
    if (S.hoja || S.emerge) drawHoja(t);
    if (S.escape) drawEscape(t);
    for (const p of S.parts) if (p.screen) dot(p);
    ctx.globalAlpha = 1;
    if (["fight", "boss", "intro", "collect"].includes(S.scene)) corazones(mu, t);
    cinematic.draw(ctx, W, H); drawFade(); ctx.restore();
  }
  function personajes(t) { if (!S.sumi.dentro) unaSumi(t); if (!S.mugi.dentro) unMugi(t); }
  // Al cruzar la puerta del tren, el marco va tapando lo que sobresale.
  function conMarco(q, fn) { if (!(q.puerta > 0) || !S.tren) return fn(); const c = S.tren.x - PUERTA, a = lerp(100, 54, q.puerta); ctx.save(); ctx.beginPath(); ctx.rect(c - a, 0, a * 2, H); ctx.clip(); fn(); ctx.restore(); }
  function unaSumi(t) {
    const sm = S.sumi, talk = S.speaker === "sumi" && S.talkT > 0;
    conMarco(sm, () => {
      if (!sm.dentro) ACT.shadow(ctx, sm.x, sm.puerta ? sm.y : groundAt(sm.x, sm.y), sm.salto ? 46 : 66);
      ACT.drawSumi(ctx, sm.x, sm.y, { frame: sm.salto ? 5 : sm.walk || !sm.ground ? ((Math.floor(sm.road / ACT.STRIDE) % 12) + 12) % 12 : 11, mood: sm.reac ? sm.reac.mood : S.writing ? "concentracion" : sm.mood, talk, callada: S.speaker && S.speaker !== "sumi", clock: t, face: sm.f });
    });
  }
  function unMugi(t) { conMarco(S.mugi, () => drawMugi(S.mugi, t)); }
  function corazones(mu, t) {
    const k = cv.clientWidth < 560 ? 3 : 2, w = 19 * k, h = 17 * k;
    for (let i = 0; i < 3; i++) {
      let x = 14 + i * (w - k), y = 12; const c = S.corazon && S.corazon.i === i ? S.corazon.t : -1, lleno = i < mu.hearts;
      if (c >= 0 && c < 0.45) { x += Math.round(Math.sin(c * 60) * 2) * k / 2; y -= Math.round(Math.sin(c / 0.45 * Math.PI) * 4); } // solo se mueve el que cambió
      ctx.imageSmoothingEnabled = false; ctx.drawImage(c >= 0 && c < 0.3 && Math.floor(c * 16) % 2 === 0 || lleno ? ESC.IMG.corazon : ESC.IMG.corazon_vacio, x, y, w, h);
      if (c >= 0.1) { const q = (c - 0.1) / 0.8; ctx.globalAlpha = 1 - q; ctx.fillStyle = "#EE6A5B"; for (let j = 0; j < 6; j++) { const a = j * 1.05; ctx.fillRect(Math.round(x + w / 2 + Math.cos(a) * 26 * q), Math.round(y + h / 2 + Math.sin(a) * 22 * q + 20 * q * q), 4, 4); } ctx.globalAlpha = 1; }
    }
  }
  // Señal en el piso, además del color: dónde cae la tinta, o por dónde viene la ola.
  function drawGotita(x, y, r, cae) {
    x = Math.round(x); y = Math.round(y); const cap = (q, c) => { ctx.fillStyle = c; for (let i = -q; i < q; i += 3) { const w = Math.round(Math.sqrt(Math.max(0, q * q - i * i)) / 3) * 3; if (w) ctx.fillRect(x - w, y + i, w * 2, 3); } };
    const cola = (q, c) => { ctx.fillStyle = c; for (let i = 0; i < 4; i++) { const w = q - i * 3; if (w > 0) ctx.fillRect(x - w, cae ? y - r - i * 5 : y + r + i * 5 - 5, w * 2, 6); } };
    cola(11, "#F4F1E9"); cap(r + 4, "#F4F1E9"); cola(8, "#161F2B"); cap(r + 1, "#161F2B"); cola(5, "#3B53B8"); cap(r - 2, "#3B53B8"); ctx.fillStyle = "#7C6BE0"; ctx.fillRect(x - 6, y + 4, 12, 3); ctx.fillStyle = "#8ED9CB"; ctx.fillRect(x - 8, y - 7, 5, 6);
  }
  function drawZona(z, t) {
    ctx.save();
    if (z.ola) { const n = Math.floor(z.t * 7) % 3; for (let i = 0; i < 12; i++) { const x = z.x - i * 44; if (x < S.camX - 20) break; ctx.fillStyle = i % 3 === n ? "#F2C46D" : "#7C6BE0"; for (let j = 0; j < 4; j++) { ctx.fillRect(Math.round(x + j * 3), GROUND + 6 - j * 2, 9, 2); ctx.fillRect(Math.round(x + j * 3), GROUND + 6 + j * 2, 9, 2); } } ctx.restore(); return; }
    if (z.t < z.espera) { ctx.restore(); return; }
    const k = clamp((z.t - z.espera) / (z.fin - z.espera), 0, 1), r = z.r, on = k > 0.75 ? Math.floor(t * 12) % 2 : 1;
    ctx.fillStyle = "rgba(22,31,43,.82)"; for (let j = -3; j <= 3; j++) { const w = Math.round(Math.sqrt(1 - (j / 4) ** 2) * r); ctx.fillRect(z.x - w, GROUND + j * 3, w * 2, 3); }
    ctx.fillStyle = on ? "#EAA078" : "#F4F1E9"; for (let i = 0; i < 20; i++) { const a = i / 20 * 6.283; if (i % 4 !== 3) ctx.fillRect(Math.round(z.x + Math.cos(a) * (r + 5) - 5), Math.round(GROUND + 1 + Math.sin(a) * 13 - 2), 10, 4); }
    const f = r * k; ctx.fillStyle = "#7C6BE0"; for (let j = -2; j <= 2; j++) { const w = Math.round(Math.sqrt(1 - (j / 3) ** 2) * f); ctx.fillRect(z.x - w, GROUND + j * 3, w * 2, 2); }
    const y = GROUND - 18 - Math.round(Math.abs(Math.sin(t * 6)) * 6); ctx.fillStyle = "#F4F1E9"; for (let i = 0; i < 9; i++) ctx.fillRect(z.x - 13 + i, y - 12 + i * 2, 26 - i * 2, 3); ctx.fillStyle = "#161F2B"; for (let i = 0; i < 8; i++) ctx.fillRect(z.x - 10 + i, y - 10 + i * 2, 20 - i * 2, 3); ctx.fillStyle = "#EAA078"; for (let i = 0; i < 5; i++) ctx.fillRect(z.x - 7 + i, y - 8 + i * 2, 14 - i * 2, 3);
    ctx.restore();
  }
  const dot = (p) => { ctx.globalAlpha = Math.max(0, p.life / p.max); ctx.fillStyle = p.c; const r = Math.round(p.r * 1.7); ctx.fillRect(Math.round(p.x - r / 2), Math.round(p.y - r / 2), r, r); };
  function drawFade() { if (S.fade > 0) { ctx.fillStyle = `rgba(11,18,28,${S.fade})`; ctx.fillRect(0, 0, W, H); } }
  function drawMugi(mu, t) {
    if (!mu.dentro) ACT.shadow(ctx, mu.x, mu.puerta ? mu.y : groundAt(mu.x, mu.y), 72);
    if (mu.inv > 0 && Math.floor(t * 12) % 2 === 0 && !S.writing) return;
    const ox = attackMotion.offset.x, oy = attackMotion.offset.y;
    const o = { sp: !S.pincel, talk: S.speaker === "mugi" && S.talkT > 0 };
    if (MA.view) ACT.drawMugi(ctx, MA.view, mu.x, mu.y, t, o);
    else if (anim.clip) { drawAura(mu); SPR.draw(ctx, anim.clip, anim.frame, mu.x + ox, mu.y + oy, mu.f); }
    else ACT.drawMugi(ctx, { kind: "idle", f: life.idle.frameFor("idle") }, mu.x, mu.y, t, o);
    if (S.pincel) life.brush.draw(ctx);
  }
  function drawAura(mu) {
    const a = attackMotion.exec; if (!a || a.profile.grade !== "perfect" || a.shots) return;
    const k = Math.min(1, attackMotion.age / 0.85), x = mu.x + attackMotion.offset.x, y = mu.y - 78;
    ctx.save(); ctx.globalAlpha = 0.3 * k; ctx.strokeStyle = "#8ED9CB"; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(x, y, 30 + 40 * k, 16 + 40 * k, -0.25, 0, 7); ctx.stroke();
    for (let i = 0; i < 6; i++) { const q = i * Math.PI / 3 + attackMotion.age * 2, r = 45 + 18 * k; ctx.fillStyle = i % 2 ? "#F2C46D" : "#8ED9CB"; ctx.fillRect(Math.round(x + Math.cos(q) * r), Math.round(y + Math.sin(q) * r), 3, 3); } ctx.restore();
  }
  function drawFoe(f) {
    const boss = f.type === "jefe", name = boss ? "jefe_asagao" : "gota", cansada = f.rest > 0, lift = boss || f.rise < 1 || cansada ? 0 : Math.round(6 + 6 * Math.sin(f.t * 3.2)) + Math.round(f.charge * 8); // toma aire, ataca y se apoya a recuperarse
    const jitter = f.charge > 0 && !reduced() ? Math.round(Math.sin(f.t * 60) * 2 * f.charge) : 0, c = foeCenter();
    ACT.shadow(ctx, f.x, GROUND, boss ? 120 : 45 - lift / 2);
    if (f.charge > 0) { const r = f.h * 0.75, g = ctx.createRadialGradient(f.x, c.y, 4, f.x, c.y, r); g.addColorStop(0, `rgba(124,107,224,${0.55 * f.charge})`); g.addColorStop(1, "rgba(124,107,224,0)"); ctx.fillStyle = g; ctx.fillRect(f.x - r, c.y - r, r * 2, r * 2); }
    ESC.drawFoe(ctx, name, f.x + jitter, GROUND - lift, f.h, { fade: f.dying, rise: f.rise >= 1 && cansada && !f.dying ? 1 - Math.min(0.07, f.rest * 0.12) : f.rise, hurt: f.hurt });
    if (cansada && !f.dying) for (let i = 0; i < 3; i++) { const q = (f.t * 0.9 + i / 3) % 1; ctx.globalAlpha = 1 - q; ctx.fillStyle = "#8ED9CB"; ctx.fillRect(Math.round(f.x + f.h * 0.3 + i * 7), Math.round(f.y - f.h * 0.8 - q * 26), 4, 7); } ctx.globalAlpha = 1;
    if (boss && f.rise >= 1 && !f.dying) { // la flor del pecho late; brilla cuando se rompe un sello
      const fx = f.x - f.h * 0.085, fy = GROUND - f.h * 0.325, k = 0.16 + 0.1 * Math.sin(f.t * 3) + (f.flower || 0) * 0.7 + f.charge * 0.75, // la flor se enciende antes de atacar
         g = ctx.createRadialGradient(fx, fy, 2, fx, fy, 46); g.addColorStop(0, `rgba(160,190,255,${k})`); g.addColorStop(1, "rgba(120,107,255,0)"); ctx.fillStyle = g; ctx.fillRect(fx - 46, fy - 46, 92, 92);
    }
    if (f.charge > 0) { ctx.font = "800 34px 'M PLUS Rounded 1c', sans-serif"; ctx.textAlign = "center"; ctx.lineWidth = 6; ctx.strokeStyle = "#161F2B"; ctx.fillStyle = "#F2A65A"; ctx.strokeText("!", f.x, GROUND - f.h - 12); ctx.fillText("!", f.x, GROUND - f.h - 12); }
    if (!boss && f.rise >= 1 && !f.dying) { ctx.fillStyle = "#161F2B"; ctx.fillRect(f.x - 36, GROUND - f.h - 24, 72, 9); ctx.fillStyle = "#8ED9CB"; ctx.fillRect(f.x - 34, GROUND - f.h - 22, 68 * f.hp / f.max, 5); }
  }
  function drawPuddle(p, t) {
    ctx.save(); ctx.fillStyle = "#0E1B3A";
    for (let i = 0; i < p.w / 6; i++) { const q = i / (p.w / 6 - 1) * 2 - 1, h = Math.round(Math.sqrt(Math.max(0, 1 - q * q)) * 7) * 2; ctx.fillRect(p.x + i * 6, GROUND - h / 2 + 2, 6, h); }
    ctx.fillStyle = "#4C78C8"; for (let i = 0; i < 4; i++) ctx.fillRect(Math.round(p.x + 16 + i * 16 + Math.sin(t * 2 + i) * 3), GROUND + (i % 2) * 2, 8, 2);
    ctx.restore();
  }
  // Valijas de la demo v14
  // Álbum abierto sobre la escena: fotos a color, la foto gris y, en la restauración, el frasco de tinta.
  function drawHoja(t) {
    const h = S.hoja;
    if (h) {
      const k = h.k, z = HOJA.k * (0.25 + 0.75 * k); ctx.fillStyle = `rgba(22,31,43,${0.55 * k})`; ctx.fillRect(0, 0, W, H);
      const cx = lerp(S.scene === "prologo" ? 794 - S.camX : 480, HOJA.x, k), cy = lerp(370, HOJA.y, k), pon = (x) => cx + (x - HOJA.x) * z / HOJA.k, poy = (y) => cy + (y - HOJA.y) * z / HOJA.k, q = z / HOJA.k; ctx.save(); ctx.globalAlpha = Math.min(1, k * 1.6);
      if (h.tipo === "comparar") {
        const a = ease(h.t), w = 384, y = 200; ctx.globalAlpha = 1 - a; ESC.drawAlbum(ctx, cx, cy, z); ctx.globalAlpha = 1; ESC.drawFoto(ctx, "salida", lerp(PHOTO.x, 260, a), lerp(PHOTO.y, y, a), lerp(PHOTO.w, w, a), 0, 0);
        ctx.globalAlpha = a; ESC.drawFoto(ctx, "salida", 700, y, w, 0, 1, null, true); // el lugar real, visto desde el mismo punto
        ctx.save(); ctx.beginPath(); ctx.rect(700 - w / 2, y - w * 0.3714, w, w * 0.743); ctx.clip(); ctx.translate(700, y); ctx.scale(w / 396, w / 396); ctx.translate(-960, -275); ESC.salidaLejos(ctx, ARENA.gateX, GROUND - 24, 0, 0, t); ctx.restore();
        for (const [x, s] of [[260, "En la foto"], [700, "En la estación"]]) { ctx.fillStyle = "#223143"; ctx.fillRect(x - 78, 366, 156, 30); ctx.fillStyle = "#F4F1E9"; ctx.font = "700 17px 'M PLUS Rounded 1c', sans-serif"; ctx.textAlign = "center"; ctx.fillText(s, x, 387); }
      } else {
        ESC.drawAlbum(ctx, cx, cy, z);
        if (h.tipo === "fotos") { ESC.drawFoto(ctx, "tren", pon(296), poy(140), 150 * q, -0.05); ESC.drawFoto(ctx, "flores", pon(382), poy(284), 150 * q, 0.04); }
        else { ESC.drawFoto(ctx, "tren", pon(282), poy(122), 118 * q, -0.05); ESC.drawFoto(ctx, "flores", pon(404), poy(168), 118 * q, 0.04); }
        ESC.drawFoto(ctx, "salida", pon(PHOTO.x), poy(PHOTO.y), PHOTO.w * q, 0, S.photoC, S.gota, !!S.emerge);
        for (let i = 0; i < 5; i++) { ctx.fillStyle = "#D8C7A6"; ctx.fillRect(pon(514 + i * 6), poy(330 + i * 9), (180 - (i * 47) % 70) * q, 3); }
        if (h.tipo === "foto" && k >= 1 && !S.emerge) {
          if (S.tinta === "frasco" || S.tinta === "cargado") { const late = S.tinta === "frasco" ? 1 + Math.sin(t * 5) * 0.04 : 1; ctx.save(); ctx.translate(FRASCO.x, FRASCO.y); ctx.scale(1.7 * late, 1.7 * late); ESC.drawJar(ctx, 0, 0, 0, ""); ctx.restore(); }
          if (S.painting) {
            const m = S.mano || (S.tinta === "frasco" ? { x: FRASCO.x + 34, y: FRASCO.y - 60 } : { x: PHOTO.x, y: PHOTO.y }), lleno = S.tinta === "cargado";
            if (lleno && !S.mano) { ctx.strokeStyle = "#8ED9CB"; ctx.lineWidth = 4; ctx.strokeRect(PHOTO.x - PHOTO.w / 2 - 12, PHOTO.y - PHOTO.w * 0.372 - 12, PHOTO.w + 24, PHOTO.w * 0.743 + 24); }
            ctx.save(); ctx.translate(m.x, m.y); ctx.rotate(-2.45); ctx.imageSmoothingEnabled = false; ctx.drawImage(ESC.IMG.pincel, -9, -4, 27, 108); ctx.restore();
            if (lleno) { ctx.fillStyle = "#161F2B"; ctx.fillRect(m.x - 9, m.y - 9, 18, 18); ctx.fillStyle = "#26457A"; ctx.fillRect(m.x - 7, m.y - 7, 14, 14); ctx.fillStyle = "#8ED9CB"; ctx.fillRect(m.x - 5, m.y - 5, 5, 5); }
          }
        }
      }
      ctx.restore();
    }
    if (S.emerge) drawRecorte();
  }
  // La gota viva: sale de la página, da una vuelta y se mete en el frasco.
  function drawEscape(t) {
    const e = S.escape; if (e.t >= 1) return; const j = { x: jars[0].x - S.camX, y: jars[0].y - 18 - S.lift }, k = clamp((e.t - 0.2) / 0.8, 0, 1), a = ease(k);
    const x = lerp(e.de.x, j.x, a) - Math.sin(k * Math.PI) * 170, y = lerp(e.de.y, j.y, a) - Math.sin(k * Math.PI * 1.5) * 60 + (e.t < 0.2 ? Math.sin(e.t * 90) * 4 : 0), r = 9 + Math.min(1, e.t * 6) * 7;
    for (const [q, c] of [[r + 3, "#161F2B"], [r, "#26457A"]]) { ctx.fillStyle = c; for (let i = -q; i < q; i += 3) { const w = Math.round(Math.sqrt(Math.max(0, q * q - i * i)) / 3) * 3; ctx.fillRect(Math.round(x - w), Math.round(y + i), w * 2, 3); } ctx.fillRect(Math.round(x - 3), Math.round(y - q - 6), 6, 8); }
    ctx.fillStyle = "#8ED9CB"; ctx.fillRect(Math.round(x - 8), Math.round(y - 7), 6, 6); ctx.fillStyle = "#F4F1E9"; ctx.fillRect(Math.round(x - 6), Math.round(y + 1), 3, 5); ctx.fillRect(Math.round(x + 4), Math.round(y + 1), 3, 5);
    if (Math.random() < 0.4) S.parts.push({ x, y, vx: 0, vy: 40, life: 0.45, max: 0.45, c: "#26457A", r: 3, screen: true });
  }

  // Placa de práctica, o sellos del jefe (no muestra la letra pedida: se escribe de memoria).
  const cells = VOWELS.map(() => { const c = document.createElement("span"); c.className = "cell"; $("placa-cells").appendChild(c); return c; });
  let hudKey = "", actKey = "";
  function syncHud() {
    const boss = S.scene === "boss" || S.scene === "bossintro", show = !["title", "prologo", "end", "defeat"].includes(S.scene);
    const key = [show, boss, S.got, S.solved, S.broken.join(""), S.ask, S.scene === "fight", S.sello ? S.sello.i : ""].join("|");
    if (key !== hudKey) {
      hudKey = key; $("placa").hidden = !show; $("placa-title").textContent = boss ? "Sellos de Sumimori" : "Práctica"; $("placa").classList.toggle("jefe", boss);
      cells.forEach((c, i) => {
        if (boss) { const open = i < S.broken.length; c.textContent = open ? S.broken[i] : "?"; c.className = "cell " + (open ? "done" : "seal") + (i === S.broken.length ? " now" : "") + (S.sello && S.sello.i === i ? " roto" : ""); }
        else { c.textContent = i < S.got || i < S.solved ? VOWELS[i] : ""; c.className = "cell " + (i < S.solved ? "done" : i < S.got ? "got" : ""); }
      });
    }
    const act = canWrite() ? "Escribir" : S.painting ? (S.tinta === "frasco" ? "Tomar tinta" : "Pintar foto") : nearReader() && !S.card && $("dialog").hidden ? "Pasar IC" : "";
    if (act !== actKey) { actKey = act; $("btn-act").hidden = !act; $("btn-act").textContent = act; if (!act) input.act = false; }
  }
  $("cine-skip").addEventListener("click", () => { if (S.scene === "prologo") saltaPrologo(); else cinematic.skip(); });

  // ---------------- carga ----------------
  // Unos cuadros de la ulti detrás de la portada, para que la primera no se trabe.
  function warmUp() {
    const w = new self.MugiCinematic.Controller(); w.assets = cinematic.assets; w.ready = true;
    if (w.start({}, templateGlyph("あ"), null, { exitTarget: { x: 300, y: 340 } })) for (const t of [0.1, 0.4, 0.7, 1, 1.52, 2.1, 2.5]) { w.t = t; w.draw(ctx, W, H); }
  }
  function boot() {
    SPR.state.scale = U;
    for (const [k, i] of [["idle_left", "idle_left_sp"], ["walk_left", "walk_left_sp"], ["expression_happy", "happy_sp"]]) SPR.state.clips[k + "_sp"] = Object.assign({}, SPR.state.clips[k], { id: k + "_sp", img: ACT.IMG[i] });
    S = freshState(); resize(); warmUp(); portada();
    $("loading").hidden = true; requestAnimationFrame(frame);
  }
  function portada() {
    go("title"); S.tren = { x: PARADA, abre: 0, giro: 0 }; S.mugi.x = 150; S.sumi.x = 838; S.sumi.f = -1; S.sumi.mira = -1; S.frasco = false; $("ver").hidden = !store.visto;
    $("continue").hidden = !store.stage; $("start").textContent = store.stage ? "Empezar de nuevo" : store.done ? "Volver a jugar" : "Empezar"; $("start").classList.toggle("primary", !store.stage);
  }
  async function attempt() {
    $("loading-text").textContent = "Cargando la estación…"; $("loading-retry").hidden = true;
    const fonts = Promise.race([document.fonts ? document.fonts.ready : 0, new Promise((r) => setTimeout(r, 4000))]);
    try {
      const [a, b] = await Promise.all([SPR.load(), cinematic.load(), ACT.load(), ESC.load(), fonts]);
      if (!a || !b) throw new Error(SPR.state.error || cinematic.error);
    } catch (e) { $("loading-text").textContent = "No se pudieron cargar los dibujos. Revisá que el servidor siga encendido."; $("loading-retry").hidden = false; return; }
    boot();
  }
  $("loading-retry").addEventListener("click", attempt);
  attempt();
}
