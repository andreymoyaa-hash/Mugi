/*
 * ADAPTADO de pruebas/demo-animaciones-v14/js/sprites.js para admitir más de un personaje.
 * Cambios respecto del original (todo lo demás es el mismo código):
 *   1. El módulo es una fábrica: crearSprites({ base, clips }) da un juego de sprites por personaje.
 *   2. Cada cuadro puede llevar un ajuste de posición (fr.dx, fr.dy), leído de ajustes.json si existe.
 *      Con S.ajustar = false se reproduce el dibujo tal como vino.
 *
 * Sprites de Mugi: carga de atlas, reproducción de clips y dibujo nítido.
 *
 * - Lee cada animation.json (dimensiones, coordenadas y tiempos reales) y su spritesheet.png.
 * - Lee art/mugi/calibracion.json: una escala y un desplazamiento POR CLIP para que Mugi tenga
 *   el mismo tamaño y los pies en el mismo punto en todos los clips (ver pruebas/calibrar-sprites.py).
 * - No recorta ni centra fotogramas: se dibuja siempre la celda completa con el registro del clip.
 * - Dibuja en píxeles enteros del dispositivo y sin suavizado.
 *
 * Caminata: si existe art/mugi/walk/mugi-walk.json (con su atlas), se carga sola. Acepta el mismo
 * formato que animation.json, o un formato con "frames" como objeto { nombre: { frame: {x,y,w,h}, duration } }.
 */
(function (root) {
 root.crearSprites = function (cfg) {
  const BASE = cfg.base;
  const CLIPS = cfg.clips || ["idle", "walk", "idle_left", "walk_left", "expression_focus", "expression_happy", "expression_surprised", "expression_victory", "attack_brush", "attack_charge", "attack_ultimate"];
  const S = { ready: false, failed: false, clips: {}, cal: null, scale: 0.44, error: null, ajustar: true };

  // Permite que las pruebas reemplacen la carga de archivos.
  // Los JSON vienen incrustados en art/mugi/mugi-sprites-data.js (generado desde los animation.json);
  // si no está, se piden con fetch.
  const fetchText = (u) => {
    if (root.__mugiFetchText) return root.__mugiFetchText(u);
    const D = root.MUGI_SPRITE_DATA, key = u.replace(BASE, "");
    if (D && D[key]) return Promise.resolve(JSON.stringify(D[key]));
    return fetch(u).then((r) => { if (!r.ok) throw new Error(u + " " + r.status); return r.text(); });
  };
  // Imagen: primero como <img> con ruta relativa; si falla, por fetch y blob.
  const fetchImage = (u) => {
    if (root.__mugiLoadImage) return root.__mugiLoadImage(u);
    const viaImg = (src) => new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => rej(new Error("no cargó " + u)); i.src = src; });
    return viaImg(u).catch(() => fetch(u).then((r) => { if (!r.ok) throw new Error(u + " " + r.status); return r.blob(); }).then((b) => viaImg(URL.createObjectURL(b))));
  };

  // Normaliza los formatos de animación a { w, h, frames:[{x,y,w,h,d}] }.
  function normalizeAnim(j) {
    let frames;
    if (Array.isArray(j.frames)) {
      const durs = j.frameDurationsMs || [];
      frames = j.frames.map((f, i) => ({ x: f.x, y: f.y, w: f.width || f.w || j.frameWidth, h: f.height || f.h || j.frameHeight, d: durs[i] || f.duration || f.durationMs || 100 }));
    } else if (j.frames && typeof j.frames === "object") {
      frames = Object.keys(j.frames).map((k) => { const f = j.frames[k]; const r = f.frame || f; return { x: r.x, y: r.y, w: r.w || r.width, h: r.h || r.height, d: f.duration || f.durationMs || 100 }; });
    } else throw new Error("formato de animación desconocido");
    const w = j.frameWidth || frames[0].w, h = j.frameHeight || frames[0].h;
    return { w, h, frames, loop: !!j.loopInGame };
  }

  async function load() {
    try {
      S.cal = JSON.parse(await fetchText(BASE + "calibracion.json"));
      await Promise.all(CLIPS.map(async (id) => {
        const j = JSON.parse(await fetchText(BASE + id + "/animation.json"));
        const img = await fetchImage(BASE + id + "/" + (j.spritesheet || "spritesheet.png"));
        S.clips[id] = Object.assign(normalizeAnim(j), { id, img, cal: S.cal.clips[id] || { scale: 1, offsetX: 0, offsetY: 0 } });
      }));
      if (cfg.ajustes) {
        const aj = JSON.parse(await fetchText(BASE + "ajustes.json"));
        for (const id of Object.keys(aj)) if (S.clips[id]) aj[id].forEach((a, i) => Object.assign(S.clips[id].frames[i], { dx: a.dx, dy: a.dy }));
      }
      if (root.MugiPrecision) root.MugiPrecision.makeClips(S.clips);
      S.ready = true;
    } catch (e) { S.failed = true; S.error = String(e); }
    return S.ready;
  }

  // ---- reproductor ----
  // Un reproductor por personaje. Avanza con tiempo real (ms) y avisa una sola vez al cruzar el fotograma de liberación.
  function Player() {
    this.clip = null; this.frame = 0; this.t = 0; this.done = false; this.seq = 0; this.listeners = null;
  }
  Player.prototype.set = function (id, opts) {
    opts = opts || {};
    if (!opts.restart && this.clip === id && !this.done) return;
    this.clip = id; this.frame = opts.frame || 0; this.t = 0; this.done = false; this.seq++;
    this.loop = opts.loop !== undefined ? opts.loop : !!(S.clips[id] && S.clips[id].loop);
    this.onFrame = opts.onFrame || null; this.onEnd = opts.onEnd || null; this.firedFrames = {};
    if (this.onFrame) { this.firedFrames[this.frame] = true; this.onFrame(this.frame, this.seq); }
  };
  Player.prototype.info = function () { const c = S.clips[this.clip]; return c ? c : null; };
  Player.prototype.length = function () { const c = this.info(); return c ? c.frames.length : 1; };
  Player.prototype.advance = function (ms) {
    const c = this.info(); if (!c || this.done) return;
    this.t += ms;
    let guard = 0;
    while (!this.done && this.t >= c.frames[this.frame].d && guard++ < 64) {
      this.t -= c.frames[this.frame].d;
      if (this.frame + 1 < c.frames.length) this.frame++;
      else if (this.loop) this.frame = 0;
      else { this.done = true; this.t = 0; const end = this.onEnd; this.onEnd = null; if (end) end(this.seq); break; }
      if (this.onFrame && !this.firedFrames[this.frame]) { this.firedFrames[this.frame] = true; this.onFrame(this.frame, this.seq); }
      if (this.loop && this.frame === 0) this.firedFrames = { 0: true };
    }
  };
  Player.prototype.step = function (n) { const L = this.length(); this.frame = ((this.frame + n) % L + L) % L; this.t = 0; };

  // ---- geometría ----
  // Convierte un punto del clip (px de su celda) a coordenadas lógicas relativas al apoyo de los pies.
  function clipToFoot(id, px, py) {
    const c = S.clips[id], k = c.cal, cal = S.cal;
    const rx = px * k.scale + k.offsetX, ry = py * k.scale + k.offsetY; // px de la referencia
    return { x: (rx - cal.footX) * S.scale, y: (ry - cal.footY) * S.scale };
  }
  // Caja del cuerpo en coordenadas lógicas relativas al apoyo (estable para todos los clips).
  function bodyBox() {
    const b = S.cal.bodyBox, cal = S.cal;
    return { left: (b.left - cal.footX) * S.scale, right: (b.right - cal.footX) * S.scale, top: (b.top - cal.footY) * S.scale, bottom: (b.bottom - cal.footY) * S.scale };
  }

  // Dibuja el fotograma en (x, y) lógicos = punto de apoyo. f: 1 mira a la derecha, -1 a la izquierda.
  // Usa la transformación actual del contexto y redondea a píxeles enteros del dispositivo.
  function draw(ctx, id, frameIdx, x, y, f) {
    const directional = f < 0 && S.clips[id + "_left"] ? id + "_left" : id;
    const c = S.clips[directional]; if (!c) return false;
    const fr = c.frames[Math.min(frameIdx, c.frames.length - 1)], k = c.cal, cal = S.cal;
    const m = ctx.getTransform();
    const sx = m.a, sy = m.d; // la escala lógica→dispositivo es uniforme (ver resize en game.js)
    const unit = S.scale * k.scale; // px lógicos por px del clip
    const dw = Math.round(c.w * unit * sx), dh = Math.round(c.h * unit * sy);
    const leftL = (k.offsetX - cal.footX) * S.scale; // borde izquierdo de la celda respecto del apoyo
    const topL = (k.offsetY - cal.footY) * S.scale;
    const fx = m.a * x + m.c * y + m.e, fy = m.b * x + m.d * y + m.f; // apoyo en px del dispositivo
    const ax = S.ajustar && fr.dx || 0, ay = S.ajustar && fr.dy || 0;
    const top = Math.round(fy + (topL + ay * unit) * sy);
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.imageSmoothingEnabled = false;
    // Mugi es zurdo. Las vistas izquierdas se dibujaron aparte: nunca reflejar el pincel.
    const source = fr.sourceClip ? S.clips[fr.sourceClip] : c;
    const left = Math.round(fx + (leftL + ax * unit) * sx);
    ctx.drawImage(source.img, fr.x, fr.y, fr.w, fr.h, left, top, dw, dh);
    // Capa de expresión: píxeles originales del reposo con ojos cerrados, sin alterar los PNG.
    const eye = root.MUGI_EYE_OVERLAY;
    if (fr.closedEyes && eye) {
      const closed = S.clips[eye.sourceClip], cf = closed.frames[eye.sourceFrame];
      const [px,py,pw,ph] = eye.rect, shift = eye.alignment[fr.sourceClip][fr.sourceFrame];
      const lx = Math.round((px+shift.x)*dw/c.w), ly = Math.round((py+shift.y)*dh/c.h);
      const right = Math.round((px+shift.x+pw)*dw/c.w), bottom = Math.round((py+shift.y+ph)*dh/c.h);
      ctx.drawImage(closed.img, cf.x+px, cf.y+py, pw, ph, left+lx, top+ly, right-lx, bottom-ly);
    }
    ctx.restore();
    return true;
  }

  return { state: S, load, Player, draw, clipToFoot, bodyBox, CLIPS };
 };
})(typeof self !== "undefined" ? self : this);
