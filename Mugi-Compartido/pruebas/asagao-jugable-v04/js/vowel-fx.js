/*
 * Los cinco ataques de tinta. Cada vocal vuela y golpea a su manera; la ulti usa la misma idea, más grande.
 *  あ explosión · い dos proyectiles · う onda · え corte · お espiral
 * Solo es dibujo y trayectoria: el daño lo aplica game.js, una vez por ataque.
 */
(function (root) {
  const INK = "#0B1A2E", DEEP = "#1B3E63", TEAL = "#8ED9CB", GOLD = "#F2C46D", PALE = "#E9FFF3";
  const clamp = (x) => Math.max(0, Math.min(1, x)), lerp = (a, b, k) => a + (b - a) * k;
  const INFO = {
    "あ": { name: "Explosión de tinta", dur: .56, ulti: .42, parts: [0] },
    "い": { name: "Dos proyectiles", dur: .5, ulti: .4, parts: [0, .2] },
    "う": { name: "Onda de tinta", dur: .74, ulti: .56, parts: [0] },
    "え": { name: "Corte de tinta", dur: .34, ulti: .28, parts: [0] },
    "お": { name: "Espiral mágica", dur: .84, ulti: .64, parts: [0] }
  };
  const LIFE = { "あ": .7, "い": .45, "う": .7, "え": .5, "お": .8 };

  function make(kana, exec, from, to, ground) {
    const f = INFO[kana], perfect = exec.profile.grade === "perfect";
    return f.parts.map((delay, i) => ({ kana, exec, part: i, last: i === f.parts.length - 1, x0: from.x, y0: from.y, x: from.x, y: from.y, tx: to.x, ty: to.y, ground, t: -delay, dur: perfect ? f.ulti : f.dur, perfect, trail: [], done: false }));
  }
  // Posición del ataque en el avance k
  function place(p, k) {
    const x = lerp(p.x0, p.tx, k), y = lerp(p.y0, p.ty, k);
    switch (p.kana) {
      case "あ": return { x, y: y - Math.sin(k * Math.PI) * 62 };
      case "い": return { x, y: y + (p.part ? 1 : -1) * Math.sin(k * Math.PI) * 72 };
      case "う": return { x, y: lerp(p.y0, p.ground - 62, Math.min(1, k * 3.2)) - Math.abs(Math.sin(k * 9)) * 6 };
      case "お": { const a = k * Math.PI * 5, r = 44 * Math.sin(k * Math.PI); return { x: x + Math.cos(a) * r, y: y + Math.sin(a) * r }; }
      default: return { x, y };
    }
  }
  function step(p, dt) {
    p.t += dt; if (p.t < 0) return false;
    const k = clamp(p.t / p.dur), e = p.kana === "え" ? k * k : p.kana === "お" ? k : .5 * k + .5 * k * k, q = place(p, e);
    p.k = k; p.x = q.x; p.y = q.y;
    p.trail.push({ x: q.x, y: q.y }); if (p.trail.length > (p.kana === "お" ? 26 : 12)) p.trail.shift();
    return k >= 1;
  }

  function ribbon(c, pts, width, color) {
    for (let i = 1; i < pts.length; i++) { c.strokeStyle = color; c.lineCap = "round"; c.lineWidth = width * i / pts.length + 1; c.beginPath(); c.moveTo(pts[i - 1].x, pts[i - 1].y); c.lineTo(pts[i].x, pts[i].y); c.stroke(); }
  }
  function wave(c, x, ground, h, w, t, main) {
    c.beginPath(); c.moveTo(x - w, ground);
    c.bezierCurveTo(x - w * .5, ground - 4, x - w * .32, ground - h * .75, x + w * .05, ground - h);
    c.bezierCurveTo(x + w * .34, ground - h * 1.04, x + w * .42, ground - h * .62, x + w * .2, ground - h * .52);
    c.bezierCurveTo(x + w * .3, ground - h * .3, x + w * .42, ground - 4, x + w * .6, ground); c.closePath();
    c.fillStyle = INK; c.fill(); c.strokeStyle = main; c.lineWidth = 3; c.stroke();
    c.fillStyle = PALE; for (let i = 0; i < 6; i++) c.fillRect(Math.round(x + w * (.1 + i * .07) + Math.sin(t * 14 + i) * 4), Math.round(ground - h * (1.02 - i * .07) - Math.abs(Math.sin(t * 10 + i * 2)) * 9), 3, 3);
  }
  // paint(p, x, y, size): dibuja la letra (o el trazo que le toca) con el estilo del ataque
  function drawProjectile(c, p, paint) {
    if (p.t < 0) return;
    const main = p.perfect ? GOLD : TEAL, s = p.perfect ? 1.35 : 1, base = p.perfect ? 118 : 88;
    c.save();
    if (p.kana === "う") wave(c, p.x, p.ground + 2, (44 + 34 * p.k) * s, (74 + 30 * p.k) * s, p.t, main);
    else { ribbon(c, p.trail, (p.kana === "お" ? 17 : p.kana === "い" ? 12 : 20) * s, INK); ribbon(c, p.trail, (p.kana === "お" ? 6 : 4) * s, main); }
    if (p.kana === "え") { // media luna que corta el aire
      c.save(); c.translate(p.x, p.y); c.rotate(-.35);
      for (const [col, w] of [[main, 20 * s], [INK, 11 * s]]) { c.strokeStyle = col; c.lineWidth = w; c.lineCap = "round"; c.beginPath(); c.arc(-46 * s, 0, 78 * s, -.95, .95); c.stroke(); }
      c.restore();
    }
    if (p.kana === "お" && p.perfect) { c.strokeStyle = TEAL; c.lineWidth = 3; c.beginPath(); c.ellipse(p.x, p.y, 74, 30, p.t * 7, 0, 5); c.stroke(); }
    c.restore();
    paint(p, p.x, p.kana === "う" ? p.y - 26 * s : p.y, base * (p.kana === "い" ? .82 : 1) * (.85 + .15 * p.k));
  }

  class Impacts {
    constructor() { this.reset(); }
    reset() { this.list = []; }
    hit(p, reduced) { this.list.push({ kana: p.kana, x: p.tx, y: p.ty, part: p.part, ground: p.ground, s: p.perfect ? 1.45 : 1, main: p.perfect ? GOLD : TEAL, perfect: p.perfect, age: 0, life: LIFE[p.kana], reduced }); }
    update(dt) { for (const b of this.list) b.age += dt; this.list = this.list.filter((b) => b.age < b.life); }
    draw(c) { for (const b of this.list) { c.save(); this["draw" + { "あ": "Boom", "い": "Dots", "う": "Wave", "え": "Cut", "お": "Spiral" }[b.kana]](c, b, b.age / b.life); c.restore(); } }
    drawBoom(c, b, u) {
      const pop = 1 - Math.pow(1 - clamp(b.age / .14), 3), r = (b.reduced ? 44 : 84) * b.s * pop * (1 - .25 * u);
      c.translate(b.x, b.y); c.globalAlpha = 1 - Math.pow(u, 2.2);
      const n = 30, pts = []; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, q = r * (i % 2 ? .66 : 1 + (i * 7 % 5) * .1); pts.push([Math.cos(a) * q, Math.sin(a) * q * .86]); }
      c.beginPath(); pts.forEach((p, i) => { const q = pts[(i + 1) % n]; const mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2; i ? c.quadraticCurveTo(p[0], p[1], mx, my) : c.moveTo(mx, my); }); c.closePath();
      const g = c.createRadialGradient(-10, -14, 2, 0, 0, Math.max(1, r)); g.addColorStop(0, b.main); g.addColorStop(.28, DEEP); g.addColorStop(1, INK); c.fillStyle = g; c.fill(); c.strokeStyle = b.main; c.lineWidth = 3; c.stroke();
      if (b.reduced) return;
      for (const [d, w] of [[0, 7], [.09, 3]]) { const k = clamp((b.age - d) / .34); if (k > 0 && k < 1) { c.globalAlpha = 1 - k; c.strokeStyle = b.main; c.lineWidth = w * (1 - k) + 1; c.beginPath(); c.arc(0, 0, (30 + 130 * k) * b.s, 0, 7); c.stroke(); } }
      c.globalAlpha = 1 - u; for (let i = 0; i < 22; i++) { const a = i * .286 * Math.PI, v = (150 + i * 71 % 190) * b.s, x = Math.cos(a) * v * b.age, y = Math.sin(a) * v * b.age + 330 * b.age * b.age, q = (4 + i % 4 * 2) * (1 - u * .5); c.fillStyle = i % 3 ? INK : b.main; c.fillRect(Math.round(x - q / 2), Math.round(y - q / 2), q, q); }
    }
    drawDots(c, b, u) {
      c.translate(b.x + (b.part ? 16 : -14), b.y + (b.part ? 20 : -18)); c.globalAlpha = 1 - u * u;
      const r = 40 * b.s * (1 - Math.pow(1 - clamp(b.age / .1), 2));
      c.fillStyle = INK; c.strokeStyle = b.main; c.lineWidth = 3; c.beginPath();
      for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2 + b.part * .4, q = i % 2 ? r * .42 : r; i ? c.lineTo(Math.cos(a) * q, Math.sin(a) * q) : c.moveTo(Math.cos(a) * q, Math.sin(a) * q); }
      c.closePath(); c.fill(); c.stroke();
      if (!b.reduced) for (let i = 0; i < 8; i++) { const a = i * .785, d = r + 150 * b.age * b.s; c.fillStyle = i % 2 ? b.main : INK; c.fillRect(Math.cos(a) * d - 3, Math.sin(a) * d - 3, 6, 6); }
    }
    drawWave(c, b, u) {
      const up = Math.sin(clamp(u * 1.15) * Math.PI), w = (110 + 90 * u) * b.s; c.globalAlpha = 1 - Math.pow(u, 3);
      c.beginPath(); c.moveTo(b.x - w, b.ground + 2);
      for (let i = 0; i <= 14; i++) { const q = i / 14 * 2 - 1, h = (1 - q * q) * (118 * b.s) * up * (i % 2 ? .72 : 1.05); c.lineTo(b.x + q * w, b.ground - h); }
      c.lineTo(b.x + w, b.ground + 2); c.closePath(); c.fillStyle = INK; c.fill(); c.lineJoin = "round"; c.strokeStyle = b.main; c.lineWidth = 4; c.stroke();
      if (!b.reduced) for (let i = 0; i < 16; i++) { const q = i / 15 * 2 - 1, x = b.x + q * w * 1.1, y = b.ground - (1 - q * q) * 135 * b.s * up - 16 - i * 13 % 34; c.fillStyle = i % 3 ? TEAL : PALE; c.fillRect(Math.round(x), Math.round(y), 5, 5); }
    }
    drawCut(c, b, u) {
      c.translate(b.x, b.y);
      const cuts = b.perfect ? [[-.62, 0], [.62, .07], [-.05, .13]] : [[-.62, 0]];
      for (const [ang, d] of cuts) {
        const k = clamp((b.age - d) / .09), f = clamp((b.age - d - .12) / .3); if (k <= 0) continue;
        c.save(); c.rotate(ang); c.globalAlpha = 1 - f; const L = 128 * b.s, th = 15 * b.s * (1 - f * .8), x0 = -L, x1 = -L + 2 * L * k;
        for (const [col, q] of [[b.main, 1.5], [INK, 1], [PALE, .25]]) { c.fillStyle = col; c.beginPath(); c.moveTo(x0, 0); c.quadraticCurveTo((x0 + x1) / 2, -th * q, x1, 0); c.quadraticCurveTo((x0 + x1) / 2, th * q, x0, 0); c.fill(); }
        if (!b.reduced) for (let i = 0; i < 9; i++) { const x = lerp(-L, L, i / 8), s = i % 2 ? 1 : -1; c.fillStyle = i % 3 ? INK : b.main; c.fillRect(x, s * (8 + 150 * f), 6, 6); }
        c.restore();
      }
    }
    drawSpiral(c, b, u) {
      c.translate(b.x, b.y); c.globalAlpha = u > .7 ? (1 - u) / .3 : 1;
      const R = 96 * b.s * (1 - .82 * u), turn = b.reduced ? 0 : b.age * 13;
      for (const [col, w] of [[INK, 15], [b.main, 5]]) for (const off of [0, Math.PI]) {
        c.strokeStyle = col; c.lineCap = "round"; let px, py;
        for (let i = 0; i <= 34; i++) { const q = i / 34, a = off + turn + q * Math.PI * 3, x = Math.cos(a) * R * q, y = Math.sin(a) * R * q * .8; if (i) { c.lineWidth = Math.max(1.5, w * b.s * (1 - q * .75)); c.beginPath(); c.moveTo(px, py); c.lineTo(x, y); c.stroke(); } px = x; py = y; }
      }
      if (!b.reduced) for (let i = 0; i < 10; i++) { const a = i * .628 - turn * .6, d = R * (1.1 + i % 3 * .12); c.fillStyle = i % 2 ? PALE : b.main; c.fillRect(Math.cos(a) * d - 2, Math.sin(a) * d * .8 - 2, 5, 5); }
    }
  }
  root.MugiVocales = { INFO, make, step, drawProjectile, Impacts, wave };
})(self);
