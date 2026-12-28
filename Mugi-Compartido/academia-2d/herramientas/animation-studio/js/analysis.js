/* Animation Studio · análisis de ciclos de caminata.
 * Funciones puras sobre fotogramas {width, height, data: RGBA}. Funciona en el navegador
 * (window.MugiAnalysis) y en Node (require). Sin dependencias.
 *
 * Supuestos: todos los fotogramas comparten lienzo y origen (no se recortan por separado),
 * el personaje mira a la derecha (+x) salvo que se pase facing:-1, el suelo está abajo.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.MugiAnalysis = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const DEF = { alpha: 32, footBand: 0.03, headBand: 0.30, contactTol: 1 };

  function mask(f, thr) {
    const n = f.width * f.height, m = new Uint8Array(n), d = f.data;
    for (let i = 0; i < n; i++) m[i] = d[i * 4 + 3] > thr ? 1 : 0;
    return m;
  }

  function bbox(m, w, h) {
    let t = h, b = -1, l = w, r = -1, area = 0, sx = 0, sy = 0;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (m[y * w + x]) {
      area++; sx += x; sy += y;
      if (y < t) t = y; if (y > b) b = y; if (x < l) l = x; if (x > r) r = x;
    }
    if (b < 0) return null;
    return { top: t, bottom: b, left: l, right: r, width: r - l + 1, height: b - t + 1, area, cx: sx / area, cy: sy / area };
  }

  function longestRun(m, w, y) {
    let best = 0, bestStart = 0, cur = 0, start = 0;
    for (let x = 0; x < w; x++) {
      if (m[y * w + x]) { if (cur === 0) start = x; cur++; if (cur > best) { best = cur; bestStart = start; } }
      else cur = 0;
    }
    return { len: best, start: bestStart };
  }

  // Ancho de la cabeza: media de los 5 tramos continuos más largos en la franja superior.
  // Un puntero o una oreja separados por aire no cuentan, porque no son el tramo más largo.
  function headWidth(m, w, bb, band) {
    const y1 = bb.top + Math.round(bb.height * band), runs = [];
    for (let y = bb.top; y <= y1; y++) runs.push(longestRun(m, w, y).len);
    runs.sort((a, b) => b - a);
    const k = Math.min(5, runs.length);
    let s = 0; for (let i = 0; i < k; i++) s += runs[i];
    return s / k;
  }

  // Pies: manchas por columnas dentro de la franja inferior.
  function feet(f, m, bb, band) {
    const w = f.width, bandH = Math.max(3, Math.round(bb.height * band));
    const y0 = bb.bottom - bandH + 1, cols = [];
    for (let x = bb.left; x <= bb.right; x++) {
      let low = -1, n = 0, lum = 0, r = 0, g = 0, b = 0;
      for (let y = y0; y <= bb.bottom; y++) if (m[y * w + x]) {
        n++; low = y; const i = (y * w + x) * 4;
        r += f.data[i]; g += f.data[i + 1]; b += f.data[i + 2];
        lum += 0.299 * f.data[i] + 0.587 * f.data[i + 1] + 0.114 * f.data[i + 2];
      }
      cols.push({ x, n, low, lum, r, g, b });
    }
    const blobs = []; let cur = null; const gap = 1;
    let miss = 0;
    for (const c of cols) {
      if (c.n > 0) {
        if (!cur) { cur = { xMin: c.x, xMax: c.x, low: c.low, px: 0, lum: 0, sx: 0, r: 0, g: 0, b: 0 }; }
        cur.xMax = c.x; cur.low = Math.max(cur.low, c.low); cur.px += c.n; cur.lum += c.lum; cur.sx += c.x * c.n; cur.r += c.r; cur.g += c.g; cur.b += c.b; miss = 0;
      } else if (cur) { miss++; if (miss > gap) { blobs.push(cur); cur = null; } }
    }
    if (cur) blobs.push(cur);
    const minPx = Math.max(3, bandH);
    let list = blobs.filter(b => b.px >= minPx);
    // Pies superpuestos (piernas cortas en perfil): si hay una sola mancha, se intenta separarla
    // por color en claro (pierna cercana) y oscuro (pierna lejana).
    if (list.length === 1) { const sp = splitByLum(f, m, list[0], y0, bb.bottom); if (sp) return sp.map(b => Object.assign(b, { contact: b.low >= bb.bottom - DEF.contactTol })); }
    return list.map(b => ({
      xMin: b.xMin, xMax: b.xMax, x: b.sx / b.px, low: b.low, width: b.xMax - b.xMin + 1, lum: b.lum / b.px, rgb: [b.r / b.px, b.g / b.px, b.b / b.px],
      contact: b.low >= bb.bottom - DEF.contactTol
    }));
  }

  function splitByLum(f, m, blob, y0, y1) {
    const w = f.width, px = [];
    for (let y = y0; y <= y1; y++) for (let x = blob.xMin; x <= blob.xMax; x++) if (m[y * w + x]) {
      const i = (y * w + x) * 4; px.push({ x, y, l: 0.299 * f.data[i] + 0.587 * f.data[i + 1] + 0.114 * f.data[i + 2], c: [f.data[i], f.data[i + 1], f.data[i + 2]] });
    }
    if (px.length < 12) return null;
    // Se descartan los píxeles de contorno (el 20 % más oscuro) y se agrupa el resto en dos.
    const ls = px.map(p => p.l).sort((a, b) => a - b), cut = ls[Math.floor(ls.length * 0.2)];
    const body = px.filter(p => p.l > cut); if (body.length < 8) return null;
    let c1 = Math.min(...body.map(p => p.l)), c2 = Math.max(...body.map(p => p.l));
    // La guía pide la pierna lejana 15–20 % más oscura. Se exige al menos un 10 % de diferencia relativa:
    // así un pie solo con sombreado suave no se parte en dos, y dos pies superpuestos con poco contraste sí.
    // También hace falta una diferencia absoluta mínima: en pies muy oscuros, 20 contra 30 ya es un 33 %.
    // Es una heurística: un pie con sombreado fuerte puede seguir confundiéndose; la revisión final es visual.
    const contraste = (a, b) => Math.abs(a - b) < 12 ? 0 : Math.abs(a - b) / Math.max(1, a, b);
    if (contraste(c1, c2) < 0.1) return null;
    for (let it = 0; it < 8; it++) {
      let s1 = 0, n1 = 0, s2 = 0, n2 = 0;
      for (const p of body) { if (Math.abs(p.l - c1) <= Math.abs(p.l - c2)) { s1 += p.l; n1++; } else { s2 += p.l; n2++; } }
      if (!n1 || !n2) return null; c1 = s1 / n1; c2 = s2 / n2;
    }
    const groups = [[], []];
    for (const p of body) groups[Math.abs(p.l - c1) <= Math.abs(p.l - c2) ? 0 : 1].push(p);
    if (groups.some(g => g.length < 0.2 * body.length)) return null;
    const out = groups.map(g => {
      const xs = g.map(p => p.x), rgb = [0, 1, 2].map(k => g.reduce((s, p) => s + p.c[k], 0) / g.length);
      return { xMin: Math.min(...xs), xMax: Math.max(...xs), x: xs.reduce((s, v) => s + v, 0) / xs.length, low: Math.max(...g.map(p => p.y)),
        width: Math.max(...xs) - Math.min(...xs) + 1, lum: g.reduce((s, p) => s + p.l, 0) / g.length, rgb, split: true };
    });
    if (Math.abs(out[0].x - out[1].x) < Math.max(3, 0.2 * (blob.xMax - blob.xMin + 1))) return null;
    if (contraste(out[0].lum, out[1].lum) < 0.1) return null;
    return out;
  }

  function frameMetrics(f, o) {
    o = Object.assign({}, DEF, o || {});
    const m = mask(f, o.alpha), bb = bbox(m, f.width, f.height);
    if (!bb) return { empty: true };
    // Centro del torso: centroide de la franja media (entre cabeza y pies).
    const ty0 = bb.top + Math.round(bb.height * 0.45), ty1 = bb.top + Math.round(bb.height * 0.80);
    let n = 0, sx = 0, sy = 0;
    for (let y = ty0; y <= ty1; y++) for (let x = bb.left; x <= bb.right; x++) if (m[y * f.width + x]) { n++; sx += x; sy += y; }
    return {
      bbox: bb, headWidth: headWidth(m, f.width, bb, o.headBand), feet: feet(f, m, bb, o.footBand),
      torso: n ? { x: sx / n, y: sy / n } : null, _mask: m, _frame: f
    };
  }

  function iou(ma, mb) {
    let i = 0, u = 0;
    for (let k = 0; k < ma.length; k++) { const a = ma[k], b = mb[k]; if (a & b) i++; if (a | b) u++; }
    return u ? i / u : 1;
  }

  const median = a => { const s = a.slice().sort((x, y) => x - y); const k = s.length >> 1; return s.length % 2 ? s[k] : (s[k - 1] + s[k]) / 2; };
  const mean = a => a.reduce((s, v) => s + v, 0) / a.length;
  const std = a => { const m = mean(a); return Math.sqrt(mean(a.map(v => (v - m) ** 2))); };

  /* Seguimiento de los dos pies. Cada fotograma tiene 1 o 2 manchas. Se asigna identidad
   * A/B por continuidad (predicción con velocidad) y, cuando hay dos manchas, también por
   * luminancia: en perfil la pata lejana suele estar más oscura. */
  function trackFeet(ms, facing) {
    const N = ms.length, tracks = [];
    let prev = null, vel = [0, 0];
    // Brillo de referencia de cada pata, tomado del primer fotograma con dos manchas.
    let lumRef = null;
    for (const mm of ms) { const fb = mm.feet || []; if (fb.length >= 2) { const s = fb.slice().sort((a, b) => a.x - b.x); lumRef = [s[0].lum, s[1].lum]; prev = [s[0].x, s[1].x]; break; } }
    if (!prev) return { ok: false, reason: 'Nunca se ven dos pies separados.' };
    for (let i = 0; i < N; i++) {
      const fb = (ms[i].feet || []).slice().sort((a, b) => a.x - b.x);
      const pred = [prev[0] + vel[0], prev[1] + vel[1]];
      let pos, swap = false, merged = false, lum = [null, null], low = [null, null], contact = [false, false];
      if (fb.length >= 2) {
        const a = fb[0], b = fb[fb.length - 1];
        const costStraight = Math.abs(a.x - pred[0]) + Math.abs(b.x - pred[1]);
        const costSwap = Math.abs(b.x - pred[0]) + Math.abs(a.x - pred[1]);
        // Luminancia como desempate (peso moderado).
        const lumS = Math.abs(a.lum - lumRef[0]) + Math.abs(b.lum - lumRef[1]);
        const lumW = Math.abs(b.lum - lumRef[0]) + Math.abs(a.lum - lumRef[1]);
        const wL = 0.6;
        swap = costSwap + wL * lumW < costStraight + wL * lumS;
        const A = swap ? b : a, B = swap ? a : b;
        pos = [A.x, B.x]; lum = [A.lum, B.lum]; low = [A.low, B.low]; contact = [A.contact, B.contact];
      } else if (fb.length === 1) {
        merged = true; pos = [fb[0].x, fb[0].x]; low = [fb[0].low, fb[0].low]; contact = [fb[0].contact, fb[0].contact];
      } else { pos = pred; }
      vel = [pos[0] - prev[0], pos[1] - prev[1]];
      if (merged) vel = [0, 0];
      prev = pos;
      tracks.push({ i, pos, lum, low, contact, merged });
    }
    return { ok: true, tracks, facing };
  }

  /* Alternancia. En perfil, el fotograma i y el i + N/2 de un ciclo correcto tienen casi la
   * misma silueta, pero con las piernas intercambiadas: la que estaba adelante queda atrás.
   * La silueta sola no distingue «piernas intercambiadas» de «la misma pata otra vez». Lo que
   * las distingue es el color: la pierna lejana suele estar más oscura. En cada contacto
   * (máxima separación entre pies) se mide d = color(pie delantero) − color(pie trasero).
   * Si el signo de d se invierte de un contacto al siguiente, las patas alternan. */
  function legAlternation(ms, facing) {
    const N = ms.length;
    const sep = ms.map(m => { const f = m.feet || []; if (f.length < 2) return 0; const s = f.slice().sort((a, b) => a.x - b.x); return s[s.length - 1].x - s[0].x; });
    const maxSep = Math.max(...sep);
    if (maxSep <= 0) return { ok: false, verdict: 'no se separan los pies en ningún fotograma', steps: [], repeats: [], separation: sep };
    // Un fotograma con los pies fundidos en una mancha no tiene separación medible: se interpola
    // entre vecinos medibles si los hay a un fotograma de distancia.
    const sepI = sep.map((v, i) => { if (v > 0) return v; const a = sep[(i - 1 + N) % N], b = sep[(i + 1) % N]; return a > 0 && b > 0 ? (a + b) / 2 : 0; });
    let cand = [];
    for (let i = 0; i < N; i++) {
      const p = sepI[(i - 1 + N) % N], n = sepI[(i + 1) % N];
      if (sepI[i] >= p && sepI[i] > n && sepI[i] > 0.55 * maxSep && sep[i] > 0) cand.push(i);
    }
    // Supresión de no máximos: dos contactos no pueden estar a menos de N/4 fotogramas.
    cand.sort((x, y) => sepI[y] - sepI[x]);
    const peaks = [], minGap = Math.max(1, Math.floor(N / 4));
    for (const i of cand) if (peaks.every(j => Math.min(Math.abs(i - j), N - Math.abs(i - j)) >= minGap)) peaks.push(i);
    peaks.sort((x, y) => x - y);
    const steps = peaks.map(i => {
      const s = ms[i].feet.slice().sort((a, b) => a.x - b.x);
      const front = facing > 0 ? s[s.length - 1] : s[0], back = facing > 0 ? s[0] : s[s.length - 1];
      const cf = shinColor(ms[i], front), cb = shinColor(ms[i], back);
      const d = [0, 1, 2].map(k => cf[k] - cb[k]);
      return { frame: i, separation: +sep[i].toFixed(1), colorDiff: d.map(v => +v.toFixed(1)), contrast: +Math.hypot(...d).toFixed(1) };
    });
    const repeats = [], flips = [];
    let lowContrast = false;
    for (let k = 0; k < steps.length; k++) {
      const a = steps[k], b = steps[(k + 1) % steps.length];
      if (steps.length < 2) break;
      if (a.contrast < 6 || b.contrast < 6) lowContrast = true;
      const dot = a.colorDiff.reduce((s, v, j) => s + v * b.colorDiff[j], 0);
      const flip = dot < 0; flips.push(flip);
      if (!flip) repeats.push([a.frame, b.frame]);
      if (k === steps.length - 1 && steps.length === 2) break; // con 2 contactos basta un par
    }
    steps.forEach((s, k) => { s.leg = k === 0 ? 'A' : (flips[k - 1] ? (steps[k - 1].leg === 'A' ? 'B' : 'A') : steps[k - 1].leg); });
    // Comprobación de copia exacta: si el fotograma i + N/2 es idéntico al i, no hay intercambio.
    let identicalHalves = 0;
    if (N % 2 === 0) for (let i = 0; i < N / 2; i++) if (legRegionDiff(ms[i], ms[i + N / 2]) < 2) identicalHalves++;
    const ok = steps.length >= 2 && repeats.length === 0 && !lowContrast;
    let verdict;
    if (steps.length < 2) verdict = 'no se encontraron dos contactos';
    else if (identicalHalves >= N / 4) verdict = 'la segunda mitad repite la primera: la misma pata adelanta dos veces';
    else if (lowContrast) verdict = 'las dos piernas tienen el mismo color: no se puede saber cuál va adelante';
    else verdict = repeats.length ? 'la misma pata adelanta dos veces seguidas' : 'alterna bien';
    return { ok: ok && identicalHalves < N / 4, steps, repeats, identicalHalves, lowContrast, separation: sep, verdict };
  }

  // Color medio de la pierna justo encima de la suela (tobillo y espinilla), dentro del ancho del pie.
  function shinColor(m, blob) {
    const f = m._frame, w = f.width, bb = m.bbox, band = Math.max(3, Math.round(bb.height * DEF.footBand));
    const y1 = bb.bottom - Math.round(band * 0.5), y0 = Math.max(bb.top, bb.bottom - band * 3);
    let n = 0, r = 0, g = 0, b = 0;
    for (let y = y0; y <= y1; y++) for (let x = blob.xMin; x <= blob.xMax; x++) if (m._mask[y * w + x]) { const i = (y * w + x) * 4; n++; r += f.data[i]; g += f.data[i + 1]; b += f.data[i + 2]; }
    return n ? [r / n, g / n, b / n] : blob.rgb;
  }

  // Diferencia de color media en la franja de las piernas entre dos fotogramas (0 = idénticos).
  function legRegionDiff(ma, mb) {
    const f1 = ma._frame, f2 = mb._frame, w = f1.width, bb = ma.bbox;
    const y0 = Math.max(0, bb.bottom - Math.round(bb.height * 0.2)), y1 = Math.min(f1.height - 1, bb.bottom + 2);
    let n = 0, s = 0;
    for (let y = y0; y <= y1; y++) for (let x = 0; x < w; x++) {
      const k = y * w + x, A = ma._mask[k], B = mb._mask[k];
      if (!A && !B) continue; n++;
      if (A !== B) { s += 255; continue; }
      const i = k * 4; s += (Math.abs(f1.data[i] - f2.data[i]) + Math.abs(f1.data[i + 1] - f2.data[i + 1]) + Math.abs(f1.data[i + 2] - f2.data[i + 2])) / 3;
    }
    return n ? s / n : 0;
  }

  function headScale(ms) {
    const hw = ms.map(m => m.headWidth), mu = mean(hw);
    const dev = hw.map(v => (v - mu) / mu);
    const maxDev = Math.max(...dev.map(Math.abs));
    return { values: hw, mean: mu, relStd: std(hw) / mu, maxDev, worst: dev.map(Math.abs).indexOf(maxDev), ok: maxDev <= 0.02,
      verdict: maxDev <= 0.02 ? 'estable' : maxDev <= 0.04 ? 'variación leve' : 'la cabeza cambia de tamaño' };
  }

  function loopSeam(ms) {
    const N = ms.length; if (N < 3) return { ok: true, verdict: 'muy corto' };
    const d = [];
    for (let i = 0; i < N; i++) d.push(1 - iou(ms[i]._mask, ms[(i + 1) % N]._mask));
    const inner = d.slice(0, N - 1), med = median(inner), seam = d[N - 1];
    const ratio = med > 0 ? seam / med : (seam > 0 ? Infinity : 1);
    const jumps = d.map((v, i) => ({ from: i, to: (i + 1) % N, ratio: med > 0 ? v / med : 1 })).filter(j => j.ratio > 2.0);
    const ok = ratio <= 2.0 && ratio >= 0.3;
    return { diffs: d, median: med, seam, ratio, ok, jumps,
      verdict: ratio < 0.3 ? 'el último fotograma repite al primero (tropiezo al enlazar)' : ratio <= 1.5 ? 'enlace suave' : ratio <= 2.0 ? 'enlace aceptable' : 'salto en el enlace último → primero' };
  }

  function groundContact(ms) {
    const bottoms = ms.map(m => m.bbox.bottom), base = Math.max(...bottoms);
    const off = bottoms.map(b => base - b);
    return { baseline: base, offsets: off, ok: Math.max(...off) <= 1,
      verdict: Math.max(...off) <= 1 ? 'pies en el suelo' : 'algún fotograma flota o se hunde' };
  }

  /* Patinaje: durante el apoyo el pie plantado debe moverse hacia atrás a ritmo constante. */
  function footSlide(ms, opt) {
    const facing = opt.facing || 1, fps = opt.fps || 12;
    const al = trackFeet(ms, facing);
    if (!al.ok) return { ok: null, verdict: 'no se puede medir: nunca se ven dos pies separados' };
    const N = al.tracks.length, dx = [];
    for (let i = 0; i < N; i++) {
      const a = al.tracks[i], b = al.tracks[(i + 1) % N];
      for (let k = 0; k < 2; k++) {
        if (a.contact[k] && b.contact[k] && !a.merged && !b.merged) {
          const v = facing * (b.pos[k] - a.pos[k]);
          if (v < 0) dx.push(-v);
        }
      }
    }
    if (dx.length < 2) return { ok: null, verdict: 'no se puede medir: los pies se superponen en casi todos los fotogramas' };
    // Medida robusta: desviación absoluta mediana relativa (el pie que rueda de talón a punta
    // mueve un poco su centro; eso no es patinaje).
    const perFrame = median(dx), mad = median(dx.map(v => Math.abs(v - perFrame))), cv = mad / perFrame;
    return { perFrame, cv, samples: dx.map(v => +v.toFixed(2)), worldSpeed: perFrame * fps, ok: cv <= 0.3,
      verdict: cv <= 0.15 ? 'apoyo constante' : cv <= 0.3 ? 'apoyo algo irregular' : 'el pie de apoyo avanza a saltos (patina)' };
  }

  function bob(ms) {
    const ys = ms.map(m => m.torso ? m.torso.y : m.bbox.cy);
    const mu = mean(ys), N = ys.length;
    // Componente de dos ondas por ciclo (lo esperado en una caminata).
    let c2 = 0, s2 = 0, c1 = 0, s1 = 0;
    ys.forEach((y, i) => { const a = 2 * Math.PI * i / N; c1 += (y - mu) * Math.cos(a); s1 += (y - mu) * Math.sin(a); c2 += (y - mu) * Math.cos(2 * a); s2 += (y - mu) * Math.sin(2 * a); });
    const amp1 = 2 * Math.hypot(c1, s1) / N, amp2 = 2 * Math.hypot(c2, s2) / N;
    return { values: ys, amplitude: Math.max(...ys) - Math.min(...ys), twoPerCycle: amp2, onePerCycle: amp1,
      ok: amp2 >= amp1, verdict: amp2 < 0.3 ? 'casi sin rebote (marioneta)' : amp2 >= amp1 ? 'dos subidas por ciclo' : 'el rebote sube una sola vez por ciclo (cojea)' };
  }

  function analyzeCycle(frames, opt) {
    opt = Object.assign({ facing: 1, fps: 12 }, opt || {});
    const ms = frames.map(f => frameMetrics(f, opt));
    const vacios = ms.map((m, i) => m.empty ? i + 1 : 0).filter(Boolean);
    if (vacios.length) return { error: `Hay fotogramas vacíos o totalmente transparentes: ${vacios.join(', ')}. Sacalos o revisalos antes de analizar.`, emptyFrames: vacios, frames: frames.length, summary: [] };
    const alternation = legAlternation(ms, opt.facing);
    const report = {
      frames: frames.length, width: frames[0].width, height: frames[0].height,
      perFrame: ms.map((m, i) => ({ i, bbox: m.bbox, headWidth: +m.headWidth.toFixed(2), feet: m.feet.map(f => ({ x: +f.x.toFixed(1), low: f.low, contact: f.contact, lum: +f.lum.toFixed(1) })), torso: m.torso })),
      alternation: { ok: alternation.ok, verdict: alternation.verdict, steps: alternation.steps, repeats: alternation.repeats, identicalHalves: alternation.identicalHalves, lowContrast: alternation.lowContrast },
      headScale: headScale(ms), loopSeam: loopSeam(ms), groundContact: groundContact(ms),
      footSlide: footSlide(ms, Object.assign({}, opt, { alternation })), bob: bob(ms)
    };
    report.loopSeam.diffs = report.loopSeam.diffs.map(v => +v.toFixed(4));
    
    // ¿Es una caminata? Si los pies casi no se separan ni se juntan, las comprobaciones de paso
    // (alternancia, patinaje, rebote) no aplican: por ejemplo, un idle o una expresión.
    const sepv = alternation.separation || [], bw = mean(ms.map(m => m.bbox.width));
    const isWalk = sepv.length && (Math.max(...sepv) - Math.min(...sepv)) > 0.06 * bw && (alternation.steps || []).length >= 2;
    report.isWalk = !!isWalk;
    if (!isWalk) for (const k of ['alternation', 'footSlide', 'bob']) { report[k].ok = null; report[k].verdict = 'no aplica: no parece un ciclo de caminata'; }
    report.summary = ['alternation', 'headScale', 'loopSeam', 'groundContact', 'footSlide', 'bob']
      .map(k => ({ check: k, ok: report[k].ok === null ? null : !!report[k].ok, verdict: report[k].verdict }));
    return report;
  }

  /* Correcciones no destructivas: devuelve una tabla de desplazamientos y escalas por fotograma.
   * No redibuja: solo reubica cada fotograma (y opcionalmente lo escala con vecino más cercano). */
  function proposeFixes(report, opt) {
    opt = Object.assign({ maxScaleFix: 0.06 }, opt || {});
    if (!report || report.error) return [];
    const hs = report.headScale, base = report.groundContact.baseline;
    return report.perFrame.map((p, i) => {
      let scale = 1;
      const dev = (hs.values[i] - hs.mean) / hs.mean;
      if (Math.abs(dev) > 0.015 && Math.abs(dev) <= opt.maxScaleFix) scale = hs.mean / hs.values[i];
      const dy = base - p.bbox.bottom;
      return { i, dx: 0, dy, scale: +scale.toFixed(4), anchorX: Math.round((p.bbox.left + p.bbox.right) / 2), anchorY: p.bbox.bottom,
        needsRedraw: Math.abs(dev) > opt.maxScaleFix };
    });
  }

  /* Velocidad y cadencia para que dos personajes caminen juntos sin patinar. */
  function companionTiming(a, b) {
    // a, b: { stride: px por paso, frames: N, fps }
    const vA = 2 * a.stride * a.fps / a.frames;
    const fpsB = vA * b.frames / (2 * b.stride);
    const framesB = 2 * b.stride * a.fps / vA;
    return { speed: vA, fpsForB: fpsB, framesForBAtSameFps: framesB, cadenceA: vA / a.stride, cadenceB: vA / b.stride };
  }

  function palette(f, maxColors) {
    const map = new Map(), d = f.data;
    for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 32) {
      const k = (d[i] << 16) | (d[i + 1] << 8) | d[i + 2]; map.set(k, (map.get(k) || 0) + 1);
    }
    const arr = [...map.entries()].sort((a, b) => b[1] - a[1]);
    return { unique: arr.length, top: arr.slice(0, maxColors || 32).map(([k, n]) => ({ hex: '#' + k.toString(16).padStart(6, '0'), n })) };
  }

  function semiTransparent(f) {
    let partial = 0, opaque = 0; const d = f.data;
    for (let i = 3; i < d.length; i += 4) { if (d[i] === 255) opaque++; else if (d[i] > 0) partial++; }
    return { partial, opaque, ratio: partial / Math.max(1, partial + opaque) };
  }

  /* Costuras de un tile: diferencia media entre bordes opuestos. */
  function tileSeams(f) {
    const w = f.width, h = f.height, d = f.data;
    const px = (x, y) => (y * w + x) * 4;
    const diff = (i, j) => (Math.abs(d[i] - d[j]) + Math.abs(d[i + 1] - d[j + 1]) + Math.abs(d[i + 2] - d[j + 2])) / 3;
    let lr = 0, tb = 0;
    for (let y = 0; y < h; y++) lr += diff(px(0, y), px(w - 1, y));
    for (let x = 0; x < w; x++) tb += diff(px(x, 0), px(x, h - 1));
    return { leftRight: lr / h, topBottom: tb / w, ok: lr / h < 12 && tb / w < 12 };
  }

  return { DEF, mask, bbox, frameMetrics, iou, legAlternation, headScale, loopSeam, groundContact, footSlide, bob,
    analyzeCycle, proposeFixes, companionTiming, palette, semiTransparent, tileSeams, trackFeet };
});
