/*
 * Mugi Aprende Japonés · Combate contra Karakasa en la estación Asagao.
 * Reutiliza la escritura, los ataques de Mugi, el salto y el seguimiento de Sumi de asagao-jugable-v05.
 * Nuevo: Karakasa (js/karakasa.js para el dibujo), sus cuatro ataques, el daño normal y perfecto y el regreso del color.
 */
{
  const KANA = self.MUGI_KANA, REC = self.MugiRecognizer, SPR = self.MugiSprites, ACT = self.MugiActores, VOC = self.MugiVocales, PREC = self.MugiPrecision, KAR = self.Karakasa;
  const VOWELS = ["あ", "い", "う", "え", "お"], W = 960, H = 540, GROUND = KAR.GROUND, U = ACT.U, SLOW = 0.15, MUGI_H = 315 * U;
  const SPEED = 185, BRAKE = 0.24, SUMI_GAP = 138;
  const $ = (id) => document.getElementById(id), cv = $("game"), ctx = cv.getContext("2d");
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t, ease = (t) => t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2;
  const reduced = () => !!(self.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches), coarse = () => matchMedia("(pointer: coarse)").matches;

  // ---------------- ajustes del combate ----------------
  const VIDA = 100, DANO = { normal: 12, perfecto: 20 };  // cinco golpes perfectos, o nueve normales
  const CASA = 748, MIN_X = 205, MAX_X = 610;             // lugar de Karakasa y espacio de Mugi
  const VENTANA = 7;                                      // segundos para empezar a escribir antes de su próximo ataque
  const TODO = 1300;                                      // radio con el que el color cubre toda la pantalla

  const KEY = "mugi-karakasa-asagao-v01", store = { v: 1, visto: false, ganado: false, best: {}, level: "suave" };
  try { Object.assign(store, JSON.parse(localStorage.getItem(KEY) || "{}")); } catch (e) { /* sin almacenamiento */ }
  function save(patch) { Object.assign(store, patch); try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) { /* sin almacenamiento */ } }

  // ---------------- estado ----------------
  let S;
  const jefe = () => ({ x: CASA, y: GROUND, alt: 0, h: KAR.ALTO, pose: "05", hp: VIDA, hpv: VIDA, abierto: false, dying: 0, hurt: 0, giro: 0, estrellas: 0, sube: 1, mezcla: null, alfa: 1, it: null, bolsa: [], ultimo: "", t: 0 });
  function freshState() {
    return {
      scene: "title", t: 0, gt: 0, timeScale: 1, targetScale: 1, camX: 0, shake: 0, fade: 0, fadeTo: null, paused: false,
      mugi: { x: 345, y: GROUND, vx: 0, vy: 0, f: 1, ground: true, hearts: 3, inv: 0, flash: 0, walk: 0, road: 0, brakeT: 0 },
      sumi: { x: 345 - SUMI_GAP, y: GROUND, vx: 0, road: 0, walk: 0, go: false, mood: "normal", f: 1, lado: 1, giro: 0, mira: 0, meta: null, reac: null, prof: 0 },
      ask: "あ", bolsa: [], misses: 0, turno: 0, logrados: {}, golpes: [], foe: null, zonas: [], gotas: [], latigos: [], banda: null, viento: 0, parts: [], texts: [], projectiles: [], attack: null,
      color: { r: TODO, x: CASA, y: GROUND - 110 }, paraguas: null, charco: 0, petalos: 0, lamina: "", autoWalk: null, pincel: true, guion: null, lift: 0, grace: 0, golpe: 0, corazon: null, destello: 0,
      impactStop: 0, flash: 0, fightId: 0, execSeq: 0, standardSeq: 0, writing: false, talkT: 0, speaker: ""
    };
  }
  const MUNDO = { w: W, solids: [], puddles: [] }, world = () => MUNDO;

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
      if (!$("dialog").hidden) { if (k === "jump") advance(); return; }
      if (k === "jump") input.jumpQ = 0.15;
      input[k] = true;
    });
    const up = () => { b.classList.remove("on"); input[k] = false; };
    for (const n of ["pointerup", "pointercancel", "pointerleave"]) b.addEventListener(n, up);
    b.addEventListener("contextmenu", (e) => e.preventDefault());
  }
  const playing = () => S && !["title", "end", "defeat"].includes(S.scene);
  cv.addEventListener("pointerdown", () => { if (S && !S.paused && !$("dialog").hidden) advance(); });

  const canWrite = () => S.scene === "fight" && S.foe && S.foe.abierto && !S.writing && !busy() && !MA.action && $("dialog").hidden && !S.guion;
  function action() {
    if (!playing() || S.paused) return;
    if (canWrite()) openWriting(); else if (S.scene === "fight" && !busy()) toast("Espera a que termine su ataque.", 1.4);
  }

  // ---------------- pausa ----------------
  function togglePause() {
    if (!playing() || S.writing || !$("lesson").hidden) return;
    S.paused = !S.paused; releaseAll(); $("pause").hidden = !S.paused; $("p-retry").hidden = S.scene !== "fight";
  }
  $("btn-pause").addEventListener("click", togglePause); $("p-go").addEventListener("click", togglePause);
  $("p-retry").addEventListener("click", retry); $("p-restart").addEventListener("click", empezar); $("p-salir").addEventListener("click", salir);
  document.addEventListener("visibilitychange", () => { if (document.hidden && S && !S.paused && playing() && !S.writing) togglePause(); });

  // ---------------- diálogo ----------------
  let queue = [], onDone = null;
  const NAMES = { mugi: "Mugi", sumi: "Sumi", narra: "" };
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
    $("dialog-skip").hidden = !queue.length;
    S.speaker = l[0]; S.cara = l[3] || "neutral"; S.talkT = l[0] === "narra" ? 0 : reduced() ? 0.8 : 1; if (l[0] === "sumi") S.sumi.mood = ANIMO[S.cara] || "normal"; pintaLinea(); drawRetrato();
    if (l[2]) l[2](false);
  }
  function tickDialog(rdt) {
    if ($("dialog").hidden) return;
    if (letras < texto.length) { const c = texto[Math.floor(letras)]; letras = Math.min(texto.length, letras + rdt * (/[.…,:¿¡]/.test(c) ? 14 : 44)); S.talkT = letras < texto.length && S.speaker !== "narra" ? 0.12 : 0; pintaLinea(); }
    else S.talkT = Math.max(0, S.talkT - rdt);
    drawRetrato();
  }
  function drawRetrato() { if (S.speaker !== "narra") ACT.retrato(pg, S.speaker, { clock: S.t, talk: S.talkT > 0, cara: S.cara }); }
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
    S.scene = scene; $("title").hidden = scene !== "title"; $("end").hidden = scene !== "end"; $("defeat").hidden = scene !== "defeat"; $("btn-pause").hidden = !playing(); hint("");
  }
  function reset() {
    cancelActions(); casting = false; demo = null; intento = ""; releaseAll(); lessonTimers.forEach(clearTimeout); toastTimer = 0; queue = []; onDone = null;
    for (const id of ["dialog", "lesson", "write", "toast", "pause", "defeat"]) $(id).hidden = true;
    $("lesson").classList.remove("repaso"); $("stage").classList.remove("hablando"); document.body.classList.remove("hablando"); $("cine-skip").hidden = true;
    const id = S ? S.fightId + 1 : 1; S = freshState(); S.fightId = id;
  }
  function portada() { go("title"); S.lamina = "banca"; $("start").textContent = store.visto ? "Empezar desde el principio" : "Empezar"; $("directo").hidden = !store.visto; }
  function salir() { reset(); portada(); }
  function empezar() { reset(); startIntro(); }
  function retry() { reset(); startFight(); }
  function repaso(volver) { $("lesson").classList.add("repaso"); openLesson(S.ask, () => { $("lesson").classList.remove("repaso"); volver(); }); }
  $("start").addEventListener("click", empezar); $("directo").addEventListener("click", retry); $("retry").addEventListener("click", retry); $("again").addEventListener("click", retry);
  $("menu").addEventListener("click", salir); $("d-salir").addEventListener("click", salir);
  $("t-repaso").addEventListener("click", () => { $("title").hidden = true; repaso(() => { $("title").hidden = false; }); });
  $("d-repaso").addEventListener("click", () => { $("defeat").hidden = true; repaso(() => { $("defeat").hidden = false; }); });
  for (const k of VOWELS) { const b = document.createElement("button"); b.textContent = k; b.addEventListener("click", () => { lessonKana = k; playLesson(); }); $("lesson-vocales").appendChild(b); }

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

  const linea = (quien, texto, cara) => [quien, texto, null, cara || "neutral"];
  // Cambia de pose con un fundido corto: las poses 02 a 05 comparten la silueta.
  const funde = (f, id, secs) => { f.mezcla = { de: f.pose, k: 0 }; f.pose = id; return tramo(secs, (k) => { f.mezcla = k < 1 ? { ...f.mezcla, k } : null; }); };
  function salpica(x, y, n, col = ["#14264D", "#26457A"], v = 200) { for (let i = 0; i < n; i++) S.parts.push({ x: x + (Math.random() - .5) * 60, y, vx: (Math.random() - .5) * v * 1.6, vy: -Math.random() * v - 40, g: 620, life: .7, max: .7, c: col[i % col.length], r: 4 }); }

  // Un paraguas olvidado, la tinta que lo despierta y el color que se bebe (poses 01 a 05).
  function startIntro() { go("intro"); S.paraguas = { x: CASA, y: 0, k: 1 }; $("cine-skip").textContent = "Saltar la introducción"; $("cine-skip").hidden = false; guion(intro()); }
  function saltaIntro() { if (S.scene !== "intro" || S.fadeTo) return; fadeTo(() => { save({ visto: true }); reset(); startFight(); }); }
  function* intro() {
    const su = S.sumi; yield 0.7;
    yield* dice([linea("mugi", "Mira, alguien olvidó su paraguas."), linea("sumi", "Espera, Mugi. Está goteando tinta.", "preocupacion")]);
    yield tramo(1.3, (k) => { S.charco = k; if (Math.random() < .25) S.parts.push({ x: CASA + (Math.random() - .5) * 120, y: GROUND - 60 - Math.random() * 60, vx: 0, vy: 40, g: 700, life: .5, max: .5, c: "#26457A", r: 4 }); });
    beep(120, 0.5, "sawtooth", 0.03); S.shake = reduced() ? 0 : 4; salpica(CASA, GROUND - 40, 34); su.reac = { mood: "sorpresa", t: 3 };
    const f = S.foe = jefe(); f.pose = "02"; f.sube = 0; yield tramo(0.95, (k) => { f.sube = ease(k); S.paraguas = k < .5 ? { x: CASA, y: 0, k: 1 - k * 2 } : null; if (Math.random() < .5) salpica(CASA, GROUND - 4, 2); }); f.sube = 1; S.charco = 1;
    yield 0.6; yield* dice([linea("mugi", "¡El paraguas me está mirando!", "sorpresa"), linea("sumi", "Es un karakasa: un paraguas viejo que despertó.", "sorpresa")]);
    // el color entra en él desde los bordes
    beep(220, 1.2, "sine", 0.04); let paso = 0;
    S.color.fuera = 1; const abs = funde(f, "03", .9); let listo = false;
    yield tramo(2.4, (k) => { S.color.r = lerp(860, 0, ease(k)); if (!listo) listo = abs(1 / 60); if (paso < 1 && k > .1) paso = 1; for (let i = 0; i < 2; i++) { const a = Math.random() * 6.28, r = S.color.r + 40; S.parts.push({ x: S.color.x + Math.cos(a) * r, y: S.color.y + Math.sin(a) * r, vx: 0, vy: 0, life: .8, max: .8, c: ["#F2A65A", "#EE6A5B", "#6FA0FF", "#8ED9CB"][Math.floor(Math.random() * 4)], r: 4, pull: S.color }); } });
    f.mezcla = null; S.color.r = 0; yield funde(f, "04", .8); beep(90, 0.5, "square", 0.04); S.shake = reduced() ? 0 : 6; S.charco = 0; yield 0.5; f.pose = "05";
    yield* dice([linea("sumi", "Se bebió los colores de la estación.", "preocupacion"), linea("mugi", "Entonces los hacemos salir, trazo a trazo.", "concentracion")]);
    save({ visto: true }); $("cine-skip").hidden = true; comienza();
  }

  // ---------------- combate ----------------
  function startFight() { S.color.r = 0; S.foe = jefe(); comienza(); }
  function comienza() { S.guion = null; S.sumi.mood = "normal"; S.fightId++; S.foe.pose = "05"; pide(); go("fight"); setK(pelea()); }
  // Las cinco vocales salen mezcladas, y no vuelven a repetirse hasta haber pasado todas.
  function pide() {
    if (!S.bolsa.length) { S.bolsa = mezcla(VOWELS); if (S.bolsa[0] === S.ask && S.turno) S.bolsa.push(S.bolsa.shift()); }
    S.ask = S.bolsa.shift(); S.misses = 0;
  }
  const mezcla = (l) => l.map((k) => [Math.random(), k]).sort((a, b) => a[0] - b[0]).map((q) => q[1]);
  // Voz japonesa del propio equipo, solo si está instalada. Nunca usa voces en línea.
  function voz() { try { return speechSynthesis.getVoices().find((v) => /^ja/i.test(v.lang) && v.localService) || null; } catch (e) { return null; } }
  function suena() { const v = voz(); if (!v) return; try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(S.ask); u.voice = v; u.lang = v.lang; u.rate = 0.8; speechSynthesis.speak(u); } catch (e) { /* sin voz */ } }

  function lose() { cancelActions(); limpiaPeligros(); closeWriting(); S.guion = null; S.foe.it = null; S.foe.alt = 0; S.foe.pose = "05"; S.foe.x = CASA; S.foe.giro = 0; S.mugi.y = GROUND; S.mugi.walk = 0; S.mugi.vx = 0; S.mugi.ground = true; S.sumi.reac = null; S.sumi.mood = "normal"; go("defeat"); beep(150, 0.4, "triangle", 0.05); }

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
    $("w-prog").textContent = `Golpe ${S.turno + 1}`;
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
    "あ": "Son tres trazos. El último da la vuelta y cruza el segundo.",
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
  function foeCenter() { const f = S.foe; return { x: f.x, y: GROUND - f.alt - f.h * 0.42 }; }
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
  // El daño se aplica una sola vez por ataque. Menos de 90 %: golpe normal. Desde 90 %: golpe perfecto.
  function hitFoe(exec) {
    const f = S.foe, perfect = exec.profile.grade === "perfect"; if (!f || f.dying) return;
    const c = foeCenter(), dano = perfect ? DANO.perfecto : DANO.normal; f.hp = Math.max(0, f.hp - dano); f.hurt = 1; f.abierto = false; S.shake = exec.reduced ? 0 : perfect ? 8 : 3;
    if (perfect) { spellFX.hit(c.x, c.y, exec.reduced); S.impactStop = exec.reduced ? 0.05 : 0.13; } else S.impactStop = exec.reduced ? 0 : 0.045;
    beep(perfect ? 130 : 180, 0.18, "square", 0.035); if (perfect) beep(660, 0.3, "triangle", 0.03);
    for (let i = 0; i < (perfect ? 22 : 10); i++) spark(c.x, c.y, i % 3 ? "#1B2F63" : perfect ? "#F2C46D" : "#8ED9CB", perfect ? 300 : 170, 0.55, 500);
    S.texts.push({ x: c.x, y: GROUND - f.h - 22, text: "-" + dano, life: 1.1, oro: perfect }); if (perfect) S.texts.push({ x: c.x, y: GROUND - f.h + 14, text: "¡Golpe perfecto!", life: 1.4, oro: true });
    S.sumi.reac = { mood: perfect ? "sorpresa" : "alegria", t: 1.4 }; S.logrados[exec.kana] = Math.max(S.logrados[exec.kana] || 0, exec.score); S.golpes.push(perfect); S.turno++; pide(); limpiaPeligros(); hint("");
    f.pose = perfect ? "22" : "21"; if (f.hp <= 0) victoria(perfect); else setK(perfect ? golpePerfecto() : golpeNormal());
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

  // ---------------- Karakasa ----------------
  // Cada comportamiento es un generador que avanza con el tiempo del juego: mientras se escribe, él también va lento.
  function setK(it) { S.foe.it = { it, w: 0 }; }
  function correK(dt) {
    const f = S.foe, g = f && f.it; if (!g || dt <= 0 || S.guion) return;
    if (typeof g.w === "number") { g.w -= dt; if (g.w > 0) return; } else if (g.w && !g.w(dt)) return;
    const n = g.it.next(); if (S.foe !== f || f.it !== g) return; if (n.done) f.it = null; else g.w = n.value;
  }
  const furia = () => S.foe.hp <= VIDA / 2, prisa = () => furia() ? 0.87 : 1;
  const AYUDA = { salto: "¡Va a saltar! Sal de la marca.", lengua: "¡La lengua! Salta la tinta.", tornado: "¡Tornado! Corre a la izquierda, contra el viento.", lluvia: "¡Lluvia de tinta! Busca el hueco sin marcas." };
  function* pelea() { while (true) { yield* ventana(); yield* ataque(); } }
  // Su descanso: es el momento de escribir. El reloj se detiene mientras se escribe o vuela un ataque.
  function* ventana() {
    const f = S.foe; f.pose = "05"; f.abierto = true; S.grace = 0; hint(coarse() ? `¡Ahora! Toca «Escribir» y escribe «${KANA[S.ask].romaji}».` : `¡Ahora! Pulsa E y escribe «${KANA[S.ask].romaji}».`); suena(); beep(700, 0.09, "sine", 0.03);
    let t = VENTANA; yield (dt) => { if (!busy() && !S.writing && !MA.action) t -= dt; return t <= 0 && !S.writing && !busy(); }; f.abierto = false; hint("");
  }
  function* ataque() {
    const f = S.foe; if (!f.bolsa.length) { f.bolsa = f.ultimo ? mezcla(Object.keys(ATAQUES)) : Object.keys(ATAQUES); if (f.bolsa[0] === f.ultimo) f.bolsa.push(f.bolsa.shift()); }
    const n = f.ultimo = f.bolsa.shift(); hint(AYUDA[n]); beep(330, 0.12, "square", 0.02); yield* ATAQUES[n](f); limpiaPeligros(); f.pose = "05"; hint(""); yield 0.45;
  }
  const bajo = (m = 26) => S.mugi.y > GROUND - m, cerca = (x, r) => Math.abs(S.mugi.x - x) < r;
  function* vuela(f, x, alto, secs) { const x0 = f.x; f.pose = "07"; yield tramo(secs, (k) => { f.x = lerp(x0, x, k); f.alt = 4 * alto * k * (1 - k); }); f.x = x; f.alt = 0; f.pose = "08"; }
  function* aCasa(f) { if (Math.abs(f.x - CASA) < 4) return; f.pose = "06"; yield 0.2; yield* vuela(f, CASA, 90, 0.6); beep(110, 0.1, "triangle", 0.03); salpica(f.x, GROUND - 2, 5, ["#8D93A3", "#5E6577"], 90); yield 0.25; f.pose = "05"; }
  const ATAQUES = {
    // 06 impulso · 07 aire · 08 aterrizaje. La marca sigue a Mugi y queda fija antes del salto.
    *salto(f) {
      for (let v = furia() ? 2 : 1; v; v--) {
        const T = 1.2 * prisa(), z = { x: S.mugi.x, t: 0, r: 72, espera: 0, fin: T + 0.8 }; S.zonas.push(z); f.pose = "06"; let t = 0;
        yield (dt) => { t += dt; if (t < T * 0.7) z.x = lerp(z.x, S.mugi.x, Math.min(1, dt * 9)); return t >= T; };
        beep(420, 0.18, "triangle", 0.04); yield* vuela(f, z.x, 165, 0.8); z.fuera = true;
        S.shake = reduced() ? 0 : 7; beep(80, 0.25, "square", 0.05); salpica(f.x, GROUND - 2, 20, ["#26457A", "#14264D", "#8D93A3"], 210); if (cerca(f.x, 74) && bajo(40)) hurtMugi(); yield 0.5;
      }
      yield* aCasa(f);
    },
    // 09 apunta · 10 prepara · 11 lanzamiento · 12 recupera. La tinta corre por el suelo: se salta.
    *lengua(f) {
      f.pose = "09"; S.zonas.push({ ola: true, x: CASA - 110, t: 0, fin: (furia() ? 1.75 : 1.15) * prisa() + 0.35 }); yield 0.75 * prisa();
      for (let v = furia() ? 2 : 1; v; v--) { f.pose = "10"; yield 0.42 * prisa(); f.pose = "11"; beep(260, 0.16, "sawtooth", 0.04); S.latigos.push({ x: f.x - 120, t: 0 }); yield 0.5; f.pose = "12"; if (v > 1) yield 0.3; }
      yield (dt) => !S.latigos.length; yield 0.35;
    },
    // 13 prepara · 14 abre · 15 giro · 16 mareo. El viento atrae; el refugio queda a la izquierda de la franja.
    *tornado(f) {
      const X = furia() ? 470 : 515; S.banda = { x: X - 118, t: 0, fin: 1.15 * prisa() }; f.pose = "13"; yield 0.95 * prisa(); f.pose = "14"; yield 0.3; f.pose = "15"; S.banda.on = true;
      yield tramo(0.35, (k) => { f.giro = k; }); S.viento = 45; const pega = () => { if (Math.random() < .12) beep(150 + Math.random() * 60, 0.09, "sawtooth", 0.012); if (cerca(f.x, 112)) hurtMugi(); };
      yield tramo(1.35, (k) => { f.x = lerp(CASA, X, ease(k)); pega(); }); let t = 0; yield (dt) => { pega(); return (t += dt) > 0.4; }; yield tramo(1.15, (k) => { f.x = lerp(X, CASA, ease(k)); pega(); });
      S.viento = 0; S.banda = null; yield tramo(0.25, (k) => { f.giro = 1 - k; }); f.giro = 0; f.pose = "16"; f.estrellas = 1; yield 1.1; f.estrellas = 0;
    },
    // 17 carga · 18 se eleva · 19 llueve · 20 desciende. Siempre quedan dos carriles vecinos libres al alcance de Mugi.
    *lluvia(f) {
      f.pose = "17"; yield 0.75 * prisa(); f.pose = "18"; beep(500, 0.3, "sine", 0.03); yield tramo(0.65, (k) => { f.alt = 95 * ease(k); }); f.pose = "19"; const n = furia() ? 4 : 3, carril = (i) => 200 + i * 84;
      for (let o = 0; o < n; o++) {
        const T = 1.3 * prisa(), libres = [0, 1, 2, 3, 4].filter((i) => Math.abs(carril(i) + 42 - S.mugi.x) < 175 && i !== S.hueco), h = S.hueco = libres[Math.floor(Math.random() * libres.length)] ?? 0;
        for (let i = 0; i < 6; i++) if (i !== h && i !== h + 1) { const z = { x: carril(i), t: 0, r: 28, espera: 0, fin: T }; S.zonas.push(z); S.gotas.push({ x: z.x, y: 30, t: 0.5 - T, zona: z }); }
        let t = 0; yield (dt) => { t += dt; f.alt = 95 + Math.sin(t * 5) * 5; return t > T + 0.18; };
      }
      f.pose = "20"; const a0 = f.alt; yield tramo(0.6, (k) => { f.alt = a0 * (1 - ease(k)); }); f.alt = 0; beep(110, 0.1, "triangle", 0.03); yield 0.3;
    }
  };
  // 21: golpe normal, vuelve enseguida. 22 y 23: golpe perfecto, retrocede y queda aturdido.
  function* golpeNormal() { const f = S.foe, x0 = f.x; f.pose = "21"; yield tramo(0.36, (k) => { f.x = x0 + Math.sin(k * Math.PI) * 9; }); f.x = x0; f.pose = "05"; yield 0.35; aviso(); yield* ataque(); yield* pelea(); }
  function* golpePerfecto() { const f = S.foe; f.pose = "22"; yield tramo(0.42, (k) => { f.x = CASA + 44 * (1 - (1 - k) ** 3); }); f.pose = "23"; f.estrellas = 1; yield 1.7; f.estrellas = 0; yield* aCasa(f); aviso(); yield 0.2; yield* ataque(); yield* pelea(); }
  function aviso() { if (furia() && !S.avisada) { S.avisada = true; toast("Sumi: «Se está cansando. ¡Cuidado, ahora va más rápido!»", 2.6); } }

  // Al agotarse la vida suelta los colores (24) y vuelve a ser un paraguas (01).
  function victoria(perfecto) {
    const f = S.foe; f.it = null; f.dying = 0.001; f.abierto = false; limpiaPeligros(); go("victoria"); save({ ganado: true }); S.mugi.hearts = Math.max(1, S.mugi.hearts);
    guion((function* () {
      f.pose = perfecto ? "22" : "21"; const x0 = f.x; yield tramo(0.45, (k) => { f.x = x0 + 30 * (1 - (1 - k) ** 2); }); f.pose = "23"; f.estrellas = 1; yield 1.1; f.estrellas = 0; yield () => !busy() && !MA.action;
      yield funde(f, "24", 0.35); S.color.x = f.x; S.color.y = GROUND - 120; S.color.fuera = 0; beep(440, 0.5, "sine", 0.05); yield tramo(0.7, (k) => { f.brillo = k; });
      S.sumi.reac = { mood: "sorpresa", t: 2.6 }; for (const [i, q] of [523, 659, 784, 1046].entries()) setTimeout(() => S.scene === "victoria" && beep(q, 0.6, "sine", 0.045), i * 230); S.petalos = 1;
      yield tramo(2.7, (k) => { S.color.r = TODO * k ** 1.5; if (S.color.r < 900) for (let i = 0; i < 3; i++) { const a = Math.random() * 6.28; S.parts.push({ x: S.color.x + Math.cos(a) * S.color.r, y: S.color.y + Math.sin(a) * S.color.r, vx: Math.cos(a) * 60, vy: Math.sin(a) * 60, life: .7, max: .7, c: ["#F2C46D", "#EE6A5B", "#6FA0FF", "#8ED9CB", "#F4F1E9"][i + Math.floor(Math.random() * 3)], r: 4 }); } });
      S.color.r = TODO; yield 0.3; S.destello = 0.3; beep(1046, 0.3, "sine", 0.04); S.paraguas = { x: f.x, y: 34, k: 1 }; S.foe = null; yield tramo(0.35, (k) => { S.paraguas.y = 34 * (1 - k * k); }); beep(200, 0.08, "triangle", 0.04); yield 0.4;
      playAction("expression_happy"); yield () => !MA.action; S.sumi.mood = "alegria";
      yield* dice([linea("mugi", "¡Volvieron los colores!", "alegria"), linea("sumi", "Y él vuelve a ser un paraguas.", "alegria"), linea("mugi", "Vamos a llevarlo a objetos perdidos. Alguien lo debe estar buscando.")]);
      yield 0.4; fadeTo(fin);
    })());
  }
  function fin() {
    S.guion = null; S.lamina = "humano"; S.color.x = 480; S.color.y = 300; S.color.r = 0; S.revela = 0; go("end"); const p = S.golpes.filter(Boolean).length;
    $("end-text").textContent = `Karakasa volvió a ser un paraguas con ${S.golpes.length} ${S.golpes.length === 1 ? "golpe" : "golpes"}: ${p === 1 ? "1 perfecto" : p + " perfectos"}.`; $("end-vocales").textContent = "";
    for (const k of VOWELS) { const d = document.createElement("span"); d.className = "cell " + (S.logrados[k] ? "done" : ""); d.textContent = k; const q = document.createElement("small"); q.textContent = S.logrados[k] ? S.logrados[k] + " %" : "–"; const c = document.createElement("div"); c.append(d, q); $("end-vocales").appendChild(c); }
  }

  // ---------------- peligros ----------------
  const safe = () => S.writing || S.grace > 0 || busy() || !$("dialog").hidden || !$("lesson").hidden || !!S.guion; // escribir nunca cuesta corazones
  const limpiaPeligros = () => { S.zonas = []; S.gotas = []; S.latigos = []; S.banda = null; S.viento = 0; if (S.foe) S.foe.giro = 0; };
  function updateHazards(gdt) {
    if (S.guion || S.scene !== "fight") return; const box = bodyAt(S.mugi);
    for (const z of S.zonas) z.t += gdt; S.zonas = S.zonas.filter((z) => z.t < z.fin + 0.1 && !z.fuera); if (S.banda) S.banda.t += gdt;
    for (const g of S.gotas) {
      g.t += gdt; if (g.t < 0) continue; g.y = lerp(30, GROUND - 6, Math.min(1, g.t / 0.5) ** 1.6); const toca = Math.abs(g.x - S.mugi.x) < 32 && g.y + 10 > box.t && g.y < box.b;
      if (toca || g.t >= 0.5) { g.fuera = g.zona.fuera = true; salpica(g.x, Math.min(g.y, GROUND - 4), 7, undefined, 130); if (toca) hurtMugi(); }
    }
    S.gotas = S.gotas.filter((g) => !g.fuera);
    for (const w of S.latigos) { w.t += gdt; w.x -= 430 * gdt; if (!w.toco && cerca(w.x, 34) && bajo(30)) { w.toco = true; hurtMugi(); } } S.latigos = S.latigos.filter((w) => w.x > -60);
    if (S.viento && !safe()) S.mugi.x = clamp(S.mugi.x + S.viento * gdt, MIN_X, MAX_X);
  }
  function hurtMugi() {
    const mu = S.mugi; if (mu.inv > 0 || safe() || S.scene !== "fight") return;
    mu.hearts--; mu.inv = 1.8; mu.flash = 1; S.golpe = 0.5; S.corazon = { i: mu.hearts, t: 0 }; S.sumi.reac = { mood: "sorpresa", t: 0.9 }; S.shake = reduced() ? 0 : 5; beep(140, 0.2, "square", 0.05); if (mu.hearts <= 0) lose();
  }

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
  function frame(now) { const rdt = Math.min(0.05, (now - (last || now)) / 1000); last = now; if (!S.paused) { S.t += cinematic.active || S.impactStop ? 0 : rdt; tick(rdt); } draw(); requestAnimationFrame(frame); }
  const vertical = () => innerWidth < 700 && innerHeight > innerWidth, LIFT = () => vertical() ? 0 : 66;
  function fadeTo(fn) { S.fadeTo = fn; }
  function tick(rdt) {
    if (S.fadeTo) { S.fade = Math.min(1, S.fade + rdt * 3); if (S.fade >= 1) { const f = S.fadeTo; S.fadeTo = null; f(); S.fade = 1; } } else S.fade = Math.max(0, S.fade - rdt * 2.5);
    if (cinematic.active) { cinematic.update(rdt); $("cine-skip").textContent = "Saltar cinemática · Esc"; $("cine-skip").hidden = !cinematic.active; $("stage").classList.toggle("cinematic-playing", cinematic.active); return; }
    if (S.impactStop > 0) { S.impactStop = Math.max(0, S.impactStop - rdt); return; }
    S.timeScale = lerp(S.timeScale, S.targetScale, Math.min(1, rdt * 12)); const gdt = $("lesson").hidden ? rdt * S.timeScale : 0; S.gt += gdt;
    if (toastTimer > 0) { toastTimer -= rdt; if (toastTimer <= 0) $("toast").hidden = true; }
    tickDialog(rdt); tickDemo(rdt); if (!S.writing) S.grace = Math.max(0, S.grace - gdt); S.golpe = Math.max(0, S.golpe - rdt); S.destello = Math.max(0, S.destello - rdt); S.shake = Math.max(0, S.shake - rdt * 22);
    if (S.corazon) { S.corazon.t += rdt; if (S.corazon.t > 0.9) S.corazon = null; }
    if (S.scene === "end" && S.color.r < TODO) { S.revela += rdt / 2.6; S.color.r = TODO * Math.min(1, S.revela) ** 1.6; }
    correGuion(rdt); const sc = S.scene, mu = S.mugi, f = S.foe;
    if (f) { f.t += gdt; f.hurt = Math.max(0, f.hurt - rdt * 3); f.hpv = f.hpv > f.hp ? Math.max(f.hp, f.hpv - rdt * 22) : f.hp; }
    if (playing()) {
      const libre = sc === "fight" && $("dialog").hidden && $("lesson").hidden && !S.writing && !MA.action && !S.attack && !S.fadeTo && !S.guion; moveMugi(gdt, libre, MIN_X, MAX_X); S.sumi.lado = 1; S.sumi.giro = 0; moveSumi(gdt, S.sumi.meta ?? sigueSumi([64, 520]));
      if (sc === "fight") { correK(gdt); if (S.scene === "fight") updateHazards(gdt); }
    }
    updateProjectiles(rdt); spellFX.update(rdt); impacts.update(rdt); jumpAnim.update(gdt, mu); updateMugiAnim($("lesson").hidden ? rdt : 0); attackMotion.update(rdt);
    life.update(rdt, { tip: brushTip(), floor: mu.y, idle: MA.state === "idle", ground: mu.ground, walk: MA.state === "walk", writing: S.writing, vx: mu.vx });
    S.lift = lerp(S.lift, !$("dialog").hidden ? LIFT() : 0, Math.min(1, rdt * 7)); if (Math.abs(S.lift) < 0.3) S.lift = 0;
    if (S.petalos && Math.random() < rdt * 9) S.parts.push({ x: Math.random() * W, y: -10, vx: -30 - Math.random() * 30, vy: 45 + Math.random() * 30, g: 0, life: 7, max: 2, c: Math.random() < .5 ? "#8FA8FF" : "#F3B5C8", r: 4 });
    for (const p of S.parts) { p.life -= gdt; if (p.pull) { p.x = lerp(p.x, p.pull.x, Math.min(1, rdt * 4)); p.y = lerp(p.y, p.pull.y, Math.min(1, rdt * 4)); continue; } p.vy += (p.g || 0) * gdt; p.x += p.vx * gdt; p.y += p.vy * gdt; } S.parts = S.parts.filter((p) => p.life > 0);
    for (const t of S.texts) { t.y -= 34 * rdt; t.life -= rdt; } S.texts = S.texts.filter((t) => t.life > 0);
  }

  // ---------------- dibujo ----------------
  function draw() {
    resize(); syncHud(); const kd = cv.width / W, snap = (v) => Math.round(v * kd) / kd, t = S.t, f = S.foe, q = S.color; ctx.save(); ctx.clearRect(0, 0, W, H);
    if (S.lamina) { KAR.lamina(ctx, S.lamina, W, H, 1.03, reduced() ? 0 : Math.sin(t * .12) * 10); if (q.r < TODO) { KAR.gris(ctx, W, H, q.x, q.y, q.r); borde(q, t); } drawFade(); ctx.restore(); return; }
    if (S.shake) ctx.translate(snap((Math.random() - 0.5) * S.shake), snap((Math.random() - 0.5) * S.shake));
    const alto = snap(S.lift); ctx.save(); ctx.translate(0, -alto); KAR.estacion(ctx, W, H, q.r <= 0);
    if (q.r > 0 && q.r < TODO) { KAR.gris(ctx, W, H, q.x, q.y, q.r); if (q.r > 0) borde(q, t); }
    if (S.charco > 0) charco(CASA, S.charco, t); if (S.banda) banda(S.banda, t);
    if (S.paraguas) { ACT.shadow(ctx, S.paraguas.x, GROUND, 74); KAR.dibuja(ctx, "01", S.paraguas.x, S.paraguas.y, { alfa: S.paraguas.k }); }
    if (f) drawKarakasa(f, t);
    for (const z of S.zonas) if (z.ola) drawZona(z, t);
    if (S.sumi.prof > 0.05) { unaSumi(t); drawMugi(S.mugi, t); } else { unaSumi(t); drawMugi(S.mugi, t); }
    for (const z of S.zonas) if (!z.ola) drawZona(z, t);
    for (const w of S.latigos) latigo(w); for (const g of S.gotas) if (g.t >= 0) drawGotita(g.x, g.y - 4, 13, true);
    if (S.viento) viento(t);
    for (const p of S.projectiles) VOC.drawProjectile(ctx, p, paintGlyph); if (S.attack && S.attack.handoff) paintInk(S.attack.ink, S.attack.anchor.x, S.attack.anchor.y, 120); impacts.draw(ctx); spellFX.draw(ctx);
    for (const p of S.parts) dot(p); ctx.globalAlpha = 1;
    for (const e of S.texts) { ctx.globalAlpha = Math.min(1, e.life * 2); rotulo(e.text, clamp(e.x, 150, W - 150), e.y, e.oro ? 32 : 28, e.oro ? "#F2C46D" : "#F4F1E9"); } ctx.globalAlpha = 1;
    if (f && f.abierto && !S.writing && !busy()) sonido(f); ctx.restore();
    if (alto > 0) { ctx.fillStyle = "#241F1D"; ctx.fillRect(0, H - alto, W, alto + 1); }
    if (S.timeScale < 0.9) { ctx.fillStyle = `rgba(22,31,43,${0.35 * Math.min(1, (1 - S.timeScale) / (1 - SLOW))})`; ctx.fillRect(0, 0, W, H); }
    if (S.scene === "fight") { corazones(S.mugi, t); barra(f); }
    if (S.destello > 0) { ctx.fillStyle = `rgba(255,255,255,${S.destello / 0.3 * (reduced() ? .25 : .7)})`; ctx.fillRect(0, 0, W, H); }
    cinematic.draw(ctx, W, H); drawFade(); ctx.restore();
  }
  function rotulo(s, x, y, n, col) { ctx.fillStyle = col; ctx.strokeStyle = "#161F2B"; ctx.lineWidth = 6; ctx.lineJoin = "round"; ctx.textAlign = "center"; ctx.font = `800 ${n}px 'M PLUS Rounded 1c', sans-serif`; ctx.strokeText(s, x, y); ctx.fillText(s, x, y); }
  function borde(q, t) { if (q.r > 1100) return; const n = Math.max(18, Math.round(q.r / 7)); for (let i = 0; i < n; i++) { const a = i / n * 6.283 + t * .4, r = q.r + Math.sin(i * 7.3 + t * 5) * 7; ctx.fillStyle = ["#F2C46D", "#8ED9CB", "#EE8A6B", "#8FA8FF"][i % 4]; ctx.fillRect(Math.round(q.x + Math.cos(a) * r) - 3, Math.round(q.y + Math.sin(a) * r) - 3, 6, 6); } }
  function charco(x, k, t) { ctx.fillStyle = "#0E1B3A"; const w = 120 * k; for (let i = -10; i <= 10; i++) { const h = Math.round(Math.sqrt(1 - (i / 10.5) ** 2) * 9) * 2; ctx.fillRect(Math.round(x + i * w / 10 - w / 20), GROUND + 2 - h / 2, Math.ceil(w / 10) + 1, h); } ctx.fillStyle = "#4C78C8"; for (let i = 0; i < 4; i++) ctx.fillRect(Math.round(x - w * .6 + i * w * .4 + Math.sin(t * 2 + i) * 3), GROUND + (i % 2) * 4, 12 * k, 2); }
  function drawKarakasa(f, t) {
    const quieto = f.pose === "05" && !f.it?.salta && f.alt === 0 && S.scene !== "defeat", bote = quieto && !reduced() && !S.impactStop ? Math.round(Math.abs(Math.sin(f.t * 2.6)) * 5) : 0, alt = f.alt + bote, giro = f.giro > 0;
    const vibra = S.impactStop > 0 ? (Math.floor(performance.now() / 28) % 2 ? 3 : -3) : giro && !reduced() ? Math.round(Math.sin(t * 46) * 2) : 0, x = f.x + vibra;
    ACT.shadow(ctx, f.x, GROUND, lerp(82, 46, Math.min(1, alt / 190)));
    if (f.brillo) { const g = ctx.createRadialGradient(f.x, GROUND - 120, 10, f.x, GROUND - 120, 210); g.addColorStop(0, `rgba(255,236,180,${.75 * f.brillo})`); g.addColorStop(1, "rgba(255,236,180,0)"); ctx.fillStyle = g; ctx.fillRect(f.x - 210, GROUND - 330, 420, 420); }
    if (giro) estelas(f, t, false); const o = { golpe: Math.min(reduced() ? .3 : .55, f.hurt * .9), sube: f.sube };
    if (f.mezcla) KAR.dibuja(ctx, f.mezcla.de, x, alt, o); KAR.dibuja(ctx, f.pose, x, alt, { ...o, alfa: f.mezcla ? f.mezcla.k : 1 }); if (giro) estelas(f, t, true);
    if (f.estrellas) for (let i = 0; i < 4; i++) { const a = (reduced() ? 0 : t * 3.4) + i * 1.571, sx = Math.round(f.x + Math.cos(a) * 62), sy = Math.round(GROUND - f.h + 6 + Math.sin(a) * 13); ctx.fillStyle = "#161F2B"; ctx.fillRect(sx - 9, sy - 4, 18, 8); ctx.fillRect(sx - 4, sy - 9, 8, 18); ctx.fillStyle = i % 2 ? "#F2C46D" : "#F4F1E9"; ctx.fillRect(sx - 7, sy - 2, 14, 4); ctx.fillRect(sx - 2, sy - 7, 4, 14); }
    if (S.scene === "fight" && ["06", "09", "10", "13", "14", "17"].includes(f.pose)) rotulo("!", f.x, GROUND - f.h - 14, 38, "#F2A65A");
  }
  // La velocidad del giro la dan las estelas: el dibujo del paraguas no se estira ni se gira.
  function estelas(f, t, delante) {
    ctx.save(); for (let j = 0; j < 6; j++) { const y = GROUND - f.alt - 24 - j * 38, r = [46, 60, 84, 118, 138, 96][j], n = 22; for (let i = 0; i < n; i++) { const a = i / n * 6.283 + (reduced() ? 0 : t * (9 + j)) + j, s = Math.sin(a); if (s > 0 !== delante || (i + j) % 11 > 6) continue; ctx.globalAlpha = f.giro * (delante ? .85 : .45) * (.35 + .65 * Math.abs(s)); ctx.fillStyle = ["#F4F1E9", "#8ED9CB", "#7FA0E0"][(i + j) % 3]; ctx.fillRect(Math.round(f.x + Math.cos(a) * r) - 7, Math.round(y + s * 13) - 2, 14, 4); } } ctx.restore();
  }
  function banda(b, t) {
    const k = Math.min(1, b.t / b.fin), late = b.on || k < .75 ? 1 : Math.floor(t * 12) % 2; ctx.save(); ctx.globalAlpha = .3; ctx.fillStyle = "#EE6A5B"; ctx.fillRect(b.x, GROUND - 10, MAX_X + 60 - b.x, 26); ctx.globalAlpha = 1; ctx.fillStyle = late ? "#EAA078" : "#F4F1E9"; for (let x = b.x; x < MAX_X + 60; x += 22) { ctx.fillRect(x, GROUND - 12, 13, 4); ctx.fillRect(x, GROUND + 14, 13, 4); } ctx.fillRect(b.x - 4, GROUND - 12, 5, 30);
    const d = reduced() ? 0 : Math.floor(t * 5) % 3 * 6; for (let i = 0; i < 3; i++) { const x = b.x - 40 - i * 26 - d; ctx.fillStyle = "#161F2B"; for (let j = -4; j <= 4; j++) ctx.fillRect(x + Math.abs(j) * 3 - 2, GROUND + 3 + j * 3, 13, 4); ctx.fillStyle = "#8ED9CB"; for (let j = -3; j <= 3; j++) ctx.fillRect(x + Math.abs(j) * 3, GROUND + 3 + j * 3, 9, 3); } ctx.restore();
  }
  function viento(t) { ctx.save(); for (let i = 0; i < 16; i++) { const v = 300 + i % 4 * 70, x = ((reduced() ? 0 : t * v) + i * 173) % 700, y = 180 + (i * 67) % 240; ctx.globalAlpha = .5 * Math.sin(Math.min(1, x / 700) * Math.PI); ctx.fillStyle = i % 2 ? "#F4F1E9" : "#A9C4E8"; ctx.fillRect(Math.round(x), y, 34 + i % 3 * 14, 3); } ctx.restore(); }
  // Lengüetazo de tinta: es un proyectil aparte, la lengua del dibujo no se estira.
  const CRESTA = [[-30, 4, 10], [-24, 16, 16], [-18, 27, 20], [-12, 35, 22], [-6, 42, 30], [0, 44, 44], [6, 41, 41], [12, 35, 35], [18, 28, 28], [24, 21, 21], [30, 15, 15], [36, 10, 10], [42, 6, 6]]; // x, altura del borde de arriba, alto de la columna
  function latigo(w) {
    const x = Math.round(w.x), f = Math.floor(w.t * 14) % 2 * 2, y = GROUND + 4, capa = (e, c, r = 0) => { ctx.fillStyle = c; for (const [dx, a, h] of CRESTA) if (h > r * 2) ctx.fillRect(x + dx - e, y - a - (dx < 6 ? f : 0) - e + r, 6 + e * 2, h - r * 2 + e * 2); };
    for (let i = 0; i < 8; i++) { ctx.fillStyle = i % 2 ? "#26457A" : "#14264D"; ctx.fillRect(x + 50 + i * 16, y - 4 - (i * 7 + f * 3) % 9, 12 - i, 4); }
    capa(3, "#F4F1E9"); capa(0, "#14264D"); capa(0, "#26457A", 5); ctx.fillStyle = "#D5434C"; for (const [dx, a, h] of CRESTA.slice(3, 11)) ctx.fillRect(x + dx, y - a - f + 9, 6, Math.min(6, h / 4)); ctx.fillStyle = "#8ED9CB"; ctx.fillRect(x - 6, y - 40 - f, 12, 3); ctx.fillRect(x + 6, y - 37 - f, 6, 3);
  }
  function sonido(f) { const x = f.x, y = 138 + (reduced() ? 0 : Math.round(Math.sin(S.t * 4) * 3)); ctx.fillStyle = "#161F2B"; ctx.fillRect(x - 34, y - 32, 68, 62); for (let i = 0; i < 4; i++) ctx.fillRect(x - 12 + i * 3, y + 30 + i * 3, 24 - i * 6, 3); ctx.fillStyle = "#F4F1E9"; ctx.fillRect(x - 30, y - 28, 60, 54); ctx.fillStyle = "#22303F"; ctx.textAlign = "center"; ctx.font = "800 42px 'M PLUS Rounded 1c', sans-serif"; ctx.fillText(KANA[S.ask].romaji, x, y + 11); }
  function barra(f) {
    if (!f) return; const chica = cv.clientWidth < 560, w = chica ? 176 : 200, h = chica ? 20 : 14, x = chica ? 608 : 668, y = chica ? 40 : 34; ctx.textAlign = "left"; ctx.font = `800 ${chica ? 25 : 17}px 'M PLUS Rounded 1c', sans-serif`; ctx.lineWidth = 5; ctx.strokeStyle = "#161F2B"; ctx.fillStyle = "#F4F1E9"; ctx.strokeText("Karakasa", x, y - 8); ctx.fillText("Karakasa", x, y - 8);
    ctx.fillStyle = "#161F2B"; ctx.fillRect(x - 4, y - 4, w + 8, h + 8); ctx.fillStyle = "#3A2A38"; ctx.fillRect(x, y, w, h); ctx.fillStyle = "#F4F1E9"; ctx.fillRect(x, y, w * f.hpv / VIDA, h); ctx.fillStyle = furia() ? "#F2A65A" : "#D5434C"; ctx.fillRect(x, y, w * f.hp / VIDA, h); ctx.fillStyle = "rgba(255,255,255,.28)"; ctx.fillRect(x, y, w * f.hp / VIDA, 3); ctx.fillStyle = "#161F2B"; ctx.fillRect(x + w / 2 - 1, y, 2, h);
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

  function drawGotita(x, y, r, cae) {
    x = Math.round(x); y = Math.round(y); const cap = (q, c) => { ctx.fillStyle = c; for (let i = -q; i < q; i += 3) { const w = Math.round(Math.sqrt(Math.max(0, q * q - i * i)) / 3) * 3; if (w) ctx.fillRect(x - w, y + i, w * 2, 3); } };
    const cola = (q, c) => { ctx.fillStyle = c; for (let i = 0; i < 4; i++) { const w = q - i * 3; if (w > 0) ctx.fillRect(x - w, cae ? y - r - i * 5 : y + r + i * 5 - 5, w * 2, 6); } };
    cola(11, "#F4F1E9"); cap(r + 4, "#F4F1E9"); cola(8, "#161F2B"); cap(r + 1, "#161F2B"); cola(5, "#3B53B8"); cap(r - 2, "#3B53B8"); ctx.fillStyle = "#7C6BE0"; ctx.fillRect(x - 6, y + 4, 12, 3); ctx.fillStyle = "#8ED9CB"; ctx.fillRect(x - 8, y - 7, 5, 6);
  }

  function corazones(mu, t) {
    const k = cv.clientWidth < 560 ? 3 : 2, w = 19 * k, h = 17 * k;
    for (let i = 0; i < 3; i++) {
      let x = 14 + i * (w - k), y = 12; const c = S.corazon && S.corazon.i === i ? S.corazon.t : -1, lleno = i < mu.hearts;
      if (c >= 0 && c < 0.45) { x += Math.round(Math.sin(c * 60) * 2) * k / 2; y -= Math.round(Math.sin(c / 0.45 * Math.PI) * 4); } // solo se mueve el que cambió
      ctx.imageSmoothingEnabled = false; ctx.drawImage(c >= 0 && c < 0.3 && Math.floor(c * 16) % 2 === 0 || lleno ? KAR.IMG.corazon : KAR.IMG.corazon_vacio, x, y, w, h);
      if (c >= 0.1) { const q = (c - 0.1) / 0.8; ctx.globalAlpha = 1 - q; ctx.fillStyle = "#EE6A5B"; for (let j = 0; j < 6; j++) { const a = j * 1.05; ctx.fillRect(Math.round(x + w / 2 + Math.cos(a) * 26 * q), Math.round(y + h / 2 + Math.sin(a) * 22 * q + 20 * q * q), 4, 4); } ctx.globalAlpha = 1; }
    }
  }

  const dot = (p) => { ctx.globalAlpha = clamp(p.life / p.max, 0, 1); ctx.fillStyle = p.c; const r = Math.round(p.r * 1.7); ctx.fillRect(Math.round(p.x - r / 2), Math.round(p.y - r / 2), r, r); };
  function drawFade() { if (S.fade > 0) { ctx.fillStyle = `rgba(11,18,28,${S.fade})`; ctx.fillRect(0, 0, W, H); } }
  function unaSumi(t) {
    const sm = S.sumi, yf = Math.round(20 * ease(clamp(sm.prof, 0, 1))); ACT.shadow(ctx, sm.x, GROUND - yf, 66);
    ACT.drawSumi(ctx, sm.x, sm.y - yf, { quieta: !reduced(), frame: sm.walk ? ((Math.floor(sm.road / ACT.STRIDE) % 12) + 12) % 12 : 11, mood: sm.reac ? sm.reac.mood : S.writing ? "concentracion" : sm.mood, talk: S.speaker === "sumi" && S.talkT > 0, callada: S.speaker && S.speaker !== "sumi", clock: t, face: sm.f });
  }
  function drawMugi(mu, t) {
    ACT.shadow(ctx, mu.x, GROUND, mu.ground ? 72 : 54); if (mu.inv > 0 && Math.floor(t * 12) % 2 === 0 && !S.writing && S.scene === "fight") return; const o = { talk: S.speaker === "mugi" && S.talkT > 0 };
    if (MA.view) ACT.drawMugi(ctx, MA.view, mu.x, mu.y, t, o); else if (anim.clip) { drawAura(mu); SPR.draw(ctx, anim.clip, anim.frame, mu.x + attackMotion.offset.x, mu.y + attackMotion.offset.y, mu.f); } else ACT.drawMugi(ctx, { kind: "idle", f: life.idle.frameFor("idle") }, mu.x, mu.y, t, o);
    life.brush.draw(ctx);
  }
  function drawAura(mu) {
    const a = attackMotion.exec; if (!a || a.profile.grade !== "perfect" || a.shots) return;
    const k = Math.min(1, attackMotion.age / 0.85), x = mu.x + attackMotion.offset.x, y = mu.y - 78;
    ctx.save(); ctx.globalAlpha = 0.3 * k; ctx.strokeStyle = "#8ED9CB"; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(x, y, 30 + 40 * k, 16 + 40 * k, -0.25, 0, 7); ctx.stroke();
    for (let i = 0; i < 6; i++) { const q = i * Math.PI / 3 + attackMotion.age * 2, r = 45 + 18 * k; ctx.fillStyle = i % 2 ? "#F2C46D" : "#8ED9CB"; ctx.fillRect(Math.round(x + Math.cos(q) * r), Math.round(y + Math.sin(q) * r), 3, 3); } ctx.restore();
  }

  // Las vocales ya logradas en este combate, por su sonido: nunca muestra la letra que hay que recordar.
  const cells = VOWELS.map(() => { const c = document.createElement("span"); c.className = "cell"; $("placa-cells").appendChild(c); return c; });
  let hudKey = "", actKey = "?";
  function syncHud() {
    document.body.classList.toggle("en-menu", !playing() || S.paused);
    const show = S.scene === "fight", key = [show, Object.keys(S.logrados).join("")].join("|");
    if (key !== hudKey) { hudKey = key; $("placa").hidden = !show; cells.forEach((c, i) => { c.textContent = KANA[VOWELS[i]].romaji; c.className = "cell " + (S.logrados[VOWELS[i]] ? "done" : ""); }); }
    const act = canWrite() ? "Escribir" : ""; if (act !== actKey) { actKey = act; $("btn-act").hidden = !act; $("btn-act").textContent = act; if (!act) input.act = false; }
  }
  $("cine-skip").addEventListener("click", () => { if (S.scene === "intro") saltaIntro(); else cinematic.skip(); });

  // ---------------- carga ----------------
  function warmUp() {
    const w = new self.MugiCinematic.Controller(); w.assets = cinematic.assets; w.ready = true;
    if (w.start({}, templateGlyph("あ"), null, { exitTarget: { x: 300, y: 340 } })) for (const t of [0.1, 0.4, 0.7, 1, 1.52, 2.1, 2.5]) { w.t = t; w.draw(ctx, W, H); }
  }
  async function attempt() {
    $("loading-text").textContent = "Cargando la estación…"; $("loading-retry").hidden = true;
    const fonts = Promise.race([document.fonts ? document.fonts.ready : 0, new Promise((r) => setTimeout(r, 4000))]);
    try { const [a, b] = await Promise.all([SPR.load(), cinematic.load(), ACT.load(), KAR.load(), fonts]); if (!a || !b) throw new Error(SPR.state.error || cinematic.error); }
    catch (e) { $("loading-text").textContent = "No se pudieron cargar los dibujos. Revisa que el servidor siga encendido."; $("loading-retry").hidden = false; return; }
    SPR.state.scale = U; S = freshState(); resize(); warmUp(); for (const id in KAR.K) KAR.dibuja(ctx, id, 480, 0); portada(); $("loading").hidden = true; requestAnimationFrame(frame);
  }
  $("loading-retry").addEventListener("click", attempt);
  attempt();
}
