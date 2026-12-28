/*
 * Mugi Aprende Japonés · Asagao, tercera versión: el capítulo 1 completo del storyboard 01.
 * Reúne las mecánicas de la demo v14, la caminata v11 (js/actores.js), el andén (js/escena.js), las viñetas por capas
 * (js/vinetas.js), un ataque por vocal (js/vowel-fx.js) y los diálogos editables (js/dialogos.js).
 */
{
  const ART = self.MUGI_ART, KANA = self.MUGI_KANA, REC = self.MugiRecognizer, SPR = self.MugiSprites;
  const ACT = self.MugiActores, ESC = self.MugiEscena, VOC = self.MugiVocales, PREC = self.MugiPrecision, VIN = self.MugiVinetas, DIA = self.MUGI_DIALOGOS;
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
  const X0 = ESC.UNE; // donde termina el andén de la pared y empiezan los tramos
  const jars = [
    { x: X0 + 797, y: GROUND - 38 - 62 }, { x: X0 + 1357, y: GROUND - 60 }, { x: X0 + 1917, y: GROUND - 96 },
    { x: X0 + 2477, y: GROUND - 60 }, { x: X0 + 3037, y: GROUND - 104 }
  ];
  const FOE_AHEAD = 335, FOE_BACK = 125;
  const PATH = {
    w: ESC.PATH_W, start: 530,
    solids: [
      { x: X0 + ESC.BANCO + 7, w: 109, h: 38, painted: true }, // banca del andén
      { x: X0 + 1237, w: 66, h: 74, kind: "bags" },
      { x: X0 + 2337, w: 66, h: 74, kind: "bags" }
    ],
    puddles: [{ x: X0 + 1690, w: 170, lector: true }, { x: X0 + 2845, w: 84 }]
  };
  const MAQUINA = X0 + 1357 + 158, PLANTA = X0 + 3037 + 8; // la máquina tras la que se esconde la sombra y las flores del último frasco
  const ARENA = { w: ESC.ARENA_W, start: 365, bossX: 850, gateX: 960, solids: [], puddles: [] };
  const PARADA = X0 + 540; // dónde queda la trompa del tren en Asagao; la puerta está 174 más atrás
  const PUERTA = ESC.TREN.puerta;

  // ---------------- progreso: clave propia de esta demo ----------------
  const muestra=location.search==="?escena=gota", KEY="mugi-asagao-jugable-v04"+(muestra?"-ensayo":"");
  const store = { v: 1, stage: "", solved: 0, done: false, visto: false, vistos: [], best: {}, level: "suave" };
  try { Object.assign(store, JSON.parse(localStorage.getItem(KEY) || "{}")); } catch (e) { /* sin almacenamiento */ }
  function save(patch) { Object.assign(store, patch); try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) { /* sin almacenamiento */ } }

  // ---------------- estado ----------------
  let S;
  function freshState() {
    return {
      scene: "title", world: "path", t: 0, gt: 0, timeScale: 1, targetScale: 1, camX: 0, shake: 0, fade: 0, fadeTo: null,
      mugi: { x: PATH.start, y: GROUND, vx: 0, vy: 0, f: 1, ground: true, hearts: 3, inv: 0, flash: 0, walk: 0, road: 0, brakeT: 0, puerta: 0, dentro: false },
      sumi: { x: PATH.start - SUMI_GAP, y: GROUND, vy: 0, vx: 0, ground: true, road: 0, walk: 0, go: false, mood: "normal", f: 1, lado: 1, giro: 0, mira: 0, meta: null, puerta: 0, dentro: false, reac: null, prof: 0, carril: 0 },
      solved: 0, got: 0, ask: "あ", misses: 0, order: [], broken: [],
      foe: null, blobs: [], waves: [], parts: [], texts: [], projectiles: [], attack: null, finalInk: null,
      photoC: 0, gota: null, painting: false, tinta: "", mano: null, forma: 0, gateOpen: 0, luz: false, card: null, emerge: null, autoWalk: null,
      pincel: true, tren: null, album: "", hoja: null, vuelo: null, brillo: null, escape: null, frasco: true, guion: null, libre: true, tope: 0, toque: false, viaje: 0, lift: 0, grace: 0, golpe: 0, zonas: [], corazon: null, soloVer: false,
      vin: null, trans: null, encuadre: 1, zoom: 0, foto: {}, etiqueta: null, union: null, rastro: 0, seco: false, evento: "", grieta: 0, flor: null, inclina: 0, cubre: 0, frascoSumi: false, prestada: null, luzPase: 0, final: false,
      flash: 0, impactStop: 0, fightId: 0, execSeq: 0, standardSeq: 0, writing: false, talkT: 0, speaker: "", paused: false
    };
  }
  const world = () => S.world === "arena" ? ARENA : PATH;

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
    if (S.scene === "defeat") { if (enter && !$("defeat").hidden) retry(); return; }
    if (S.scene === "end") { if ((enter || e.code === "Escape") && $("end").hidden) verFoto(false); return; }
    if (!$("dialog").hidden) { if ((enter || e.code === "Space" && !onButton || e.code === "KeyE") && !e.repeat) { e.preventDefault(); advance(); } return; }
    if (actuada() && (enter || e.code === "Space") && !e.repeat) S.toque = true;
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
  const actuada = () => S.scene === "prologo" || S.scene === "final" || S.scene === "descubre"; // escenas que se cuentan solas
  const playing = () => S && !["title", "end", "defeat"].includes(S.scene);
  // Sobre el lienzo: avanzar el diálogo, o llevar la tinta del frasco a la foto (tocando o arrastrando).
  const toLogical = (e) => { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) * W / r.width, y: (e.clientY - r.top) * H / r.height }; };
  const enFrasco = (p) => Math.hypot(p.x - FRASCO.x, p.y - FRASCO.y + 24) < 62, enFoto = (p) => Math.abs(p.x - PHOTO.x) < PHOTO.w / 2 + 12 && Math.abs(p.y - PHOTO.y) < PHOTO.w * .372 + 12;
  cv.addEventListener("pointerdown", (e) => {
    if (!S || S.paused) return;
    if (S.scene === "end") { if ($("end").hidden) verFoto(false); return; }
    if (!$("dialog").hidden) { advance(); return; }
    S.toque = true; if (juntoASumi()) return abreLaFoto();
    if (S.painting) { const p = toLogical(e); S.mano = p; if (S.tinta === "frasco" && enFrasco(p)) tomarTinta(); else if (S.tinta === "cargado" && enFoto(p)) aplicarTinta(p); else if (S.tinta === "frasco") toast("Primero moja el pincel en el frasco.", 2); try { cv.setPointerCapture(e.pointerId); } catch (err) { /* sin captura */ } }
  });
  cv.addEventListener("pointermove", (e) => { if (S && S.painting) S.mano = toLogical(e); });
  cv.addEventListener("pointerup", (e) => { if (S && S.painting && S.tinta === "cargado") { const p = toLogical(e); if (enFoto(p)) aplicarTinta(p); } });

  const canWrite = () => (S.scene === "fight" || S.scene === "boss") && !S.writing && !busy() && S.foe && !S.foe.dying && S.foe.rise >= 1 && $("dialog").hidden;
  function action() {
    if (!playing() || S.paused) return;
    if (canWrite()) openWriting();
    else if (S.painting) { if (S.tinta === "frasco") tomarTinta(); else if (S.tinta === "cargado") aplicarTinta(lectorEnFoto()); }
    else if (juntoASumi()) abreLaFoto();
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
  $("p-salir").addEventListener("click", salir);
  document.addEventListener("visibilitychange", () => { if (document.hidden && S && !S.paused && playing() && !S.writing) togglePause(); });

  // ---------------- diálogo ----------------
  let queue = [], onDone = null;
  const NAMES = { gota:"Gota", mugi: "Mugi", sumi: "Sumi", narra: "" };
  // Primer toque: completa la línea. Segundo: avanza. Un mismo toque nunca cierra dos líneas.
  const ANIMO = { neutral: "normal", preocupacion: "concentracion" , alegria: "alegria", sorpresa: "sorpresa", concentracion: "concentracion" };
  let texto = "", letras = 0, abierto = 0;
  const pcv = $("retrato"), pg = pcv.getContext("2d");
  function say(lines, done) { queue = lines.slice(); onDone = done || null; showLine(); }
  function endDialog() { $("dialog").hidden = true; $("stage").classList.remove("hablando"); document.body.classList.remove("hablando"); S.speaker = ""; S.talkT = 0; S.sumi.mood = "normal"; const d = onDone; onDone = null; if (d) d(); }
  function pintaLinea() { $("line-on").textContent = texto.slice(0, Math.floor(letras)); $("line-off").textContent = texto.slice(Math.floor(letras)); $("dialog").classList.toggle("lista", letras >= texto.length); }
  function showLine() {
    const l = queue.shift(); if (!l) return endDialog();
    releaseAll(); abierto = performance.now();
    $("dialog").hidden = false; $("stage").classList.add("hablando"); document.body.classList.add("hablando"); $("who").textContent = NAMES[l[0]]; $("dialog").dataset.who = l[0]; texto = l[1]; letras = reduced() ? texto.length : 0; $("line").setAttribute("aria-label", texto);
    $("dialog-skip").hidden = !queue.length || actuada();
    S.speaker = l[0]; S.cara = l[3] || "neutral"; S.talkT = l[0] === "narra" ? 0 : reduced() ? 0.8 : 1; if (l[0] === "sumi") S.sumi.mood = ANIMO[S.cara] || "normal"; pintaLinea(); drawRetrato();
    if (S.vin) { S.vin.linea++; S.vin.lt = 0; }
    if (l[2]) l[2](false);
  }
  function tickDialog(rdt) {
    if ($("dialog").hidden) return;
    if (letras < texto.length) { const c = texto[Math.floor(letras)]; letras = Math.min(texto.length, letras + rdt * (/[.…,:¿¡]/.test(c) ? 14 : 44)); S.talkT = letras < texto.length && S.speaker !== "narra" ? 0.12 : 0; pintaLinea(); }
    else S.talkT = Math.max(0, S.talkT - rdt);
    drawRetrato();
  }
  function drawRetrato() { if(S.speaker==="gota")return Tinta04.retrato(pg,ESC.IMG.gota,S.t,S.talkT>0,S.cara==="preocupacion"); if (S.speaker !== "narra") ACT.retrato(pg, S.speaker, { clock: S.t, talk: S.talkT > 0, cara: S.cara }); }
  // Las líneas salen de js/dialogos.js. `evento` elige solo las de ese momento.
  const lineas = (id, evento) => (DIA[id] || []).filter((l) => (l[3] || "") === (evento || "")).map((l) => [l[0], l[2], null, l[1]]);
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
  function go(scene) { if(scene!=="bossintro"&&scene!=="intro"){S.temor=0;S.sombra=0;S.hilo=0;}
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
  function newGame() { save({ stage: "", solved: 0, vistos: [] }); reset(); startPrologo(); }
  function resume() {
    reset(); S.solved = S.got = clamp(store.solved, 0, 5); S.foto = fotoDe(S.solved); S.seco = S.solved > 2;
    if (store.stage === "jefe") return startArena(startBoss);
    if (store.stage === "foto") return startArena(startRestore);
    if (store.stage === "puerta") return startArena(startGate);
    if (store.stage === "final") { S.solved = S.got = 5; return startFinal(); }
    if (store.stage === "camino") {
      if (S.solved >= 5) return startArena(startBossIntro);
      if (S.solved > 0) { S.mugi.x = Math.min(PATH.w - 200, jars[S.solved - 1].x + 150); S.sumi.x = S.mugi.x - SUMI_GAP; S.camX = clamp(S.mugi.x - 360, 0, PATH.w - W); }
      else enElAnden();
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
  const pausa = (secs) => { let t = 0; S.toque = false; return (dt) => (t += dt) >= secs || S.toque; }; // un toque salta la espera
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

  // ---------------- viñetas ----------------
  // Un plano de js/vinetas.js. `entra`: "corte", "funde" o "barre". Con id "anden" se ve la escena real.
  function plano(id, entra = "funde") { S.vin = { id, t: 0, linea: -1, lt: 0, z: 0 }; S.trans = entra === "corte" || reduced() && entra === "barre" ? null : { tipo: entra, t: 0, dur: entra === "barre" ? 0.4 : 0.35, foto: null }; S.toque = false; }
  const habla = (id, ev) => dice(lineas(id, ev));
  const visto = (n) => store.vistos.includes(n), anota = (n) => { if (!visto(n)) save({ vistos: [...store.vistos, n] }); };

  // ---------------- apertura: escenas 1 a 8 ----------------
  function startPrologo(soloVer) {
    S.soloVer = !!soloVer; S.pincel = false; S.encuadre = 0; go("prologo"); $("cine-skip").textContent = "Saltar la introducción"; $("cine-skip").hidden = false; guion(prologo());
  }
  function saltaPrologo() { if (S.scene !== "prologo" && S.scene !== "final" || S.fadeTo) return; queue = []; onDone = null; endDialog(); S.guion = null; fadeTo(S.final ? finish : finPrologo); }
  // Mugi y Sumi junto a las flores, con la gota ya en camino: así empieza a jugarse, se haya visto o no la introducción.
  function enElAnden() { S.mugi.x = PATH.start; S.sumi.x = PATH.start - SUMI_GAP; S.camX = PATH.start - 360; S.rastro = 1; }
  function finPrologo() {
    const ver = S.soloVer; $("cine-skip").hidden = true; save({ visto: true });
    if (ver) { reset(); portada(); return; }
    const seguido = !S.vin && S.rastro > 0.2; // terminó de verse: no hay corte de cámara
    if (!seguido) { reset(); enElAnden(); } else { S.pincel = true; S.rastro = 1; S.guion = null; S.sumi.meta = null; S.sumi.mira = 0; S.mugi.fijo = false; S.encuadre = 1; S.zoom = 0; S.pie = false; }
    startWalk();
  }
  function* prologo() {
    const mu = S.mugi, su = S.sumi;
    // 1 · el asiento de la ventana
    plano("01A"); yield pausa(1.4); yield* habla("01A"); plano("01B"); yield pausa(3.4); plano("01C"); yield pausa(3.8); yield* habla("01C");
    // 2 · llegadas
    plano("02A", "barre"); yield pausa(2.9); yield* habla("02A"); plano("02B", "corte"); yield pausa(0.45); yield* habla("02B"); yield pausa(0.5);
    plano("02C"); yield pausa(3); yield* habla("02C");
    // 3 · una para el recuerdo
    plano("03A"); for (const f of [900, 900, 1200]) { yield pausa(f === 900 ? 0.75 : 1.35); beep(f, 0.08, "sine", 0.03); if (S.toque) break; }
    plano("03B", "corte"); beep(1500, 0.05, "square", 0.03); S.destello = 0.35; yield pausa(1.1); yield* habla("03B"); plano("03C", "corte"); yield pausa(0.8); yield* habla("03C");
    // 4 · el sonido de la entrada, sin palabras
    plano("04A", "barre"); yield pausa(0.98); pitido(); yield pausa(1.5); plano("04B"); yield pausa(3.2); plano("04C"); yield pausa(0.93); pitido(); yield pausa(1.3);
    plano("04D", "corte"); beep(740, 0.16, "sine", 0.03); yield pausa(1.1);
    // 5 · la ventana
    plano("05A"); yield pausa(0.7); yield* habla("05A"); plano("05B"); yield pausa(2.2); yield* habla("05B"); plano("05C"); yield pausa(5.1); yield* habla("05C");
    // 6 · último asiento: el tren llega de verdad, bajan de a uno y se va
    yield* fundido(() => { plano("anden", "corte"); S.camX = S.camPro = X0 + 60; S.album = "pincel"; mu.dentro = su.dentro = true; mu.fijo = su.fijo = true; mu.y = su.y = ESC.TREN.piso; mu.f = 1; su.f = 1; S.tren = { x: PARADA - 1700, abre: 0, giro: 0 }; llevaPasajeros(); });
    yield* llegaTren(PARADA); const d = PARADA - PUERTA;
    yield* cruza(mu, false); yield* camina(mu, d + 190); yield tramo(0.45, (k) => { su.x = lerp(d - 124, d, k); su.road += 1.8; su.walk = 1; }); su.walk = 0; su.meta = d; yield* cruza(su, false); su.meta = d + 20; yield 0.25; yield* puertas(0); yield 0.2;
    { const x0 = S.tren.x; yield tramo(1.9, (k) => { S.tren.x = x0 + 1250 * k ** 2.2; }); S.tren = null; }
    yield* fundido(() => { S.camX = S.camPro = 0; mu.x = 1010; su.x = 1150; su.meta = 760; su.mira = -1; });
    S.autoWalk = 483; yield () => Math.abs(mu.x - 483) < 26 && !mu.vx; S.autoWalk = null; mu.f = 1; yield () => Math.abs(su.x - 760) < 6; yield pausa(0.3); yield* habla("06A");
    mu.x = 483; plano("06B"); yield pausa(2.7); yield* habla("06B"); plano("06C"); yield pausa(3);
    // 7 · ¿de quién es?
    plano("07A"); yield pausa(0.6); yield* habla("07A"); plano("07B"); yield pausa(0.8); beep(500, 0.06, "triangle", 0.03); yield pausa(0.85); beep(660, 0.1, "sine", 0.04); yield pausa(0.5); beep(1320, 0.3, "sine", 0.04); S.pincel = true; yield pausa(1); yield* habla("07B");
    plano("07C"); yield pausa(1.3); yield* habla("07C"); yield pausa(0.6);
    // 8 · encuentra la diferencia
    plano("08A"); yield pausa(3.1); yield* habla("08A"); yield tramo(1.25, (k) => { S.vin.z = k; });
    // corte por coincidencia: la grieta de la foto es la grieta del andén, y la imagen pasa a pantalla completa
    const v = VIN.GRIETA; S.vin = null; S.trans = { tipo: "funde", t: 0, dur: 0.6, foto: null }; S.album = "mano"; S.zoom = 1; mu.x = PATH.start; mu.f = 1; su.x = 690; su.f = -1; su.mira = -1; su.meta = 690; S.camPro = PATH.start - 360; S.camX = v.x - 480; S.contorno = 0;
    yield tramo(0.7, (k) => { S.encuadre = ease(k); }); yield tramo(1.9, (k) => { const q = ease(k); S.zoom = 1 - q; S.camX = lerp(v.x - 480, S.camPro, q); });
    yield tramo(0.6, (k) => { S.contorno = k; }); { const b = lineas("08B"); yield* dice([b[0]]); su.mira = 0; yield* camina(su, 846); su.mira = 1; S.mano = null; S.tarjetaAire = { t: 0 }; yield tramo(1.5, (k) => { S.tarjetaAire.t = k; }); yield* dice([b[1]]); S.tarjetaAire = null;
    S.temor=1;S.susto=S.t;yield* dice([["mugi","Espera. ¿Dónde está la salida?",null,"sorpresa"]]);
    yield tramo(1.15,k=>{S.gris=k});yield .45;
    yield* dice([["sumi","Mira las flores.",null,"preocupacion"],["mugi","Eran azules. Las vi cuando bajamos.",null,"preocupacion"],["sumi","Y ahora están igual que en la foto.",null,"sorpresa"]]);S.temor=0; }
    su.mira = -1; yield tramo(0.5, (k) => { S.contorno = 1 - k; }); S.album = ""; yield 0.35;
    // la gota estaba debajo del pie: la cámara ya es la del juego
    S.gotaPie = { t: 0, x: mu.x + 16 }; yield 0.4; yield* habla("08C"); S.pie = true; beep(420, 0.08, "sine", 0.03); yield 0.5;
    beep(300, 0.2, "sine", 0.04); yield tramo(1.15, (k) => { S.gotaPie.x = lerp(mu.x + 16, jars[0].x, k ** 1.8); S.gotaPie.t = k; S.rastro = Math.max(0.001, k); }); S.gotaPie = null; S.pie = false; yield 0.2;
    finPrologo();
  }
  const pitido = () => { beep(2000, 0.12, "sine", 0.07); };
  function* fundido(fn) { let ok = false; fadeTo(() => { fn(); ok = true; }); yield () => ok; }

  // ---------------- recorrido y encuentros: escenas 9 a 13 ----------------
  const OBJETIVO = ["Sigue el rastro azul.", "Examina el frasco junto a la máquina.", "Llega al otro lado del charco.", "Libera la página atrapada.", "Encuentra el último frasco entre las flores."];
  function startWalk() {
    go("walk"); S.foe = null; save({ stage: "camino", solved: S.solved });
    hint(OBJETIVO[S.solved] + (S.solved ? "" : coarse() ? " Camina con ◀ ▶ y sube a la banca de un salto." : " Camina con ← → y salta con Espacio."));
  }
  // Cuánto recuperó la foto al terminar cada encuentro
  const fotoDe = (n) => ({ flor: n > 0 ? 1 : 0, luz: n > 1 ? 1 : 0, lector: n > 2 ? 1 : 0, tinta: n > 3 ? 1 : 0 });
  const SEP = { "あ": [2, 2], "い": [2, 1], "う": [0, 1], "え": [0, 1], "お": [2, 0] }; // líneas antes de la etiqueta y antes del ejemplo
  function takeJar(i) {
    const j = jars[i], k = VOWELS[i];
    S.got = i + 1; S.ask = k; S.misses = 0; beep(780, 0.14, "sine", 0.05); beep(1040, 0.2, "sine", 0.04);
    for (let n = 0; n < 16; n++) spark(j.x, j.y - 20, n % 2 ? "#8ED9CB" : "#F2C46D", 130, 0.6);
    go("intro"); $("toast").hidden = true; S.etiqueta = { k, t: 0, x: j.x, y: j.y }; const num = String(9 + i).padStart(2, "0"), a = lineas(num + "A"), b = lineas(num + "B"), [na] = SEP[k];
    guion((function* () {
      yield 0.5; if (na && i!==0) yield* dice(a.slice(0, na)); spawnGota(i); S.etiqueta.sale = true; yield 0.85;
      if(i===0){
        S.temor=1;S.susto=S.t;yield .6;
        yield* dice([["mugi","Sumi… ¿esa mancha tiene ojos?",null,"preocupacion"],["gota","¡Me encantan estos colores de este mundo!",null,"alegria"],["mugi","¡Y habla!",null,"sorpresa"],["sumi","¿Tú les quitaste el azul a las flores?",null,"concentracion"],["gota","¡Yo solo recogí lo que se cayó! Mira."]]);
        yield tramo(.55,k=>S.hilo=k);yield .5;
        S.susto=S.t;yield tramo(.85,k=>S.sombra=k);yield .6;
        yield* dice([["gota","No miren arriba.",null,"preocupacion"],["mugi","¿Por qué siempre dicen eso cuando ya miré?",null,"preocupacion"],["gota","Esa sombra se llevó el azul. Ahora quiere todos los colores.",null,"preocupacion"],["sumi","Mugi… está tirando de la tinta.",null,"sorpresa"]]);
        yield tramo(.6,k=>{S.sombra=1-.42*k});
        yield* dice([["gota","¡La sombra me tiene atrapada! ¡Termina la letra de la etiqueta!",null,"preocupacion"],["mugi","Es la «a» del tren. ¿Cómo se termina?",null,"concentracion"],["sumi","Mira. Primero la línea de arriba.",null,"concentracion"]]);S.temor=0;
      }
      const antes = i === 0 ? [] : i === 4 ? [] : b; if (antes.length) yield* dice(antes);
      let ok = false; openLesson(k, () => { ok = true; }); yield () => ok; S.etiqueta = null;
      if (i === 4) yield* dice(a.slice(2)); startFight();
    })());
  }
  const foe = (type, x, hp) => ({ type, x, baseX: x, y: GROUND, h: type === "jefe" ? JEFE_H : GOTA_H, hp, max: hp, cd: 4.5, charge: 0, hurt: 0, dying: 0, rise: 0, recoil: 0, t: 0, n: 0 });
  // La mancha asoma cerca del frasco (o detrás de la máquina) y después toma su lugar.
  function spawnGota(i, yaLista) { const fin = jars[i].x + FOE_AHEAD; S.foe = foe("gota", yaLista ? fin : i === 1 ? MAQUINA + 40 : jars[i].x + 210, 50); S.foe.dest = fin; }
  function startFight() {
    if (!S.foe) spawnGota(S.got - 1, true);
    S.etiqueta = null; S.fightId++; S.foe.cd = 4.5; limpiaPeligros(); go("fight");if(S.solved===0){S.sombra=.58;S.hilo=1}
    hint(`${coarse() ? "Toca «Escribir»" : "Pulsa E"} y escribe «${KANA[S.ask].romaji}» de memoria. Esquiva la tinta.`);
  }
  function winFight() {
    const i = S.solved, f = S.foe;
    for (let n = 0; n < 26; n++) S.parts.push({ x: f.x - S.camX + (Math.random() - .5) * 90, y: f.y - Math.random() * 90, life: 1.1, max: 1.1, c: n % 3 ? "#26457A" : "#8ED9CB", r: 4, pull: { x: 480 + (i - 2) * 38, y: 34 }, screen: true });
    if(i===0){S.devolviendo=true;S.gris=1} S.solved = i + 1; S.foe = null; S.mugi.hearts = 3; save({ stage: "camino", solved: S.solved }); go("descubre"); S.sumi.reac = { mood: i===0?"sorpresa":"alegria", t: 1.2 }; limpiaPeligros();
    guion(descubre(i));
  }
  function* abreAlbum(foto) { S.foto = foto; S.hoja = { tipo: "foto", k: 0, t: 0 }; beep(420, 0.1, "triangle", 0.025); yield tramo(0.45, (k) => { S.hoja.k = ease(k); }); }
  function* cierraAlbum() { yield tramo(0.35, (k) => { S.hoja.k = 1 - k; }); S.hoja = null; }
  const vuelve = (que, secs = 1.3) => tramo(secs, (k) => { S.foto[que] = ease(k); if (Math.random() < 0.3) S.parts.push({ x: PHOTO.x + (Math.random() - .5) * PHOTO.w, y: PHOTO.y + (Math.random() - .5) * 130, vx: 0, vy: -20, life: 0.5, max: 0.5, c: Math.random() < .5 ? "#8ED9CB" : "#F2C46D", r: 3, screen: true }); });
  // Lo que se descubre después de cada letra: solo tras acertar.
  function* descubre(i) {
    const f = fotoDe(i); yield 0.35;
    if (i === 0) { yield* dice([["mugi","¡Gota! ¿Estás bien?",null,"preocupacion"],["gota","¡Sí! ¡Me soltó! Mira la foto.",null,"alegria"]]); yield* abreAlbum(f); yield 0.4; beep(880, 0.3, "triangle", 0.04); yield vuelve("flor");yield tramo(.8,k=>S.gris=1-k);S.devolviendo=false; yield pausa(0.8); yield* habla("09C"); }
    if (i === 1) { yield* abreAlbum(f); yield 0.4; beep(980, 0.3, "triangle", 0.04); yield vuelve("luz"); yield pausa(0.7); yield* habla("10C"); }
    if (i === 2) { // el charco se seca, y suena medio pitido
      S.medio = { t: 0 }; yield tramo(1.1, (k) => { S.medio.t = k; }); S.seco = true; beep(2000, 0.05, "sine", 0.07); S.medio.luz = 1; yield tramo(0.5, (k) => { S.medio.luz = 1 - k; }); S.medio = null; yield* habla("11C"); yield* abreAlbum(f); yield 0.3; yield vuelve("lector"); yield pausa(1);
    }
    if (i === 3) { S.corte = 0; yield* abreAlbum(f); yield pausa(0.5); beep(150, 0.4, "triangle", 0.04); yield vuelve("tinta", 1.6); yield* habla("12C"); }
    if (i === 4) { // あ y お quedan juntas
      S.union = { t: 0, k: 0 }; yield tramo(0.35, (k) => { S.union.k = k; }); yield tramo(1.1, (k) => { S.union.t = ease(k); }); beep(880, 0.2, "sine", 0.05); yield pausa(0.6); yield* habla("13B"); yield tramo(0.3, (k) => { S.union.k = 1 - k; }); S.union = null;
      fadeTo(() => startArena(startBossIntro)); return;
    }
    yield* cierraAlbum(); startWalk();
  }
  // 11A: una pausa sin peligro frente al charco. 12A: la página se tensa al acercarse.
  let quieto = 0;
  function encuentros(dt) {
    const mu = S.mugi, ch = PATH.puddles[0]; if (S.guion || !$("dialog").hidden || S.fadeTo) return;
    quieto = mu.walk || !mu.ground ? 0 : quieto + dt;
    if (S.solved === 2 && !visto("11A") && quieto > 0.7 && mu.x > ch.x - 190 && mu.x < ch.x + 40) { anota("11A"); guion((function* () { yield* habla("11A"); })()); }
    if (S.solved === 3 && !visto("12A") && mu.x > jars[3].x - 330 && mu.ground) {
      anota("12A"); go("descubre"); guion((function* () { yield () => !mu.vx; S.hoja = { tipo: "tensa", k: 0, t: 0 }; yield tramo(0.4, (k) => { S.hoja.k = ease(k); }); beep(190, 0.3, "triangle", 0.03); yield pausa(0.9); yield* habla("12A"); yield pausa(0.4); yield* cierraAlbum(); startWalk(); })());
    }
  }

  // ---------------- cinco marcas: escena 14 ----------------
  function startArena(next) {
    S.world = "arena"; S.foe = null; S.tren = null; S.vin = null; limpiaPeligros(); S.camX = ARENA.w - W - 70; S.solved = S.got = 5; S.foto = fotoDe(5);
    Object.assign(S.mugi, { x: ARENA.start, y: GROUND, vx: 0, vy: 0, f: 1, ground: true, hearts: 3 });
    Object.assign(S.sumi, { x: ARENA.start - SUMI_GAP, y: GROUND, vy: 0, f: 1, lado: 1, giro: 0, meta: null, prof: 0, carril: 0 });
    next();
  }
  function startBossIntro() {
    save({ stage: visto("entrada") ? "jefe" : "camino", solved: 5 }); go("bossintro");
    guion((function* () {
      if (!visto("entrada")) {
        yield 0.4; yield* abreAlbum(fotoDe(5)); yield* habla("13C"); S.flor = { x: PHOTO.x - PHOTO.w * .36, y: PHOTO.y + 8, k: 0 }; const a = { ...S.flor }, pecho = { x: ARENA.bossX - S.camX - JEFE_H * .085, y: GROUND - JEFE_H * .325 }; beep(660, 0.3, "sine", 0.04);
        yield tramo(1.7, (k) => { const q = ease(k); S.flor.k = Math.min(1, k * 4); S.flor.x = lerp(a.x, pecho.x, q); S.flor.y = lerp(a.y, pecho.y, q) - Math.sin(q * Math.PI) * 90; S.hoja.k = 1 - Math.min(1, k * 1.8); }); S.hoja = null;
      }
      S.temor=1;S.susto=S.t;yield tramo(.75,k=>S.sombra=k);yield .4;yield tramo(.45,k=>S.sombra=1-k);
      S.foe = foe("jefe", ARENA.bossX, 5); beep(120, 0.5, "sawtooth", 0.025); yield 0.5; S.flor = null; yield 1.2;
      if (!visto("entrada")) { S.susto=S.t;yield .55;yield* dice([["mugi","Sumi… ¿es eso lo que vio la Gota?",null,"preocupacion"],["sumi","No lo sé. No te alejes.",null,"preocupacion"],["mugi","Te está temblando el libro.",null,"sorpresa"],["sumi","Sí. Sostén este lado, por favor.",null,"preocupacion"]]);yield .5;yield* habla("14A", "entrada"); anota("entrada"); } S.temor=0;startBoss();
    })());
  }
  function startBoss() {
    save({ stage: "jefe", solved: 5 });
    if (!S.foe) S.foe = foe("jefe", ARENA.bossX, 5);
    S.solved = S.got = 5; S.fightId++; S.broken = []; limpiaPeligros(); S.misses = 0; S.foe.hp = 5; S.foe.cd = 4; S.evento = ""; S.cubre = S.inclina = S.grieta = 0;
    do { S.order = VOWELS.map((k) => [Math.random(), k]).sort((a, b) => a[0] - b[0]).map((q) => q[1]); } while (S.order.join("") === VOWELS.join(""));
    S.ask = S.order[0]; go("boss"); bossHint(); suena();
  }
  function bossHint() { hint(S.broken.length ? "Escribe el sonido indicado." : voz() ? "Escribe el sonido que escuchas. Si juegas sin audio, lee la vocal del centro." : "Escribe el sonido indicado."); }
  // Voz japonesa del propio equipo, solo si está instalada. Nunca usa voces en línea.
  function voz() { try { return speechSynthesis.getVoices().find((v) => /^ja/i.test(v.lang) && v.localService) || null; } catch (e) { return null; } }
  function suena() { const v = voz(); if (!v) return; try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(S.ask); u.voice = v; u.lang = v.lang; u.rate = 0.8; speechSynthesis.speak(u); } catch (e) { /* sin voz */ } }
  // Las líneas del encuentro responden a los sellos, nunca a un reloj. Mientras hablan, todo peligro espera.
  function eventoJefe() {
    const e = S.evento; if (!e || S.guion || busy() || S.writing || MA.action || S.scene !== "boss" || !S.foe || S.foe.dying) return; S.evento = ""; const f = S.foe, ya = visto(e); limpiaPeligros();
    guion((function* () {
      if (e === "sello1" && !ya) yield* habla("14B", e);
      if (e === "sello2") { f.n = 1; f.cd = 1.5; f.next = null; f.aviso = 1.5; planea(f, true); if (!ya) yield* habla("14B", e); }
      if (e === "sello3") { beep(520, 0.3, "sine", 0.03); yield tramo(0.7, (k) => { S.grieta = k; }); if (!ya) { yield* abreAlbum(fotoDe(5)); S.foto.tinta = 0.7; yield pausa(0.9); S.foto.tinta = 1; yield* cierraAlbum(); } }
      if (e === "sello4") { const x0 = f.baseX; beep(140, 0.4, "triangle", 0.04); yield tramo(0.8, (k) => { f.baseX = lerp(x0, ARENA.bossX + 34, ease(k)); S.cubre = k; }); if (!ya) yield* habla("14B", e); yield tramo(0.6, (k) => { S.inclina = k; }); beep(1040, 0.25, "sine", 0.04); yield tramo(0.5, (k) => { S.cubre = 1 - k; }); }
      anota(e); bossHint(); suena(); if (e !== "sello2") f.cd = Math.max(f.cd, 3);
    })());
  }

  function lose() {
    cancelActions(); limpiaPeligros(); closeWriting(); S.guion = null; S.lostIn = S.scene; S.vin = { id: "15C", t: 0, linea: -1, lt: 0, z: 0 }; go("defeat"); beep(150, 0.4, "triangle", 0.05);
  }
  function retry() {
    const boss = S.scene === "boss" || S.lostIn === "boss" && S.scene === "defeat", i = S.solved, got = S.got;
    reset();
    if (boss) return startArena(startBoss);
    S.solved = i; S.got = got; S.ask = VOWELS[got - 1]; S.foto = fotoDe(i); S.seco = i > 2; S.rastro = i ? 0 : 1;
    S.mugi.x = jars[i].x + (i ? 40 : 110); S.sumi.x = S.mugi.x - SUMI_GAP; S.mugi.y = groundAt(S.mugi.x, 0); S.sumi.y = groundAt(S.sumi.x, 0); S.camX = clamp(S.mugi.x - 300, 0, PATH.w - W);
    spawnGota(i, true); startFight();
  }
  function salir() { reset(); portada(); }
  $("retry").addEventListener("click", retry);
  $("d-salir").addEventListener("click", salir);
  $("d-repaso").addEventListener("click", () => { $("defeat").hidden = true; $("lesson").classList.add("repaso"); openLesson(S.ask, () => { $("lesson").classList.remove("repaso"); $("defeat").hidden = false; }); });
  for (const k of VOWELS) { const b = document.createElement("button"); b.textContent = k; b.addEventListener("click", () => { lessonKana = k; playLesson(); }); $("lesson-vocales").appendChild(b); }

  // ---------------- lección ----------------
  const svg = $("lesson-svg"); let lessonTimers = [], lessonKana = "あ", lessonNext = null;
  function openLesson(k, next) { lessonKana = k; lessonNext = next; releaseAll(); $("lesson").hidden = false; playLesson(); }
  function lessonDone() { if ($("lesson").hidden) return; lessonTimers.forEach(clearTimeout); $("lesson").hidden = true; const n = lessonNext; lessonNext = null; if (n) n(); }
  function playLesson() {
    lessonTimers.forEach(clearTimeout); lessonTimers = [];
    const K = KANA[lessonKana], NS = "http://www.w3.org/2000/svg", n = K.strokes.length;
    $("lesson-kana").textContent = lessonKana; $("lesson-sub").textContent = `Se lee «${K.romaji}». Tiene ${n} trazos, en este orden.`;
    svg.textContent = ""; $("lesson-tip").textContent = "Mira el orden de los trazos."; $("lesson-go").textContent = $("lesson").classList.contains("repaso") ? "Listo" : "Ahora, de memoria";
    [...$("lesson-vocales").children].forEach((b) => b.classList.toggle("primary", b.textContent === lessonKana));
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
  function cuentaTrazos() { $("w-count").textContent = strokes.length ? `Trazos: ${strokes.length}` : "Empieza cuando quieras"; }
  let intento = "";
  function openWriting() {
    S.writing = true; S.targetScale = SLOW; S.mugi.f = 1; S.mugi.vx = 0; releaseAll();
    const id = S.fightId + S.ask; if (intento !== id) { strokes = []; S.ayudas = 0; intento = id; } // al volver al mismo encuentro, el intento sigue ahí
    cur = null; activeId = null; padRect = null; demo = null;
    $("write-title").textContent = `Sonido «${KANA[S.ask].romaji}»`;
    const boss = S.scene === "boss"; $("w-prog").textContent = boss ? `Sello ${S.broken.length + 1} de 5` : `Vocal ${S.solved + 1} de 5`;
    $("write").hidden = false; modoDemo(false); feedback("", ""); $("w-voz").hidden = !voz(); suena(); cuentaTrazos(); llamaPista(); sizePad();
  }
  function closeWriting() { $("write").hidden = true; if (S.writing) S.grace = Math.max(S.grace, 1.1); S.writing = false; S.targetScale = 1; activeId = null; cur = null; demo = null; }
  function cast() {
    if (!S.writing || casting || demo || activeId !== null) return; // nunca mientras se captura un trazo o Sumi muestra el orden
    if (!strokes.length) { feedback("Escribe en el recuadro antes de lanzar.", ""); return; }
    const r = REC.judge(strokes, S.ask, KANA), p = PREC.evaluate(r);
    if (!p.accepted) {
      S.misses++; life.retry(); S.sumi.reac = { mood: "concentracion", t: 1.4 }; llamaPista();
      const otra = r.reason === "other" && r.rival; feedback(otra ? `Esa es la “${otra.kana}”. Ahora prueba con la “${S.ask}”.` : "Inténtalo otra vez. Puedes pedirle una pista a Sumi." + (r.reason === "shape" && r.hints[1] ? " " + r.hints[1] : ""), "bad"); return;
    }
    const best = Math.max(store.best[S.ask] || 0, r.score); save({ best: { ...store.best, [S.ask]: best } });
    feedback((p.grade === "perfect" ? "¡Trazo brillante!" : r.hints[0] || (p.partial ? "¡Sale! Afina la forma en el próximo." : "¡Bien!")) + ` Precisión ${r.score} %.`, p.partial ? "partial" : "ok");
    const total = strokes.reduce((a, s) => a + len(s), 0), glyph = REC.normalize(strokes.filter((s) => len(s) > Math.max(3, total * 0.03))).strokes;
    casting = true; const id = S.fightId;
    setTimeout(() => { casting = false; if (!S.writing || S.fightId !== id) return; closeWriting(); S.misses = 0; intento = ""; startAttack(S.ask, glyph, r.score); }, 650);
  }

  // ---------------- pistas de Sumi ----------------
  const PISTA = {
    "あ": lineas("15B", "ejemplo_a")[0][1],
    "い": "Dos trazos. El de la izquierda es más largo y termina con un gancho.",
    "う": "Dos trazos. Deja un espacio entre la marca de arriba y la curva.",
    "え": "Son dos. En el segundo, sigue hasta la última curva sin levantar el pincel.",
    "お": "Son tres. Guarda la marca pequeña de la derecha para el final."
  };
  let demo = null;
  // Tras dos fallos, Sumi ofrece hacerlo despacio. Nunca se abre sola la solución.
  function llamaPista() { const si = S.misses >= 2 && !S.rechaza; $("w-oferta").hidden = !si; $("write").classList.toggle("oferta", si); }
  function modoDemo(on) { $("write").classList.toggle("demo", on); $("w-tag").textContent = on ? "Mira a Sumi" : "Tu intento"; for (const id of ["w-undo", "w-clear", "w-cast", "w-cancel", "w-help"]) $(id).disabled = on; $("w-ver").textContent = on ? "Seguir con mi intento" : "Ver cómo se escribe"; }
  // La pista es hablada. El ejemplo muestra orden y dirección en el mismo recuadro; al volver, el modelo desaparece y el intento sigue.
  const ayuda = () => { S.ayudas = (S.ayudas || 0) + 1; S.misses = Math.min(S.misses, 1); S.rechaza = false; llamaPista(); };
  $("w-help").addEventListener("click", () => { if (casting || activeId !== null || demo) return; ayuda(); feedback("Sumi: " + PISTA[S.ask], "pista"); });
  function verEjemplo() { if (casting || activeId !== null) return; if (demo) return endDemo(); ayuda(); const K = KANA[S.ask]; demo = { t: -0.35, trazos: K.strokes.map((d) => REC.parsePath(d, 2)), tips: K.tips, paso: -1 }; modoDemo(true); redrawPad(); }
  $("w-ver").addEventListener("click", verEjemplo); $("o-si").addEventListener("click", verEjemplo);
  $("o-no").addEventListener("click", () => { S.rechaza = true; S.misses = 0; llamaPista(); S.rechaza = false; clearPad(); });
  $("w-voz").addEventListener("click", suena);
  function endDemo() { demo = null; modoDemo(false); S.grace = Math.max(S.grace, 1.1); feedback("Ahora tú, de memoria.", ""); redrawPad(); }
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
    S.texts.push({ x: c.x, y: f.y - f.h - 6, text: f.type === "jefe" ? "¡Marca libre!" : "-" + exec.profile.damage, life: 1.1 });
    if (perfect) S.texts.push({ x: c.x, y: f.y - f.h - 38, text: "¡Trazo brillante!", life: 1.3 });
    S.sumi.reac = { mood: perfect ? "sorpresa" : "alegria", t: 1.5 }; f.next = null;
    if (f.type === "jefe") { // cada acierto rompe un solo sello; la ulti lo aturde más tiempo
      f.hp--; S.broken.push(exec.kana); f.cd = perfect ? 5.5 : 3.4; f.flower = 0.8; S.sello = { i: S.broken.length - 1, t: 0.9 };
      if (f.hp > 0) { S.ask = S.order[S.broken.length]; S.evento = "sello" + S.broken.length; }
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
  const safe = () => S.writing || S.grace > 0 || busy() || !$("dialog").hidden || !$("lesson").hidden || !!S.guion || !!S.evento; // aprender y atacar nunca cuesta corazones
  function updateFoe(gdt, rdt) {
    const f = S.foe; if (!f) return;
    f.t += gdt; f.hurt = Math.max(0, f.hurt - rdt * 2.6); f.recoil = Math.max(0, f.recoil - gdt); f.flower = Math.max(0, (f.flower || 0) - rdt);
    f.x = f.baseX + (f.recoil > 0 ? Math.sin(f.recoil / 0.24 * Math.PI) * 16 : 0);
    if (f.rise < 1) { f.rise = Math.min(1, f.rise + rdt / (f.type === "jefe" ? 1.4 : 0.8)); return; }
    if (f.dying) {
      f.dying += rdt / (f.type === "jefe" ? 2 : 1.1);
      if (Math.random() < 0.7) spark(f.x + (Math.random() - 0.5) * f.h * 0.7, f.y - Math.random() * f.h, "#26457A", 90, 0.7, 400);
      if (f.dying >= 1 && !busy() && !MA.action) { if (f.type === "jefe") victoria(); else if (!S.guion) winFight(); }
      return;
    }
    if (f.dest && f.baseX !== f.dest && (S.scene === "fight" || S.scene === "intro" && S.foe.t > 1.1)) f.baseX += clamp(f.dest - f.baseX, -240 * rdt, 240 * rdt);
    if (S.scene !== "fight" && S.scene !== "boss" || S.guion || S.evento) return;
    if (!busy() && !S.writing && S.grace <= 0) f.cd -= gdt;
    f.rest = Math.max(0, (f.rest || 0) - gdt);
    const jefe = f.type === "jefe", warn = f.aviso || (jefe ? 1.05 : 0.95); f.charge = clamp(1 - f.cd / warn, 0, 1);
    if (f.cd > warn) f.next = null;
    else if (!f.next) planea(f, jefe);                         // anticipación: marca dónde va a caer
    if (f.cd <= 0) { ataca(f, jefe); f.n++; f.charge = 0; f.rest = 1.15; f.next = null; f.aviso = 0; f.cd = jefe ? 3.9 - S.broken.length * 0.15 : 4 + Math.random() * 0.6; }
  }
  // Tres ataques: arco con zona marcada, ola baja para saltar y ráfaga espaciada con lugar para escapar.
  function planea(f, jefe) {
    const x = S.mugi.x, n = S.broken.length, tipo = !jefe ? "arco" : ["arco", "ola", n >= 2 ? "rafaga" : "arco"][f.n % 3]; f.next = { tipo };
    const lim = jefe ? [300, ARENA.bossX - 140] : [jars[Math.max(0, S.got - 1)].x - FOE_BACK, jars[Math.max(0, S.got - 1)].x + FOE_AHEAD - 70];
    const pone = (q, i) => S.zonas.push({ x: clamp(q, lim[0], lim[1]), t: 0, r: 30, espera: i * 0.42, fin: warnDe(jefe) + VUELO + i * 0.42 });
    if (tipo === "arco") pone(x, 0); else if (tipo === "ola") S.zonas.push({ ola: true, x: f.x - 100, t: 0, fin: f.aviso || warnDe(jefe) });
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
    if (S.guion || S.evento) return; // con la escena hablada, los peligros esperan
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

  // ---------------- lo que le falta a la foto: escena 16 ----------------
  const PHOTO = { x: 634, y: 210, w: 262 }, FRASCO = { x: 566, y: 376 };
  const HOJA = { x: 480, y: 236, k: 1 }, FLOR = ARENA.bossX - 30;
  const FK = PHOTO.w / ESC.FOTO.w, enPapel = (x, y) => ({ x: PHOTO.x + (x - ESC.FOTO.x - ESC.FOTO.w / 2) * FK, y: PHOTO.y + (y - ESC.FOTO.y - ESC.FOTO.h / 2) * FK });
  const lectorEnFoto = () => enPapel(ESC.LECTOR.x + ESC.LECTOR.w / 2, ESC.LECTOR.y + ESC.LECTOR.h / 2);
  // Las gotas vuelven al frasco y la flor queda sobre el papel. No hay festejo inmediato.
  function victoria() {
    const f = S.foe, x0 = f.x, y0 = GROUND - f.h * .4; S.foe = null; go("collect"); S.mugi.hearts = 3; save({ stage: "foto", solved: 5 }); S.inclina = S.grieta = 0; S.finalInk = { x: ARENA.bossX - 120, y: GROUND, quieta: true }; S.florPapel = { k: 0, cierra: 0 };
    for (let i = 0; i < 34; i++) S.parts.push({ x: x0 + (Math.random() - .5) * 170, y: y0 + (Math.random() - .5) * 170, life: 1.3, max: 1.3, c: i % 3 ? "#26457A" : "#8ED9CB", r: 4, pull: { x: S.finalInk.x, y: GROUND - 24 } });
    guion((function* () {
      yield tramo(1.4, (k) => { S.florPapel.k = Math.min(1, k * 2); }); const l = lineas("14C", "victoria"); yield* dice([l[0]]);
      S.autoWalk = FLOR - 175; yield () => Math.abs(S.mugi.x - S.autoWalk) < 26 && !S.mugi.vx || S.mugi.x > S.autoWalk; S.autoWalk = null; S.mugi.f = 1; yield tramo(0.9, (k) => { S.florPapel.cierra = k; }); yield* dice([l[1]]);
      yield* camina(S.sumi, S.finalInk.x - 26); S.finalInk = null; S.frascoSumi = true; beep(780, 0.14, "sine", 0.04); S.sumi.mira = -1; yield 0.4;
      hint("Recoge el frasco y abre el álbum." + (coarse() ? "" : " (E)")); S.espera = true;
    })());
  }
  const juntoASumi = () => S.scene === "collect" && S.espera && Math.abs(S.mugi.x - S.sumi.x) < 190 && !S.guion && $("dialog").hidden;
  function abreLaFoto() { S.sumi.meta = null; S.sumi.mira = 0; releaseAll(); beep(900, 0.2, "sine", 0.05); startRestore(); }
  function startRestore() {
    save({ stage: "foto", solved: 5 }); S.solved = S.got = 5; S.forma = 0; S.espera = false; go("restore"); S.foto = fotoDe(5); S.gota = null; S.frascoSumi = false; S.florPapel = null; S.prestada = "album";
    guion((function* () {
      yield* abreAlbum(fotoDe(5)); yield 0.3; yield* habla("16A");
      S.painting = true; S.tinta = "frasco"; S.mano = null; hint(coarse() ? "Toca el frasco para tomar la tinta." : "Toca el frasco para tomar la tinta (o pulsa E).");
    })());
  }
  function tomarTinta() { S.tinta = "cargado"; $("toast").hidden = true; beep(620, 0.12, "sine", 0.05); for (let i = 0; i < 12; i++) S.parts.push({ x: FRASCO.x, y: FRASCO.y - 40, vx: (Math.random() - 0.5) * 130, vy: -60 - Math.random() * 90, g: 380, life: 0.5, max: 0.5, c: i % 2 ? "#26457A" : "#8ED9CB", r: 3, screen: true }); hint(coarse() ? "Toca la parte tapada de la foto." : "Toca la parte tapada de la foto (o pulsa E)."); }
  function aplicarTinta(p) {
    const L = lectorEnFoto(); if (Math.abs(p.x - L.x) > ESC.LECTOR.w * FK / 2 + 26 || Math.abs(p.y - L.y) > ESC.LECTOR.h * FK / 2 + 26) { toast("Ahí no falta nada. Busca dónde estaba el lector.", 2.4); return; }
    S.tinta = "abriendo"; S.painting = false; hint(""); beep(880, 0.3, "triangle", 0.05);
    S.foto.gota = { x: clamp((p.x - PHOTO.x) / PHOTO.w + 0.5, 0.05, 0.95), y: clamp((p.y - PHOTO.y) / (PHOTO.w * ESC.FOTO.h / ESC.FOTO.w) + 0.5, 0.05, 0.95) };
    guion((function* () {
      yield tramo(0.5, (k) => { S.foto.tinta = 1 - k; }); yield tramo(2.1, (k) => { S.foto.todo = k * k * (3 - 2 * k); }); S.foto.todo = 1; beep(1040, 0.3, "sine", 0.05); yield 0.6;
      // el dibujo se desprende, viaja hasta su lugar exacto y ahí toma volumen
      go("emerge"); S.emerge = { t: 0, vuelo: 0 }; yield tramo(0.7, (k) => { S.emerge.t = k; }); beep(520, 0.4, "sine", 0.04);
      yield tramo(1.7, (k) => { S.emerge.vuelo = ease(k); S.hoja.k = 1 - Math.min(1, k * 2.4); if (Math.random() < 0.5) { const q = posRecorte(); S.parts.push({ x: q.x + (Math.random() - 0.5) * 120 * q.k, y: q.y - 30 * q.k, vx: 0, vy: 30, life: 0.6, max: 0.6, c: Math.random() < 0.5 ? "#8ED9CB" : "#F2C46D", r: 3, screen: true }); } });
      S.hoja = null; S.shake = reduced() ? 0 : 3; S.sumi.reac = { mood: "sorpresa", t: 2.6 }; beep(300, 0.3, "triangle", 0.05);
      yield tramo(2.6, (k) => { S.forma = k * 0.999; if (Math.random() < 0.35) { spark(ARENA.gateX + (Math.random() - 0.5) * 150, GROUND - 10 - k * 80, Math.random() < 0.5 ? "#8ED9CB" : "#26457A", 70, 0.5); beep(360 + k * 500, 0.05, "sine", 0.014); } });
      yield 0.25; S.forma = 1; S.emerge = null; pitido(); S.luzPase = 1; yield 0.7; startGate();
    })());
  }
  function posRecorte() { const q = S.emerge ? S.emerge.vuelo : 0, k = lerp(FK, 1, q), a = enPapel(ARENA.gateX, GROUND); return { k, x: lerp(a.x, ARENA.gateX - S.camX, q), y: lerp(a.y, GROUND - S.lift, q) - Math.sin(q * Math.PI) * 70, r: Math.sin(q * 7) * 0.12 * (1 - q) }; }
  let recorteCv = null;
  function drawRecorte() {
    if (!recorteCv) { // la misma imagen de la foto, plana y con borde de papel
      const c = ACT.canvas(420, 260), g = c.getContext("2d"); g.setTransform(2, 0, 0, 2, 0, 0); ESC.salidaLejos(g, 105, 108, 1, 0, 0); ESC.salidaCerca(g, 105, 108, 1, 0, 0, false);
      const b = ACT.canvas(420, 260), h = b.getContext("2d"); for (const [x, y] of [[-6, 0], [6, 0], [0, -6], [0, 6], [-4, -4], [4, 4], [4, -4], [-4, 4]]) h.drawImage(c, x, y); h.globalCompositeOperation = "source-in"; h.fillStyle = "#FFFDF6"; h.fillRect(0, 0, 420, 260); h.globalCompositeOperation = "source-over"; h.drawImage(c, 0, 0); recorteCv = b;
    }
    const e = S.emerge, p = posRecorte(), a = S.forma > 0 ? Math.max(0, 1 - S.forma * 2.2) : e.t; if (a <= 0) return;
    ctx.save(); ctx.globalAlpha = a; ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.scale(p.k, p.k); ctx.imageSmoothingEnabled = false; ctx.drawImage(recorteCv, -105, -108, 210, 130); ctx.restore();
  }
  // ---------------- la salida y los dos pitidos: escenas 16C a 18 ----------------
  function startGate() {
    save({ stage: "puerta", solved: 5 }); S.solved = S.got = 5; S.forma = 1; S.foto = { todo: 1 }; S.emerge = null; S.hoja = null; S.prestada = "mugi"; go("gate"); S.libre = false;
    guion((function* () {
      yield 0.3; yield* habla("16C"); S.pasaTarjeta = 0; yield tramo(0.7, (k) => { S.pasaTarjeta = k; }); S.prestada = null; S.pasaTarjeta = 0; beep(900, 0.08, "sine", 0.03); S.libre = true; hint("Acerca tu tarjeta al lector.");
    })());
  }
  const gateStop = () => ARENA.gateX - 150; // la salida cierra el paso hasta que se abre
  function nearReader() { return S.scene === "gate" && S.libre && !S.pasan && S.mugi.x > gateStop() - 70 && S.mugi.ground; }
  function* tarjeta(im, x) { S.card = { t: 0, im, x }; yield tramo(0.6, (k) => { S.card.t = k * 0.6; }); pitido(); S.luz = true; S.luzPase = 1; S.texts.push({ x: ARENA.gateX - 60, y: GROUND - 130, text: "ピッ", life: 1 }); yield tramo(0.5, (k) => { S.card.t = 0.6 + k * 0.8; }); S.card = null; yield tramo(0.45, (k) => { S.gateOpen = ease(k); }); }
  function useCard() {
    const su = S.sumi; hint(""); releaseAll(); S.mugi.f = 1; su.meta = su.x;
    guion((function* () {
      yield* tarjeta("tarjeta_mugi", S.mugi.x); S.pasan = true; S.autoWalk = 1108; yield () => S.mugi.x > ARENA.gateX + 70; yield tramo(0.35, (k) => { S.gateOpen = 1 - ease(k); }); S.luz = false; yield () => Math.abs(S.mugi.x - 1108) < 26 && !S.mugi.vx; S.autoWalk = null; S.mugi.f = -1;
      // Sumi pasa con la suya: se oyen dos pitidos, no uno
      yield* camina(su, gateStop() - 6); yield* tarjeta("tarjeta_sumi", su.x); yield* camina(su, 1012); yield 0.45; save({ stage: "final" }); fadeTo(startFinal);
    })());
  }
  function startFinal() { S.vin = null; S.final = true; S.encuadre = 0; go("final"); $("cine-skip").textContent = "Saltar la escena"; $("cine-skip").hidden = false; guion(cierre()); }
  function* cierre() {
    plano("17B", "corte"); yield pausa(2.6); yield* habla("17B"); plano("17C"); for (const f of [900, 900, 1200]) { yield pausa(f === 900 ? 0.75 : 1.5); beep(f, 0.08, "sine", 0.03); if (S.toque) break; }
    if (S.vin.t < 2.95) S.vin.t = 2.95; beep(1500, 0.05, "square", 0.03); yield pausa(1.2); yield* habla("17C"); yield pausa(0.6);
    plano("18A"); yield pausa(1.6); beep(260, 0.12, "triangle", 0.025); yield pausa(2.1); $("cine-skip").hidden = true;
    plano("18B"); yield tramo(0.8, (k) => { S.encuadre = ease(k); }); yield pausa(1); yield* habla("18B"); plano("18C"); yield 1.2; yield* habla("18C");
    yield 2; S.negro = 0; yield tramo(1.3, (k) => { S.negro = k; }); yield 0.4; finish(); // la foto se sostiene dos segundos y solo entonces baja la luz
  }
  function finish() {
    S.guion = null; $("cine-skip").hidden = true; S.negro = 0; S.fade = 1; save({ stage: "", solved: 0, vistos: [], done: true, visto: true }); S.encuadre = 1; S.vin = { id: "foto", t: 0, linea: -1, lt: 0, z: 0 }; go("end");
    $("end-vocales").textContent = ""; for (const k of VOWELS) { const d = document.createElement("span"); d.className = "cell done"; d.textContent = k; const p = document.createElement("small"); p.textContent = store.best[k] ? store.best[k] + " %" : "–"; const c = document.createElement("div"); c.append(d, p); $("end-vocales").appendChild(c); }
  }
  function verFoto(si = true) { $("end").hidden = si; }
  $("ver-foto").addEventListener("click", (e) => { e.stopPropagation(); verFoto(true); });
  $("again").addEventListener("click", newGame);
  $("menu").addEventListener("click", salir);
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
  // Si tiene que cambiar de lado, se corre al fondo del andén y pasa caminando por detrás de Mugi. Nunca salta.
  const ZONA = 26, CAMBIO = 22, FONDO = 20;
  const pisaSolido = (x) => world().solids.find((q) => x > q.x - 62 && x < q.x + q.w + 62);
  function lugarSeguro(x) { const q = pisaSolido(x); return q ? (x < q.x + q.w / 2 ? q.x - 62 : q.x + q.w + 62) : x; }
  function sigueSumi(lim) { // lim: [mínimo, máximo] donde Sumi puede pararse
    const s = S.sumi, m = S.mugi, d = m.x - (s.mx ?? m.x); s.mx = m.x;
    if (Math.abs(d) > 1e-3) s.giro = Math.sign(d) === s.lado ? 0 : s.giro + Math.abs(d);
    if (s.giro > CAMBIO) { s.lado = -s.lado; s.giro = 0; }
    const detras = clamp(m.x - s.lado * SUMI_GAP, lim[0], lim[1]), l = lugarSeguro(detras), aca = Math.sign(m.x - s.x) || 1;
    let q = l; if (l !== detras && (m.x - l) * s.lado <= 100) q = lugarSeguro(l - s.lado * 90); q = clamp(q, lim[0], lim[1]);
    if (aca !== s.lado && (m.x - q) * s.lado < 96) return clamp(m.x - aca * SUMI_GAP, lim[0], lim[1]); // sin lugar del otro lado: espera del suyo
    return q;
  }
  function moveSumi(dt, target) {
    const s = S.sumi, m = S.mugi; if (dt <= 0) return; if (s.reac) { s.reac.t -= dt; if (s.reac.t <= 0) s.reac = null; }
    if (s.fijo) { s.prof = 0; return; }
    const d = target - s.x, lejos = Math.abs(d), pasa = (x) => (x - s.x) * (x - target) < 0; if (!s.go && lejos > (s.meta !== null ? 2 : ZONA)) s.go = true; if (s.go && lejos < 3) s.go = false;
    const cruzaMugi = s.go && (pasa(m.x) || Math.abs(m.x - s.x) < 84 && lejos > 40), porAtras = cruzaMugi || world().solids.some((q) => s.x > q.x - 74 && s.x < q.x + q.w + 74 || s.go && Math.sign(d) * (q.x + q.w / 2 - s.x) > 0 && Math.abs(q.x + q.w / 2 - s.x) < q.w / 2 + 96 && lejos > 60);
    s.prof += clamp((porAtras ? 1 : 0) - s.prof, -dt / 0.3, dt / 0.3);
    const tope = SPEED * (cruzaMugi ? 1.35 : 1.12), v = s.go ? clamp(d * 3 + Math.sign(d) * 12, -tope, tope) * (cruzaMugi && s.prof < 0.5 && Math.abs(m.x - s.x) < 90 ? 0.35 : 1) : 0; s.vx = Math.abs(v) < Math.abs(s.vx) ? v : s.vx + clamp(v - s.vx, -900 * dt, 900 * dt);
    const dx = clamp(s.vx * dt, -lejos, lejos); s.x += dx; s.road += Math.abs(dx); s.walk = Math.abs(dx) > 1e-4 ? 1 : 0; s.y = GROUND; s.ground = true;
    if (s.walk) { s.f = Math.sign(dx); s.quieta = 0; } else { s.vx = 0; s.road = 0; s.quieta = (s.quieta || 0) + dt; if (s.quieta > 0.22 || s.mira) s.f = s.mira || Math.sign(m.x - s.x) || s.f; } // al parar espera un momento antes de darse vuelta
  }

  // ---------------- bucle ----------------
  let last = 0;
  function frame(now) {
    const rdt = Math.min(0.05, (now - (last || now)) / 1000); last = now;
    if (!S.paused) { S.t += cinematic.active || S.impactStop ? 0 : rdt; tick(rdt); }
    draw(); requestAnimationFrame(frame);
  }
  // Con la caja de diálogo abierta la escena sube, así no tapa los pies. En vertical la caja va debajo de la escena.
  const vertical = () => innerWidth < 700 && innerHeight > innerWidth, LIFT = () => vertical() ? 0 : 66;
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
    if (S.hoja) S.hoja.reloj = (S.hoja.reloj || 0) + rdt;
    if (S.vin) { S.vin.t += rdt; S.vin.lt += rdt; } if (S.trans) { S.trans.t += rdt / S.trans.dur; if (S.trans.t >= 1) S.trans = null; } if (S.etiqueta) S.etiqueta.t += rdt;
    S.destello = Math.max(0, (S.destello || 0) - rdt); S.luzPase = Math.max(0, S.luzPase - rdt * 1.4); correGuion(rdt); eventoJefe();
    const sc = S.scene, mu = S.mugi, free = $("dialog").hidden && $("lesson").hidden && !S.writing && !MA.action && !S.attack && !S.fadeTo;
    let minX = 60, maxX = world().w - 60, lim = [64, world().w - 64];
    if (sc !== "title" && sc !== "end" && sc !== "defeat") {
      if (sc === "walk") {
        minX = S.solved ? jars[S.solved - 1].x - 200 : 200; encuentros(rdt);
        const j = jars[S.solved];
        if (j) {
          maxX = j.x + 30; // no se puede dejar atrás un frasco
          const b = bodyAt(mu);
          if (Math.abs(j.x - mu.x) < 44 && j.y > b.t && j.y - 40 < b.b) takeJar(S.solved);
          else if (mu.x >= maxX - 1 && toastTimer <= 0) toast("Sumi: «Nos falta ese frasco. Prueba con un salto».", 2.5);
        }
      } else if (sc === "prologo") { minX = 70;  }
      else if (S.world === "path") {
        const i = Math.max(0, S.got - 1); minX = jars[i].x - FOE_BACK; maxX = jars[i].x + FOE_AHEAD - 100; lim = [Math.max(64, jars[i].x - 245), jars[i].x + 200];
      } else if (S.world === "arena") {
        const abierta = sc === "gate" && S.pasan; minX = S.foe ? 335 : 210; lim = [S.foe ? 206 : 70, abierta ? ARENA.w + 80 : gateStop()]; maxX = abierta ? ARENA.w + 170 : S.foe ? ARENA.bossX - 175 : gateStop();
      }
      const manda = free && !S.guion && !S.card && !S.pasan && !actuada() && !["intro", "bossintro", "restore", "emerge"].includes(sc) && !S.painting;
      if (!mu.fijo) moveMugi(gdt, manda, minX, maxX);
      const enPelea = S.foe && ["intro", "fight", "boss", "bossintro"].includes(sc); // en combate no cruza: cuida su lugar seguro
      if (enPelea) { S.sumi.lado = 1; S.sumi.giro = 0; }
      moveSumi(gdt, S.sumi.meta ?? (sc === "prologo" ? S.sumi.x : sigueSumi(lim)));
      updateFoe(gdt, rdt); if (S.scene === sc) updateHazards(gdt);
    }
    updateProjectiles(rdt); spellFX.update(rdt); impacts.update(rdt);
    jumpAnim.update(gdt, mu); updateMugiAnim(S.writing ? rdt : $("lesson").hidden ? rdt : 0); attackMotion.update(rdt);
    life.update(rdt, { tip: brushTip(), floor: mu.y, idle: MA.state === "idle", ground: mu.ground, walk: MA.state === "walk", writing: S.writing, vx: mu.vx });
    S.flash = Math.max(0, S.flash - rdt); S.shake = Math.max(0, S.shake - rdt * 22);
    const inFight = S.world === "path" && ["intro", "fight", "descubre"].includes(S.scene) && S.got > 0 && S.got >= S.solved && !(S.scene === "descubre" && S.got === S.solved && S.mugi.x > jars[S.got - 1].x + FOE_AHEAD);
    const cam = S.world === "arena" ? clamp(mu.x - 420, 0, ARENA.w - W) : sc === "prologo" ? S.camPro || 0 : inFight ? clamp(jars[S.got - 1].x - 300, 0, PATH.w - W) : clamp(mu.x - 360, 0, PATH.w - W);
    if (sc === "prologo") S.camX = S.camX; else S.camX = lerp(S.camX, S.world === "arena" && S.foe ? ARENA.w - W - 70 : cam, Math.min(1, rdt * 4));
    S.lift = lerp(S.lift, !$("dialog").hidden && !S.hoja && !S.vin ? LIFT() : 0, Math.min(1, rdt * 7)); if (Math.abs(S.lift) < 0.3) S.lift = 0;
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
    if (S.trans && !S.trans.foto) { S.trans.foto = ACT.canvas(cv.width, cv.height); S.trans.foto.getContext("2d").drawImage(S.previa || cv, 0, 0); }
    if (S.vin && S.vin.id !== "anden") { VIN.draw(ctx, S.vin.id, S.vin.t, { habla: (q) => S.speaker === q && S.talkT > 0, linea: S.vin.linea, lt: S.vin.lt, z: ease(S.vin.z), quieto: reduced() }); encuadra(); return remate(t); }
    const alto = snap(S.lift); ctx.save(); ctx.translate(0, -alto);
    if (S.zoom > 0) { const v = VIN.GRIETA, z = v.z ** S.zoom, c = v.x - cam; ctx.translate(480, 270); ctx.scale(z, z); ctx.translate(-lerp(480, c, Math.min(1, S.zoom * 1.0001)), -lerp(270, v.y, S.zoom)); }
    if (S.world === "arena") ESC.drawArena(ctx, cam, S.forma); else {ctx.save();const loss=S.gris??(S.scene==="prologo"||S.scene==="title"?0:1);ESC.drawPath(ctx,cam,W);if(loss&&(S.solved===0||S.devolviendo)){ctx.globalCompositeOperation="saturation";ctx.fillStyle="rgba(128,128,128,"+loss+")";ctx.fillRect(-64,-64,W+128,740)}ctx.restore()}
    if(S.sombra>0)Tinta04.sombra(ctx,S.t,S.sombra);
    if (S.tren) {
      ESC.drawTren(ctx, S.tren.x - cam, S.tren.abre, W, () => { ctx.save(); ctx.translate(-cam, 0); if (S.sumi.dentro) unaSumi(t); if (mu.dentro) unMugi(t); ctx.restore(); });
      ESC.drawTramos(ctx, cam - X0, W, "frente"); ESC.luzTren(ctx, S.tren.x - cam, S.tren.abre, W);
    }
    const fondo = S.sumi.prof > 0.05 && !S.sumi.dentro; // va por detrás de todo lo que está en el andén
    if (S.world === "path") {
      ctx.save(); ctx.translate(-cam, 0);
      if (S.album && S.album !== "mano") { ctx.imageSmoothingEnabled = false; ctx.drawImage(ESC.IMG.telefono_pequeno, 270, 345, 18, 27); ESC.drawAlbumMini(ctx, 330, 372, S.album === "pincel"); }
      if (S.contorno > 0) contorno(t);
      const f = S.foe; if (f && f.dying < 1 && f.baseX < MAQUINA + 60 && f.baseX !== f.dest) drawFoe(f);
      ctx.imageSmoothingEnabled = false; const m = ESC.IMG.maquina; ACT.shadow(ctx, MAQUINA, GROUND - 22, 88); ctx.drawImage(m, MAQUINA - 58, GROUND - 22 - 186, 116, 186); manchas(t); ctx.drawImage(ESC.IMG.maceta_sana, PLANTA - 73, GROUND - 20 - 150, 146, 152); ctx.restore();
      if (fondo) { ctx.save(); ctx.translate(-cam, 0); unaSumi(t); ctx.restore(); } ESC.drawBanco(ctx, cam - X0);
    }
    ctx.save(); ctx.translate(-cam, 0);
    for (const p of world().puddles) if (p.lector) drawCharco(p, t); else drawPuddle(p, t);
    if (fondo && S.world === "arena") unaSumi(t);
    for (const s of world().solids) if (!s.painted) ESC.drawValijas(ctx, s.x, s.w);
    if (S.world === "path") { if (S.rastro > 0 && S.solved === 0) rastro(t); jars.forEach((j, i) => { if (i >= S.got && i >= S.solved) { ACT.shadow(ctx, j.x, i === 0 ? GROUND - 38 : GROUND, 16); ESC.drawJar(ctx, j.x, j.y, t + i, VOWELS[i]); } }); }
    else { ESC.salidaLejos(ctx, ARENA.gateX, GROUND, S.forma, S.gateOpen, t); if (S.grieta > 0) grieta(); if (S.florPapel) florPapel(); }
    if (S.finalInk) { ACT.shadow(ctx, S.finalInk.x, GROUND, 18); ESC.drawJar(ctx, S.finalInk.x, S.finalInk.y, t, ""); }
    // enemigo, detrás de los personajes
    const f = S.foe;
    if (f && f.dying < 1 && !(S.world === "path" && f.baseX < MAQUINA + 60 && f.baseX !== f.dest)) drawFoe(f);
    if (S.inclina > 0 && f) destelloAlbum(f);
    if(S.hilo>0&&f){for(let j=0;j<14;j++){let k=(S.t*.6+j/14)%1;ctx.fillStyle=j%2?"#68dcff":"#6277ff";ctx.fillRect(f.x-32+Math.sin(k*8)*24,GROUND-50-k*190*S.hilo,6,7)}}
    personajes(t, fondo);
    if(S.temor&&S.t-S.susto<.65){Tinta04.alarm(ctx,mu.x-50,mu.y-MUGI_H-8);Tinta04.alarm(ctx,S.sumi.x-50,S.sumi.y-MUGI_H-14)}
    if (S.gotaPie) gotaPie(t);
    for (const z of S.zonas) drawZona(z, t);
    if (S.world === "arena") ESC.salidaCerca(ctx, ARENA.gateX, GROUND, S.forma, S.gateOpen, t, S.luz);
    if (S.card) { const k = ease(Math.min(1, S.card.t / 0.6)), v = clamp((S.card.t - 0.9) / 0.5, 0, 1); ctx.globalAlpha = 1 - v; naipe(S.card.im, lerp(S.card.x + 40, ARENA.gateX - 54, k), lerp(GROUND - 84, GROUND - 78, k), -0.2 + k * 0.2); ctx.globalAlpha = 1; }
    if (S.luzPase > 0) { const g = ctx.createRadialGradient(ARENA.gateX - 54, GROUND - 74, 4, ARENA.gateX - 54, GROUND - 74, 120); g.addColorStop(0, `rgba(120,255,190,${.6 * S.luzPase})`); g.addColorStop(1, "rgba(120,255,190,0)"); ctx.fillStyle = g; ctx.fillRect(ARENA.gateX - 180, GROUND - 200, 250, 250); }
    for (const b of S.blobs) if (b.t >= 0) drawGotita(b.x, b.y - 4, 14, b.vy > 0);
    for (const w of S.waves) VOC.wave(ctx, w.x, GROUND + 2, 40, 44, w.t, "#7C6BE0");
    for (const p of S.projectiles) VOC.drawProjectile(ctx, p, paintGlyph);
    if (S.attack && S.attack.handoff) paintInk(S.attack.ink, S.attack.anchor.x, S.attack.anchor.y, 120);
    impacts.draw(ctx); spellFX.draw(ctx);
    for (const p of S.parts) if (!p.screen) dot(p);
    ctx.globalAlpha = 1;
    for (const q of S.texts) { ctx.globalAlpha = Math.min(1, q.life * 2); ctx.fillStyle = "#F4F1E9"; ctx.strokeStyle = "#161F2B"; ctx.lineWidth = 5; ctx.lineJoin = "round"; ctx.font = "800 28px 'M PLUS Rounded 1c', sans-serif"; ctx.textAlign = "center"; const x = clamp(q.x, cam + 140, cam + W - 140); ctx.strokeText(q.text, x, q.y); ctx.fillText(q.text, x, q.y); }
    ctx.globalAlpha = 1; if (S.etiqueta) drawEtiqueta(t); if (S.scene === "boss" && f && !f.dying && !S.writing && $("dialog").hidden && !S.guion && !busy()) sonido(f); ctx.restore();
    if (alto > 0) { ctx.fillStyle = "#241F1D"; ctx.fillRect(0, H, W, alto + 1); }
    ctx.restore();
    if (S.timeScale < 0.9) {
      ctx.fillStyle = `rgba(22,31,43,${0.35 * Math.min(1, (1 - S.timeScale) / (1 - SLOW))})`; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = "#8ED9CB"; ctx.font = "700 18px 'M PLUS Rounded 1c', sans-serif"; ctx.textAlign = "left"; ctx.fillText(`Tiempo ×${S.timeScale.toFixed(2)}`, 18, 78);
    }
    if (S.flash > 0) { ctx.fillStyle = `rgba(244,241,233,${S.flash * 6})`; ctx.fillRect(0, 0, W, H); }
    encuadra(); remate(t);
  }
  // ---- encuadre: las viñetas van enmarcadas sobre azul noche; la escena 8 las abre a pantalla completa
  let copia = null;
  function encuadra() {
    if (S.encuadre < 1 && (S.vin || S.scene === "prologo")) {
      if (!copia) copia = ACT.canvas(2, 2); if (copia.width !== cv.width || copia.height !== cv.height) { copia.width = cv.width; copia.height = cv.height; } copia.getContext("2d").drawImage(cv, 0, 0);
      const p = vertical() ? { x: 24, y: 14, w: 912, h: 513 } : { x: 145, y: 12, w: 670, h: 377 }, k = S.encuadre, x = lerp(p.x, 0, k), y = lerp(p.y, 0, k), w = lerp(p.w, W, k), h = lerp(p.h, H, k);
      ctx.fillStyle = "#121A2B"; ctx.fillRect(0, 0, W, H); ctx.fillStyle = "#F4F1E9"; ctx.fillRect(x - 5 * (1 - k), y - 5 * (1 - k), w + 10 * (1 - k), h + 10 * (1 - k)); ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = "high"; ctx.drawImage(copia, x, y, w, h); ctx.imageSmoothingEnabled = false;
    }
    if (S.trans && S.trans.foto) { const k = ease(clamp(S.trans.t, 0, 1)); ctx.save(); if (S.trans.tipo === "barre") { ctx.beginPath(); ctx.rect(W * k, 0, W, H); ctx.clip(); } else ctx.globalAlpha = 1 - k; ctx.drawImage(S.trans.foto, 0, 0, W, H); ctx.restore(); }
    if (S.vin || S.scene === "prologo") { if (!S.previa) S.previa = ACT.canvas(2, 2); if (S.previa.width !== cv.width || S.previa.height !== cv.height) { S.previa.width = cv.width; S.previa.height = cv.height; } S.previa.getContext("2d").drawImage(cv, 0, 0); } else S.previa = null;
  }
  // ---- objetos del capítulo
  const naipe = (im, x, y, r = 0, k = 1) => { ctx.save(); ctx.translate(x, y); ctx.rotate(r); ctx.imageSmoothingEnabled = false; ctx.drawImage(ESC.IMG[im], -21 * k, -17 * k, 42 * k, 34 * k); ctx.restore(); };
  function enMano(t) { // lo que cada uno lleva a la vista
    const mu = S.mugi, su = S.sumi;
    if (S.frascoSumi) ESC.drawJar(ctx, su.x + su.f * 26, su.y - 34, 0, "");
    if (S.prestada === "mugi" && (S.scene === "gate")) { const k = ease(S.pasaTarjeta || 0); naipe("tarjeta_sumi", lerp(mu.x - 44, su.x + 44, k), lerp(mu.y - 62, su.y - 70, k) - Math.sin(k * 3.14) * 22, -.15 + k * .3, .9); }
    if (S.tarjetaAire) { const k = S.tarjetaAire.t, a = Math.min(1, k * 3); naipe("tarjeta_sumi", su.x + 40 + a * 40, su.y - 72 + Math.sin(k * 9) * 5 * a, -.1); }
    if (S.inclina > 0) { const k = S.inclina, im = ESC.IMG.album_inclinado_reflejo; ctx.save(); ctx.translate(su.x + 46, su.y - 84); ctx.rotate(-.35 * k); ctx.imageSmoothingEnabled = false; ctx.globalAlpha = Math.min(1, k * 2); ctx.drawImage(im, -44, -26, 88, 52); ctx.restore(); }
    if (S.medio) naipe("tarjeta_mugi", mu.x + 44, mu.y - 84 - S.medio.t * 6, -.12);
  }
  function destelloAlbum(f) { const su = S.sumi, x = su.x + 80, y = su.y - 100, fx = f.x + SELLOS[4][0], fy = GROUND + SELLOS[4][1], g = ctx.createLinearGradient(x, y, fx, fy); g.addColorStop(0, `rgba(255,240,190,${.5 * S.inclina})`); g.addColorStop(1, `rgba(255,240,190,${.12 * S.inclina})`); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x, y - 8); ctx.lineTo(fx, fy - 26); ctx.lineTo(fx, fy + 26); ctx.lineTo(x, y + 8); ctx.fill(); }
  function rastro(t) { const a = PATH.start + 30, b = lerp(a, jars[0].x - 30, S.rastro); for (let x = a, i = 0; x < b; x += 34, i++) { const r = ESC.RUIDO(i, 3), w = 6 + Math.round(r * 3) * 3; ctx.fillStyle = "#26457A"; ctx.fillRect(x, GROUND + 4 + Math.round(r * 6), w, 5); ctx.fillStyle = (i + Math.floor(t * 5)) % 9 === 0 ? "#8ED9CB" : "#4C78C8"; ctx.fillRect(x + 2, GROUND + 4 + Math.round(r * 6), 4, 2); } }
  function gotaPie(t) { const q = S.gotaPie, corre = S.pie && q.t > 0; drawGotita(q.x, GROUND - 4 - (corre ? Math.abs(Math.sin(q.t * 26)) * 16 : 0), corre ? 11 : 7, false); ctx.fillStyle = "#F4F1E9"; if (corre) { ctx.fillRect(q.x - 2, GROUND - 10, 3, 5); ctx.fillRect(q.x + 5, GROUND - 10, 3, 5); } }
  function contorno(t) { const L = ESC.LECTOR; ctx.save(); ctx.globalAlpha = S.contorno * (.6 + .2 * Math.sin(t * 3)); ctx.strokeStyle = "#7FA0E0"; ctx.lineWidth = 4; ctx.setLineDash([12, 10]); ctx.lineDashOffset = -t * 12; ctx.strokeRect(L.x + 14, L.y + 12, L.w - 28, L.h - 22); ctx.restore(); }
  function manchas(t) { if (S.solved !== 1 || S.foe) return; for (const [x, y, w, f] of [[-34, -150, 26, 0], [6, -118, 20, 2], [-26, -64, 32, 4]]) { const dx = Math.round(Math.sin(t * 1.3 + f) * 5) * 2, dy = Math.round(Math.cos(t * 1.7 + f) * 3) * 2; ctx.fillStyle = "#0F1730"; ctx.fillRect(MAQUINA + x + dx, GROUND - 22 + y + dy, w, 16); ctx.fillRect(MAQUINA + x + dx + 4, GROUND - 26 + y + dy, w - 8, 24); ctx.fillStyle = "#26457A"; ctx.fillRect(MAQUINA + x + dx + 6, GROUND - 20 + y + dy, 8, 4); } }
  function drawCharco(p, t) { const a = ESC.IMG.charco_reflejo_verde, b = ESC.IMG.charco_seco, k = S.seco ? 1 : S.medio ? S.medio.t : 0, w = p.w + 14, h = 40; ctx.imageSmoothingEnabled = false; if (k > 0) { ctx.globalAlpha = k; ctx.drawImage(b, p.x - 7, GROUND - 17, w, h); } if (k < 1) { ctx.globalAlpha = 1 - k; ctx.drawImage(a, p.x - 7 + w * k * .3, GROUND - 17 + h * k * .3, w * (1 - k * .6), h * (1 - k * .6)); const br = .3 + .3 * Math.sin(t * 2.4); ctx.fillStyle = `rgba(120,255,190,${br * (1 - k)})`; ctx.fillRect(p.x + p.w * .42 + Math.round(Math.sin(t * 2)) * 3, GROUND + 2, 30, 4); } ctx.globalAlpha = 1;
    if (S.medio && S.medio.luz) { const g = ctx.createRadialGradient(p.x + p.w / 2, GROUND, 4, p.x + p.w / 2, GROUND, 130); g.addColorStop(0, `rgba(120,255,190,${.7 * S.medio.luz})`); g.addColorStop(1, "rgba(120,255,190,0)"); ctx.fillStyle = g; ctx.fillRect(p.x - 80, GROUND - 130, p.w + 160, 200); } }
  // La etiqueta del frasco, de cerca: papel gastado y la vocal en vivo.
  function papel(k, x, y, w) { ctx.imageSmoothingEnabled = false; ctx.drawImage(ESC.IMG.etiqueta_gastada_vacia, x - w / 2, y - w / 2, w, w); ctx.fillStyle = "#22303F"; ctx.textAlign = "center"; ctx.font = `800 ${Math.round(w * .5)}px 'M PLUS Rounded 1c', sans-serif`; ctx.fillText(k, x, y + w * .19); }
  function drawEtiqueta() { const e = S.etiqueta, k = ease(clamp(e.t / 0.35, 0, 1)), w = 30 + 100 * k; papel(e.k, clamp(e.x + 10, S.camX + 80, S.camX + W - 80), lerp(e.y, 172, k), w); }
  function drawUnion() { const u = S.union, d = lerp(190, 62, u.t); ctx.globalAlpha = u.k; ctx.fillStyle = "rgba(15,22,34,.55)"; ctx.fillRect(0, 0, W, H); papel("あ", 480 - d, 200, 150); papel("お", 480 + d, 200, 150); if (u.t >= 1) { ctx.fillStyle = "#223143"; ctx.fillRect(480 - 120, 292, 240, 44); ctx.fillStyle = "#8ED9CB"; ctx.font = "800 26px 'M PLUS Rounded 1c', sans-serif"; ctx.fillText("あお · azul", 480, 323); } ctx.globalAlpha = 1; }
  // Cinco marcas en el pecho. La que está en juego muestra su sonido en el centro.
  const SELLOS = [[-72, -182], [-4, -222], [68, -182], [-44, -90], [44, -90]];
  function drawSellos(f, t) { SELLOS.forEach(([x, y], i) => { const abierto = i < S.broken.length, br = S.sello && S.sello.i === i, im = ESC.IMG[br ? "sello_asagao_brillo" : abierto ? "sello_asagao_liberado" : "sello_asagao_cerrado"], w = br ? 48 : 36, yy = y + (abierto ? 0 : Math.round(Math.sin(t * 2 + i) * 1.5)); ctx.imageSmoothingEnabled = false; ctx.globalAlpha = abierto && !br ? .55 : 1; ctx.drawImage(im, f.x + x - w / 2, GROUND + yy - w / 2, w, w); ctx.globalAlpha = 1; if (i === 4 && S.cubre > 0 && !abierto) { ctx.fillStyle = "#131A30"; for (let j = 0; j < 9; j++) { const r = 26 * S.cubre, a = j * .7; ctx.fillRect(f.x + x + Math.round(Math.cos(a) * r * .5) - 12, GROUND + y + Math.round(Math.sin(a) * r * .5) - 12, 24, 24); } } }); }
  function sonido(f) { const x = f.x - 8, y = GROUND - 82, s = KANA[S.ask].romaji; ctx.fillStyle = "#161F2B"; ctx.fillRect(x - 27, y - 25, 54, 50); ctx.fillStyle = "#F4F1E9"; ctx.fillRect(x - 23, y - 21, 46, 42); ctx.fillStyle = "#22303F"; ctx.textAlign = "center"; ctx.font = "800 34px 'M PLUS Rounded 1c', sans-serif"; ctx.fillText(s, x, y + 10); }
  function grieta() { const p = [[-150, 14], [-104, 6], [-70, 20], [-28, 8], [10, 22], [56, 10], [96, 20]], n = Math.max(2, Math.ceil(p.length * S.grieta)); for (const [w, c] of [[9, "#131A30"], [4, "#6FA0FF"]]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.lineJoin = "miter"; ctx.beginPath(); p.slice(0, n).forEach(([x, y], i) => i ? ctx.lineTo(ARENA.bossX + x, GROUND + y) : ctx.moveTo(ARENA.bossX + x, GROUND + y)); ctx.stroke(); } }
  function florPapel() { const q = S.florPapel, c = q.cierra, im = c > .6 ? VIN.IMG.flor_cerrada : VIN.IMG.reflejo_flor_expendedora, w = 44 * q.k, a = w * (c > .6 ? 1 : 1 - c * .8); ctx.imageSmoothingEnabled = false; ctx.globalAlpha = q.k; ctx.fillStyle = "#E9DFC9"; ctx.fillRect(FLOR - 36, GROUND + 6, 72, 14); ctx.fillStyle = "#FFFDF6"; ctx.fillRect(FLOR - 34, GROUND + 4, 68, 12); if (im) ctx.drawImage(im, FLOR - a / 2, GROUND + 10 - w, a, w); ctx.globalAlpha = 1; }

  // Lo que va por encima de la escena: álbum, chispas de pantalla, corazones y fundido.
  function remate(t) {
    const mu = S.mugi;
    if (S.hoja || S.emerge) drawHoja(t);
    if (S.union) drawUnion(); if (S.flor) { const q = S.flor, r = 22 + 26 * q.k; ctx.imageSmoothingEnabled = false; ctx.globalAlpha = q.k; ctx.drawImage(VIN.IMG.reflejo_flor_expendedora, Math.round(q.x - r / 2), Math.round(q.y - r / 2), r, r); ctx.globalAlpha = 1; }
    for (const p of S.parts) if (p.screen) dot(p);
    ctx.globalAlpha = 1;
    if (S.negro > 0) { ctx.fillStyle = `rgba(0,0,0,${S.negro})`; ctx.fillRect(0, 0, W, H); } if (S.destello > 0) { ctx.fillStyle = `rgba(255,255,255,${S.destello / 0.35})`; ctx.fillRect(0, 0, W, H); }
    if (["fight", "boss", "intro"].includes(S.scene)) corazones(mu, t);
    cinematic.draw(ctx, W, H); drawFade(); ctx.restore();
  }
  function personajes(t, fondo) { if (!S.sumi.dentro && !fondo) unaSumi(t); if (!S.mugi.dentro) unMugi(t); enMano(t); }
  // Al cruzar la puerta del tren, el marco va tapando lo que sobresale.
  function conMarco(q, fn) { if (!(q.puerta > 0) || !S.tren) return fn(); const c = S.tren.x - PUERTA, a = lerp(100, 54, q.puerta); ctx.save(); ctx.beginPath(); ctx.rect(c - a, 0, a * 2, H); ctx.clip(); fn(); ctx.restore(); }
  function unaSumi(t) { ctx.save(); if(S.temor&&!reduced())ctx.translate(Math.round(Math.sin(S.t*35)*1.4),0);
    const sm = S.sumi, talk = S.speaker === "sumi" && S.talkT > 0, yf = Math.round(FONDO * ease(clamp(sm.prof, 0, 1)));
    conMarco(sm, () => {
      if (!sm.dentro) ACT.shadow(ctx, sm.x, sm.puerta ? sm.y : GROUND - yf, 66);
      ACT.drawSumi(ctx, sm.x, sm.y - yf, { quieta: !reduced(), frame: sm.walk ? ((Math.floor(sm.road / ACT.STRIDE) % 12) + 12) % 12 : 11, mood: S.temor?"sorpresa":sm.reac ? sm.reac.mood : S.writing ? "concentracion" : sm.mood, talk, callada: S.speaker && S.speaker !== "sumi", clock: t, face: sm.f });
    ctx.restore();});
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
    if(S.temor&&S.pincel&&!mu.walk){const delta=S.t-(S.susto??-3);SPR.draw(ctx,delta<.72?"expression_surprised":"expression_focus",delta<.72?Math.min(4,Math.floor(delta*8)):0,mu.x-(reduced()?0:Math.round(12*Math.sin(Math.min(1,delta/.72)*Math.PI))),mu.y,1);return}const o = { sp: !S.pincel, talk: S.speaker === "mugi" && S.talkT > 0 };
    if (S.pie) ACT.drawMugi(ctx, { kind: "walk", f: 3 }, mu.x, mu.y, t, o);
    else if (MA.view) ACT.drawMugi(ctx, MA.view, mu.x, mu.y, t, o);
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
    if (boss && f.rise >= 1 && !f.dying && S.scene === "boss") drawSellos(f, f.t);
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
  // Álbum abierto sobre la escena: las fotos del viaje, la del andén y, en la restauración, el frasco y la tarjeta prestada.
  function drawHoja(t) {
    const h = S.hoja;
    if (h) {
      const k = h.k, z = HOJA.k * (0.25 + 0.75 * k); ctx.fillStyle = `rgba(22,31,43,${0.6 * k})`; ctx.fillRect(0, 0, W, H);
      const cx = lerp(S.sumi.x - S.camX, HOJA.x, k), cy = lerp(370, HOJA.y, k), pon = (x) => cx + (x - HOJA.x) * z, poy = (y) => cy + (y - HOJA.y) * z; ctx.save(); ctx.globalAlpha = Math.min(1, k * 1.6);
      const tira = h.tipo === "tensa" && !reduced() ? Math.round(Math.sin(t * 23) * 2) : 0; ESC.drawAlbum(ctx, cx + tira, cy, z);
      ESC.drawViaje(ctx, "puente", pon(300), poy(150), 158 * z, -0.03); ESC.drawViaje(ctx, "faroles", pon(344), poy(304), 158 * z, 0.03); if (S.scene === "restore" && k >= 1) ctx.globalAlpha = 1;
      ESC.drawFoto(ctx, pon(PHOTO.x) + tira, poy(PHOTO.y), PHOTO.w * z, { ...S.foto, sin: !!S.emerge });
      if (h.tipo === "tensa") { // hilos de tinta que tiran de la esquina
        const im = ESC.IMG.esquina_doblada_hilos, x = pon(612) + tira * 2, y = poy(236); ctx.imageSmoothingEnabled = false; ctx.drawImage(im, x, y, 180 * z, 120 * z);
        ctx.strokeStyle = "#1B2F63"; ctx.lineWidth = 4; for (let i = 0; i < 4; i++) { const y0 = y + (30 + i * 18) * z; ctx.beginPath(); ctx.moveTo(x + 150 * z, y0); ctx.quadraticCurveTo(x + 230 * z, y0 + Math.sin(t * 17 + i * 2) * 7, W + 10, y0 - 40 + i * 30); ctx.stroke(); }
      }
      if (h.tipo === "foto" && k >= 1 && !S.emerge && S.scene === "restore") {
        if (S.prestada === "album") naipe("tarjeta_sumi", 706, 336, -.12, 1.7);
        if (S.tinta === "frasco" || S.tinta === "cargado") { const late = S.tinta === "frasco" ? 1 + Math.sin(t * 5) * 0.04 : 1; ctx.save(); ctx.translate(FRASCO.x, FRASCO.y); ctx.scale(1.7 * late, 1.7 * late); ESC.drawJar(ctx, 0, 0, 0, ""); ctx.restore(); }
        if (S.painting) {
          const L = lectorEnFoto(), m = S.mano || (S.tinta === "frasco" ? { x: FRASCO.x + 34, y: FRASCO.y - 60 } : { x: L.x, y: L.y }), lleno = S.tinta === "cargado";
          if (lleno) { const p = 3 + Math.round(Math.sin(t * 5) * 2); ctx.strokeStyle = "#8ED9CB"; ctx.lineWidth = 3; ctx.strokeRect(L.x - ESC.LECTOR.w * FK / 2 - p, L.y - ESC.LECTOR.h * FK / 2 - p, ESC.LECTOR.w * FK + p * 2, ESC.LECTOR.h * FK + p * 2); }
          ctx.save(); ctx.translate(m.x, m.y); ctx.rotate(-2.45); ctx.imageSmoothingEnabled = false; ctx.drawImage(ESC.IMG.pincel, -9, -4, 27, 108); ctx.restore();
          if (lleno) { ctx.fillStyle = "#161F2B"; ctx.fillRect(m.x - 9, m.y - 9, 18, 18); ctx.fillStyle = "#26457A"; ctx.fillRect(m.x - 7, m.y - 7, 14, 14); ctx.fillStyle = "#8ED9CB"; ctx.fillRect(m.x - 5, m.y - 5, 5, 5); }
        }
      }
      ctx.restore();
    }
    if (S.emerge) drawRecorte();
  }

  // Placa de práctica, o sellos del jefe (no muestra la letra pedida: se escribe de memoria).
  const cells = VOWELS.map(() => { const c = document.createElement("span"); c.className = "cell"; $("placa-cells").appendChild(c); return c; });
  let hudKey = "", actKey = "";
  function syncHud() {
    const boss = S.scene === "boss" || S.scene === "bossintro", show = !["title", "prologo", "final", "end", "defeat"].includes(S.scene);
    const key = [show, boss, S.got, S.solved, S.broken.join(""), S.ask, S.scene === "fight", S.sello ? S.sello.i : ""].join("|");
    if (key !== hudKey) {
      hudKey = key; $("placa").hidden = !show; $("placa-title").textContent = boss ? "Sellos" : "Práctica"; $("placa").classList.toggle("jefe", boss);
      cells.forEach((c, i) => {
        if (boss) { const open = i < S.broken.length; c.textContent = open ? S.broken[i] : ""; c.className = "cell " + (open ? "done" : "seal") + (i === S.broken.length ? " now" : "") + (S.sello && S.sello.i === i ? " roto" : ""); }
        else { c.textContent = i < S.got || i < S.solved ? VOWELS[i] : ""; c.className = "cell " + (i < S.solved ? "done" : i < S.got ? "got" : ""); }
      });
    }
    const act = canWrite() ? "Escribir" : S.painting ? (S.tinta === "frasco" ? "Tomar tinta" : "Usar tinta") : juntoASumi() ? "Abrir álbum" : nearReader() && !S.card && $("dialog").hidden ? "Acercar tarjeta" : "";
    if (act !== actKey) { actKey = act; $("btn-act").hidden = !act; $("btn-act").textContent = act; if (!act) input.act = false; }
  }
  $("cine-skip").addEventListener("click", () => { if (S.scene === "prologo" || S.scene === "final") saltaPrologo(); else cinematic.skip(); });

  // ---------------- carga ----------------
  // Unos cuadros de la ulti detrás de la portada, para que la primera no se trabe.
  function warmUp() {
    const w = new self.MugiCinematic.Controller(); w.assets = cinematic.assets; w.ready = true;
    if (w.start({}, templateGlyph("あ"), null, { exitTarget: { x: 300, y: 340 } })) for (const t of [0.1, 0.4, 0.7, 1, 1.52, 2.1, 2.5]) { w.t = t; w.draw(ctx, W, H); }
  }
  function boot() {
    SPR.state.scale = U;
    for (const [k, i] of [["idle_left", "idle_left_sp"], ["walk_left", "walk_left_sp"], ["expression_happy", "happy_sp"]]) SPR.state.clips[k + "_sp"] = Object.assign({}, SPR.state.clips[k], { id: k + "_sp", img: ACT.IMG[i] });
    S = freshState(); resize(); warmUp(); portada();if(muestra){reset();enElAnden();S.pincel=true;startWalk();S.mugi.x=jars[0].x;S.sumi.x=S.mugi.x-160;S.camX=S.mugi.x-350;takeJar(0)}
    $("loading").hidden = true; requestAnimationFrame(frame);
  }
  function portada() {
    go("title"); S.pincel = store.visto; S.mugi.x = 214; S.sumi.x = 760; S.sumi.meta = 760; S.sumi.f = -1; S.sumi.mira = -1; S.album = store.visto ? "" : "pincel"; $("ver").hidden = !store.visto;
    $("continue").hidden = !store.stage; $("start").textContent = store.stage ? "Empezar de nuevo" : store.done ? "Repetir el capítulo" : "Empezar"; $("start").classList.toggle("primary", !store.stage);
  }
  async function attempt() {
    $("loading-text").textContent = "Cargando la estación…"; $("loading-retry").hidden = true;
    const fonts = Promise.race([document.fonts ? document.fonts.ready : 0, new Promise((r) => setTimeout(r, 4000))]);
    try {
      const [a, b] = await Promise.all([SPR.load(), cinematic.load(), ACT.load(), ESC.load(), VIN.load(), fonts]);
      if (!a || !b) throw new Error(SPR.state.error || cinematic.error);
    } catch (e) { $("loading-text").textContent = "No se pudieron cargar los dibujos. Revisa que el servidor siga encendido."; $("loading-retry").hidden = false; return; }
    boot();
  }
  $("loading-retry").addEventListener("click", attempt);
  attempt();
}

/*v04*/
