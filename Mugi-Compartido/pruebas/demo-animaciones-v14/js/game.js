/*
 * Mugi Aprende Japonés · demo de una estación.
 * Lógica del juego. El arte está en art/art.js, los trazos en js/kana-data.js
 * y el reconocedor en js/recognizer.js.
 */
{
  const ART = self.MUGI_ART, KANA = self.MUGI_KANA, REC = self.MugiRecognizer, SPR = self.MugiSprites;
  const A = KANA["あ"];
  const W = 960, H = 540, GROUND = 440, WORLD_W = 2500;
  const SLOW = 0.15; // velocidad del mundo durante la escritura
  const $ = (id) => document.getElementById(id);
  const cv = $("game"), ctx = cv.getContext("2d");
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const ease = (t) => t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2;

  // Fondo y distribución de la estación (js/fondos.js). Cambian juntos.
  const FON = self.MugiFondos;
  let LAY = FON.FONDOS.anterior;

  // ---------------- estado ----------------
  let S;
  function freshState() {
    return {
      scene: "title", t: 0, gt: 0, timeScale: 1, targetScale: 1, camX: 0, shake: 0, prologue: 0, panelT: 0,
      mugi: { x: 415, y: GROUND, vx: 0, vy: 0, f: 1, ground: true, hearts: 3, inv: 0, flash: 0, walk: 0 },
      sumi: { x: 360, y: GROUND, f: 1, walk: 0 },
      monster: null, blobs: [], parts: [], drops: [], texts: [], ink: 0, inkNeed: 6,
      photoC: 0.12, gate: "missing", gateOpen: 0, gateBeep: 0, card: null, emerge: null, albumShow: 0, restoreT: 0,
      attack: null, projectiles: [], flash: 0, impactStop: 0, combatId: 0, execSeq: 0, standardSeq: 0,
      writing: false, hits: 0, simulatedHits: 0, autoWalk: null, cutsceneT: 0, trainDoor: 1, rise: 0
    };
  }

  // ---------------- tamaño del lienzo ----------------
  function resize() {
    const r = cv.getBoundingClientRect(), dpr = Math.min(window.devicePixelRatio || 1, 2);
    // escala uniforme: el alto sale del ancho para que los sprites no se estiren
    const w = Math.max(16, Math.round(r.width * dpr)), h = Math.round(w * H / W);
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    const k = cv.width / W;
    ctx.setTransform(k, 0, 0, k, 0, 0);
    ctx.imageSmoothingEnabled = false;
  }
  const ro = new ResizeObserver(() => { resize(); sizePad(); });
  ro.observe(cv);
  addEventListener("resize", () => sizePad());

  // ---------------- sonido mínimo ----------------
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
  const input = { left: false, right: false, jump: false, jumpQ: 0 };
  const KEYMAP = { ArrowLeft: "left", KeyA: "left", ArrowRight: "right", KeyD: "right", ArrowUp: "jump", KeyW: "jump", Space: "jump" };
  addEventListener("keydown", (e) => {
    if (cinematic.active) { e.preventDefault(); if (e.code === "Escape") cinematic.skip(); return; }
    if (!$("write").hidden) { if (e.code === "Escape") closeWriting(); if (e.code === "Enter") cast(); return; }
    if (!$("lesson").hidden) { if (e.code === "Enter") startCombat(); return; }
    if (!$("dialog").hidden && (e.code === "Enter" || e.code === "Space")) { e.preventDefault(); advance(); return; }
    const k = KEYMAP[e.code];
    if (k) { e.preventDefault(); if (k === "jump" && !input.jump) input.jumpQ = 0.15; input[k] = true; }
    if (e.code === "KeyE" || e.code === "Enter") action();
  });
  addEventListener("keyup", (e) => { const k = KEYMAP[e.code]; if (k) input[k] = false; });
  for (const b of document.querySelectorAll(".ctl")) {
    const k = b.dataset.key;
    const down = (e) => {
      e.preventDefault(); b.classList.add("on");
      if (k === "write" || k === "card") { action(); return; }
      if (k === "jump" && !input.jump) input.jumpQ = 0.15;
      input[k] = true;
    };
    const up = () => { b.classList.remove("on"); if (k in input) input[k] = false; };
    b.addEventListener("pointerdown", down);
    b.addEventListener("pointerup", up); b.addEventListener("pointercancel", up); b.addEventListener("pointerleave", up);
    b.addEventListener("contextmenu", (e) => e.preventDefault());
  }
  cv.addEventListener("pointerdown", () => { if (!$("dialog").hidden) advance(); });

  function action() {
    if (!S) return; // todavía cargando
    if (S.scene === "combat" && !S.writing && !busy() && S.monster && S.monster.hp > 0 && !S.monster.dying) openWriting();
    else if (S.scene === "gate" && nearReader() && !S.card) useCard();
  }

  // ---------------- diálogo ----------------
  let queue = [], onDone = null;
  const NAMES = { mugi: "Mugi", sumi: "Sumi", borron: "Borrón", narrador: "" };
  function say(lines, done) { queue = lines.slice(); onDone = done || null; showLine(); }
  function showLine() {
    const l = queue.shift();
    if (!l) { $("dialog").hidden = true; const d = onDone; onDone = null; if (d) d(); return; }
    $("dialog").hidden = false;
    $("who").textContent = NAMES[l[0]] || ""; $("who").className = l[0];
    $("line").textContent = l[1];
    if (l[2]) l[2]();
  }
  function advance() { if (!$("dialog").hidden) showLine(); }
  $("dialog").addEventListener("click", (e) => { e.stopPropagation(); advance(); });

  function hint(text) { const h = $("hint"); h.hidden = !text; h.textContent = text || ""; }
  let toastTimer = 0;
  function toast(text, secs) { const t = $("toast"); t.textContent = text; t.hidden = false; toastTimer = secs || 3; }

  // ---------------- escenas ----------------
  const PROLOGUE = [
    { art: "arrival", lines: [["narrador", "Tokio, al anochecer."], ["mugi", "¡Sumi, llegamos! Todo brilla."], ["sumi", "Antes del tren, entremos a esa tiendita de cosas viejas."]] },
    { art: "album", lines: [["narrador", "En un estante encuentran un álbum que brilla."], ["mugi", "Mirá: fotos de lugares y objetos de Japón."], ["sumi", "Dicen que este álbum guarda la tinta de cada lugar."], ["mugi", "Esta foto de una salida de estación se ve rara… muy pálida."]] },
    { art: "train", lines: [["narrador", "Más tarde, en el tren."], ["narrador", "«Próxima estación: Asagao.»"], ["narrador", "El tren se detiene.", () => { S.stopT = 0.001; }], ["sumi", "¡Es la nuestra! Bajemos."]] }
  ];

  function go(scene) {
    S.scene = scene; S.cutsceneT = 0;
    $("title").hidden = scene !== "title";
    $("end").hidden = scene !== "end";
    $("btn-write").hidden = scene !== "combat";
    $("btn-card").hidden = true;
    hint("");
    saveCheckpoint();
  }

  function startPrologue() {
    cancelActions();
    const nextCombat = (S ? S.combatId : 0) + 1;
    S = freshState(); S.combatId = nextCombat; go("prologue"); S.prologue = 0; playPanel();
  }
  function playPanel() {
    const p = PROLOGUE[S.prologue];
    if (!p) { startExplore(); return; }
    S.panelT = 0;
    say(p.lines, () => { S.prologue++; playPanel(); });
  }
  function startExplore() {
    go("explore");
    S.mugi.x = 430; S.sumi.x = 345; S.trainDoor = 1;
    hint("Mové a Mugi con ◀ ▶ y saltá los obstáculos.");
  }
  function discover() {
    go("discover"); hint("");
    say([
      ["mugi", "¿Eh? ¿Dónde está la salida?", () => { S.mugi.f = 1; playAction("expression_surprised"); }],
      ["sumi", "Acá tendría que estar la puerta con el lector de IC Card."],
      ["mugi", "Solo hay un hueco raro… como si el aire temblara."],
      ["sumi", "Mirá el álbum. La foto de esta puerta está descolorida.", () => { S.albumShow = 1; }],
      ["sumi", "No la robaron. Su foto perdió tinta, y por eso la puerta real desapareció."],
      ["mugi", "¡Entonces hay que devolverle la tinta!", () => { S.albumShow = 0; }],
      ["narrador", "La tinta del hueco empieza a juntarse…", () => { S.rise = 0.001; spawnMonster(); }],
      ["borron", "¡Grrr! Esta tinta es mía."],
      ["sumi", "¡Un monstruo de tinta! Mugi, antes de pelear te enseño a escribir あ."]
    ], openLesson);
  }
  function spawnMonster() { S.monster = { x: LAY.monsterX, y: 290, baseX: LAY.monsterX, hp: 100, max: 100, cd: 3, charge: 0, hurt: 0, dying: 0, t: 0 }; }

  // ---- lección de Sumi (con guía; es antes del combate) ----
  const svg = $("lesson-svg");
  let lessonTimers = [];
  function openLesson() {
    go("lesson"); $("lesson").hidden = false; playLesson();
  }
  function playLesson() {
    lessonTimers.forEach(clearTimeout); lessonTimers = [];
    const NS = "http://www.w3.org/2000/svg";
    svg.textContent = "";
    A.strokes.forEach((d, i) => {
      const ghost = document.createElementNS(NS, "path");
      ghost.setAttribute("d", d); ghost.setAttribute("fill", "none"); ghost.setAttribute("stroke", "#D9D2C3");
      ghost.setAttribute("stroke-width", "5"); ghost.setAttribute("stroke-linecap", "round"); svg.appendChild(ghost);
    });
    const tip = $("lesson-tip"); tip.textContent = "Mirá el orden de los trazos.";
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    A.strokes.forEach((d, i) => {
      const p = document.createElementNS(NS, "path");
      p.setAttribute("d", d); p.setAttribute("fill", "none"); p.setAttribute("stroke", "#161F2B");
      p.setAttribute("stroke-width", "5.5"); p.setAttribute("stroke-linecap", "round"); p.setAttribute("stroke-linejoin", "round");
      svg.appendChild(p);
      const L = p.getTotalLength ? p.getTotalLength() : 200;
      p.style.strokeDasharray = L; p.style.strokeDashoffset = L;
      const start = document.createElementNS(NS, "circle");
      const pts = REC.parsePath(d, 2);
      start.setAttribute("cx", pts[0].x); start.setAttribute("cy", pts[0].y); start.setAttribute("r", "3.2");
      start.setAttribute("fill", "#E8734A"); start.style.opacity = 0; svg.appendChild(start);
      const num = document.createElementNS(NS, "text");
      num.setAttribute("x", pts[0].x - 9); num.setAttribute("y", pts[0].y - 3); num.setAttribute("font-size", "8");
      num.setAttribute("fill", "#E8734A"); num.setAttribute("font-weight", "800"); num.textContent = i + 1; num.style.opacity = 0; svg.appendChild(num);
      lessonTimers.push(setTimeout(() => {
        start.style.opacity = 1; num.style.opacity = 1; tip.textContent = A.tips[i];
        p.style.transition = reduce ? "none" : "stroke-dashoffset 1.3s ease-in-out";
        p.getBoundingClientRect(); p.style.strokeDashoffset = 0;
      }, 400 + i * 1900));
    });
    lessonTimers.push(setTimeout(() => { tip.textContent = "Así se escribe あ, el sonido «a». En el combate el lienzo va a estar vacío: escribila de memoria."; }, 400 + 3 * 1900));
  }
  $("lesson-again").addEventListener("click", playLesson);
  $("lesson-go").addEventListener("click", startCombat);

  function startCombat() {
    lessonTimers.forEach(clearTimeout);
    $("lesson").hidden = true;
    if (!S.monster) spawnMonster();
    S.rise = 1; S.combatId++; S.projectiles = []; S.attack = null; cancelActions();
    go("combat");
    S.mugi.x = Math.min(S.mugi.x, 1450 + LAY.shift);
    hint(`Esquivá la tinta. Tocá «Escribir»${matchMedia("(pointer: coarse)").matches ? "" : " (tecla E)"} para atacar con el pincel.`);
  }

  const TEMPLATE_GLYPH = REC.normalize(A.strokes.map((d) => REC.parsePath(d))).strokes;
  // ---------------- modo escritura ----------------
  const pad = $("pad"), pctx = pad.getContext("2d");
  let strokes = [], cur = null, activeId = null, padRect = null;
  function sizePad() {
    if ($("write").hidden) return;
    const r = pad.getBoundingClientRect(), dpr = Math.min(window.devicePixelRatio || 1, 2);
    pad.width = Math.max(1, Math.round(r.width * dpr)); pad.height = Math.max(1, Math.round(r.height * dpr));
    redrawPad();
  }
  function redrawPad() {
    const r = pad.getBoundingClientRect(), sx = pad.width / (r.width || 1);
    pctx.setTransform(sx, 0, 0, sx, 0, 0);
    pctx.clearRect(0, 0, r.width, r.height);
    pctx.strokeStyle = "#161F2B"; pctx.lineCap = "round"; pctx.lineJoin = "round"; pctx.lineWidth = Math.max(6, r.width * 0.04);
    for (const s of strokes) {
      pctx.beginPath();
      if (s.length === 1) { pctx.arc(s[0].x, s[0].y, pctx.lineWidth / 2, 0, 7); pctx.fillStyle = "#161F2B"; pctx.fill(); continue; }
      pctx.moveTo(s[0].x, s[0].y);
      for (let i = 1; i < s.length - 1; i++) { const mx = (s[i].x + s[i + 1].x) / 2, my = (s[i].y + s[i + 1].y) / 2; pctx.quadraticCurveTo(s[i].x, s[i].y, mx, my); }
      pctx.lineTo(s[s.length - 1].x, s[s.length - 1].y); pctx.stroke();
    }
  }
  const ptOf = (e) => ({ x: e.clientX - padRect.left, y: e.clientY - padRect.top });
  pad.addEventListener("pointerdown", (e) => {
    if (activeId !== null) return;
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
  const endStroke = (e) => { if (e.pointerId !== activeId) return; activeId = null; cur = null; };
  pad.addEventListener("pointerup", endStroke); pad.addEventListener("pointercancel", endStroke);

  // Exigencia del reconocimiento: suave por defecto; se recuerda en este navegador.
  const levelBtns = [...document.querySelectorAll("[data-level]")];
  function setLevel(name) {
    const lv = REC.setLevel(name);
    for (const b of levelBtns) b.setAttribute("aria-checked", String(b.dataset.level === lv));
    try { localStorage.setItem("mugi-exigencia", lv); } catch (e) { /* sin almacenamiento */ }
  }
  let savedLevel = "suave";
  try { savedLevel = localStorage.getItem("mugi-exigencia") || "suave"; } catch (e) { /* sin almacenamiento */ }
  setLevel(savedLevel);
  for (const b of levelBtns) b.addEventListener("click", () => { setLevel(b.dataset.level); feedback("Exigencia: " + b.textContent + ".", ""); });

  function feedback(text, cls) { const f = $("feedback"); f.textContent = text; f.className = cls || ""; }
  function openWriting() {
    S.writing = true; S.targetScale = SLOW; S.mugi.f = 1; S.mugi.walk = 0;
    input.left = input.right = false;
    strokes = []; cur = null; activeId = null;
    $("w-dump").hidden = true;
    $("write").hidden = false; feedback("", ""); sizePad();
  }
  function closeWriting() {
    $("write").hidden = true; S.writing = false; S.targetScale = 1;
  }
  let casting = false;
  function cast() {
    if (!S.writing || casting || activeId !== null) return; // nunca mientras se captura un trazo
    const r = REC.recognize(strokes, "あ", A);
    lastResult = r;
    const precision = self.MugiPrecision.evaluate(r);
    if (!precision.accepted) { life.retry(); feedback(r.hints.join(" ") + (r.reason === "shape" ? ` Puntaje ${r.score} de 100; afiná la forma y los cruces.` : ""), "bad"); return; }
    feedback(precision.partial ? `Precisión ${r.score}%. ¡Lanzá tu pincelada! Podemos afinar el siguiente trazo.` : `¡Correcto! Puntaje ${r.score}. ${r.hints.join(" ")}`, precision.partial ? "partial" : "ok");
    const glyph = REC.normalize(strokes).strokes;
    casting = true;
    const cid = S.combatId;
    setTimeout(() => { casting = false; if (!S.writing || S.combatId !== cid) return; closeWriting(); startAttack(precision.attack, glyph, r.score, false, precision.partial ? null : r.hints[0]); }, 650);
  }
  // Depuración: copia los trazos dibujados para calibrar con escritura real.
  let lastResult = null;
  $("w-copy").addEventListener("click", () => {
    if (!strokes.length) { feedback("Dibujá una あ primero y después copiá los trazos.", "bad"); return; }
    const r = REC.recognize(strokes, "あ", A); lastResult = r;
    const box = pad.getBoundingClientRect();
    const data = {
      mugi: "trazos-a", v: 3, exigencia: REC.getLevel(), aceptada: self.MugiPrecision.evaluate(r).accepted, aciertoCompleto: r.ok, puntaje: r.score, detalle: r.detail || r.reason,
      lienzo: [Math.round(box.width), Math.round(box.height)],
      trazos: strokes.map((st) => st.filter((_, i) => i % 2 === 0 || i === st.length - 1).map((q) => [Math.round(q.x), Math.round(q.y)]))
    };
    const text = JSON.stringify(data);
    const dump = $("w-dump"); dump.value = text; dump.hidden = false;
    const fallback = () => { dump.focus(); dump.select(); feedback("Seleccioné el texto: copialo y pegámelo en el chat.", "ok"); };
    try {
      navigator.clipboard.writeText(text).then(() => feedback("Trazos copiados. Pegámelos en el chat.", "ok"), fallback);
    } catch (e) { fallback(); }
  });
  $("w-cast").addEventListener("click", cast);
  $("w-clear").addEventListener("click", () => { strokes = []; feedback("", ""); redrawPad(); });
  $("w-undo").addEventListener("click", () => { strokes.pop(); feedback("", ""); redrawPad(); });
  $("w-cancel").addEventListener("click", closeWriting);
  $("w-sim").addEventListener("click", () => {
    const glyph = REC.normalize(A.strokes.map((d) => REC.parsePath(d))).strokes;
    if (!S.writing || casting) return;
    closeWriting(); S.simulatedHits++;
    toast("Acierto simulado (depuración). No se validó ninguna escritura.", 3.5);
    startAttack("attack_brush", glyph, 0, true);
  });

  // ---------------- animación de Mugi ----------------
  // Estados automáticos: idle (pose neutral), walk, air, focus (escribiendo), happy (breve).
  // Acciones de una sola vez: ataques, sorpresa y victoria; al terminar vuelven al estado automático.
  const anim = new SPR.Player();
  const life = new self.MugiLife.Controller();
  const cinematic = new self.MugiCinematic.Controller();
  const spellFX = new self.MugiSpellImpact.Controller();
  const attackMotion = new self.MugiPrecision.Motion();
  const jumpAnim = new self.MugiJump.JumpDirector();
  const MA = { action: null, queue: [], happyT: 0, state: "idle", dev: { override: null, paused: false, speed: 1, box: false, lastShots: 0, totalShots: 0, execs: 0, log: [] } };
  const VECTOR_DUR = { attack_brush: 0.96, attack_charge: 1.28, attack_ultimate: 1.44, expression_surprised: 1.08, expression_victory: 1.28 };
  function playAction(name, opts) {
    opts = opts || {};
    if (MA.action) { MA.queue.push({ name, opts }); return; }
    MA.happyT = 0;
    S.mugi.f = 1; // Las acciones se orientan hacia la escena; el pincel siempre queda en la izquierda anatómica.
    const a = MA.action = { name, opts, fired: false, t: 0 };
    if (SPR.state.ready && SPR.state.clips[name]) {
      const rel = SPR.state.clips[name].cal.releaseFrame;
      anim.set(name, {
        restart: true, loop: false,
        onFrame: (fr, seq) => { if (MA.action === a && seq === a.seq && fr === rel && !a.fired) { a.fired = true; if (opts.onRelease) opts.onRelease(); } },
        onEnd: (seq) => { if (MA.action === a && seq === a.seq) finishAction(); }
      });
      a.seq = anim.seq;
    } else a.seq = -1; // sin sprites: se usa un temporizador con la misma duración
  }
  function finishAction() {
    const a = MA.action; MA.action = null;
    anim.clip = null; anim.onFrame = null; anim.onEnd = null; // limpiar antes de encadenar otra acción
    if (a && a.opts.onEnd) a.opts.onEnd();
    if (!MA.action && MA.queue.length) { const n = MA.queue.shift(); playAction(n.name, n.opts); }
  }
  // Cancela acciones y eventos pendientes (reinicio, salto de escena, cierre del combate).
  function cancelActions() {
    life.reset();
    jumpAnim.reset(); attackMotion.reset(); cinematic.reset(); spellFX.reset(); if(S)S.impactStop=0; $("cine-skip").hidden = true; $("stage").classList.remove("cinematic-playing");
    if (S) { S.attack = null; S.projectiles = []; }
    MA.action = null; MA.queue = []; MA.happyT = 0;
    anim.clip = null; anim.onFrame = null; anim.onEnd = null; anim.seq++;
  }
  const busy = () => !!MA.action || !!S.attack || S.projectiles.length > 0;
  const happyDuration = () => (SPR.state.clips.expression_happy ? SPR.state.clips.expression_happy.frames.reduce((n, f) => n + f.d, 0) / 1000 : 1.28) / self.MugiLife.SETTINGS.happyRate;
  function setWalkClip(id) {
    const preserve = /^walk/.test(anim.clip || "") && anim.clip !== id;
    const frame = anim.frame, t = anim.t;
    anim.set(id, { loop: true });
    if (preserve) { anim.frame = Math.min(frame, anim.length() - 1); anim.t = t; }
  }
  function currentBrushTip() {
    if (!SPR.state.ready || !anim.clip) return null;
    const pose = anim.info()?.frames[anim.frame];
    const sourceId = pose?.sourceClip || anim.clip, sourceFrame = pose?.sourceFrame ?? anim.frame;
    const points = self.MUGI_BRUSH_TRACKS[sourceId];
    let p = points && points[sourceFrame];
    if (!p && life.brush.flashT > 0 && /^attack/.test(anim.clip)) {
      const release = SPR.state.clips[anim.clip].cal.releasePoint;
      if (release) p = { x: release[0], y: release[1] };
    }
    if (!p) return null;
    const q = SPR.clipToFoot(anim.clip, p.x, p.y);
    return { x: S.mugi.x + q.x + attackMotion.offset.x, y: S.mugi.y + q.y + attackMotion.offset.y };
  }
  function updateMugiLife(rdt) {
    const dt = MA.dev.paused ? 0 : rdt * MA.dev.speed;
    attackMotion.update(dt);
    const preview = !!MA.dev.override;
    const idle = MA.state === "idle" || preview && /^idle/.test(anim.clip || "");
    const walking = MA.state === "walk" || preview && /^walk/.test(anim.clip || "");
    life.update(dt, { tip: currentBrushTip(), floor: S.mugi.y, idle, ground: S.mugi.ground,
      walk: walking, writing: S.writing || anim.clip === "expression_focus", vx: S.mugi.vx });
  }

  function updateMugiAnim(rdt) {
    const dev = MA.dev, ms = dev.paused ? 0 : rdt * 1000 * dev.speed;
    if (dev.override) { MA.state = "dev: " + dev.override; anim.advance(ms); return; }
    const a = MA.action;
    if (a) {
      MA.state = a.name;
      if (a.seq !== -1) { anim.advance(ms * (a.opts.rate || (a.name === "expression_happy" ? self.MugiLife.SETTINGS.happyRate : 1))); return; }
      a.t += ms / 1000 * (a.opts.rate || 1); // modo sin sprites
      if (!a.fired && a.opts.onRelease && a.t >= 0.4) { a.fired = true; a.opts.onRelease(); }
      if (a.t >= (VECTOR_DUR[a.name] || 1)) finishAction();
      return;
    }
    const mu = S.mugi;
    MA.happyT = Math.max(0, MA.happyT - (dev.paused ? 0 : rdt * dev.speed));
    if (mu.walk) MA.happyT = 0;
    const st = S.writing ? "focus" : !mu.ground ? "air" : mu.walk ? "walk" : MA.happyT > 0 ? "happy" : "idle";
    MA.state = st;
    if (!SPR.state.ready) return;
    const hasWalk = !!SPR.state.clips.walk;
    if (jumpAnim.pose && !S.writing && MA.happyT <= 0) {
      MA.state = S.mugi.ground ? "land" : "air";
      anim.set(jumpAnim.pose.clip, { loop: true }); anim.frame = jumpAnim.pose.frame; anim.t = 0; return;
    }
    if (st === "focus") {
      mu.f = 1;
      if (life.retryPending) { life.retryPending = false; life.retrying = true; anim.set("expression_focus", { restart: true, loop: false }); }
      if (life.retrying) { anim.advance(ms * self.MugiLife.SETTINGS.retryRate); if (anim.done) life.retrying = false; }
      else { anim.set("expression_focus", { loop: true }); anim.advance(ms); }
    }
    else if (st === "happy") { mu.f = 1; anim.set("expression_happy", { loop: false }); anim.advance(ms * self.MugiLife.SETTINGS.happyRate); }
    else if (st === "walk" && hasWalk) { setWalkClip(mu.f < 0 ? "walk_left" : "walk"); anim.advance(ms); }
    else if (st === "air") { anim.set(mu.f < 0 ? "walk_left" : "walk", { loop: true }); anim.frame = 2; anim.t = 0; }
    else { const id = mu.f < 0 ? "idle_left" : "idle"; anim.set(id, { loop: true }); anim.frame = life.idle.sample(ms, id); }
  }
  // Pose para el arte vectorial de reserva (si no cargan los sprites).
  // Caja del cuerpo, estable: sin cola, pincel, efectos ni márgenes. Relativa al punto de apoyo.
  function bodyRel() { return SPR.state.ready ? SPR.bodyBox() : { left: -22, right: 22, top: -120, bottom: 0 }; }
  function bodyAt(mu) {
    const b = bodyRel();
    return mu.f >= 0 ? { l: mu.x + b.left, r: mu.x + b.right, t: mu.y + b.top, b: mu.y + b.bottom } : { l: mu.x - b.right, r: mu.x - b.left, t: mu.y + b.top, b: mu.y + b.bottom };
  }

  // ---------------- ataques ----------------
  // Una ejecución = una animación + UN proyectil, lanzado en el fotograma en que el pincel suelta la tinta.
  const ATTACK = {
    attack_brush: { dur: 0.42, size: 120, arc: 60, color: "#8ED9CB" },
    attack_charge: { dur: 0.34, size: 150, arc: 10, color: "#8ED9CB" },
    attack_ultimate: { dur: 0.5, size: 190, arc: 0, color: "#F2C46D" }
  };
  function startAttack(kind, glyph, score, simulated, tip, dev) {
    if (busy() || S.writing) return false;
    const derived = kind === "auto" || kind === "attack_brush" || kind === "attack_low" || !!self.MugiPrecision.DEFINITIONS[kind];
    if (derived) {
      if (kind === "attack_perfect" && !(score > 90)) return false;
      if (score > 90) kind = "attack_perfect";
      else if (!dev || !/^attack_standard_[ab]$/.test(kind)) kind = S.standardSeq % 2 ? "attack_standard_b" : "attack_standard_a";
      if (kind !== "attack_perfect") S.standardSeq++;
    }
    const profile = derived ? self.MugiPrecision.profile(score, kind) : { grade: "legacy", damage: 34, flashStrength: 1, kick: 0 };
    const exec = { id: ++S.execSeq, kind, glyph, score, simulated, tip, dev: !!dev, shots: 0, combatId: S.combatId, profile, stage: "windup", finished: false };
    if(profile.grade==='perfect'){exec.inkGlyph=self.MugiCinematic.prepareGlyph(glyph||TEMPLATE_GLYPH);exec.completeInk={fractions:exec.inkGlyph.map(()=>1)};exec.reduced=!!(self.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)}
    S.attack = exec; S.mugi.f = 1; S.mugi.vx = 0; S.mugi.walk = 0;
    MA.dev.execs++; MA.dev.lastShots = 0;
    input.left = input.right = input.jump = false; input.jumpQ = 0;
    beep(profile.grade === "perfect" ? 480 : 310, .12, "triangle", .025);
    const beginCast = () => {
    if (exec.combatId !== S.combatId || S.attack !== exec) return;
    exec.stage = "windup";
    exec.handoffActive=!!exec.usedCinematic;
    if (derived) attackMotion.start(exec);
    playAction(kind, {
      onRelease: () => fireProjectile(exec),
      onEnd: () => {
        exec.finished = true;
        if (exec.stage === "impact") exec.stage = "done";
        if (S.attack === exec) S.attack = null;
        MA.dev.log.unshift('#' + exec.id + ' ' + kind + ': ' + exec.shots + ' proyectil'); MA.dev.log.length = Math.min(MA.dev.log.length, 6);
      }
    });
    };
    if (profile.grade === "perfect") {
      exec.stage = "cinematic";
      const reducedMotion = self.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
      const point=projectileOrigin(exec);exec.exitAnchor=point;
      if (cinematic.start(exec, glyph || TEMPLATE_GLYPH, beginCast, {reducedMotion,exitTarget:{x:point.x-S.camX,y:point.y}})) { exec.usedCinematic=true; $("cine-skip").hidden = false; $("stage").classList.add("cinematic-playing"); }
      else beginCast();
    } else beginCast();
    return true;
  }
  function projectileOrigin(exec){
    const mu=S.mugi;let p={x:mu.x+mu.f*40,y:mu.y-100};
    if(SPR.state.ready&&SPR.state.clips[exec.kind]){const cal=SPR.state.clips[exec.kind].cal,q=SPR.clipToFoot(exec.kind,cal.releasePoint[0],cal.releasePoint[1]);p={x:mu.x+mu.f*q.x,y:mu.y+q.y}}
    return p;
  }
  function paintPerfectGlyph(exec,x,y,size,alpha=1){
    if(!exec.inkGlyph?.length)return;
    ctx.save();ctx.globalAlpha*=alpha;
    cinematic.drawInk.call({strokes:exec.inkGlyph},ctx,exec.completeInk,{x:x-size/2,y:y-size/2,size},self.MugiCinematic.WRITE_END+.3);ctx.restore();
  }
  function fireProjectile(exec) {
    if (exec.shots >= 1 || exec.combatId !== S.combatId) return; // nunca más de uno por ejecución
    exec.shots++; exec.stage = "flight"; MA.dev.lastShots = exec.shots; MA.dev.totalShots++; life.brush.flash(exec.profile.flashStrength); attackMotion.release(exec);
    const custom = exec.profile.grade !== "legacy", perfect = exec.profile.grade === "perfect";
    exec.handoffActive=false;
    const mu = S.mugi, cfg = custom ? {dur: exec.profile.duration, size: exec.profile.size, arc: exec.profile.arc, color: perfect ? "#F2C46D" : "#8ED9CB"} : ATTACK[exec.kind];
    let p0 = projectileOrigin(exec);
    if (SPR.state.ready && SPR.state.clips[exec.kind]) {
      const c = SPR.state.clips[exec.kind].cal, q = SPR.clipToFoot(exec.kind, c.releasePoint[0], c.releasePoint[1]);
      p0 = { x: mu.x + mu.f * q.x + attackMotion.offset.x, y: mu.y + q.y + attackMotion.offset.y };
    }
    const m = S.monster, live = m && m.hp > 0 && !m.dying;
    if(perfect&&exec.exitAnchor)p0={...exec.exitAnchor};
    S.projectiles.push({ exec, kind: exec.kind, x: p0.x, y: p0.y, x0: p0.x, y0: p0.y, t: 0, trailT: 0, dur: cfg.dur, size: cfg.size, arc: cfg.arc, tx: live ? m.x : p0.x + 600, ty: live ? m.y : p0.y - 30, combatId: exec.combatId, target: live, reduced:!!exec.reduced });
    if(perfect)spellFX.launch(p0.x,p0.y,exec.reduced);
    beep(perfect ? 520 : 360, .15, "sawtooth", .025);
    for (let i = 0; i < (perfect ? 0 : custom ? exec.profile.launchParticles : 14); i++) { const a = Math.random() * 6.28, sp = 60 + Math.random() * 160; S.parts.push({ x: p0.x, y: p0.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 0.35, max: 0.35, c: cfg.color, r: custom && !perfect ? 2 : 3 }); }
  }
  function updateProjectiles(gdt) {
    for (const p of S.projectiles) {
      const projectileDt=gdt*(p.exec.profile.grade==='perfect'?MA.dev.speed:1);
      p.t += projectileDt;
      const m = S.monster, live = m && m.hp > 0 && !m.dying;
      if (p.target && live) { p.tx = m.x; p.ty = m.y; } // sigue al monstruo
      const k = Math.min(1, p.t / p.dur), e = p.exec.profile.grade==='perfect'?.5*k+.5*k*k:ease(k);
      p.x = lerp(p.x0, p.tx, e); p.y = lerp(p.y0, p.ty, e) - Math.sin(k * Math.PI) * p.arc;
      const low = p.exec.profile.grade === "standard", perfect = p.exec.profile.grade === "perfect";
      p.trailT += projectileDt;
      if (!perfect&&p.trailT >= (low ? .09 : 0)) { p.trailT = 0; S.parts.push({ x: p.x, y: p.y, vx: (Math.random() - 0.5) * 60, vy: (Math.random() - 0.5) * 60, life: low ? .18 : .4, max: low ? .18 : .4, c: p.kind === "attack_ultimate" ? "#F2C46D" : "#0B0F16", r: low ? 1.5 : p.kind === "attack_brush" ? 5 : 7 }); }
      if (k >= 1) {
        p.done = true;
        if (p.target && live && p.combatId === S.combatId) hitMonster(p.exec);
        else for (let i = 0; i < 16; i++) { const a = Math.random() * 6.28, sp = 80 + Math.random() * 200; S.parts.push({ x: p.x, y: p.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 0.5, max: 0.5, c: "#0B0F16", r: 4, g: 400 }); }
      }
    }
    S.projectiles = S.projectiles.filter((p) => !p.done);
  }
  function hitMonster(a) {
    const perfect = a.profile.grade === "perfect", standard = a.profile.grade === "standard", m = S.monster, dmg = a.profile.damage;
    a.stage = a.finished ? "done" : "impact";
    m.hp = Math.max(0, m.hp-dmg); m.hurt = perfect ? .8 : .5; S.shake = perfect ? a.reduced?0:4 : 3; S.hits++; S.flash = perfect ? 0 : .035;
    if(perfect){spellFX.hit(m.x,m.y,a.reduced);S.impactStop=a.reduced?0:.045;if(!a.reduced)m.inkRecoil=0}
    beep(180, .15, "square", .035);
    for(let i=0; i<(perfect?0:(a.profile.impactParticles || 18)); i++) {
      const ang = Math.random()*6.28, sp = 70+Math.random()*(perfect?200:90);
      S.parts.push({x:m.x,y:m.y,vx:Math.cos(ang)*sp,vy:Math.sin(ang)*sp,life:.45,max:.45,c:i%3?"#0B0F16":perfect?"#F2C46D":"#8ED9CB",r:standard?2:3,g:500});
    }
    S.texts.push({x:m.x,y:m.y-90,text:'-'+dmg+(a.simulated?' (simulado)':''),life:1.2});
    if(perfect) { S.texts.push({x:m.x,y:m.y-125,text:'¡Trazo brillante!',life:1.4}); toast('Sumi: ¡Esa pincelada salió increíble!',2.6); }
    if(m.hp<=0) { m.dying=.001; S.blobs=[]; playAction("expression_happy"); }
  }

  // ---------------- victoria, tinta y foto ----------------
  function spawnDrops() {
    S.drops = [];
    for (let i = 0; i < S.inkNeed; i++) S.drops.push({ x: S.monster.x + (Math.random() - 0.5) * 80, y: S.monster.y, vx: -80 - i * 55 + Math.random() * 40, vy: -250 - Math.random() * 150, tx: 1260 + LAY.shift + i * 62, settled: false, got: false, t: Math.random() * 3 });
    if (LAY.dropsFly) for (const d of S.drops) d.vx = d.tx - d.x; // caen repartidas en el andén en cerca de 1 s
    go("collect"); hint("Recogé las gotas de tinta caminando hacia ellas.");
    say([["sumi", "¡Lo vencimos! Juntá la tinta que soltó, Mugi."]]);
  }
  function startRestore() {
    go("restore"); S.restoreT = 0; S.albumShow = 1; hint("");
    say([["sumi", "¡Toda la tinta! Volvamos a la foto del álbum."]], () => { S.restoring = true; });
  }
  function startEmerge() {
    S.restoring = false; go("emerge"); S.emerge = { t: 0 };
  }
  function startGate() {
    go("gate"); S.gate = "present"; S.albumShow = 0; S.emerge = null;
    hint("Acercate al lector y pasá la IC Card.");
  }
  function nearReader() { return S.gate === "present" && Math.abs(S.mugi.x - (LAY.gateX - 120)) < 80 && S.mugi.ground; }
  function useCard() {
    S.card = { t: 0 }; $("btn-card").hidden = true; hint("");
  }

  // ---------------- física ----------------
  // Altura del piso sin obstáculos: el andén y, si el fondo la tiene, la escalera hasta el descanso.
  function floorAt(x) {
    return LAY.ramp ? lerp(GROUND, LAY.gateY, clamp((x - LAY.ramp.x0) / (LAY.ramp.x1 - LAY.ramp.x0), 0, 1)) : GROUND;
  }
  function groundAt(x, prevY) {
    let g = floorAt(x);
    for (const s of LAY.solids) if (x > s.x - 14 && x < s.x + s.w + 14 && prevY <= GROUND - s.h + 2) g = Math.min(g, GROUND - s.h);
    return g;
  }
  function moveMugi(dt, controllable, minX, maxX) {
    const m = S.mugi;
    let dir = 0;
    if (controllable) dir = (input.right ? 1 : 0) - (input.left ? 1 : 0);
    if (S.autoWalk !== null) { dir = Math.sign(S.autoWalk - m.x); if (Math.abs(S.autoWalk - m.x) < 4) dir = 0; }
    m.vx = dir * 270; if (dir) m.f = dir;
    m.walk = dir !== 0 && m.ground ? 1 : 0;
    // horizontal
    let nx = clamp(m.x + m.vx * dt, minX, maxX);
    const bb = bodyRel(), L = m.f >= 0 ? bb.left : -bb.right, R = m.f >= 0 ? bb.right : -bb.left;
    for (const s of LAY.solids) {
      const top = GROUND - s.h;
      if (m.y > top + 2 && nx + R > s.x && nx + L < s.x + s.w) nx = m.vx > 0 ? s.x - R : m.vx < 0 ? s.x + s.w - L : nx;
    }
    m.x = nx;
    // salto (con un pequeño margen de entrada)
    input.jumpQ -= dt;
    if (controllable && input.jumpQ > 0 && m.ground) { m.vy = -780; m.ground = false; input.jumpQ = 0; beep(520, 0.08, "sine", 0.03); }
    const prevY = m.y;
    m.vy += 2200 * dt; m.y += m.vy * dt;
    const g = groundAt(m.x, prevY);
    if (LAY.ramp && m.ground && m.vy >= 0 && g > m.y && g - m.y < 16) m.y = g; // baja la escalera sin despegarse
    if (m.y >= g) { m.y = g; m.vy = 0; m.ground = true; } else m.ground = false;
    if (m.inv > 0) m.inv -= dt;
    m.flash = Math.max(0, m.flash - dt * 3);
  }
  function moveSumi(dt, targetX) {
    const s = S.sumi, d = targetX - s.x;
    const v = clamp(d * 3, -260, 260);
    s.x += v * dt; s.walk = Math.abs(v) > 20 ? 1 : 0; if (Math.abs(v) > 5) s.f = Math.sign(v);
    const g = groundAt(s.x, GROUND - 200);
    s.y = lerp(s.y, g, Math.min(1, dt * 12));
  }

  // ---------------- bucle principal ----------------
  let last = 0;
  function frame(now) {
    const rdt = Math.min(0.05, (now - (last || now)) / 1000); last = now;
    if (!MA.dev.paused && !cinematic.active && !S.impactStop) S.t += rdt;
    // la escala de tiempo cambia rápido pero suave
    S.timeScale = lerp(S.timeScale, S.targetScale, Math.min(1, rdt * 12));
    const gdt = MA.dev.paused || cinematic.active || S.impactStop>0 ? 0 : rdt * S.timeScale;
    S.gt += gdt;
    update(rdt, gdt);
    draw();
    requestAnimationFrame(frame);
  }

  function update(rdt, gdt) {
    if (cinematic.active) {
      cinematic.update(MA.dev.paused ? 0 : rdt * MA.dev.speed);
      $("cine-skip").hidden = !cinematic.active;
      $("stage").classList.toggle("cinematic-playing", cinematic.active);
      return;
    }
    $("cine-skip").hidden = true;
    $("stage").classList.remove("cinematic-playing");
    spellFX.update(MA.dev.paused?0:rdt*MA.dev.speed);
    if(S.impactStop>0){if(!MA.dev.paused)S.impactStop=Math.max(0,S.impactStop-rdt*MA.dev.speed);return}
    if (MA.dev.paused) gdt = 0;
    if (toastTimer > 0) { toastTimer -= rdt; if (toastTimer <= 0) $("toast").hidden = true; }
    const sc = S.scene;
    const free = $("dialog").hidden && !S.writing && !MA.action && !S.attack;
    if (sc === "prologue") { S.panelT += rdt; if (S.stopT) S.stopT = Math.min(1, S.stopT + rdt * 0.6); }
    if (sc === "explore") {
      moveMugi(gdt, free, 380, 1500 + LAY.shift); moveSumi(gdt, S.mugi.x - 95);
      if (S.mugi.x > 1430 + LAY.shift) discover();
    }
    if (sc === "discover" || sc === "lesson") { moveMugi(gdt, false, 380, 1500 + LAY.shift); moveSumi(gdt, S.mugi.x - 95); }
    if (S.rise > 0 && S.rise < 1) S.rise = Math.min(1, S.rise + rdt * 0.7);
    if (sc === "combat") {
      moveMugi(gdt, free, LAY.arenaMin, 1580 + LAY.shift); moveSumi(gdt, LAY.sumiCombat);
      updateMonster(gdt);
    }
    if (sc === "collect") {
      moveMugi(gdt, free, LAY.arenaMin, 1600 + LAY.shift); moveSumi(gdt, S.mugi.x - 95);
      updateDrops(gdt);
    }
    if (sc === "restore" || sc === "emerge") {
      moveMugi(gdt, false, LAY.arenaMin, 1600 + LAY.shift); moveSumi(gdt, S.mugi.x - 95);
      if (S.restoring) {
        S.restoreT += rdt; S.photoC = Math.min(1, 0.12 + S.restoreT / 3);
        if (Math.random() < 0.6) S.parts.push({ x: S.mugi.x - S.camX, y: S.mugi.y - 60, vx: 0, vy: 0, life: 0.9, max: 0.9, c: "#3B2F7A", r: 5, pull: { x: 480, y: 250 }, screen: true });
        if (S.photoC >= 1 && S.restoreT > 3.4) {
          S.restoring = false; playAction("expression_victory");
          say([["mugi", "¡La foto recuperó su color!"], ["sumi", "Mirá… ¡se está saliendo del álbum!"]], startEmerge);
        }
      }
      if (S.emerge) {
        S.emerge.t += rdt;
        if (S.emerge.t > 2.6 && !S.emerge.done) {
          S.emerge.done = true; S.gate = "present"; S.shake = 8; beep(880, 0.4, "triangle", 0.05);
          for (let i = 0; i < 60; i++) { const a = Math.random() * 6.28, sp = 60 + Math.random() * 300; S.parts.push({ x: LAY.gateX, y: LAY.gateY - 80, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 1, max: 1, c: i % 2 ? "#F2C46D" : "#8ED9CB", r: 3 + Math.random() * 3 }); }
        }
        if (S.emerge.done && S.emerge.t > 3.3 && !S.emerge.talked) {
          S.emerge.talked = true;
          say([["sumi", "¡La foto se convirtió en la puerta de verdad!"], ["mugi", "¡Ya podemos salir!"]], startGate);
        }
      }
    }
    if (sc === "gate") {
      const maxX = S.gateOpen > 0.9 ? LAY.exitMax : LAY.gateX - 120;
      moveMugi(gdt, free && !S.card, LAY.arenaMin, maxX); moveSumi(gdt, S.mugi.x - 95);
      $("btn-card").hidden = !(nearReader() && !S.card && $("dialog").hidden);
      if (S.card) {
        S.card.t += rdt;
        if (S.card.t > 0.6 && !S.card.beeped) { S.card.beeped = true; S.gateBeep = 1; beep(2000, 0.12, "sine", 0.08); S.texts.push({ x: LAY.gateX - 70, y: LAY.gateY - 160, text: "ピッ", life: 1 }); }
        if (S.card.beeped) S.gateOpen = Math.min(1, S.gateOpen + rdt * 2.5);
        if (S.gateOpen >= 1 && S.autoWalk === null) S.autoWalk = LAY.exitWalk;
        if (S.mugi.x > LAY.exitAt) go("end");
      }
      S.gateBeep = Math.max(0, S.gateBeep - rdt);
    }
    if (sc === "end") { moveSumi(gdt, LAY.sumiEnd); }
    updateProjectiles(gdt);
    jumpAnim.update(gdt, S.mugi);
    updateMugiAnim(rdt);
    updateMugiLife(rdt);
    S.flash = Math.max(0, S.flash - rdt);
    // cámara
    let target = clamp(S.mugi.x - 380, 0, WORLD_W - W);
    if (sc === "combat" || sc === "collect" || sc === "restore" || sc === "emerge") target = LAY.combatCam;
    if (sc === "discover" || sc === "lesson") target = clamp(lerp(S.mugi.x - 380, LAY.combatCam, 0.8), 0, WORLD_W - W);
    S.camX = lerp(S.camX, target, Math.min(1, rdt * 4));
    S.shake = Math.max(0, S.shake - rdt * 40);
    // partículas y textos (respetan la cámara lenta)
    for (const p of S.parts) {
      if (p.pull) { p.x = lerp(p.x, p.pull.x, Math.min(1, rdt * 5)); p.y = lerp(p.y, p.pull.y, Math.min(1, rdt * 5)); p.life -= rdt; continue; }
      p.vy += (p.g || 0) * gdt; p.x += p.vx * gdt; p.y += p.vy * gdt; p.life -= gdt;
    }
    S.parts = S.parts.filter((p) => p.life > 0);
    for (const t of S.texts) { t.y -= 40 * rdt; t.life -= rdt; }
    S.texts = S.texts.filter((t) => t.life > 0);
  }

  function updateMonster(gdt) {
    const m = S.monster; if (!m) return;
    m.t += gdt; m.hurt = Math.max(0, m.hurt - gdt * 3);
    if (m.dying) {
      m.dying += gdt * 0.8;
      if (m.dying >= 1 && !m.spawned) { m.spawned = true; spawnDrops(); }
      return;
    }
    m.x = m.baseX + Math.sin(m.t * 0.6) * 60; m.y = 290 + Math.sin(m.t * 1.5) * 22;
    if(m.inkRecoil!==undefined){m.inkRecoil+=gdt;const q=Math.min(1,m.inkRecoil/.22);m.x+=18*Math.sin(q*Math.PI)*(1-q);if(q>=1)delete m.inkRecoil}
    m.cd -= gdt; m.charge = clamp(1 - m.cd / 0.7, 0, 1);
    if (m.cd <= 0) {
      m.cd = 2.6 + Math.random() * 1.2;
      const T = 1.25, g = 520, tx = S.mugi.x, ty = S.mugi.y - 50;
      S.blobs.push({ x: m.x - 50, y: m.y + 10, vx: (tx - (m.x - 50)) / T, vy: (ty - (m.y + 10)) / T - 0.5 * g * T, g, t: 0 });
    }
    for (const b of S.blobs) {
      b.t += gdt; b.vy += b.g * gdt; b.x += b.vx * gdt; b.y += b.vy * gdt;
      const mu = S.mugi;
      const box = bodyAt(mu);
      if (!b.dead && b.x + 10 > box.l && b.x - 10 < box.r && b.y + 10 > box.t && b.y - 10 < box.b) {
        b.dead = true;
        if (mu.inv <= 0) {
          mu.hearts--; mu.inv = 1.4; mu.flash = 1; S.shake = 6; S.texts.push({ x: mu.x, y: mu.y - 140, text: "-1", life: 0.9 }); beep(140, 0.2, "square", 0.05);
          if (mu.hearts <= 0) { mu.hearts = 3; toast("Sumi: «¡Ánimo, Mugi!» Te devuelve los corazones. En esta demo no se pierde.", 3.5); }
        }
      }
      if (!b.dead && b.y >= GROUND - 4) { b.dead = true; for (let i = 0; i < 10; i++) S.parts.push({ x: b.x, y: GROUND - 4, vx: (Math.random() - 0.5) * 200, vy: -Math.random() * 200, life: 0.6, max: 0.6, c: "#0B0F16", r: 4, g: 600 }); }
    }
    S.blobs = S.blobs.filter((b) => !b.dead && b.t < 6);
  }
  function updateDrops(gdt) {
    let all = true;
    for (const d of S.drops) {
      d.t += gdt;
      if (!d.settled) { d.vy += 900 * gdt; d.x += d.vx * gdt; d.y += d.vy * gdt; d.x = clamp(d.x, 1200 + LAY.shift, LAY.dropsFly ? WORLD_W : 1620); if (d.y >= GROUND - 30) { d.y = GROUND - 30; d.settled = true; } }
      const box = bodyAt(S.mugi);
      if (!d.got && d.x + 18 > box.l && d.x - 18 < box.r && d.y + 18 > box.t && d.y - 18 < box.b) { d.got = true; S.ink++; beep(700 + S.ink * 90, 0.12, "sine", 0.05); }
      if (!d.got) all = false;
    }
    if (all && S.scene === "collect" && $("dialog").hidden && !MA.action) { MA.happyT = happyDuration(); startRestore(); }
  }

  // ---------------- dibujo ----------------
  function draw() {
    resize(); syncHud();
    const sc = S.scene, t = S.t, gt = S.gt;
    ctx.save();
    ctx.clearRect(0, 0, W, H);
    if (sc === "prologue") {
      const p = PROLOGUE[Math.min(S.prologue, PROLOGUE.length - 1)];
      ART.scenes[p.art](ctx, t, W, H, p.art === "train" ? S.stopT : 0);
      ctx.restore(); return;
    }
    // cámara y temblor redondeados a píxeles del dispositivo: sin vibración por posiciones fraccionarias
    const kd = cv.width / W, snap = (v) => Math.round(v * kd) / kd;
    const sx = snap((Math.random() - 0.5) * S.shake), sy = snap((Math.random() - 0.5) * S.shake);
    ctx.translate(sx, sy);
    const cam = snap(S.camX);
    LAY.draw(ctx, cam, gt, W, H, { trainDoor: S.trainDoor });
    ctx.save(); ctx.translate(-cam, 0);
    // obstáculos
    for (const s of LAY.solids) if (!s.painted) drawSolid(s);
    // puerta o hueco
    if (S.gate === "missing") ART.emptySpace(ctx, LAY.gateX, LAY.gateY, gt, 1);
    else ART.gate(ctx, LAY.gateX, LAY.gateY, { c: 1, open: S.gateOpen, beep: S.gateBeep });
    if (S.emerge && !S.emerge.done && S.emerge.t > 2) { ctx.globalAlpha = (S.emerge.t - 2) / 0.6; ART.gate(ctx, LAY.gateX, LAY.gateY, { c: 1, open: 0 }); ctx.globalAlpha = 1; }
    // gotas de tinta
    for (const d of S.drops) if (!d.got) ART.inkDrop(ctx, d.x, d.y, d.t);
    // personajes
    const mu = S.mugi;
    ART.character(ctx, S.sumi.x, S.sumi.y, { f: S.sumi.f, t: t + 0.7, walk: S.sumi.walk, pose: sc === "end" || sc === "collect" && S.ink === S.inkNeed ? "cheer" : "idle" }, "sumi");
    drawMugi(mu, t);
    if (S.card) { const k = Math.min(1, S.card.t / 0.6); ART.icCard(ctx, lerp(mu.x + 20, LAY.gateX - 68, ease(k)), lerp(mu.y - 70, LAY.gateY - 130, ease(k)), -0.3 + k * 0.3); }
    // monstruo
    const m = S.monster;
    if (m && !(m.dying >= 1) && (sc !== "discover" || S.rise > 0)) {
      const r = sc === "discover" ? ease(S.rise) : 1;
      ART.monster(ctx, m.x, lerp(LAY.gateY, m.y, r), { t: m.t + gt, r: 70 * (0.3 + 0.7 * r) * (m.dying ? 1 - m.dying * 0.6 : 1), hurt: m.hurt, charge: m.dying ? 0 : m.charge, fade: m.dying ? Math.max(0, 1 - m.dying) : 1, look: (mu.x - m.x) / 600 });
    }
    for (const b of S.blobs) ART.inkBlob(ctx, b.x, b.y, 13, b.t);
    // proyectiles (se programan aparte del personaje)
    for (const p of S.projectiles) drawProjectile(p);
    if(S.attack?.handoffActive&&S.attack.exitAnchor)paintPerfectGlyph(S.attack,S.attack.exitAnchor.x,S.attack.exitAnchor.y,120);
    spellFX.draw(ctx);
    if (MA.dev.box) drawDebugBox(mu);
    // partículas del mundo
    for (const p of S.parts) if (!p.screen) { ctx.globalAlpha = Math.max(0, p.life / p.max); ctx.fillStyle = p.c; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
    ctx.globalAlpha = 1;
    for (const tx of S.texts) { const txX = clamp(tx.x, cam + 140, cam + W - 140); ctx.globalAlpha = Math.min(1, tx.life * 2); ctx.fillStyle = "#F4F1E9"; ctx.strokeStyle = "#161F2B"; ctx.lineWidth = 5; ctx.font = "800 30px 'M PLUS Rounded 1c', sans-serif"; ctx.textAlign = "center"; ctx.strokeText(tx.text, txX, tx.y); ctx.fillText(tx.text, txX, tx.y); }
    ctx.globalAlpha = 1;
    ctx.restore();
    // tinte de cámara lenta
    if (S.timeScale < 0.9) {
      const k = (1 - S.timeScale) / (1 - SLOW);
      ctx.fillStyle = `rgba(22,31,43,${0.35 * Math.min(1, k)})`; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = "#8ED9CB"; ctx.font = "700 18px 'M PLUS Rounded 1c', sans-serif"; ctx.textAlign = "left";
      ctx.fillText(`Tiempo ×${S.timeScale.toFixed(2)}`, 18, 92);
    }
    if (S.flash > 0) { ctx.fillStyle = `rgba(244,241,233,${0.5 * S.flash / 0.45})`; ctx.fillRect(0, 0, W, H); }
    // álbum y foto en pantalla
    if (S.albumShow || S.emerge) drawAlbumOverlay();
    for (const p of S.parts) if (p.screen) { ctx.globalAlpha = Math.max(0, p.life / p.max); ctx.fillStyle = p.c; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
    ctx.globalAlpha = 1;
    drawHUD();
    cinematic.draw(ctx, W, H);
    ctx.restore();
  }
  function drawMugi(mu, t) {
    const blink = mu.inv > 0 && Math.floor(t * 12) % 2 === 0 && !S.writing;
    if (blink) return;
    if (!SPR.state.ready) return; // nunca se dibuja otro Mugi en su lugar
    if (!anim.clip) {
      // entre dos acciones hay un cuadro sin clip: se muestra el reposo
      const id = mu.f < 0 ? "idle_left" : "idle";
      SPR.draw(ctx, id, life.idle.frameFor(id), mu.x, mu.y, mu.f);
    } else {
      // sin caminata: se conserva el pasito de la demo anterior sobre la pose neutral
      const bob = MA.state === "walk" && !SPR.state.clips.walk ? -Math.abs(Math.sin(t * 12)) * 3 : 0;
      drawAttackAura(mu);
      SPR.draw(ctx, anim.clip, anim.frame, mu.x + attackMotion.offset.x, mu.y + bob + attackMotion.offset.y, mu.f);
      life.brush.draw(ctx);
      if (mu.flash) { ctx.save(); ctx.globalAlpha = 0.35 * mu.flash; ctx.fillStyle = "#E8734A"; ctx.beginPath(); ctx.ellipse(mu.x, mu.y - 65, 38, 68, 0, 0, 7); ctx.fill(); ctx.restore(); }
    }
  }
  function drawAttackAura(mu) {
    const a = attackMotion.exec;
    if (!a || a.profile.grade !== "perfect" || a.shots) return;
    const k = Math.min(1, attackMotion.age / .85), x = mu.x + attackMotion.offset.x, y = mu.y-65;
    ctx.save(); ctx.globalAlpha=.3*k; ctx.strokeStyle="#8ED9CB";ctx.lineWidth=2;
    ctx.beginPath();ctx.ellipse(x,y,25+34*k,13+34*k,-.25,0,Math.PI*2);ctx.stroke();
    for(let i=0;i<6;i++){const t=i*Math.PI/3+attackMotion.age*2,r=38+15*k;ctx.fillStyle=i%2?"#F2C46D":"#8ED9CB";ctx.fillRect(Math.round(x+Math.cos(t)*r),Math.round(y+Math.sin(t)*r),3,3)}
    ctx.restore();
  }
  function drawProjectile(p) {
    if(p.exec.profile.grade==='perfect'){spellFX.drawProjectile(ctx,p,paintPerfectGlyph);return}
    const k = Math.min(1, p.t / p.dur);
    if (p.kind === "attack_ultimate" || p.kind === "attack_perfect") { // gran pincelada: media luna de tinta con la letra
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(-0.2);
      if (p.kind === "attack_perfect") ctx.scale(.72, .72);
      ctx.strokeStyle = "rgba(242,196,109,0.9)"; ctx.lineWidth = 26; ctx.lineCap = "round";
      ctx.beginPath(); ctx.arc(-40, 0, 90, -1.1, 1.1); ctx.stroke();
      ctx.strokeStyle = "#0B0F16"; ctx.lineWidth = 14; ctx.beginPath(); ctx.arc(-40, 0, 90, -1.0, 1.0); ctx.stroke();
      ctx.restore();
    }
    if (p.kind === "attack_charge") { ctx.save(); ctx.globalAlpha = 0.5; ctx.fillStyle = "#8ED9CB"; ctx.beginPath(); ctx.arc(p.x, p.y, p.size * 0.55 * (0.8 + 0.2 * Math.sin(k * 20)), 0, 7); ctx.fill(); ctx.restore(); }
    const glyph = p.exec.glyph || TEMPLATE_GLYPH;
    const standard = p.exec.profile.grade === "standard", perfect = p.exec.profile.grade === "perfect";
    drawGlyph(glyph, p.x, p.y, p.size * (standard ? .88+.12*k : .6+.4*k), 1, perfect ? 1.4 : standard ? .6 : 1); // los grandes crecen al alejarse de Mugi
  }
  function drawDebugBox(mu) {
    const b = bodyAt(mu);
    ctx.save(); ctx.strokeStyle = "#5BD18B"; ctx.lineWidth = 2; ctx.setLineDash([5, 4]);
    ctx.strokeRect(b.l, b.t, b.r - b.l, b.b - b.t); ctx.setLineDash([]);
    ctx.strokeStyle = "#FF5C8A"; ctx.beginPath(); ctx.moveTo(mu.x - 10, mu.y); ctx.lineTo(mu.x + 10, mu.y); ctx.moveTo(mu.x, mu.y - 10); ctx.lineTo(mu.x, mu.y + 4); ctx.stroke();
    ctx.fillStyle = "#FF5C8A"; ctx.font = "12px monospace"; ctx.textAlign = "left"; ctx.fillText("apoyo", mu.x + 12, mu.y - 2);
    ctx.strokeStyle = "rgba(255,92,138,0.5)"; ctx.beginPath(); ctx.moveTo(mu.x - 120, GROUND + 0.5); ctx.lineTo(mu.x + 120, GROUND + 0.5); ctx.stroke();
    ctx.restore();
  }
  function drawSolid(s) {
    const top = GROUND - s.h;
    if (s.kind === "bench") {
      ctx.fillStyle = "#6B4A33"; ART.rr(ctx, s.x, top, s.w, 12, 4); ctx.fill();
      ctx.fillStyle = "#4E3524"; ctx.fillRect(s.x + 12, top + 12, 10, s.h - 12); ctx.fillRect(s.x + s.w - 22, top + 12, 10, s.h - 12);
      ctx.fillStyle = "#8A6447"; ART.rr(ctx, s.x, top - 30, s.w, 10, 4); ctx.fill();
    } else {
      ctx.fillStyle = "#B9A6E6"; ART.rr(ctx, s.x, top + 34, s.w, 50, 8); ctx.fill();
      ctx.fillStyle = "#E8734A"; ART.rr(ctx, s.x + 8, top, s.w - 16, 36, 8); ctx.fill();
      ctx.strokeStyle = "#223143"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(s.x + 24, top); ctx.lineTo(s.x + 24, top - 10); ctx.lineTo(s.x + s.w - 24, top - 10); ctx.lineTo(s.x + s.w - 24, top); ctx.stroke();
    }
  }
  function drawGlyph(glyph, x, y, size, alpha, power = 1) {
    ctx.save(); ctx.translate(x - size / 2, y - size / 2); ctx.globalAlpha = alpha;
    ctx.shadowColor = power > 1 ? "#F2C46D" : "#8ED9CB"; ctx.shadowBlur = 18 * power;
    ctx.strokeStyle = "#0B0F16"; ctx.lineWidth = size * 0.09; ctx.lineCap = "round"; ctx.lineJoin = "round";
    for (const s of glyph) { ctx.beginPath(); s.forEach((p, i) => i ? ctx.lineTo(p.x * size, p.y * size) : ctx.moveTo(p.x * size, p.y * size)); ctx.stroke(); }
    ctx.shadowBlur = 0; ctx.strokeStyle = power > 1 ? "#F2C46D" : "#8ED9CB"; ctx.lineWidth = size * 0.025;
    for (const s of glyph) { ctx.beginPath(); s.forEach((p, i) => i ? ctx.lineTo(p.x * size, p.y * size) : ctx.moveTo(p.x * size, p.y * size)); ctx.stroke(); }
    ctx.restore();
  }
  function drawAlbumOverlay() {
    ctx.fillStyle = "rgba(22,31,43,0.45)"; ctx.fillRect(0, 0, W, H);
    const e = S.emerge;
    if (!e || e.t < 0.2) {
      ART.album(ctx, 480, 250, 440, 270, { t: S.t, glow: S.restoring ? 1 : 0.5, pages: true });
      ART.photo(ctx, 590, 250, 170, 170, { c: S.photoC, t: S.t, rot: 0.04 });
      return;
    }
    // la foto sale del álbum y viaja al hueco
    const k = Math.min(1, e.t / 2.4), q = ease(k);
    ctx.globalAlpha = 1 - Math.min(1, e.t / 0.6); ART.album(ctx, 480, 250, 440, 270, { t: S.t, glow: 1 }); ctx.globalAlpha = 1;
    const gx = LAY.gateX - S.camX, gy = LAY.gateY - 90;
    const px = lerp(590, gx, q), py = lerp(250, gy, q) - Math.sin(k * Math.PI) * 120, size = lerp(170, 250, q);
    ctx.globalAlpha = e.t > 2 ? Math.max(0, 1 - (e.t - 2) / 0.6) : 1;
    ART.photo(ctx, px, py, size, size, { c: 1, t: S.t, rot: 0.04 + Math.sin(k * 6) * 0.15 * (1 - k) });
    ctx.globalAlpha = 1;
  }
  // Vida de Borrón y contador de tinta: van en #hud-top, en la misma columna que la ayuda y los avisos.
  let hudKey = "";
  function syncHud() {
    const m = S.monster, boss = S.scene === "combat" && m && !m.dying, ink = S.scene === "collect" || S.scene === "restore";
    const key = `${boss ? m.hp / m.max : "-"}|${ink ? S.ink : "-"}`;
    if (key === hudKey) return;
    hudKey = key;
    $("boss").hidden = !boss; $("ink").hidden = !ink;
    if (boss) $("boss-hp").style.width = Math.max(0, 100 * m.hp / m.max) + "%";
    if (ink) $("ink").textContent = `Tinta ${S.ink}/${S.inkNeed}`;
  }
  function drawHUD() {
    const sc = S.scene;
    if (["combat", "collect", "explore", "gate", "restore", "emerge", "discover"].includes(sc)) {
      for (let i = 0; i < 3; i++) heart(30 + i * 34, 34, i < S.mugi.hearts);
    }
    if (S.simulatedHits && sc === "combat") {
      ctx.fillStyle = "#C7CED6"; ctx.font = "13px 'M PLUS Rounded 1c', sans-serif"; ctx.textAlign = "right";
      ctx.fillText(`Aciertos simulados (depuración): ${S.simulatedHits}`, W - 16, H - 14);
    }
  }
  function heart(x, y, full) {
    ctx.save(); ctx.translate(x, y); ctx.beginPath();
    ctx.moveTo(0, 8); ctx.bezierCurveTo(-16, -4, -9, -16, 0, -7); ctx.bezierCurveTo(9, -16, 16, -4, 0, 8);
    ctx.fillStyle = full ? "#E8734A" : "#3A4C63"; ctx.fill(); ctx.restore();
  }

  // ---------------- título, atajos y puntos de control ----------------
  function saveCheckpoint() {
    const cp = { prologue: "prologue", explore: "explore", lesson: "lesson", combat: "combat", restore: "restore", gate: "gate" }[S.scene];
    if (cp) currentCp = cp;
  }
  let currentCp = "title";
  function jumpTo(cp) {
    cancelActions(); casting = false;
    toastTimer = 0; $("toast").hidden = true;
    const nextCombat = (S ? S.combatId : 0) + 1;
    S = freshState(); S.combatId = nextCombat;
    $("dialog").hidden = true; $("lesson").hidden = true; $("write").hidden = true; queue = []; onDone = null;
    if (cp === "prologue") return startPrologue();
    if (cp === "explore") return startExplore();
    S.mugi.x = 1380 + LAY.shift; S.sumi.x = 1300 + LAY.shift; S.camX = LAY.combatCam;
    if (cp === "lesson") { spawnMonster(); S.rise = 1; return openLesson(); }
    if (cp === "combat") { spawnMonster(); return startCombat(); }
    if (cp === "restore") { spawnMonster(); S.monster.dying = 1; S.monster.spawned = true; S.ink = S.inkNeed; return startRestore(); }
    if (cp === "gate") { S.photoC = 1; return startGate(); }
    go("title");
  }
  // Cambia el fondo y vuelve al último punto de control, porque cada fondo tiene su distribución.
  function syncFondo() {
    LAY = FON.current();
    for (const b of document.querySelectorAll("[data-fondo]")) b.setAttribute("aria-pressed", String(b.dataset.fondo === FON.id()));
  }
  for (const b of document.querySelectorAll("[data-fondo]")) b.addEventListener("click", () => {
    if (b.dataset.fondo === FON.id()) return;
    FON.choose(b.dataset.fondo); syncFondo();
    jumpTo(S.scene === "title" ? "title" : currentCp);
  });
  // TEMPORAL: «Suavizado / Nítido» cambia al instante, sin reiniciar la escena.
  function syncSharp() { for (const b of document.querySelectorAll("[data-nitido]")) b.setAttribute("aria-pressed", String((b.dataset.nitido === "1") === FON.sharp)); }
  for (const b of document.querySelectorAll("[data-nitido]")) b.addEventListener("click", () => { FON.setSharp(b.dataset.nitido === "1"); syncSharp(); b.blur(); });
  syncSharp();
  $("start").addEventListener("click", () => { beep(660, 0.1, "sine", 0.04); startPrologue(); });
  $("again").addEventListener("click", () => jumpTo("prologue"));
  for (const b of document.querySelectorAll("[data-jump]")) b.addEventListener("click", () => jumpTo(b.dataset.jump));

  // Si la página se recarga por una versión nueva, se vuelve al último punto de control.
  const hot = self.claude && self.claude.hot;
  if (hot) hot.snapshot(() => ({ cp: currentCp }));
  function boot(data) {
    syncFondo();
    S = freshState(); go("title");
    if (data && data.cp && data.cp !== "title") jumpTo(data.cp);
    resize(); warmUp();
    $("loading").hidden = true; for (const el of locked) el.inert = false;
    requestAnimationFrame(frame);
  }
  // Dibuja unos cuadros de la ulti detrás de la portada para que la primera no se trabe. Usa un
  // controlador descartable: no lanza ataques ni toca el estado, y el primer cuadro del juego lo tapa.
  function warmUp() {
    if (!cinematic.ready) return;
    const w = new self.MugiCinematic.Controller();
    w.assets = cinematic.assets; w.ready = true;
    if (!w.start({}, TEMPLATE_GLYPH, null, { exitTarget: { x: 300, y: 340 } })) return;
    for (const t of [0.1, 0.25, 0.4, 0.7, 1, 1.3, 1.52, 1.9, 2.1, 2.3, 2.5]) { w.t = t; w.draw(ctx, W, H); }
    ctx.clearRect(0, 0, W, H);
  }
  $("cine-skip").addEventListener("click", () => cinematic.skip());
  // Carga de Mugi: se espera a sus dibujos el tiempo que haga falta. Si tarda o falla, se avisa y se puede
  // reintentar; nunca se empieza con un Mugi distinto.
  const LOAD_SLOW = 8000;
  const locked = document.querySelectorAll("#title, #controls, #devpanel, #dev-toggle, #attack-bar");
  for (const el of locked) el.inert = true;
  let loadTry = 0;
  function loadStatus(text, retry) { $("loading-text").textContent = text; $("loading-retry").hidden = !retry; }
  const spritesReady = new Promise((done) => {
    function attempt() {
      const n = ++loadTry;
      loadStatus("Cargando a Mugi…", false);
      const slow = setTimeout(() => { if (n === loadTry) loadStatus("Los dibujos de Mugi están tardando. Podés esperar o reintentar.", true); }, LOAD_SLOW);
      Promise.all([SPR.load(), cinematic.load()]).then(() => {
        clearTimeout(slow);
        if (SPR.state.ready && cinematic.ready) { SPR.state.failed = false; SPR.state.error = null; done(); }
        else if (n === loadTry) loadStatus("No se pudieron cargar los dibujos de Mugi. Revisá la conexión o que el servidor siga encendido.", true);
      });
    }
    $("loading-retry").addEventListener("click", attempt);
    attempt();
  });
  const fondoReady = Promise.race([FON.ready, new Promise((r) => setTimeout(r, 5000))]);
  const fontsReady = Promise.race([(document.fonts && document.fonts.ready) || Promise.resolve(), new Promise((r) => setTimeout(r, 5000))]);
  ART.mugiHook = (c, x, y, o) => { const id = o.f < 0 ? "idle_left" : "idle"; if (SPR.state.ready) SPR.draw(c, id, life.idle.frameFor(id), x, y, o.f || 1); return true; };
  const begin = (d) => Promise.all([fontsReady, spritesReady, fondoReady]).then(() => boot(d), () => boot(d));
  hot && hot.ready ? hot.ready(begin) : begin(hot && hot.data || {});

  // Acceso para las pruebas automáticas (no afecta el juego).
  self.__mugi = { get S() { return S; }, get LAY() { return LAY; }, MA, anim, life, jumpAnim, attackMotion, cinematic, spellFX, SPR, currentBrushTip, startAttack, playAction, cancelActions, jumpTo, action, cast, advance, input, setStrokes: (s) => { strokes = s; redrawPad(); }, recognize: () => REC.recognize(strokes, "あ", A), update, draw };
}
