/*
 * Mugi Aprende Japonés · Asagao, nivel completo.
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
    { x: 590, y: GROUND - 38 - 62 }, { x: 1150, y: GROUND - 60 }, { x: 1710, y: GROUND - 96 },
    { x: 2270, y: GROUND - 60 }, { x: 2830, y: GROUND - 104 }
  ];
  const FOE_AHEAD = 335;
  const PATH = {
    w: ESC.PATH_W, start: 330,
    solids: [
      { x: 535, w: 109, h: 38, painted: true }, // banca pintada en el fondo
      { x: 1030, w: 66, h: 74, kind: "bags" },
      { x: 2130, w: 66, h: 74, kind: "bags" }
    ],
    puddles: [{ x: 1580, w: 84 }, { x: 2690, w: 84 }]
  };
  const ARENA = { w: ESC.ARENA_W, start: 365, bossX: 850, gateX: 1010, gateScale: 1.2, solids: [], puddles: [] };

  // ---------------- progreso: clave propia de esta demo ----------------
  const KEY = "mugi-asagao-jugable-v01";
  const store = { v: 1, stage: "", solved: 0, done: false, best: {}, level: "suave" };
  try { Object.assign(store, JSON.parse(localStorage.getItem(KEY) || "{}")); } catch (e) { /* sin almacenamiento */ }
  function save(patch) { Object.assign(store, patch); try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) { /* sin almacenamiento */ } }

  // ---------------- estado ----------------
  let S;
  function freshState() {
    return {
      scene: "title", world: "path", t: 0, gt: 0, timeScale: 1, targetScale: 1, camX: 0, shake: 0, fade: 0, fadeTo: null,
      mugi: { x: PATH.start, y: GROUND, vx: 0, vy: 0, f: 1, ground: true, hearts: 3, inv: 0, flash: 0, walk: 0, road: 0, brakeT: 0 },
      sumi: { x: PATH.start - SUMI_GAP, y: GROUND, vy: 0, ground: true, road: 0, walk: 0, go: false, mood: "normal" },
      solved: 0, got: 0, ask: "あ", misses: 0, order: [], broken: [],
      foe: null, blobs: [], waves: [], parts: [], texts: [], projectiles: [], attack: null, finalInk: null,
      photoC: 0.12, albumShow: 0, painting: false, gate: "missing", gateOpen: 0, gateBeep: 0, card: null, emerge: null, autoWalk: null,
      flash: 0, impactStop: 0, fightId: 0, execSeq: 0, standardSeq: 0, writing: false, stopT: 0, talkT: 0, speaker: "", paused: false
    };
  }
  const world = () => S.world === "path" ? PATH : ARENA;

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
      if (e.code === "Escape") closeWriting(); else if (enter && !e.repeat) cast(); else if (e.code === "KeyZ" && e.ctrlKey) undo();
      return;
    }
    if (e.code === "KeyP" && !e.repeat) { e.preventDefault(); togglePause(); return; }
    if (S.paused) { if (e.code === "Escape" || enter) togglePause(); return; }
    if (cinematic.active) { e.preventDefault(); if (e.code === "Escape") cinematic.skip(); return; }
    if (S.scene === "defeat") { if (enter) retry(); return; }
    if (!$("dialog").hidden) { if ((enter || e.code === "Space" && !onButton || e.code === "KeyE") && !e.repeat) { e.preventDefault(); advance(); } return; }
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
      if (k === "jump") { if (!$("dialog").hidden) { advance(); return; } input.jumpQ = 0.15; }
      input[k] = true;
    });
    const up = () => { b.classList.remove("on"); input[k] = false; };
    for (const n of ["pointerup", "pointercancel", "pointerleave"]) b.addEventListener(n, up);
    b.addEventListener("contextmenu", (e) => e.preventDefault());
  }
  const playing = () => S && !["title", "end", "defeat", "train"].includes(S.scene);
  // Sobre el lienzo: avanzar el diálogo o aplicar la tinta frotando la foto.
  let rub = null;
  const toLogical = (e) => { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) * W / r.width, y: (e.clientY - r.top) * H / r.height }; };
  cv.addEventListener("pointerdown", (e) => {
    if (!S || S.paused) return;
    if (!$("dialog").hidden) { advance(); return; }
    if (S.painting) { rub = toLogical(e); try { cv.setPointerCapture(e.pointerId); } catch (err) { /* sin captura */ } }
  });
  cv.addEventListener("pointermove", (e) => {
    if (!rub || !S.painting) return;
    const p = toLogical(e), d = Math.hypot(p.x - rub.x, p.y - rub.y); rub = p;
    if (Math.abs(p.x - PHOTO.x) < PHOTO.s / 2 + 20 && Math.abs(p.y - PHOTO.y) < PHOTO.s / 2 + 20) applyInk(d / 1300, p);
  });
  for (const n of ["pointerup", "pointercancel"]) cv.addEventListener(n, () => { rub = null; });

  const canWrite = () => (S.scene === "fight" || S.scene === "boss") && !S.writing && !busy() && S.foe && !S.foe.dying && S.foe.rise >= 1 && $("dialog").hidden;
  function action() {
    if (!playing() || S.paused) return;
    if (canWrite()) openWriting();
    else if (S.scene === "gate" && nearReader() && !S.card) useCard();
  }

  // ---------------- pausa ----------------
  function togglePause() {
    if (!playing() && S.scene !== "train" || S.writing || !$("lesson").hidden) return;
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
  function say(lines, done) { queue = lines.slice(); onDone = done || null; showLine(); }
  function endDialog() { $("dialog").hidden = true; S.speaker = ""; S.sumi.mood = "normal"; const d = onDone; onDone = null; if (d) d(); }
  function showLine() {
    const l = queue.shift(); if (!l) return endDialog();
    releaseAll();
    $("dialog").hidden = false; $("who").textContent = NAMES[l[0]]; $("who").className = l[0]; $("line").textContent = l[1];
    S.speaker = l[0]; S.talkT = Math.min(2.2, l[1].length * 0.045); S.sumi.mood = l[3] || "normal";
    if (l[2]) l[2](false);
  }
  function advance() { if (!$("dialog").hidden) showLine(); }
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
    cancelActions(); casting = false; rub = null; releaseAll();
    lessonTimers.forEach(clearTimeout); toastTimer = 0; queue = []; onDone = null;
    for (const id of ["dialog", "lesson", "write", "toast", "pause", "defeat"]) $(id).hidden = true;
    const id = S ? S.fightId + 1 : 1; S = freshState(); S.fightId = id;
  }
  function newGame() { save({ stage: "", solved: 0 }); reset(); startTrain(); }
  function resume() {
    reset(); S.solved = S.got = clamp(store.solved, 0, 5);
    if (store.stage === "jefe") return startArena(startBoss);
    if (store.stage === "foto") return startArena(startRestore);
    if (store.stage === "puerta") { S.photoC = 1; return startArena(startGate); }
    if (store.stage === "camino" && S.solved > 0) {
      S.mugi.x = Math.min(PATH.w - 200, jars[S.solved - 1].x + 150); S.sumi.x = S.mugi.x - SUMI_GAP; S.camX = clamp(S.mugi.x - 360, 0, PATH.w - W);
      return startWalk();
    }
    startTrain();
  }
  function startTrain() {
    go("train");
    say([["narrador", "«Próxima estación: Asagao.»"], ["narrador", "El tren se detiene.", () => { S.stopT = 0.001; }], ["sumi", "¡Es la nuestra! Bajemos."]], () => fadeTo(startArrival));
  }
  function startArrival() {
    go("arrival");
    say([
      ["mugi", "Sumi, mirá el álbum. La foto de la salida sigue acá, pero está gris y rara.", (skip) => { S.albumShow = skip ? 0 : 1; }],
      ["sumi", "Nadie la robó. La foto perdió su tinta, y por eso falta el acceso donde se pasa la tarjeta IC.", null, "sorpresa"],
      ["sumi", "La tinta anda suelta por el andén. Juntemos los cinco frascos: cada uno despierta una vocal.", () => { S.albumShow = 0; }],
      ["mugi", "¡Vamos a devolvérsela!"]
    ], startWalk);
  }
  function startWalk() {
    go("walk"); S.foe = null; S.albumShow = 0; save({ stage: "camino", solved: S.solved });
    if (S.solved >= 5) hint("La placa está completa. Seguí hasta el final del andén.");
    else if (S.solved === 0) hint(coarse() ? "Caminá con ◀ ▶ y saltá a la banca para alcanzar el frasco." : "Caminá con ← → y saltá con Espacio para alcanzar el frasco.");
    else hint(`Buscá el frasco de «${KANA[VOWELS[S.solved]].romaji}».`);
  }
  // Cada frasco activa su vocal; Sumi la enseña y aparece una Gota.
  const INTRO = {
    "あ": [["sumi", "¡El primer frasco! Trae la tinta de あ, el sonido «a».", null, "alegria"], ["mugi", "¡Uy! Algo se mueve en el suelo…"], ["sumi", "Una Gota de tinta. Se vence escribiendo: mirá bien el trazo.", null, "concentracion"]],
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
    S.fightId++; S.foe.cd = 4.5; S.blobs = []; S.waves = []; go("fight");
    hint(`${coarse() ? "Tocá «Escribir»" : "Apretá E"} y escribí «${KANA[S.ask].romaji}» de memoria. Esquivá la tinta.`);
  }
  function winFight() {
    const i = S.solved, f = S.foe;
    for (let n = 0; n < 26; n++) S.parts.push({ x: f.x - S.camX + (Math.random() - .5) * 90, y: f.y - Math.random() * 90, life: 1.1, max: 1.1, c: n % 3 ? "#26457A" : "#8ED9CB", r: 4, pull: { x: 480 + (i - 2) * 38, y: 34 }, screen: true });
    S.solved = i + 1; S.foe = null; S.mugi.hearts = 3; startWalk();
    MA.happyT = happyDuration(); toast(`${VOWELS[i]} ya está en la placa.`, 2.4);
  }

  function startArena(next) {
    S.world = "arena"; S.foe = null; S.blobs = []; S.waves = []; S.camX = ARENA.w - W - 70;
    Object.assign(S.mugi, { x: ARENA.start, y: GROUND, vx: 0, vy: 0, f: 1, ground: true, hearts: 3 });
    Object.assign(S.sumi, { x: ARENA.start - SUMI_GAP, y: GROUND, vy: 0 });
    next();
  }
  function startBossIntro() {
    save({ stage: "jefe", solved: 5 }); go("bossintro"); S.foe = foe("jefe", ARENA.bossX, 5);
    say([
      ["mugi", "Acá tendría que estar la salida…"],
      ["sumimori", "Esa tinta ahora es mía. ¿O te la sabés de memoria?"],
      ["sumi", "Es Sumimori. Tiene cinco sellos: uno por vocal, en cualquier orden. ¡Vos podés, Mugi!", null, "concentracion"]
    ], startBoss);
  }
  function startBoss() {
    save({ stage: "jefe", solved: 5 });
    if (!S.foe) S.foe = foe("jefe", ARENA.bossX, 5);
    S.solved = S.got = 5; S.fightId++; S.broken = []; S.blobs = []; S.waves = []; S.misses = 0; S.foe.hp = 5; S.foe.cd = 4;
    do { S.order = VOWELS.map((k) => [Math.random(), k]).sort((a, b) => a[0] - b[0]).map((q) => q[1]); } while (S.order.join("") === VOWELS.join(""));
    S.ask = S.order[0]; go("boss"); bossHint();
  }
  function bossHint() { hint(`Sello ${S.broken.length + 1} de 5: escribí el sonido «${KANA[S.ask].romaji}».`); }

  function lose() {
    cancelActions(); S.blobs = []; S.waves = []; closeWriting(); S.lostIn = S.scene; go("defeat"); beep(150, 0.4, "triangle", 0.05);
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
    if (activeId !== null || casting) return;
    e.preventDefault(); activeId = e.pointerId; padRect = pad.getBoundingClientRect();
    try { pad.setPointerCapture(e.pointerId); } catch (err) { /* sin captura */ }
    cur = [ptOf(e)]; strokes.push(cur); feedback("", ""); redrawPad();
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
  function clearPad() { if (casting) return; strokes = []; cur = null; activeId = null; feedback("", ""); redrawPad(); }
  function undo() { if (casting || activeId !== null) return; strokes.pop(); feedback("", ""); redrawPad(); }
  function openWriting() {
    S.writing = true; S.targetScale = SLOW; S.mugi.f = 1; S.mugi.vx = 0; releaseAll();
    strokes = []; cur = null; activeId = null; padRect = null;
    $("write-title").textContent = `Escribí el sonido «${KANA[S.ask].romaji}»`;
    $("w-help").classList.toggle("call", S.misses >= 2);
    $("write").hidden = false; feedback("", ""); sizePad();
  }
  function closeWriting() { $("write").hidden = true; S.writing = false; S.targetScale = 1; activeId = null; cur = null; }
  function cast() {
    if (!S.writing || casting || activeId !== null) return; // nunca mientras se captura un trazo
    const r = REC.judge(strokes, S.ask, KANA), p = PREC.evaluate(r);
    if (!p.accepted) {
      S.misses++; life.retry(); $("w-help").classList.toggle("call", S.misses >= 2);
      feedback((r.reason === "shape" ? `Precisión ${r.score} %. ` : "") + r.hints.join(" "), "bad"); return;
    }
    const best = Math.max(store.best[S.ask] || 0, r.score); save({ best: { ...store.best, [S.ask]: best } });
    feedback(`Precisión ${r.score} %. ` + (p.grade === "perfect" ? "¡Trazo brillante!" : r.hints[0] || (p.partial ? "¡Sale! Probá afinar la forma en el próximo." : "¡Bien!")), p.partial ? "partial" : "ok");
    const total = strokes.reduce((a, s) => a + len(s), 0), glyph = REC.normalize(strokes.filter((s) => len(s) > Math.max(3, total * 0.03))).strokes;
    casting = true; const id = S.fightId;
    setTimeout(() => { casting = false; if (!S.writing || S.fightId !== id) return; closeWriting(); S.misses = 0; startAttack(S.ask, glyph, r.score); }, 650);
  }
  const len = (s) => { let L = 0; for (let i = 1; i < s.length; i++) L += Math.hypot(s[i].x - s[i - 1].x, s[i].y - s[i - 1].y); return L; };
  $("w-cast").addEventListener("click", cast);
  $("w-clear").addEventListener("click", clearPad);
  $("w-undo").addEventListener("click", undo);
  $("w-cancel").addEventListener("click", () => { if (!casting) closeWriting(); });
  // La ayuda muestra la guía y vuelve a un lienzo vacío: se escribe siempre de memoria.
  $("w-help").addEventListener("click", () => { if (casting) return; $("write").hidden = true; openLesson(S.ask, () => { S.misses = 0; openWriting(); }); });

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
    const st = S.writing ? "focus" : jumpAnim.pose ? "air" : mu.walk ? "walk" : MA.happyT > 0 ? "happy" : "idle";
    MA.state = st;
    if (st === "focus") {
      mu.f = 1;
      if (life.retryPending) { life.retryPending = false; life.retrying = true; anim.set("expression_focus", { restart: true, loop: false }); }
      if (life.retrying) { anim.advance(ms * self.MugiLife.SETTINGS.retryRate); if (anim.done) life.retrying = false; }
      else { anim.set("expression_focus", { loop: true }); anim.advance(ms); }
    } else if (st === "air") { anim.set(jumpAnim.pose.clip, { loop: true }); anim.frame = jumpAnim.pose.frame; anim.t = 0; }
    else if (st === "happy") { mu.f = 1; anim.set("expression_happy", { loop: false }); anim.advance(ms * self.MugiLife.SETTINGS.happyRate); }
    else if (st === "walk") {
      if (mu.f < 0) { anim.set("walk_left", { loop: true }); anim.frame = frame12; anim.t = 0; }
      else if (mu.brakeT > 0) MA.view = { kind: "stop", f: Math.min(11, 9 + Math.floor(mu.brakeT / 0.08)) };
      else MA.view = { kind: "walk", f: frame12 };
    } else {
      const id = mu.f < 0 ? "idle_left" : "idle", fr = life.idle.sample(ms, id);
      if (mu.f < 0) { anim.set(id, { loop: true }); anim.frame = fr; } else MA.view = { kind: "idle", f: fr };
    }
    if (MA.view) anim.clip = null;
  }
  function brushTip() {
    const mu = S.mugi;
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
    if (f.type === "jefe") { // cada acierto rompe un solo sello; la ulti lo aturde más tiempo
      f.hp--; S.broken.push(exec.kana); f.cd = perfect ? 5.5 : 3; f.flower = 0.8;
      if (f.hp > 0) { S.ask = S.order[S.broken.length]; bossHint(); }
    } else { f.hp = Math.max(0, f.hp - exec.profile.damage); f.cd = Math.max(f.cd, 2.6); }
    if (f.hp <= 0) { f.dying = 0.001; f.charge = 0; S.blobs = []; S.waves = []; hint(""); if (MA.action) MA.queue.push({ name: "expression_happy", opts: {} }); else playAction("expression_happy"); }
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
  const safe = () => S.writing || busy() || !$("dialog").hidden || !$("lesson").hidden; // aprender y atacar nunca cuesta corazones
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
    if (!busy() && !S.writing) f.cd -= gdt;
    const warn = 0.9; f.charge = clamp(1 - f.cd / warn, 0, 1);
    if (f.cd <= 0) {
      f.n++; f.charge = 0; f.cd = f.type === "jefe" ? 3.4 : 3.8 + Math.random();
      const from = { x: f.x - f.h * 0.3, y: f.y - f.h * 0.6 };
      if (f.type === "jefe" && f.n % 2 === 0) { S.waves.push({ x: f.x - 90, t: 0 }); beep(120, 0.3, "sawtooth", 0.03); }
      else for (const dx of f.type === "jefe" ? [-70, 70] : [0]) { const T = 1.3, g = 520, tx = S.mugi.x + dx, ty = GROUND - 40; S.blobs.push({ x: from.x, y: from.y, vx: (tx - from.x) / T, vy: (ty - from.y) / T - 0.5 * g * T, g, t: 0 }); }
    }
  }
  function updateHazards(gdt) {
    const box = bodyAt(S.mugi);
    for (const b of S.blobs) {
      b.t += gdt; b.vy += b.g * gdt; b.x += b.vx * gdt; b.y += b.vy * gdt;
      if (b.x + 9 > box.l && b.x - 9 < box.r && b.y + 9 > box.t && b.y - 9 < box.b) { b.dead = true; hurtMugi(); splash(b.x, b.y); }
      else if (b.y >= GROUND - 4) { b.dead = true; splash(b.x, GROUND - 4); }
    }
    S.blobs = S.blobs.filter((b) => !b.dead);
    for (const w of S.waves) { w.t += gdt; w.x -= 250 * gdt; if (!w.hit && Math.abs(w.x - S.mugi.x) < 34 && box.b > GROUND - 30) { w.hit = true; hurtMugi(); } }
    S.waves = S.waves.filter((w) => w.x > -80);
  }
  const splash = (x, y) => { for (let i = 0; i < 9; i++) S.parts.push({ x, y, vx: (Math.random() - 0.5) * 200, vy: -Math.random() * 190, life: 0.55, max: 0.55, c: "#14264D", r: 3, g: 600 }); };
  function hurtMugi() {
    const mu = S.mugi; if (mu.inv > 0 || safe() || S.scene !== "fight" && S.scene !== "boss") return;
    mu.hearts--; mu.inv = 1.5; mu.flash = 1; S.shake = 5; beep(140, 0.2, "square", 0.05);
    if (mu.hearts <= 0) lose();
  }

  // ---------------- tinta final, álbum, puerta ----------------
  function dropFinalInk() {
    S.finalInk = { x: S.foe.x - 60, y: GROUND - 180, vy: -160 }; S.foe = null; go("collect"); S.mugi.hearts = 3;
    say([["sumi", "¡Los cinco sellos! Mirá: dejó la tinta de la foto.", null, "alegria"]], () => hint("Recogé la tinta final."));
  }
  const PHOTO = { x: 590, y: 250, s: 170 };
  function startRestore() {
    save({ stage: "foto", solved: 5 }); S.solved = S.got = 5; go("restore"); S.albumShow = 1; S.photoC = 0.12;
    say([["sumi", "Abrí el álbum y devolvele la tinta a la foto, Mugi."]], () => { S.painting = true; hint(coarse() ? "Frotá la foto con el dedo." : "Frotá la foto con el mouse, o mantené apretada la E."); });
  }
  function applyInk(amount, at) {
    S.photoC = Math.min(1, S.photoC + amount);
    if (Math.random() < 0.7) S.parts.push({ x: at.x, y: at.y, vx: (Math.random() - 0.5) * 60, vy: -20 - Math.random() * 50, life: 0.5, max: 0.5, c: Math.random() < 0.5 ? "#3B2F7A" : "#8ED9CB", r: 4, screen: true });
    if (S.photoC >= 1) {
      S.painting = false; rub = null; hint(""); beep(880, 0.3, "triangle", 0.05); playAction("expression_victory");
      say([["mugi", "¡La foto recuperó su color!"], ["sumi", "Mirá… ¡se está saliendo del álbum!", null, "sorpresa"]], () => { go("emerge"); S.emerge = { t: 0 }; });
    }
  }
  function updateEmerge(rdt) {
    const e = S.emerge; e.t += rdt;
    if (e.t > 2.6 && !e.done) {
      e.done = true; S.gate = "present"; S.albumShow = 0; S.shake = reduced() ? 0 : 7; beep(880, 0.4, "triangle", 0.05);
      for (let i = 0; i < 50; i++) spark(ARENA.gateX, GROUND - 90, i % 2 ? "#F2C46D" : "#8ED9CB", 330, 1);
    }
    if (e.done && e.t > 3.4) { S.emerge = null; go("emerged"); say([["sumi", "¡La salida volvió! Pasá tu tarjeta IC por el lector.", null, "alegria"]], startGate); }
  }
  function startGate() { save({ stage: "puerta", solved: 5 }); S.solved = S.got = 5; S.gate = "present"; S.photoC = 1; S.emerge = null; S.albumShow = 0; go("gate"); hint("Acercate al lector y pasá la tarjeta IC."); }
  const gateStop = () => ARENA.gateX - 150; // la salida cierra el paso hasta que se abre
  function nearReader() { return S.scene === "gate" && S.mugi.x > gateStop() - 70 && S.mugi.ground; }
  function useCard() { S.card = { t: 0 }; hint(""); releaseAll(); }
  function finish() { save({ stage: "", solved: 0, done: true }); go("end"); $("end-best").textContent = "Mejor precisión: " + VOWELS.map((k) => `${k} ${store.best[k] || 0} %`).join(" · "); }
  $("again").addEventListener("click", newGame);
  $("start").addEventListener("click", newGame);
  $("continue").addEventListener("click", resume);

  // ---------------- física ----------------
  function groundAt(x, prevY, l = 14, r = 14) { let g = GROUND; for (const s of world().solids) if (x > s.x - l && x < s.x + s.w + r && prevY <= GROUND - s.h + 2) g = Math.min(g, GROUND - s.h); return g; }
  function moveMugi(dt, control, minX, maxX) {
    const m = S.mugi; if (dt <= 0) return;
    let dir = control ? (input.right ? 1 : 0) - (input.left ? 1 : 0) : 0;
    if (S.autoWalk !== null) dir = S.autoWalk > m.x + 3 ? 1 : 0;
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
  // Sumi sigue con holgura y se frena parado. Solo hay dibujos hacia la derecha: para retroceder da pasos atrás.
  function moveSumi(dt, target) {
    const s = S.sumi, d = target - s.x; if (dt <= 0) return;
    if (!s.go && Math.abs(d) > 26) s.go = true; if (s.go && Math.abs(d) < 3) s.go = false;
    const v = s.go ? clamp(d * 3 + Math.sign(d) * 12, -SPEED, SPEED * 1.12) : 0, dx = clamp(v * dt, -Math.abs(d), Math.abs(d));
    s.x += dx; s.road += dx; s.walk = Math.abs(dx) > 1e-4 ? 1 : 0;
    const ahead = world().solids.some((q) => s.y > GROUND - q.h + 2 && s.x + Math.sign(dx) * 52 > q.x - 14 && s.x + Math.sign(dx) * 52 < q.x + q.w + 14);
    if (s.ground && s.walk && ahead) { s.vy = -720; s.ground = false; }
    const prevY = s.y; s.vy += 2200 * dt; s.y += s.vy * dt;
    const g = groundAt(s.x, Math.min(prevY, s.ground ? prevY : GROUND)); if (s.y >= g) { s.y = g; s.vy = 0; s.ground = true; } else s.ground = false;
  }

  // ---------------- bucle ----------------
  let last = 0;
  function frame(now) {
    const rdt = Math.min(0.05, (now - (last || now)) / 1000); last = now;
    if (!S.paused) { S.t += cinematic.active || S.impactStop ? 0 : rdt; tick(rdt); }
    draw(); requestAnimationFrame(frame);
  }
  function fadeTo(fn) { S.fadeTo = fn; }
  function tick(rdt) {
    if (S.fadeTo) { S.fade = Math.min(1, S.fade + rdt * 3); if (S.fade >= 1) { const f = S.fadeTo; S.fadeTo = null; f(); } }
    else S.fade = Math.max(0, S.fade - rdt * 2.5);
    if (cinematic.active) { cinematic.update(rdt); $("cine-skip").hidden = !cinematic.active; $("stage").classList.toggle("cinematic-playing", cinematic.active); return; }
    if (S.impactStop > 0) { S.impactStop = Math.max(0, S.impactStop - rdt); return; }
    S.timeScale = lerp(S.timeScale, S.targetScale, Math.min(1, rdt * 12));
    const gdt = $("lesson").hidden ? rdt * S.timeScale : 0; S.gt += gdt;
    if (toastTimer > 0) { toastTimer -= rdt; if (toastTimer <= 0) $("toast").hidden = true; }
    S.talkT = Math.max(0, S.talkT - rdt);
    const sc = S.scene, mu = S.mugi, free = $("dialog").hidden && $("lesson").hidden && !S.writing && !MA.action && !S.attack && !S.fadeTo;
    let minX = 60, maxX = world().w - 60, follow = mu.x - SUMI_GAP;
    if (sc === "train") { if (S.stopT) S.stopT = Math.min(1, S.stopT + rdt * 0.6); }
    else if (sc !== "title" && sc !== "end" && sc !== "defeat") {
      if (sc === "walk") {
        minX = S.solved ? jars[S.solved - 1].x - 200 : 240;
        const j = jars[S.solved];
        if (j) {
          maxX = j.x + 30; // no se puede dejar atrás un frasco
          const b = bodyAt(mu);
          if (Math.abs(j.x - mu.x) < 44 && j.y > b.t && j.y - 40 < b.b) takeJar(S.solved);
          else if (mu.x >= maxX - 1 && toastTimer <= 0) toast("Sumi: «¡Nos falta ese frasco! Probá saltar».", 2.5);
        } else if (mu.x > PATH.w - 130) fadeTo(() => startArena(startBossIntro));
      } else if (S.world === "path" && sc !== "arrival") {
        const i = Math.max(0, S.got - 1); minX = jars[i].x - 250; maxX = jars[i].x + FOE_AHEAD - 100;
        follow = Math.max(mu.x - SUMI_GAP, S.camX + 70);
        for (const s of world().solids) if (!s.painted && follow > s.x - 62 && follow < s.x + s.w + 62) follow = s.x - 62; // espera al lado de las valijas, no arriba
      } else if (S.world === "arena") {
        minX = S.foe ? 300 : 210; follow = Math.max(mu.x - SUMI_GAP, S.camX + 72); maxX = sc === "gate" && S.gateOpen > 0.9 ? ARENA.w + 80 : S.foe ? ARENA.bossX - 175 : gateStop();
      }
      moveMugi(gdt, free && !S.card && sc !== "bossintro" && sc !== "restore" && sc !== "emerge" && !S.painting, minX, maxX);
      moveSumi(gdt, follow);
      updateFoe(gdt, rdt); if (S.scene === sc) updateHazards(gdt);
      if (sc === "collect" && S.finalInk) {
        const q = S.finalInk; q.vy += 700 * gdt; q.y = Math.min(GROUND - 14, q.y + q.vy * gdt);
        if (free && q.y >= GROUND - 15 && Math.abs(q.x - mu.x) < 46) { S.finalInk = null; beep(900, 0.2, "sine", 0.05); MA.happyT = happyDuration(); startRestore(); }
      }
      if (S.painting && input.act) applyInk(rdt * 0.4, { x: PHOTO.x + (Math.random() - 0.5) * 120, y: PHOTO.y + (Math.random() - 0.5) * 120 });
      if (S.emerge) updateEmerge(rdt);
      if (S.card) {
        S.card.t += rdt;
        if (S.card.t > 0.6 && !S.card.beeped) { S.card.beeped = true; S.gateBeep = 1; beep(2000, 0.12, "sine", 0.08); S.texts.push({ x: ARENA.gateX - 80, y: GROUND - 230, text: "ピッ", life: 1 }); }
        if (S.card.beeped) S.gateOpen = Math.min(1, S.gateOpen + rdt * 2);
        if (S.gateOpen >= 1 && S.autoWalk === null) S.autoWalk = ARENA.w + 60;
        if (mu.x > ARENA.w - 30 && S.scene === "gate" && !S.fadeTo) fadeTo(finish);
      }
      S.gateBeep = Math.max(0, S.gateBeep - rdt);
    }
    updateProjectiles(rdt); spellFX.update(rdt); impacts.update(rdt);
    jumpAnim.update(gdt, mu); updateMugiAnim(S.writing ? rdt : $("lesson").hidden ? rdt : 0); attackMotion.update(rdt);
    life.update(rdt, { tip: brushTip(), floor: mu.y, idle: MA.state === "idle", ground: mu.ground, walk: MA.state === "walk", writing: S.writing, vx: mu.vx });
    S.flash = Math.max(0, S.flash - rdt); S.shake = Math.max(0, S.shake - rdt * 22);
    const inFight = S.world === "path" && ["intro", "fight"].includes(S.scene);
    const cam = S.world === "arena" ? clamp(mu.x - 420, 0, ARENA.w - W) : inFight ? clamp(jars[S.got - 1].x - 300, 0, PATH.w - W) : clamp(mu.x - 360, 0, PATH.w - W);
    S.camX = lerp(S.camX, S.world === "arena" && S.foe ? ARENA.w - W - 70 : cam, Math.min(1, rdt * 4));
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
    if (S.scene === "train") { ART.scenes.train(ctx, S.t, W, H, S.stopT); drawFade(); ctx.restore(); return; }
    const kd = cv.width / W, snap = (v) => Math.round(v * kd) / kd, cam = snap(S.camX), mu = S.mugi, t = S.t;
    if (S.shake) ctx.translate(snap((Math.random() - 0.5) * S.shake), snap((Math.random() - 0.5) * S.shake));
    if (S.world === "path") ESC.drawPath(ctx, cam, W); else ESC.drawArena(ctx, cam, S.gate === "present");
    ctx.save(); ctx.translate(-cam, 0);
    for (const p of world().puddles) drawPuddle(p, t);
    for (const s of world().solids) if (!s.painted) ESC.pixelate(ctx, s.x - 6, GROUND - s.h - 14, s.w + 12, s.h + 18, (g) => { g.translate(6 - s.x, 14 - GROUND + s.h); drawBags(g, s); });
    if (S.world === "path") jars.forEach((j, i) => { if (i >= S.got && i >= S.solved) { ACT.shadow(ctx, j.x, i === 0 ? GROUND - 38 : GROUND, 16); ESC.drawJar(ctx, j.x, j.y, t + i, VOWELS[i]); } });
    else drawGate(t);
    if (S.finalInk) { ACT.shadow(ctx, S.finalInk.x, GROUND, 18); ESC.drawJar(ctx, S.finalInk.x, S.finalInk.y, t, ""); }
    // enemigo, detrás de los personajes
    const f = S.foe;
    if (f && f.dying < 1) drawFoe(f);
    // personajes
    const sm = S.sumi, talk = S.speaker === "sumi" && S.talkT > 0;
    ACT.shadow(ctx, sm.x, groundAt(sm.x, sm.y), 66);
    ACT.drawSumi(ctx, sm.x, sm.y, { frame: sm.walk || !sm.ground ? ((Math.floor(sm.road / ACT.STRIDE) % 12) + 12) % 12 : 11, mood: S.writing ? "concentracion" : sm.mood, talk, clock: t });
    drawMugi(mu, t);
    if (S.card && !(S.card.t > 1.4)) { const k = ease(Math.min(1, S.card.t / 0.6)); ESC.pixelate(ctx, lerp(mu.x + 34, ARENA.gateX - 82, k) - 36, lerp(mu.y - 90, GROUND - 158, k) - 30, 72, 60, (g) => { g.translate(36, 30); ART.icCard(g, 0, 0, -0.3 + k * 0.3); }); }
    for (const b of S.blobs) ESC.pixelate(ctx, b.x - 20, b.y - 20, 40, 40, (g) => ART.inkBlob(g, 20, 20, 12, b.t));
    for (const w of S.waves) VOC.wave(ctx, w.x, GROUND + 2, 40, 44, w.t, "#7C6BE0");
    for (const p of S.projectiles) VOC.drawProjectile(ctx, p, paintGlyph);
    if (S.attack && S.attack.handoff) paintInk(S.attack.ink, S.attack.anchor.x, S.attack.anchor.y, 120);
    impacts.draw(ctx); spellFX.draw(ctx);
    for (const p of S.parts) if (!p.screen) dot(p);
    ctx.globalAlpha = 1;
    for (const q of S.texts) { ctx.globalAlpha = Math.min(1, q.life * 2); ctx.fillStyle = "#F4F1E9"; ctx.strokeStyle = "#161F2B"; ctx.lineWidth = 5; ctx.lineJoin = "round"; ctx.font = "800 28px 'M PLUS Rounded 1c', sans-serif"; ctx.textAlign = "center"; const x = clamp(q.x, cam + 140, cam + W - 140); ctx.strokeText(q.text, x, q.y); ctx.fillText(q.text, x, q.y); }
    ctx.globalAlpha = 1; ctx.restore();
    if (S.timeScale < 0.9) {
      ctx.fillStyle = `rgba(22,31,43,${0.35 * Math.min(1, (1 - S.timeScale) / (1 - SLOW))})`; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = "#8ED9CB"; ctx.font = "700 18px 'M PLUS Rounded 1c', sans-serif"; ctx.textAlign = "left"; ctx.fillText(`Tiempo ×${S.timeScale.toFixed(2)}`, 18, 78);
    }
    if (S.flash > 0) { ctx.fillStyle = `rgba(244,241,233,${S.flash * 6})`; ctx.fillRect(0, 0, W, H); }
    if (S.albumShow || S.emerge) drawAlbum();
    for (const p of S.parts) if (p.screen) dot(p);
    ctx.globalAlpha = 1;
    if (["fight", "boss", "collect"].includes(S.scene)) for (let i = 0; i < 3; i++) heart(30 + i * 34, 34, i < mu.hearts);
    cinematic.draw(ctx, W, H); drawFade(); ctx.restore();
  }
  const dot = (p) => { ctx.globalAlpha = Math.max(0, p.life / p.max); ctx.fillStyle = p.c; const r = Math.round(p.r * 1.7); ctx.fillRect(Math.round(p.x - r / 2), Math.round(p.y - r / 2), r, r); };
  function drawFade() { if (S.fade > 0) { ctx.fillStyle = `rgba(11,18,28,${S.fade})`; ctx.fillRect(0, 0, W, H); } }
  function drawMugi(mu, t) {
    ACT.shadow(ctx, mu.x, groundAt(mu.x, mu.y), 72);
    if (mu.inv > 0 && Math.floor(t * 12) % 2 === 0 && !S.writing) return;
    const ox = attackMotion.offset.x, oy = attackMotion.offset.y;
    if (MA.view) ACT.drawMugi(ctx, MA.view, mu.x, mu.y, t);
    else if (anim.clip) { drawAura(mu); SPR.draw(ctx, anim.clip, anim.frame, mu.x + ox, mu.y + oy, mu.f); }
    else ACT.drawMugi(ctx, { kind: "idle", f: life.idle.frameFor("idle") }, mu.x, mu.y, t);
    life.brush.draw(ctx);
  }
  function drawAura(mu) {
    const a = attackMotion.exec; if (!a || a.profile.grade !== "perfect" || a.shots) return;
    const k = Math.min(1, attackMotion.age / 0.85), x = mu.x + attackMotion.offset.x, y = mu.y - 78;
    ctx.save(); ctx.globalAlpha = 0.3 * k; ctx.strokeStyle = "#8ED9CB"; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(x, y, 30 + 40 * k, 16 + 40 * k, -0.25, 0, 7); ctx.stroke();
    for (let i = 0; i < 6; i++) { const q = i * Math.PI / 3 + attackMotion.age * 2, r = 45 + 18 * k; ctx.fillStyle = i % 2 ? "#F2C46D" : "#8ED9CB"; ctx.fillRect(Math.round(x + Math.cos(q) * r), Math.round(y + Math.sin(q) * r), 3, 3); } ctx.restore();
  }
  function drawFoe(f) {
    const boss = f.type === "jefe", name = boss ? "jefe_asagao" : "gota", lift = boss || f.rise < 1 ? 0 : Math.round(6 + 6 * Math.sin(f.t * 3.2));
    const jitter = f.charge > 0 && !reduced() ? Math.round(Math.sin(f.t * 60) * 2 * f.charge) : 0, c = foeCenter();
    ACT.shadow(ctx, f.x, GROUND, boss ? 120 : 45 - lift / 2);
    if (f.charge > 0) { const r = f.h * 0.75, g = ctx.createRadialGradient(f.x, c.y, 4, f.x, c.y, r); g.addColorStop(0, `rgba(124,107,224,${0.55 * f.charge})`); g.addColorStop(1, "rgba(124,107,224,0)"); ctx.fillStyle = g; ctx.fillRect(f.x - r, c.y - r, r * 2, r * 2); }
    ESC.drawFoe(ctx, name, f.x + jitter, GROUND - lift, f.h, { fade: f.dying, rise: f.rise, hurt: f.hurt });
    if (boss && f.rise >= 1 && !f.dying) { // la flor del pecho late; brilla cuando se rompe un sello
      const fx = f.x - f.h * 0.085, fy = GROUND - f.h * 0.325, k = 0.16 + 0.1 * Math.sin(f.t * 3) + (f.flower || 0) * 0.7, g = ctx.createRadialGradient(fx, fy, 2, fx, fy, 46); g.addColorStop(0, `rgba(160,190,255,${k})`); g.addColorStop(1, "rgba(120,107,255,0)"); ctx.fillStyle = g; ctx.fillRect(fx - 46, fy - 46, 92, 92);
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
  function drawBags(g, s) {
    const top = GROUND - s.h, low = Math.round(s.h * 0.42);
    g.fillStyle = "#1B1A2E"; ART.rr(g, s.x - 3, top + low - 3, s.w + 6, s.h - low + 5, 9); g.fill(); ART.rr(g, s.x + 4, top - 3, s.w - 8, low + 6, 9); g.fill();
    g.fillStyle = "#B9A6E6"; ART.rr(g, s.x, top + low, s.w, s.h - low, 8); g.fill(); g.fillStyle = "#8F7BC4"; g.fillRect(s.x + 12, top + low, 5, s.h - low); g.fillRect(s.x + s.w - 17, top + low, 5, s.h - low);
    g.fillStyle = "#E8734A"; ART.rr(g, s.x + 7, top, s.w - 14, low + 2, 8); g.fill();
    g.strokeStyle = "#223143"; g.lineWidth = 4; g.beginPath(); g.moveTo(s.x + 22, top); g.lineTo(s.x + 22, top - 9); g.lineTo(s.x + s.w - 22, top - 9); g.lineTo(s.x + s.w - 22, top); g.stroke();
  }
  function drawGate(t) {
    const k = ARENA.gateScale, bx = ARENA.gateX - 160, by = GROUND - 230, put = (fn) => ESC.pixelate(ctx, bx, by, 320, 246, (g) => { g.translate(160, 230); g.scale(k, k); fn(g); });
    const e = S.emerge;
    if (S.gate === "missing") { put((g) => ART.emptySpace(g, 0, 0, t, 1)); if (e && e.t > 2) { ctx.globalAlpha = Math.min(1, (e.t - 2) / 0.6); put((g) => ART.gate(g, 0, 0, { c: 1, open: 0 })); ctx.globalAlpha = 1; } }
    else put((g) => ART.gate(g, 0, 0, { c: 1, open: S.gateOpen, beep: S.gateBeep }));
  }
  function drawAlbum() {
    const e = S.emerge;
    if (!e || e.t < 2.6) { ctx.fillStyle = `rgba(22,31,43,${e ? 0.45 * (1 - e.t / 2.6) : 0.45})`; ctx.fillRect(0, 0, W, H); }
    if (!e || e.t < 0.2) {
      ART.album(ctx, 480, 250, 440, 270, { t: S.t, glow: S.painting ? 1 : 0.5 });
      ART.photo(ctx, PHOTO.x, PHOTO.y, PHOTO.s, PHOTO.s, { c: S.photoC, t: S.t, rot: 0.04 });
      if (S.painting) { ctx.fillStyle = "#161F2B"; ctx.fillRect(PHOTO.x - 82, 352, 164, 12); ctx.fillStyle = "#8ED9CB"; ctx.fillRect(PHOTO.x - 80, 354, 160 * S.photoC, 8); }
      return;
    }
    const k = Math.min(1, e.t / 2.4), q = ease(k), px = lerp(PHOTO.x, ARENA.gateX - S.camX, q), py = lerp(PHOTO.y, GROUND - 110, q) - Math.sin(k * Math.PI) * 120, size = lerp(PHOTO.s, 270, q);
    ctx.globalAlpha = 1 - Math.min(1, e.t / 0.6); ART.album(ctx, 480, 250, 440, 270, { t: S.t, glow: 1 });
    ctx.globalAlpha = e.t > 2 ? Math.max(0, 1 - (e.t - 2) / 0.6) : 1; ART.photo(ctx, px, py, size, size, { c: 1, t: S.t, rot: 0.04 + Math.sin(k * 6) * 0.15 * (1 - k) }); ctx.globalAlpha = 1;
  }
  function heart(x, y, full) { ctx.save(); ctx.translate(x, y); ctx.beginPath(); ctx.moveTo(0, 8); ctx.bezierCurveTo(-16, -4, -9, -16, 0, -7); ctx.bezierCurveTo(9, -16, 16, -4, 0, 8); ctx.fillStyle = full ? "#E8734A" : "#3A4C63"; ctx.fill(); ctx.restore(); }

  // Placa de práctica, o sellos del jefe (no muestra la letra pedida: se escribe de memoria).
  const cells = VOWELS.map(() => { const c = document.createElement("span"); c.className = "cell"; $("placa-cells").appendChild(c); return c; });
  let hudKey = "", actKey = "";
  function syncHud() {
    const boss = S.scene === "boss" || S.scene === "bossintro", show = !["title", "train", "arrival", "end", "defeat"].includes(S.scene);
    const key = [show, boss, S.got, S.solved, S.broken.join(""), S.ask, S.scene === "fight"].join("|");
    if (key !== hudKey) {
      hudKey = key; $("placa").hidden = !show; $("placa-title").textContent = boss ? "Sellos" : "Práctica";
      cells.forEach((c, i) => {
        if (boss) { const open = i < S.broken.length; c.textContent = open ? S.broken[i] : "?"; c.className = "cell " + (open ? "done" : "seal") + (i === S.broken.length ? " now" : ""); }
        else { c.textContent = i < S.got || i < S.solved ? VOWELS[i] : ""; c.className = "cell " + (i < S.solved ? "done" : i < S.got ? "got" : ""); }
      });
    }
    const act = canWrite() ? "Escribir" : S.painting ? "Aplicar tinta" : nearReader() && !S.card && $("dialog").hidden ? "Pasar IC" : "";
    if (act !== actKey) { actKey = act; $("btn-act").hidden = !act; $("btn-act").textContent = act; if (!act) input.act = false; }
  }
  $("cine-skip").addEventListener("click", () => cinematic.skip());

  // ---------------- carga ----------------
  ART.mugiHook = (c, x, y) => { ACT.shadow(c, x, y); ACT.drawMugi(c, { kind: "idle", f: life.idle.sample(16, "idle") }, x, y, 0); return true; };
  ART.sumiHook = (c, x, y) => { ACT.shadow(c, x, y, 66); ACT.drawSumi(c, x, y, { frame: 11, talk: S.speaker === "sumi" && S.talkT > 0, clock: S.t }); return true; };
  // Unos cuadros de la ulti detrás de la portada, para que la primera no se trabe.
  function warmUp() {
    const w = new self.MugiCinematic.Controller(); w.assets = cinematic.assets; w.ready = true;
    if (w.start({}, templateGlyph("あ"), null, { exitTarget: { x: 300, y: 340 } })) for (const t of [0.1, 0.4, 0.7, 1, 1.52, 2.1, 2.5]) { w.t = t; w.draw(ctx, W, H); }
  }
  function boot() {
    SPR.state.scale = U; S = freshState(); resize(); warmUp(); go("title");
    $("continue").hidden = !store.stage; $("start").textContent = store.stage ? "Empezar de nuevo" : store.done ? "Volver a jugar" : "Empezar"; $("start").classList.toggle("primary", !store.stage);
    $("loading").hidden = true; requestAnimationFrame(frame);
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
