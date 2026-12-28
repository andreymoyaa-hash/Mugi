/*
 * Panel de desarrollo de Mugi (oculto por defecto; botón «Dev» o tecla F2).
 * Prueba cada clip, pausa y recorre fotogramas, muestra el estado, la caja de colisión
 * y el punto de apoyo, y cuenta cuántos proyectiles genera cada ataque.
 */
{
  const G = self.__mugi, $ = (id) => document.getElementById(id);
  const panel = $("devpanel"), toggle = $("dev-toggle");
  const MA = G.MA, anim = G.anim, SPR = G.SPR;
  const LABELS = { attack_standard_a: "Empujón", attack_standard_b: "Lateral", attack_perfect: "Especial >90%", idle: "Reposo", idle_left: "Reposo ←", walk_left: "Caminar ←", expression_focus: "Concentración", expression_happy: "Alegría", expression_surprised: "Sorpresa", expression_victory: "Victoria", attack_brush: "Pincelada", attack_charge: "Carga", attack_ultimate: "Especial", walk: "Caminar →" };
  function open(v) { panel.hidden = !v; toggle.setAttribute("aria-expanded", String(v)); if (v) buildClips(); }
  toggle.addEventListener("click", (e) => { e.stopPropagation(); open(panel.hidden); });
  $("dev-close").addEventListener("click", () => open(false));
  addEventListener("keydown", (e) => { if (e.code === "F2") { e.preventDefault(); open(panel.hidden); } });
  if (location.hash === "#dev") open(true);

  function buildClips() {
    const box = $("dev-clips");
    if (box.childElementCount) return;
    const ids = SPR.state.ready ? [...SPR.CLIPS, ...Object.keys(self.MugiPrecision.DEFINITIONS)] : [];
    if (!ids.length) { box.textContent = "Los sprites no cargaron: " + (SPR.state.error || "cargando…"); return; }
    for (const id of ids) {
      const b = document.createElement("button");
      b.textContent = LABELS[id] || id; b.dataset.clip = id;
      b.addEventListener("click", () => preview(id));
      box.appendChild(b);
    }
  }
  function preview(id) {
    G.cancelActions();
    G.S.attack = null;
    G.S.projectiles = [];
    MA.dev.override = id;
    MA.dev.paused = false; // elegir un clip siempre lo reproduce, aunque el anterior estuviera pausado
    G.S.mugi.f = id.endsWith("_left") ? -1 : 1;
    anim.onFrame = null; anim.onEnd = null; // la vista previa nunca dispara eventos
    anim.set(MA.dev.override, { restart: true, loop: true });
    for (const b of document.querySelectorAll("#dev-clips button")) b.classList.toggle("on", b.dataset.clip === id);
    sync();
  }
  $("dev-auto").addEventListener("click", () => { G.cancelActions(); G.S.attack = null; MA.dev.override = null; MA.dev.paused = false; anim.clip = null; for (const b of document.querySelectorAll("#dev-clips button")) b.classList.remove("on"); sync(); });
  $("dev-pause").addEventListener("click", () => { MA.dev.paused = !MA.dev.paused; sync(); });
  $("dev-prev").addEventListener("click", () => { MA.dev.paused = true; anim.step(-1); sync(); });
  $("dev-next").addEventListener("click", () => { MA.dev.paused = true; anim.step(1); sync(); });
  $("dev-speed").addEventListener("change", (e) => { MA.dev.speed = parseFloat(e.target.value) || 1; });
  $("dev-box").addEventListener("change", (e) => { MA.dev.box = e.target.checked; });
  $("dev-reset").addEventListener("click", () => { G.jumpTo("combat"); });
  for (const b of document.querySelectorAll("[data-dev-attack]")) b.addEventListener("click", () => {
    MA.dev.override = null; MA.dev.paused = false;
    for (const x of document.querySelectorAll("#dev-clips button")) x.classList.remove("on");
    const named = b.dataset.devAttack.startsWith("attack_standard") || b.dataset.devAttack === "attack_perfect";
    const ok = G.startAttack(b.dataset.devAttack, null, b.dataset.devAttack === "attack_perfect" ? 95 : named ? 70 : 0, named, null, true);
    if (ok && named) G.S.simulatedHits++;
    if (!ok) MA.dev.log.unshift("Ocupado: espera a que termine la acción actual");
  });
  function sync() { $("dev-pause").textContent = MA.dev.paused ? "Seguir" : "Pausar"; }

  setInterval(() => {
    if (panel.hidden || !G.S) return;
    const S = G.S, c = anim.info();
    $("dev-state").textContent = [
      `estado: ${MA.state}${MA.action ? "  (acción única)" : ""}`,
      `clip: ${anim.clip || "-"}  fotograma ${anim.clip ? anim.frame + 1 : "-"}/${c ? c.frames.length : "-"}  ${c ? c.frames[anim.frame].d + " ms" : ""}`,
      `escena: ${S.scene}  mundo ×${S.timeScale.toFixed(2)}`,
      `proyectiles en vuelo: ${S.projectiles.length}`,
      `último ataque: ${MA.dev.lastShots} proyectil(es)  ·  ataques ${MA.dev.execs}  ·  proyectiles ${MA.dev.totalShots}`,
      `pausa: ${MA.dev.paused ? "sí" : "no"}  velocidad ${MA.dev.speed}×`
    ].join("\n");
    $("dev-log").textContent = MA.dev.log.join("\n") || "Sin ataques todavía.";
  }, 120);
}
