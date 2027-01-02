// Motor mínimo del laboratorio: carga hojas, corta cuadros, dibuja con escala entera o por densidad,
// calcula la fase de la caminata por distancia y genera la variante con el tono de piernas cambiado.
(function () {
  const M = window.MUGI;
  const CELDA = 384;

  function cargarImagen(src) {
    return new Promise((ok, mal) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => mal(src); i.src = src; });
  }

  // Corta una hoja horizontal en canvases de 384×384.
  function cortar(img, n) {
    const out = [];
    for (let k = 0; k < n; k++) {
      const c = document.createElement('canvas'); c.width = CELDA; c.height = CELDA;
      c.getContext('2d').drawImage(img, k * CELDA, 0, CELDA, CELDA, 0, 0, CELDA, CELDA);
      out.push(c);
    }
    return out;
  }

  // Intercambio de tono: en la franja de las piernas, oscurece lo que está delante del centro de las piernas
  // y aclara lo que está detrás. Así la pierna delantera se lee como la lejana (la otra pierna).
  function cambiarTono(canvas, suelo) {
    const c = document.createElement('canvas'); c.width = CELDA; c.height = CELDA;
    const g = c.getContext('2d'); g.drawImage(canvas, 0, 0);
    const d = g.getImageData(0, 0, CELDA, CELDA), p = d.data;
    let top = CELDA, izq = CELDA, der = 0;
    for (let y = 0; y < CELDA; y++) for (let x = 0; x < CELDA; x++) if (p[(y * CELDA + x) * 4 + 3] > 0) {
      if (y < top) top = y; if (x < izq) izq = x; if (x > der) der = x;
    }
    const alto = suelo - top;
    const y0 = Math.round(suelo - alto * 0.17);
    // centro de masa de la franja, solo la mitad derecha del ancho (evita la cola, que va atrás)
    const xa = izq + (der - izq) * 0.38;
    let sx = 0, cuenta = 0;
    for (let y = y0; y <= suelo; y++) for (let x = Math.round(xa); x <= der; x++) if (p[(y * CELDA + x) * 4 + 3] > 0) { sx += x; cuenta++; }
    const cx = cuenta ? sx / cuenta : (izq + der) / 2;
    for (let y = y0; y <= suelo + 1 && y < CELDA; y++) for (let x = Math.round(xa); x <= der; x++) {
      const i = (y * CELDA + x) * 4; if (p[i + 3] === 0) continue;
      const lum = 0.3 * p[i] + 0.59 * p[i + 1] + 0.11 * p[i + 2];
      if (lum < 35) continue; // no tocar el contorno
      const f = x > cx ? 0.78 : 1.16;
      p[i] = Math.min(255, p[i] * f); p[i + 1] = Math.min(255, p[i + 1] * f); p[i + 2] = Math.min(255, p[i + 2] * f);
    }
    g.putImageData(d, 0, 0);
    return c;
  }

  class Clip {
    constructor(id, def, img) {
      this.id = id; Object.assign(this, def);
      this.cuadros = cortar(img, def.n);
      this.tonos = {};
    }
    cuadro(k, tono) {
      if (!tono) return this.cuadros[k];
      if (!this.tonos[k]) this.tonos[k] = cambiarTono(this.cuadros[k], this.suelo);
      return this.tonos[k];
    }
  }

  // "1,2,3,4t" -> [{k:0,t:false},...,{k:3,t:true}]
  function leerOrden(txt, n) {
    const out = [];
    String(txt || '').split(/[\s,;]+/).forEach(s => {
      const m = /^(\d+)(t?)$/i.exec(s.trim()); if (!m) return;
      const k = parseInt(m[1], 10) - 1; if (k >= 0 && k < n) out.push({ k, t: !!m[2] });
    });
    if (!out.length) for (let k = 0; k < n; k++) out.push({ k, t: false });
    return out;
  }

  // Onda triangular de 0 a 1 con dos picos por ciclo: cae rápido (30 %) y sube lento (70 %).
  function rebote(fase) {
    const f = (fase * 2) % 1;
    return f < 0.3 ? f / 0.3 : 1 - (f - 0.3) / 0.7;
  }

  // Dibuja un cuadro en el escenario. escenaEscala = píxeles de pantalla por píxel de fondo (2).
  // Si densidad está activa, el personaje se pinta primero en la grilla del fondo y luego se agranda.
  const bajo = document.createElement('canvas');
  function dibujar(ctx, fuente, x, ySuelo, clip, escenaEscala, opciones) {
    const o = opciones || {};
    const alturaObjetivo = o.alto || 118; // alto de Mugi en píxeles de fondo
    const s = (alturaObjetivo / 320) * clip.escala * (o.zoom || 1);
    const ancho = CELDA * s, alto = CELDA * s;
    const dx = x - ancho / 2, dy = ySuelo - clip.suelo * s + (o.dy || 0);
    if (o.densidad) {
      bajo.width = Math.ceil(ancho) + 2; bajo.height = Math.ceil(alto) + 2;
      const b = bajo.getContext('2d'); b.clearRect(0, 0, bajo.width, bajo.height);
      b.imageSmoothingEnabled = true; b.imageSmoothingQuality = 'high';
      if (o.voltear) { b.save(); b.translate(bajo.width, 0); b.scale(-1, 1); }
      b.drawImage(fuente, 0, 0, ancho, alto);
      if (o.voltear) b.restore();
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(bajo, Math.round(dx) * escenaEscala, Math.round(dy) * escenaEscala, bajo.width * escenaEscala, bajo.height * escenaEscala);
    } else {
      ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
      ctx.save();
      ctx.translate(dx * escenaEscala, dy * escenaEscala);
      if (o.sx || o.sy) { ctx.translate(ancho * escenaEscala / 2, alto * escenaEscala); ctx.scale(o.sx || 1, o.sy || 1); ctx.translate(-ancho * escenaEscala / 2, -alto * escenaEscala); }
      if (o.voltear) { ctx.translate(ancho * escenaEscala, 0); ctx.scale(-1, 1); }
      ctx.drawImage(fuente, 0, 0, ancho * escenaEscala, alto * escenaEscala);
      ctx.restore();
    }
    return { ancho, alto, s };
  }

  function sombra(ctx, x, ySuelo, ancho, elev, escala) {
    const k = Math.max(0.6, 1 - elev * 0.04);
    ctx.save(); ctx.fillStyle = 'rgba(20,15,40,0.32)';
    ctx.beginPath(); ctx.ellipse(x * escala, (ySuelo - 1) * escala, ancho * 0.28 * k * escala, 4 * k * escala, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
  }

  M.cargar = async function () {
    M.c = {};
    await Promise.all(Object.entries(M.clips).map(async ([id, def]) => { M.c[id] = new Clip(id, def, await cargarImagen(def.archivo)); }));
    M.capas = await Promise.all(M.fondo.capas.map(async ([src, f]) => ({ img: await cargarImagen(src), f })));
  };

  M.dibujarFondo = function (ctx, camX, escala) {
    ctx.imageSmoothingEnabled = false;
    const W = M.fondo.ancho;
    M.capas.forEach(({ img, f }) => {
      let off = -((camX * f) % W); if (off > 0) off -= W;
      for (let x = off; x < W; x += W) ctx.drawImage(img, Math.round(x) * escala, 0, W * escala, M.fondo.alto * escala);
    });
  };

  Object.assign(M, { leerOrden, rebote, dibujar, sombra, cambiarTono });
})();
