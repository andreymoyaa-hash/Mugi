/*
 * Demo conjunta de caminata. Los sprites se reproducen con js/sprites.js (el sistema de Mugi en v14)
 * y el fondo con js/fondos.js (copia sin cambios). Aquí solo están los modos y el panel.
 */
(async function () {
  const W = 960, H = 540, GROUND = 440, CELDA = 384, CUADRO_MS = 80;
  const INICIO = 420, FIN = 1990;     // la escalera empieza en 2035: la caminata termina antes
  const $ = (id) => document.getElementById(id);
  const cv = $("game"), ctx = cv.getContext("2d");
  const FONDO = self.MugiFondos.FONDOS.prueba;

  const mugiSpr = crearSprites({ base: "art/mugi/", clips: ["walk", "idle"] });
  const sumiSpr = crearSprites({ base: "art/sumi/", clips: ["walk"], ajustes: true });
  const [okM, okS] = await Promise.all([mugiSpr.load(), sumiSpr.load(), self.MugiFondos.ready]);
  if (!okM || !okS) { $("aviso").textContent = "No se pudieron cargar los dibujos. Abrí la demo con abrir-demo.cmd."; return; }
  const ESCALA = mugiSpr.state.scale;

  const est = { modo: "conjunta", pausa: false, vel: 1, desfase: false, distancia: 140, paso: 110, zona: "cuerpo",
    fondo: true, anclas: false, suelo: false, derecha: false, velo: 0, reinicia: false };
  const m = { x: INICIO, camina: true, anim: new mugiSpr.Player() };
  const s = { x: INICIO - est.distancia, v: 0, camina: true, anim: new sumiSpr.Player() };
  const vida = new self.MugiLife.Controller();
  m.anim.set("walk"); s.anim.set("walk");

  const retraso = () => est.desfase ? +$("cuantos").value : 0;
  // Sumi repite el ciclo de Mugi, con el desfase elegido.
  function alinear() { s.anim.frame = (m.anim.frame + 12 - retraso()) % 12; s.anim.t = m.anim.t; }
  function colocar() { m.x = INICIO; s.x = INICIO - est.distancia; s.v = 0; }
  function modo(id) {
    est.modo = id; est.velo = 0; est.reinicia = false; est.derecha = false;
    colocar();
    m.camina = s.camina = id !== "manual";
    m.anim.set(m.camina ? "walk" : "idle", { restart: true }); s.anim.set("walk", { restart: true });
    if (m.camina) alinear(); else s.anim.frame = 0;
    panel();
  }

  // ---------------- avance ----------------
  function actualizar(dt) {
    const ms = dt * 1000;
    if (est.modo === "conjunta") {
      m.x += est.paso * dt; s.x = m.x - est.distancia;
      m.anim.advance(ms); s.anim.advance(ms);
    } else if (est.modo === "manual") manual(dt, ms);
    else { m.anim.advance(ms); s.anim.advance(ms); }
    // al llegar a la escalera se oscurece y se vuelve al comienzo del andén, sin cortar el ciclo
    if (m.x >= FIN && est.modo === "conjunta" || est.modo === "manual" && m.x >= FIN && !s.camina) est.reinicia = true;
    if (est.reinicia) { est.velo = Math.min(1, est.velo + dt * 3); if (est.velo === 1) { est.reinicia = false; colocar(); } }
    else est.velo = Math.max(0, est.velo - dt * 3);
    const c = m.anim.info(), pista = self.MUGI_BRUSH_TRACKS[m.anim.clip][m.anim.frame];
    const p = pista && mugiSpr.clipToFoot(c.id, pista.x, pista.y);
    vida.update(dt, { tip: p && { x: m.x + p.x, y: GROUND + p.y }, floor: GROUND, idle: !m.camina, walk: m.camina, ground: true, vx: m.camina ? est.paso : 0 });
  }
  function manual(dt, ms) {
    m.camina = est.derecha && m.x < FIN && !est.reinicia;
    if (m.camina) { m.x = Math.min(FIN, m.x + est.paso * dt); m.anim.set("walk"); m.anim.advance(ms); }
    else { m.anim.set("idle"); m.anim.frame = vida.idle.sample(ms, "idle"); }
    const antes = s.camina;
    s.camina = Seguidor.seguir(s, m.x - est.distancia, est.paso, dt);
    // La cadencia acompaña a la velocidad real para que no patine al arrancar ni al frenar.
    if (s.camina) s.anim.advance(ms * Math.max(.5, Math.min(1.25, s.v / est.paso)));
    else if (antes) { s.anim.frame = 0; s.anim.t = 0; }   // Sumi no tiene dibujo de reposo: queda en el cuadro 1
  }

  // ---------------- dibujo ----------------
  function medir() {
    const r = cv.getBoundingClientRect(), dpr = Math.min(devicePixelRatio || 1, 2);
    const w = Math.max(16, Math.round(r.width * dpr)), h = Math.round(w * H / W);
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    const k = w / W;
    ctx.setTransform(k, 0, 0, k, 0, 0);
    ctx.imageSmoothingEnabled = false;
    return k;
  }
  function neutro() { ctx.fillStyle = "#cfd6d2"; ctx.fillRect(0, 0, W, H); }
  // Las guías van detrás de los personajes; la línea queda por debajo de las suelas.
  function linea(y) { if (est.suelo) { ctx.fillStyle = "#e8734a"; ctx.fillRect(0, y + 2, W, 2); } }
  function ancla(x, y) {
    if (!est.anclas) return;
    ctx.fillStyle = "#1d4ed8";
    ctx.beginPath(); ctx.moveTo(x, y + 5); ctx.lineTo(x - 7, y + 17); ctx.lineTo(x + 7, y + 17); ctx.fill();
  }
  function dibujar() {
    const k = medir(), aj = (v) => Math.round(v * k) / k;
    if (est.modo === "conjunta" || est.modo === "manual") {
      // Posiciones y cámara en píxeles enteros de pantalla, para que nada vibre entre sí.
      const mx = aj(m.x), cam = aj(Math.max(0, Math.min(2500 - W, mx - INICIO - 60)));
      const sx = est.modo === "conjunta" ? mx - aj(est.distancia) : aj(s.x);
      if (est.fondo) FONDO.draw(ctx, cam); else neutro();
      ctx.imageSmoothingEnabled = false;
      linea(GROUND);
      ctx.save(); ctx.translate(-cam, 0);
      ancla(sx, GROUND); ancla(mx, GROUND);
      sumiSpr.draw(ctx, s.anim.clip, s.anim.frame, sx, GROUND, 1);
      mugiSpr.draw(ctx, m.anim.clip, m.anim.frame, mx, GROUND, 1);
      vida.brush.draw(ctx);
      ctx.restore();
      if (est.velo) { ctx.fillStyle = `rgba(22,31,43,${est.velo})`; ctx.fillRect(0, 0, W, H); }
      return;
    }
    // Comparación e inspección: la misma escala para los dos, sobre fondo neutro.
    neutro();
    const px = est.modo === "comparacion" ? 1.05 : { cuerpo: 1.45, cabeza: 2.05, patas: 2.4 }[est.zona];
    const zy = est.modo === "inspeccion" && est.zona === "cabeza" ? 1.13 : 0;  // la cabeza se encuadra más abajo
    const y = zy ? H * zy + 170 : est.modo === "comparacion" ? 465 : est.zona === "patas" ? 480 : 515;
    linea(y);
    for (const [spr, a, x] of [[sumiSpr, s.anim, W * (est.zona === "cuerpo" || est.modo === "comparacion" ? .26 : .25)], [mugiSpr, m.anim, W * (est.zona === "cuerpo" || est.modo === "comparacion" ? .74 : .75)]]) {
      ctx.save();
      ctx.beginPath(); ctx.rect(x < W / 2 ? 0 : W / 2, 0, W / 2, H); ctx.clip();
      ancla(x, y);
      spr.state.scale = px;
      spr.draw(ctx, a.clip, a.frame, x, y, 1);
      spr.state.scale = ESCALA;
      ctx.restore();
    }
    if (est.modo === "inspeccion") { ctx.fillStyle = "#9aa7a1"; ctx.fillRect(W / 2 - 1, 0, 2, H); }
  }

  // ---------------- panel ----------------
  const marcar = (el, v) => el.setAttribute("aria-pressed", v);
  for (let i = 1; i <= 12; i++) {
    const b = document.createElement("button"); b.textContent = i; b.dataset.c = i - 1;
    b.onclick = () => elegir(i - 1); $("cuadros").append(b);
  }
  function caminando() {               // el cuadro a cuadro muestra siempre la caminata
    if (m.anim.clip !== "walk") { m.anim.set("walk", { restart: true }); alinear(); }
  }
  function elegir(c) { est.pausa = true; caminando(); m.anim.frame = c; m.anim.t = 0; alinear(); panel(); }
  function paso(n) {
    est.pausa = true; caminando();
    m.anim.step(n); s.anim.step(n);
    if (est.modo === "conjunta") { m.x += n * est.paso * CUADRO_MS / 1000; s.x = m.x - est.distancia; }
    panel();
  }
  function lectura() {
    const c = m.anim.clip === "walk" ? `Mugi ${m.anim.frame + 1}` : "Mugi en reposo";
    $("lectura").textContent = `${c} · Sumi ${s.anim.frame + 1}`;
    document.querySelectorAll("[data-c]").forEach((b) => marcar(b, m.anim.clip === "walk" && +b.dataset.c === m.anim.frame));
  }
  function panel() {
    const mundo = est.modo === "conjunta" || est.modo === "manual";
    document.querySelectorAll("[data-modo]").forEach((b) => marcar(b, b.dataset.modo === est.modo));
    document.querySelectorAll("[data-v]").forEach((b) => marcar(b, +b.dataset.v === est.vel));
    $("pausa").textContent = est.pausa ? "Reproducir" : "Pausar";
    marcar($("desfase"), est.desfase);
    $("distancia").value = est.distancia; $("v-distancia").textContent = est.distancia;
    $("l-distancia").hidden = $("l-paso").hidden = !mundo;
    $("fondo").parentElement.hidden = !mundo;
    $("l-zona").hidden = est.modo !== "inspeccion";
    $("avanzar").hidden = est.modo !== "manual";
    $("aviso").textContent = { conjunta: "", manual: "Mantené D o → para caminar.", comparacion: "Sumi a la izquierda, Mugi a la derecha, a la misma escala.", inspeccion: "Sumi a la izquierda, Mugi a la derecha." }[est.modo];
    lectura();
  }
  document.querySelectorAll("[data-modo]").forEach((b) => { b.onclick = () => modo(b.dataset.modo); });
  document.querySelectorAll("[data-v]").forEach((b) => { b.onclick = () => { est.vel = +b.dataset.v; panel(); }; });
  $("pausa").onclick = () => {
    est.pausa = !est.pausa;
    panel();
  };
  $("menos").onclick = () => paso(-1);
  $("mas").onclick = () => paso(1);
  $("sincronizar").onclick = () => { est.desfase = false; alinear(); panel(); };
  $("desfase").onclick = () => { est.desfase = !est.desfase; alinear(); panel(); };
  $("cuantos").onchange = () => { est.desfase = true; alinear(); panel(); };
  $("distancia").oninput = (e) => { est.distancia = +e.target.value; if (est.modo === "conjunta") s.x = m.x - est.distancia; panel(); };
  $("paso").onchange = (e) => { est.paso = +e.target.value; };
  $("zona").onchange = (e) => { est.zona = e.target.value; };
  for (const c of ["fondo", "anclas", "suelo"]) $(c).onchange = (e) => { est[c] = e.target.checked; };
  $("ajustes").onchange = (e) => { sumiSpr.state.ajustar = e.target.checked; };
  const tecla = (v) => (e) => {
    if (e.code !== "KeyD" && e.code !== "ArrowRight" || est.modo !== "manual" || e.target.matches("input[type=range],select")) return;
    e.preventDefault(); est.derecha = v;
    if (v && est.pausa && !e.repeat) { est.pausa = false; panel(); }
  };
  addEventListener("keydown", tecla(true)); addEventListener("keyup", tecla(false));
  addEventListener("blur", () => { est.derecha = false; });
  $("avanzar").onpointerdown = (e) => { e.target.setPointerCapture(e.pointerId); est.derecha = true; est.pausa = false; panel(); };
  $("avanzar").onpointerup = $("avanzar").onpointercancel = () => { est.derecha = false; };

  let antes = 0, manualLectura = "";
  function cuadro(ahora) {
    const dt = Math.min(.05, (ahora - (antes || ahora)) / 1000) * est.vel; antes = ahora;
    if (!est.pausa) actualizar(dt);
    dibujar();
    const l = m.anim.clip + m.anim.frame + "/" + s.anim.frame;
    if (l !== manualLectura) { manualLectura = l; lectura(); }
    requestAnimationFrame(cuadro);
  }
  modo("conjunta");
  self.demo = { est, m, s, mugiSpr, sumiSpr, actualizar, dibujar, modo, panel };   // para la verificación
  requestAnimationFrame(cuadro);
})();
