/*
 * Reconocedor de trazos para Mugi Aprende Japonés (prototipo).
 *
 * Idea: comparar lo que el jugador dibujó con la plantilla de KanjiVG,
 * trazo por trazo. Cada trazo se remuestrea a N puntos equidistantes (como
 * en el reconocedor $1 de Wobbrock et al.). Para cada par de trazos se mide:
 *   - la forma, con el trazo normalizado por sí solo (pesa más);
 *   - la posición de su centro dentro de la letra;
 *   - su largo comparado con el de la plantilla.
 * Además, si en la plantilla dos trazos se cruzan (en あ la vertical cruza
 * la horizontal y la curva), en el dibujo también deberían cruzarse.
 * Se prueba cada orden y sentido de los trazos, y también unir dos trazos
 * consecutivos si el jugador levantó el dedo a mitad de uno. Así una letra
 * bien formada pero imperfecta se acepta y se pueden dar pistas.
 *
 * Es una heurística calibrada con datos sintéticos (ver pruebas/), no un
 * reconocedor validado con escritura real de personas.
 */
(function (root) {
  const N = 32;

  // ---- SVG: convierte un "d" de KanjiVG en una lista de puntos ----
  function parsePath(d, stepsPerCurve) {
    const steps = stepsPerCurve || 16;
    const tok = d.match(/[MmCcSsLl]|[-+]?(?:\d+\.?\d*|\.\d+)(?:[eE][-+]?\d+)?/g) || [];
    const pts = [];
    let i = 0, cmd = null, x = 0, y = 0, lcx = null, lcy = null;
    const num = () => parseFloat(tok[i++]);
    const isCmd = (t) => /^[A-Za-z]$/.test(t);
    function cubic(x1, y1, x2, y2, x3, y3) {
      for (let s = 1; s <= steps; s++) {
        const t = s / steps, u = 1 - t;
        pts.push({
          x: u * u * u * x + 3 * u * u * t * x1 + 3 * u * t * t * x2 + t * t * t * x3,
          y: u * u * u * y + 3 * u * u * t * y1 + 3 * u * t * t * y2 + t * t * t * y3
        });
      }
      lcx = x2; lcy = y2; x = x3; y = y3;
    }
    while (i < tok.length) {
      if (isCmd(tok[i])) cmd = tok[i++];
      const rel = cmd === cmd.toLowerCase();
      const ox = rel ? x : 0, oy = rel ? y : 0;
      switch (cmd.toLowerCase()) {
        case "m": x = ox + num(); y = oy + num(); pts.push({ x, y }); lcx = lcy = null; cmd = rel ? "l" : "L"; break;
        case "l": x = ox + num(); y = oy + num(); pts.push({ x, y }); lcx = lcy = null; break;
        case "c": { const a = ox + num(), b = oy + num(), c = ox + num(), e = oy + num(), f = ox + num(), g = oy + num(); cubic(a, b, c, e, f, g); break; }
        case "s": {
          const a = lcx === null ? x : 2 * x - lcx, b = lcy === null ? y : 2 * y - lcy;
          const c = ox + num(), e = oy + num(), f = ox + num(), g = oy + num();
          cubic(a, b, c, e, f, g); break;
        }
        default: i++;
      }
    }
    return pts;
  }

  // ---- geometría ----
  const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  function pathLength(p) { let L = 0; for (let i = 1; i < p.length; i++) L += dist(p[i - 1], p[i]); return L; }

  function resample(points, n) {
    if (points.length === 0) return [];
    if (points.length === 1) return Array.from({ length: n }, () => ({ ...points[0] }));
    const I = pathLength(points) / (n - 1);
    if (I === 0) return Array.from({ length: n }, () => ({ ...points[0] }));
    const src = points.map((p) => ({ x: p.x, y: p.y }));
    const out = [{ ...src[0] }];
    let D = 0;
    for (let i = 1; i < src.length; i++) {
      const d = dist(src[i - 1], src[i]);
      if (D + d >= I && d > 0) {
        const t = (I - D) / d;
        const q = { x: src[i - 1].x + t * (src[i].x - src[i - 1].x), y: src[i - 1].y + t * (src[i].y - src[i - 1].y) };
        out.push(q); src.splice(i, 0, q); D = 0;
      } else D += d;
    }
    while (out.length < n) out.push({ ...src[src.length - 1] });
    return out.slice(0, n);
  }

  // Normaliza todos los trazos juntos: centra la letra y la escala por su lado mayor.
  function normalize(strokes) {
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    for (const s of strokes) for (const p of s) {
      if (p.x < minX) minX = p.x; if (p.y < minY) minY = p.y;
      if (p.x > maxX) maxX = p.x; if (p.y > maxY) maxY = p.y;
    }
    const size = Math.max(maxX - minX, maxY - minY) || 1;
    const cx = (minX + maxX) / 2, cy = (minY + maxY) / 2;
    return {
      size,
      aspect: (maxX - minX) / ((maxY - minY) || 1),
      strokes: strokes.map((s) => s.map((p) => ({ x: (p.x - cx) / size + 0.5, y: (p.y - cy) / size + 0.5 })))
    };
  }

  function meanDist(a, b) { let s = 0; for (let i = 0; i < a.length; i++) s += dist(a[i], b[i]); return s / a.length; }

  function permutations(n) {
    if (n === 1) return [[0]];
    const out = [];
    for (const p of permutations(n - 1)) for (let i = 0; i <= p.length; i++) out.push([...p.slice(0, i), n - 1, ...p.slice(i)]);
    return out;
  }

  // ---- plantillas ----
  const templates = {};
  function template(kana, data) {
    if (templates[kana]) return templates[kana];
    const raw = data.strokes.map((d) => parsePath(d));
    const norm = normalize(raw);
    templates[kana] = { kana, raw, aspect: norm.aspect, strokes: norm.strokes.map((s) => resample(s, N)) };
    return templates[kana];
  }

  // Normaliza un trazo por sí solo (centro de su caja, escala por su lado mayor).
  function selfNorm(pts) {
    const n = normalize([pts]); return n.strokes[0];
  }
  function centroid(p) { let x = 0, y = 0; for (const q of p) { x += q.x; y += q.y; } return { x: x / p.length, y: y / p.length }; }

  // Cuánto tolera el reconocedor. "suave" es la opción por defecto del demo.
  const LEVELS = {
    suave:    { mean: 0.21, worst: 0.44 },
    normal:   { mean: 0.175, worst: 0.36 },
    estricta: { mean: 0.14, worst: 0.24 }
  };
  let level = "suave";
  function setLevel(name) { if (LEVELS[name]) level = name; return level; }

  // Prepara un trazo para comparar: forma propia, posición y largo dentro de la letra.
  function feat(glyphPts) {
    const r = resample(glyphPts, N);
    return { r, shape: selfNorm(r), c: centroid(r), len: pathLength(r) || 1e-6 };
  }
  // Costo de emparejar un trazo del jugador con uno de la plantilla.
  // La forma pesa más; la posición y el tamaño se miden aparte y con más holgura.
  function strokeCost(u, t) {
    const fw = meanDist(u.shape, t.shape);
    const rv = meanDist(u.shape.slice().reverse(), t.shape);
    const shape = Math.min(fw, rv);
    const pos = dist(u.c, t.c);
    const size = Math.abs(Math.log(u.len / t.len));
    return { cost: shape + 0.6 * pos + 0.12 * size, reversed: rv < fw, shape, pos, size };
  }

  // ¿Se cruzan dos trazos? Y si no, ¿qué tan cerca pasan?
  function segX(a, b, c, d) {
    const o = (p, q, r) => (q.x - p.x) * (r.y - p.y) - (q.y - p.y) * (r.x - p.x);
    return o(a, b, c) * o(a, b, d) < 0 && o(c, d, a) * o(c, d, b) < 0;
  }
  function relation(p, q) {
    let min = Infinity;
    for (let i = 1; i < p.length; i++) for (let j = 1; j < q.length; j++) if (segX(p[i - 1], p[i], q[j - 1], q[j])) return { cross: true, gap: 0 };
    for (const a of p) for (const b of q) { const d = dist(a, b); if (d < min) min = d; }
    return { cross: false, gap: min };
  }
  // Pares de trazos que se cruzan en la plantilla (en あ: la vertical cruza la horizontal y la curva).
  function crossPairs(strokes) {
    const out = [];
    for (let i = 0; i < strokes.length; i++) for (let j = i + 1; j < strokes.length; j++) if (relation(strokes[i], strokes[j]).cross) out.push([i, j]);
    return out;
  }
  const CROSS_PENALTY = 0.10;

  // Si el jugador levantó el dedo a mitad de un trazo (4 trazos), probamos unir pares consecutivos.
  function candidates(strokes, need) {
    if (strokes.length === need) return [strokes];
    if (strokes.length === need + 1) {
      const out = [], all = strokes.flat();
      const xs = all.map((p) => p.x), ys = all.map((p) => p.y);
      const size = Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)) || 1;
      for (let i = 0; i < strokes.length - 1; i++) {
        const a = strokes[i], b = strokes[i + 1];
        if (dist(a[a.length - 1], b[0]) < size * 0.3) out.push([...strokes.slice(0, i), a.concat(b), ...strokes.slice(i + 2)]);
      }
      return out;
    }
    return [];
  }

  /*
   * recognize(userStrokes, kana, data)
   *   userStrokes: [[{x,y}, ...], ...] en coordenadas de pantalla
   *   devuelve { ok, score (0-100), reason, hints[], detail }
   */
  function recognize(userStrokes, kana, data) {
    const tpl = template(kana, data);
    const T = LEVELS[level];
    if (!tpl.feats) { tpl.feats = tpl.strokes.map(feat); tpl.cross = crossPairs(tpl.strokes); }
    const all = userStrokes.filter((s) => s.length > 0);
    const totalLen = all.reduce((a, s) => a + pathLength(s), 0);
    // Se descartan toques accidentales: trazos muy cortos comparados con el total.
    const strokes = all.filter((s) => pathLength(s) > Math.max(3, totalLen * 0.03));
    const need = tpl.strokes.length;
    if (strokes.length === 0) return { ok: false, score: 0, reason: "empty", hints: ["El lienzo está vacío."] };
    const cands = candidates(strokes, need);
    if (!cands.length) {
      return { ok: false, score: 0, reason: "count", hints: [`${kana} tiene ${need} trazos y has dibujado ${strokes.length}.`] };
    }
    let best = null;
    for (const cand of cands) {
      const user = normalize(cand).strokes.map(feat);
      const C = user.map((u) => tpl.feats.map((t) => strokeCost(u, t)));
      for (const perm of permutations(need)) {
        let sum = 0, worst = 0, worstIdx = 0; const reversed = [];
        for (let i = 0; i < need; i++) {
          const c = C[i][perm[i]];
          if (c.reversed) reversed.push(perm[i]);
          sum += c.cost; if (c.cost > worst) { worst = c.cost; worstIdx = perm[i]; }
        }
        // Estructura: si en la plantilla dos trazos se cruzan, en el dibujo también deberían.
        const inv = []; perm.forEach((t, i) => { inv[t] = i; });
        let missing = 0;
        for (const [a, b] of tpl.cross) {
          const r = relation(user[inv[a]].r, user[inv[b]].r);
          if (!r.cross) { sum += need * (CROSS_PENALTY + 0.5 * r.gap); missing++; }
        }
        const mean = sum / need;
        const isIdentity = perm.every((v, i) => v === i);
        if (!best || mean < best.mean - 1e-9 || (Math.abs(mean - best.mean) < 1e-9 && isIdentity)) {
          best = { perm, mean, worst, worstIdx, reversed, isIdentity, merged: cand !== strokes, missing };
        }
      }
    }
    const ok = best.mean < T.mean && best.worst < T.worst;
    // Puntaje legible: 100 = igual a la plantilla, 50 justo en el umbral.
    const score = Math.max(0, Math.min(100, Math.round(100 - 50 * (best.mean / T.mean))));
    const hints = [];
    if (!ok) {
      hints.push("La forma todavía no se parece lo suficiente a " + kana + ".");
      if (best.missing) hints.push(data.crossing);
      else if (data.tips && data.tips[best.worstIdx]) hints.push("Revisa el " + data.tips[best.worstIdx].charAt(0).toLowerCase() + data.tips[best.worstIdx].slice(1));
    } else {
      if (!best.isIdentity) hints.push("¡Bien! Ojo con el orden: " + data.order + ".");
      else if (best.reversed.length) hints.push("¡Bien! Prueba a dibujar cada trazo de arriba hacia abajo y de izquierda a derecha.");
      else if (best.merged) hints.push("¡Bien! Prueba a hacer cada trazo de una sola vez, sin levantar.");
    }
    return {
      ok, score, reason: ok ? "match" : "shape", hints,
      detail: { missingCrossings: best.missing, worstStroke: best.worstIdx, mean: +best.mean.toFixed(4), worst: +best.worst.toFixed(4), order: best.perm, reversed: best.reversed, merged: best.merged, level, T_MEAN: T.mean, T_WORST: T.worst }
    };
  }

  /*
   * judge(userStrokes, kana, all): evalúa la vocal pedida y la compara con las demás.
   * Si el dibujo se parece más a otra vocal, no vale, aunque alcance el umbral de la pedida.
   */
  const RIVAL_MARGIN = 3;
  function judge(userStrokes, kana, all) {
    const r = recognize(userStrokes, kana, all[kana]);
    if (r.reason === "empty") return r;
    let rival = null;
    for (const k of Object.keys(all)) {
      if (k === kana) continue;
      const q = recognize(userStrokes, k, all[k]);
      if (q.score > (rival ? rival.score : 0)) rival = { kana: k, score: q.score, ok: q.ok };
    }
    if (rival && rival.score >= 30 && rival.score > r.score + (r.ok ? RIVAL_MARGIN : 0)) {
      return { ok: false, score: r.score, reason: "other", rival, hints: [`Eso se parece más a ${rival.kana} («${all[rival.kana].romaji}»). Ahora va el sonido «${all[kana].romaji}».`], detail: r.detail };
    }
    // Los cruces también cuentan al revés: い う え no tienen trazos que se crucen.
    if (r.detail && !templates[kana].cross.length) {
      const total = userStrokes.reduce((a, s) => a + pathLength(s), 0), st = userStrokes.filter((s) => pathLength(s) > Math.max(3, total * 0.03));
      for (let i = 0; i < st.length; i++) for (let j = i + 1; j < st.length; j++) if (relation(resample(st[i], N), resample(st[j], N)).cross) r.detail.missingCrossings++;
      if (r.detail.missingCrossings && !r.ok) r.hints = ["En " + kana + " los trazos no se cruzan.", ...r.hints.slice(1)];
    }
    const d = r.detail;
    if (d) {
      const error = userStrokes.length !== all[kana].strokes.length || d.merged ? "count"
        : d.order.some((v,i)=>v!==i) ? "order"
        : d.reversed.length ? "direction"
        : d.missingCrossings ? "cross" : null;
      if(error) return {...r,ok:false,score:0,reason:error,hints:[{
        count:"Haz "+all[kana].strokes.length+" trazos separados.",
        order:"Revisa el orden. Sigue los números de la guía.",
        direction:"Revisa el sentido del trazo "+(d.reversed[0]+1)+". Empieza en el punto.",
        cross:"Revisa dónde se cruzan los trazos."
      }[error]]};
      if(all[kana].romaji==="i"){
        const left=userStrokes[0], low=Math.max(...left.map(p=>p.y));
        if(low-left.at(-1).y < pathLength(left)*0.035)
          return {...r,ok:false,reason:"finish",score:0,hints:["Al final del primer trazo, sube un poco hacia la derecha."]};
      }
      if(!r.ok) r.score=Math.min(49,r.score);
      if(d.worst>0.065) r.score=Math.min(89,r.score);
    }
    return r;
  }

  const API = { recognize, judge, parsePath, resample, normalize, template, N, LEVELS, setLevel, getLevel: () => level, get T_MEAN() { return LEVELS[level].mean; }, get T_WORST() { return LEVELS[level].worst; } };
  if (typeof module !== "undefined" && module.exports) module.exports = API;
  else root.MugiRecognizer = API;
})(typeof self !== "undefined" ? self : this);
