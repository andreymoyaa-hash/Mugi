/*
 * Arte provisional de Mugi Aprende Japonés.
 * Todo lo que se dibuja vive en este archivo, separado de la lógica del juego
 * (js/game.js). Para cambiar el arte por sprites reales, basta con reemplazar
 * estas funciones manteniendo sus nombres y parámetros.
 *
 * Convención: (x, y) es el punto de apoyo en el suelo (pies) salvo que se diga otra cosa.
 * Lienzo lógico: 960 x 540.
 */
(function (root) {
  const PAL = {
    bg: "#161F2B", panel: "#223143", text: "#F4F1E9", action: "#8ED9CB",
    warm: "#F2A65A", warm2: "#E8734A", gold: "#F2C46D", ink: "#0B0F16",
    // Mugi (mapache): gris, antifaz oscuro, sudadera lavanda
    mugiFur: "#9EA4AD", mugiFurDark: "#6F757E", mugiMask: "#262A31", hoodie: "#B9A6E6", hoodieDark: "#9480C9",
    // Sumi (tanuki): café, cola lisa, chaqueta verde
    sumiFur: "#9B6B43", sumiFurDark: "#6E4A2D", sumiPatch: "#3D2A1C", jacket: "#5E9E6E", jacketDark: "#467C54",
    cream: "#F1E4CF"
  };

  // ---------- utilidades de color ----------
  function hexToRgb(h) { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
  function rgb(r, g, b, a) { return a === undefined ? `rgb(${r | 0},${g | 0},${b | 0})` : `rgba(${r | 0},${g | 0},${b | 0},${a})`; }
  function mix(a, b, t) { const A = hexToRgb(a), B = hexToRgb(b); return rgb(A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, A[2] + (B[2] - A[2]) * t); }
  // c: 0 = color perdido (gris desteñido), 1 = color completo
  function faded(hex, c) {
    const [r, g, b] = hexToRgb(hex); const l = 0.3 * r + 0.59 * g + 0.11 * b;
    const gr = l * 0.75 + 150 * 0.25; // gris lavado tirando a sepia claro
    return rgb(gr + (r - gr) * c, gr * 0.98 + (g - gr * 0.98) * c, gr * 0.92 + (b - gr * 0.92) * c);
  }
  function rr(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x, y, w, h, r) : ctx.rect(x, y, w, h); }
  function ellipse(ctx, x, y, rx, ry, fill) { ctx.beginPath(); ctx.ellipse(x, y, Math.abs(rx), Math.abs(ry), 0, 0, Math.PI * 2); ctx.fillStyle = fill; ctx.fill(); }

  // ---------- personajes ----------
  // opts: { f: 1|-1 mirando, t: tiempo, walk: 0..1, air: bool, pose: 'idle'|'write'|'cast'|'cheer', s: escala, flash }
  function tail(ctx, x, y, f, t, striped, base, dark, bushy) {
    const n = 9;
    for (let i = n; i >= 0; i--) {
      const k = i / n;
      const px = x - f * (10 + 40 * k), py = y - 30 - 34 * k * k + Math.sin(t * 3 + k * 2) * 3 * k;
      const r = (bushy ? 11 : 8.5) * (0.75 + 0.5 * Math.sin(Math.PI * Math.min(1, k * 1.1 + 0.1)));
      ellipse(ctx, px, py, r, r, striped && i % 2 === 1 ? dark : base);
    }
    if (striped) ellipse(ctx, x - f * 52, y - 66, 6, 6, dark);
  }

  function character(ctx, x, y, o, who, noHook) {
    const M = who === "mugi";
    // Si el juego cargó los sprites de Mugi, los usa también en las escenas del prólogo.
    if (M && !noHook && root.MUGI_ART && root.MUGI_ART.mugiHook && root.MUGI_ART.mugiHook(ctx, x, y, o)) return;
    if (!M && !noHook && root.MUGI_ART && root.MUGI_ART.sumiHook && root.MUGI_ART.sumiHook(ctx, x, y, o)) return;
    const f = o.f || 1, t = o.t || 0, s = o.s || 1, pose = o.pose || "idle";
    const fur = M ? PAL.mugiFur : PAL.sumiFur, furD = M ? PAL.mugiFurDark : PAL.sumiFurDark;
    const top = M ? PAL.hoodie : PAL.jacket, topD = M ? PAL.hoodieDark : PAL.jacketDark;
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    const bob = o.walk ? Math.abs(Math.sin(t * 12)) * 3 : Math.sin(t * 2.2) * 1.2;
    // sombra
    ctx.globalAlpha = 0.35; ellipse(ctx, 0, 2, 26, 6, "#000"); ctx.globalAlpha = 1;
    ctx.translate(0, -bob);
    tail(ctx, 0, 0, f, t, M, fur, PAL.mugiMask, !M);
    // piernas
    const ph = o.walk ? Math.sin(t * 12) * 7 : 0;
    ctx.fillStyle = furD;
    if (o.air) { rr(ctx, -14, -18, 11, 15, 5); ctx.fill(); rr(ctx, 4, -20, 11, 15, 5); ctx.fill(); }
    else { rr(ctx, -14 + ph * 0.6, -16, 11, 17, 5); ctx.fill(); rr(ctx, 3 - ph * 0.6, -16, 11, 17, 5); ctx.fill(); }
    // cuerpo (sudadera / chaqueta)
    ctx.fillStyle = top; rr(ctx, -22, -64, 44, 50, 14); ctx.fill();
    if (M) { // bolsillo canguro y cordones
      ctx.fillStyle = topD; rr(ctx, -13, -36, 26, 13, 6); ctx.fill();
      ctx.strokeStyle = PAL.text; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-5, -62); ctx.lineTo(-6, -50); ctx.moveTo(5, -62); ctx.lineTo(6, -50); ctx.stroke();
    } else { // cierre y cuello
      ctx.strokeStyle = topD; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, -60); ctx.lineTo(0, -16); ctx.stroke();
      ctx.fillStyle = topD; ctx.beginPath(); ctx.moveTo(-14, -64); ctx.lineTo(0, -54); ctx.lineTo(14, -64); ctx.closePath(); ctx.fill();
      ellipse(ctx, 0, -40, 9, 12, PAL.cream);
    }
    // brazos
    const armSwing = o.walk ? Math.sin(t * 12) * 0.5 : 0;
    function arm(side, angle) {
      ctx.save(); ctx.translate(side * 18, -56); ctx.rotate(angle);
      ctx.fillStyle = top; rr(ctx, -6, 0, 12, 26, 6); ctx.fill();
      ellipse(ctx, 0, 27, 6.5, 6.5, furD); ctx.restore();
    }
    if (pose === "write" || pose === "cast") {
      arm(-f, -f * 0.2);
      // brazo con pincel hacia delante
      ctx.save(); ctx.translate(f * 18, -56); ctx.rotate(-f * (pose === "cast" ? 1.9 : 1.2));
      ctx.fillStyle = top; rr(ctx, -6, 0, 12, 26, 6); ctx.fill(); ellipse(ctx, 0, 27, 6.5, 6.5, furD);
      brush(ctx, 0, 27, o.glow || 0, t); ctx.restore();
    } else if (pose === "cheer") { arm(-1, 2.6 + Math.sin(t * 8) * 0.2); arm(1, -2.6 - Math.sin(t * 8) * 0.2); }
    else { arm(-1, 0.15 + armSwing); arm(1, -0.15 - armSwing); }
    // cabeza
    ctx.save(); ctx.translate(f * 2, -88);
    if (M) { // orejas puntiagudas
      ctx.fillStyle = fur;
      ctx.beginPath(); ctx.moveTo(-22, -10); ctx.lineTo(-17, -32); ctx.lineTo(-5, -20); ctx.fill();
      ctx.beginPath(); ctx.moveTo(22, -10); ctx.lineTo(17, -32); ctx.lineTo(5, -20); ctx.fill();
      ctx.fillStyle = PAL.mugiMask;
      ctx.beginPath(); ctx.moveTo(-18, -14); ctx.lineTo(-16, -26); ctx.lineTo(-9, -19); ctx.fill();
      ctx.beginPath(); ctx.moveTo(18, -14); ctx.lineTo(16, -26); ctx.lineTo(9, -19); ctx.fill();
    } else { // orejas redondas
      ellipse(ctx, -17, -20, 9, 9, PAL.sumiPatch); ellipse(ctx, 17, -20, 9, 9, PAL.sumiPatch);
      ellipse(ctx, -17, -19, 5, 5, furD); ellipse(ctx, 17, -19, 5, 5, furD);
    }
    ellipse(ctx, 0, 0, 27, 24, fur);
    ellipse(ctx, f * 3, 9, 15, 11, M ? "#E9ECEF" : PAL.cream); // hocico
    if (M) { // antifaz continuo de mapache
      ctx.fillStyle = PAL.mugiMask; ctx.beginPath();
      ctx.moveTo(-25, -2); ctx.quadraticCurveTo(-14, -12, -3, -4); ctx.quadraticCurveTo(0, -2, 3, -4);
      ctx.quadraticCurveTo(14, -12, 25, -2); ctx.quadraticCurveTo(16, 8, 4, 2); ctx.quadraticCurveTo(0, 0, -4, 2);
      ctx.quadraticCurveTo(-16, 8, -25, -2); ctx.fill();
      ctx.fillStyle = "#E9ECEF"; rr(ctx, -16, -15, 9, 3, 2); ctx.fill(); rr(ctx, 7, -15, 9, 3, 2); ctx.fill();
    } else { // manchas de tanuki, separadas y caídas
      ellipse(ctx, -11, 0, 9, 7, PAL.sumiPatch); ellipse(ctx, 11, 0, 9, 7, PAL.sumiPatch);
    }
    const blink = Math.sin(t * 1.3) > 0.985;
    if (blink) { ctx.strokeStyle = "#fff"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-14 + f * 2, -1); ctx.lineTo(-8 + f * 2, -1); ctx.moveTo(8 + f * 2, -1); ctx.lineTo(14 + f * 2, -1); ctx.stroke(); }
    else { ellipse(ctx, -11 + f * 2, -1, 3.6, 4, "#fff"); ellipse(ctx, 11 + f * 2, -1, 3.6, 4, "#fff"); ellipse(ctx, -10.5 + f * 3, -0.5, 1.8, 2.2, "#111"); ellipse(ctx, 11.5 + f * 3, -0.5, 1.8, 2.2, "#111"); }
    ellipse(ctx, f * 4, 6, 4, 3, "#1A1A1A"); // nariz
    ctx.strokeStyle = "#3a3030"; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(f * 4, 10, 4, 0.2, Math.PI - 0.2); ctx.stroke();
    ctx.restore();
    if (o.flash) { ctx.globalAlpha = 0.5 * o.flash; ellipse(ctx, 0, -60, 46, 70, "#E8734A"); }
    ctx.restore();
  }
  function brush(ctx, x, y, glow, t) {
    ctx.save(); ctx.translate(x, y);
    if (glow > 0) {
      const g = ctx.createRadialGradient(0, 30, 2, 0, 30, 34 + glow * 20);
      g.addColorStop(0, `rgba(142,217,203,${0.9 * glow})`); g.addColorStop(1, "rgba(142,217,203,0)");
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 30, 60, 0, 7); ctx.fill();
    }
    ctx.fillStyle = "#C58B4E"; rr(ctx, -2.5, -6, 5, 30, 2); ctx.fill();
    ctx.fillStyle = "#E7D6B8"; rr(ctx, -3.5, 20, 7, 4, 1); ctx.fill();
    ctx.fillStyle = PAL.ink; ctx.beginPath(); ctx.moveTo(-4, 24); ctx.quadraticCurveTo(-5, 34, 0, 42); ctx.quadraticCurveTo(5, 34, 4, 24); ctx.fill();
    ctx.restore();
  }

  // ---------- monstruo de tinta ----------
  function monster(ctx, x, y, o) {
    const t = o.t || 0, R = o.r || 70, hurt = o.hurt || 0, fade = o.fade === undefined ? 1 : o.fade;
    ctx.save(); ctx.translate(x, y); ctx.globalAlpha = fade;
    const sq = 1 + hurt * 0.25 * Math.sin(t * 40);
    ctx.scale(sq, 2 - sq);
    // gotas que caen
    for (let i = 0; i < 4; i++) {
      const k = ((t * 0.7 + i * 0.25) % 1);
      ellipse(ctx, -40 + i * 26, R * 0.7 + k * 60, 5 * (1 - k * 0.5), 7 * (1 - k * 0.5), PAL.ink);
    }
    ctx.beginPath();
    for (let i = 0; i <= 40; i++) {
      const a = (i / 40) * Math.PI * 2;
      let r = R * (1 + 0.09 * Math.sin(3 * a + t * 3) + 0.05 * Math.sin(7 * a - t * 4));
      if (Math.sin(a) > 0) r *= 1 + 0.18 * Math.sin(a); // más peso abajo
      const px = Math.cos(a) * r, py = Math.sin(a) * r * 0.9;
      i ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
    }
    ctx.closePath();
    const g = ctx.createRadialGradient(-R * 0.3, -R * 0.4, 5, 0, 0, R * 1.3);
    g.addColorStop(0, "#3A3360"); g.addColorStop(0.5, "#141826"); g.addColorStop(1, PAL.ink);
    ctx.fillStyle = g; ctx.fill();
    if (hurt > 0) { ctx.fillStyle = `rgba(255,255,255,${0.85 * hurt})`; ctx.fill(); }
    ctx.strokeStyle = "rgba(160,140,230,0.55)"; ctx.lineWidth = 3; ctx.stroke();
    // ojos
    const look = o.look || 0;
    ellipse(ctx, -24 + look * 4, -14, 15, 11, "#F4F1E9"); ellipse(ctx, 24 + look * 4, -14, 15, 11, "#F4F1E9");
    ellipse(ctx, -24 + look * 8, -12, 6, 7, "#C03A3A"); ellipse(ctx, 24 + look * 8, -12, 6, 7, "#C03A3A");
    ctx.strokeStyle = PAL.ink; ctx.lineWidth = 6; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(-40, -32); ctx.lineTo(-12, -24); ctx.moveTo(40, -32); ctx.lineTo(12, -24); ctx.stroke();
    // boca dentada
    ctx.fillStyle = "#F4F1E9"; ctx.beginPath(); ctx.moveTo(-26, 16);
    for (let i = 0; i <= 6; i++) ctx.lineTo(-26 + i * 8.6, 16 + (i % 2 ? 10 : 0) + (o.charge || 0) * 8);
    ctx.lineTo(26, 16); ctx.closePath(); ctx.fill();
    if (o.charge) { ctx.globalAlpha = fade * o.charge; ellipse(ctx, 0, 0, R * 1.2, R * 1.1, "rgba(192,58,58,0.25)"); }
    ctx.restore();
  }
  function inkBlob(ctx, x, y, r, t) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(t * 6);
    ctx.beginPath();
    for (let i = 0; i <= 12; i++) { const a = i / 12 * Math.PI * 2, q = r * (1 + 0.2 * Math.sin(a * 3 + t * 9)); i ? ctx.lineTo(Math.cos(a) * q, Math.sin(a) * q) : ctx.moveTo(Math.cos(a) * q, Math.sin(a) * q); }
    ctx.fillStyle = PAL.ink; ctx.fill(); ctx.strokeStyle = "rgba(192,58,58,0.8)"; ctx.lineWidth = 2; ctx.stroke(); ctx.restore();
  }
  function inkDrop(ctx, x, y, t) {
    ctx.save(); ctx.translate(x, y + Math.sin(t * 4) * 3);
    const g = ctx.createRadialGradient(0, 0, 2, 0, 0, 26); g.addColorStop(0, "rgba(142,217,203,0.6)"); g.addColorStop(1, "rgba(142,217,203,0)");
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 26, 0, 7); ctx.fill();
    ctx.fillStyle = "#3B2F7A"; ctx.beginPath(); ctx.moveTo(0, -16); ctx.bezierCurveTo(10, -2, 11, 4, 0, 11); ctx.bezierCurveTo(-11, 4, -10, -2, 0, -16); ctx.fill();
    ellipse(ctx, -3, 0, 2.5, 4, "rgba(255,255,255,0.7)");
    ctx.restore();
  }

  // ---------- puerta de salida con lector de IC Card ----------
  // o: { c: color 0..1, open: 0..1, beep: 0..1 }
  function gate(ctx, x, y, o) {
    const c = o.c === undefined ? 1 : o.c, open = o.open || 0;
    const col = (h) => faded(h, c);
    ctx.save(); ctx.translate(x, y);
    function cabinet(cx, withReader) {
      ctx.fillStyle = col("#A9B2BC"); rr(ctx, cx - 38, -104, 76, 104, 6); ctx.fill();
      ctx.fillStyle = col("#DCE1E6"); rr(ctx, cx - 38, -112, 76, 96, 8); ctx.fill();
      ctx.fillStyle = col("#7C8792"); ctx.fillRect(cx - 38, -20, 76, 6);
      // pantallita con flecha
      ctx.fillStyle = col("#1E2A33"); rr(ctx, cx - 16, -72, 32, 20, 4); ctx.fill();
      ctx.fillStyle = col("#5BD18B"); ctx.beginPath(); ctx.moveTo(cx - 8, -68); ctx.lineTo(cx + 8, -62); ctx.lineTo(cx - 8, -56); ctx.fill();
      if (withReader) {
        const glow = o.beep || 0;
        ctx.fillStyle = col("#3A9DD8"); rr(ctx, cx - 24, -124, 48, 20, 5); ctx.fill();
        if (glow) { ctx.fillStyle = `rgba(142,217,203,${glow})`; rr(ctx, cx - 28, -128, 56, 28, 7); ctx.fill(); }
        ctx.strokeStyle = col("#E9F6FF"); ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(cx - 8, -114, 6, 0, 7); ctx.stroke();
        ctx.fillStyle = col("#E9F6FF"); ctx.font = "bold 11px 'M PLUS Rounded 1c', sans-serif"; ctx.textAlign = "left"; ctx.fillText("IC", cx + 2, -110);
      }
    }
    // aletas que cierran el paso
    ctx.fillStyle = col("#E8734A");
    const w = 34 * (1 - open);
    ctx.beginPath(); ctx.moveTo(-30, -78); ctx.lineTo(-30 + w, -70); ctx.lineTo(-30 + w, -50); ctx.lineTo(-30, -42); ctx.fill();
    ctx.beginPath(); ctx.moveTo(30, -78); ctx.lineTo(30 - w, -70); ctx.lineTo(30 - w, -50); ctx.lineTo(30, -42); ctx.fill();
    cabinet(-68, true); cabinet(68, false);
    // cartel superior
    ctx.fillStyle = col("#1E2A33"); rr(ctx, -110, -176, 220, 30, 6); ctx.fill();
    ctx.fillStyle = col("#F2C46D"); ctx.font = "bold 16px 'M PLUS Rounded 1c', sans-serif"; ctx.textAlign = "center";
    ctx.fillText("出口  Salida", 0, -155);
    ctx.restore();
  }

  // ---------- el espacio extraño donde falta la puerta ----------
  function emptySpace(ctx, x, y, t, strength) {
    const k = strength === undefined ? 1 : strength;
    ctx.save(); ctx.translate(x, y);
    // contorno punteado tembloroso de lo que falta
    ctx.globalAlpha = 0.35 * k + 0.15 * Math.sin(t * 5) * k;
    ctx.setLineDash([6, 8]); ctx.lineDashOffset = -t * 30; ctx.strokeStyle = PAL.action; ctx.lineWidth = 2;
    rr(ctx, -106, -124, 76, 124, 8); ctx.stroke(); rr(ctx, 30, -116, 76, 116, 8); ctx.stroke();
    rr(ctx, -110, -176, 220, 30, 6); ctx.stroke(); ctx.setLineDash([]);
    // bandas de distorsión
    for (let i = 0; i < 9; i++) {
      const yy = -170 + i * 19 + Math.sin(t * 2 + i) * 4;
      ctx.globalAlpha = (0.08 + 0.08 * Math.sin(t * 7 + i * 1.7)) * k;
      ctx.fillStyle = i % 2 ? "#8ED9CB" : "#B9A6E6";
      ctx.fillRect(-120 + Math.sin(t * 3 + i * 2) * 14, yy, 240, 5);
    }
    // fragmentos de tinta flotando
    for (let i = 0; i < 10; i++) {
      const px = Math.sin(i * 12.9 + t * 0.7) * 100, py = -30 - ((t * 18 + i * 37) % 170);
      ctx.globalAlpha = 0.6 * k; ctx.fillStyle = PAL.ink; ctx.fillRect(px, py, 5 + (i % 3) * 3, 4 + (i % 2) * 3);
    }
    // manchas en el suelo
    ctx.globalAlpha = 0.7 * k;
    ellipse(ctx, -50, 3, 40, 6, PAL.ink); ellipse(ctx, 35, 4, 30, 5, PAL.ink); ellipse(ctx, 0, 5, 70, 4, "rgba(11,15,22,0.6)");
    ctx.restore();
  }

  // ---------- álbum y fotografía ----------
  // photo: dibuja la foto de la puerta. c: color 0..1, decay: deterioro 0..1
  function photo(ctx, x, y, w, h, o) {
    const c = o.c === undefined ? 1 : o.c, decay = o.decay === undefined ? 1 - c : o.decay, t = o.t || 0;
    ctx.save(); ctx.translate(x, y); if (o.rot) ctx.rotate(o.rot);
    ctx.fillStyle = faded("#FBF7EE", Math.max(c, 0.4)); rr(ctx, -w / 2, -h / 2, w, h, 4); ctx.fill();
    const iw = w - 16, ih = h - 34;
    ctx.save(); ctx.beginPath(); ctx.rect(-iw / 2, -h / 2 + 8, iw, ih); ctx.clip();
    ctx.translate(-iw / 2, -h / 2 + 8);
    // escena dentro de la foto
    const sky = ctx.createLinearGradient(0, 0, 0, ih);
    sky.addColorStop(0, faded("#2A3550", c)); sky.addColorStop(1, faded("#E8956B", c));
    ctx.fillStyle = sky; ctx.fillRect(0, 0, iw, ih);
    ctx.fillStyle = faded("#2B3A4D", c); ctx.fillRect(0, ih * 0.78, iw, ih * 0.22);
    ctx.fillStyle = faded("#E7C14B", c); ctx.fillRect(0, ih * 0.78, iw, 3);
    ctx.save(); ctx.translate(iw / 2, ih * 0.8); const sc = Math.min(iw / 260, ih / 210); ctx.scale(sc, sc);
    gate(ctx, 0, 0, { c, open: 0 }); ctx.restore();
    // deterioro: manchas, rayas y zonas sin tinta
    if (decay > 0) {
      ctx.globalAlpha = decay;
      for (let i = 0; i < 7; i++) {
        const px = (Math.sin(i * 91.7) * 0.5 + 0.5) * iw, py = (Math.sin(i * 47.3 + 1) * 0.5 + 0.5) * ih;
        ellipse(ctx, px, py, 10 + (i % 3) * 8, 7 + (i % 2) * 6, "rgba(235,228,210,0.9)");
      }
      ctx.strokeStyle = "rgba(90,80,70,0.6)"; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(iw * 0.1, 0); ctx.lineTo(iw * 0.3, ih * 0.4); ctx.lineTo(iw * 0.25, ih);
      ctx.moveTo(iw * 0.8, 0); ctx.lineTo(iw * 0.65, ih * 0.55); ctx.stroke();
      ctx.fillStyle = "rgba(11,15,22,0.25)"; ctx.fillRect(Math.sin(t * 9) * 3, ih * 0.3 + Math.sin(t * 13) * 20, iw, 3);
    }
    ctx.restore();
    ctx.fillStyle = faded("#5A4A3A", Math.max(c, 0.5)); ctx.font = `${Math.round(h * 0.075)}px 'M PLUS Rounded 1c', sans-serif`;
    ctx.textAlign = "center"; ctx.fillText("出口 · あさがお駅", 0, h / 2 - 9);
    ctx.restore();
  }
  function album(ctx, x, y, w, h, o) {
    const t = o.t || 0, glow = o.glow || 0;
    ctx.save(); ctx.translate(x, y);
    if (glow) { const g = ctx.createRadialGradient(0, 0, 10, 0, 0, w * 0.8); g.addColorStop(0, `rgba(242,196,109,${0.45 * glow})`); g.addColorStop(1, "rgba(242,196,109,0)"); ctx.fillStyle = g; ctx.fillRect(-w, -h, w * 2, h * 2); }
    ctx.fillStyle = "#5B3A6B"; rr(ctx, -w / 2 - 8, -h / 2 - 8, w + 16, h + 16, 10); ctx.fill();
    ctx.fillStyle = "#F3EAD7"; rr(ctx, -w / 2, -h / 2, w / 2 - 3, h, 6); ctx.fill(); rr(ctx, 3, -h / 2, w / 2 - 3, h, 6); ctx.fill();
    ctx.fillStyle = "#D9CDB4"; ctx.fillRect(-3, -h / 2, 6, h);
    if (o.pages !== false) {
      // páginas con fotos de lugares y objetos (genéricos, de invención propia)
      const thumbs = o.thumbs || ["torii", "tower", "lantern"];
      thumbs.forEach((kind, i) => {
        const px = -w / 4, py = -h / 2 + 18 + i * (h - 30) / 3, pw = w / 2 - 34, ph = (h - 30) / 3 - 10;
        smallPhoto(ctx, px, py + ph / 2, pw, ph, kind, t);
      });
    }
    ctx.restore();
  }
  function smallPhoto(ctx, x, y, w, h, kind, t) {
    ctx.save(); ctx.translate(x, y);
    ctx.fillStyle = "#FFFDF7"; rr(ctx, -w / 2, -h / 2, w, h, 3); ctx.fill();
    const g = ctx.createLinearGradient(0, -h / 2, 0, h / 2); g.addColorStop(0, "#3B4A6B"); g.addColorStop(1, "#E8956B");
    ctx.fillStyle = g; ctx.fillRect(-w / 2 + 4, -h / 2 + 4, w - 8, h - 8);
    ctx.fillStyle = kind === "torii" ? "#D9472B" : kind === "tower" ? "#E8734A" : "#F2C46D";
    if (kind === "torii") { ctx.fillRect(-w * 0.28, -h * 0.2, w * 0.56, 4); ctx.fillRect(-w * 0.22, -h * 0.1, w * 0.44, 3); ctx.fillRect(-w * 0.2, -h * 0.2, 4, h * 0.55); ctx.fillRect(w * 0.2 - 4, -h * 0.2, 4, h * 0.55); }
    else if (kind === "tower") { ctx.beginPath(); ctx.moveTo(0, -h * 0.38); ctx.lineTo(w * 0.12, h * 0.38); ctx.lineTo(-w * 0.12, h * 0.38); ctx.fill(); }
    else { rr(ctx, -w * 0.1, -h * 0.25, w * 0.2, h * 0.45, 6); ctx.fill(); ctx.fillStyle = "rgba(242,196,109,0.4)"; ctx.beginPath(); ctx.arc(0, 0, h * 0.4 + Math.sin(t * 3) * 2, 0, 7); ctx.fill(); }
    ctx.restore();
  }

  function icCard(ctx, x, y, rot) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot || 0);
    ctx.fillStyle = "#8ED9CB"; rr(ctx, -30, -19, 60, 38, 6); ctx.fill();
    ctx.fillStyle = "#B9A6E6"; ctx.fillRect(-30, 4, 60, 8);
    ctx.fillStyle = "#223143"; ctx.font = "bold 11px 'M PLUS Rounded 1c', sans-serif"; ctx.textAlign = "left"; ctx.fillText("IC Card", -25, -4);
    ctx.fillStyle = "#F2C46D"; rr(ctx, 14, -14, 10, 8, 2); ctx.fill();
    ctx.restore();
  }

  // ---------- estación (fondo) ----------
  function station(ctx, camX, t, W, H, o) {
    o = o || {};
    const sky = ctx.createLinearGradient(0, 0, 0, 380);
    sky.addColorStop(0, PAL.bg); sky.addColorStop(0.55, "#2A3550"); sky.addColorStop(1, "#D9845E");
    ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
    // ciudad lejana (parallax)
    ctx.save(); ctx.translate(-camX * 0.25, 0);
    for (let i = 0; i < 22; i++) {
      const bx = i * 130 - 40, bh = 90 + ((i * 53) % 120), bw = 90 + ((i * 31) % 50);
      ctx.fillStyle = i % 2 ? "#1B2636" : "#202D40"; ctx.fillRect(bx, 380 - bh, bw, bh);
      ctx.fillStyle = "rgba(242,196,109,0.75)";
      for (let wy = 380 - bh + 12; wy < 370; wy += 18) for (let wx = bx + 10; wx < bx + bw - 10; wx += 16) if (((wx * 7 + wy * 3 + i) % 5) === 0) ctx.fillRect(wx, wy, 6, 8);
    }
    ctx.restore();
    ctx.save(); ctx.translate(-camX, 0);
    // vías
    ctx.fillStyle = "#121923"; ctx.fillRect(camX, 470, W, 80);
    ctx.fillStyle = "#3B4656"; ctx.fillRect(camX, 500, W, 4); ctx.fillRect(camX, 524, W, 4);
    // andén
    ctx.fillStyle = "#2B3A4D"; ctx.fillRect(camX, 440, W, 34);
    ctx.fillStyle = "#E7C14B"; for (let x = Math.floor(camX / 24) * 24; x < camX + W; x += 24) ctx.fillRect(x, 456, 18, 5);
    ctx.fillStyle = "#3A4C63"; ctx.fillRect(camX, 440, W, 4);
    // techo y columnas
    ctx.fillStyle = PAL.panel; ctx.fillRect(camX, 0, W, 54);
    ctx.fillStyle = "#2F4259"; ctx.fillRect(camX, 54, W, 8);
    for (let x = Math.floor(camX / 260) * 260 + 40; x < camX + W + 40; x += 260) {
      ctx.fillStyle = "#26364A"; ctx.fillRect(x - 9, 60, 18, 380);
      // lámpara
      const g = ctx.createRadialGradient(x + 120, 70, 4, x + 120, 70, 110);
      g.addColorStop(0, "rgba(242,196,109,0.35)"); g.addColorStop(1, "rgba(242,196,109,0)");
      ctx.fillStyle = g; ctx.fillRect(x + 10, 60, 220, 200);
      ctx.fillStyle = "#F7E2B0"; ctx.fillRect(x + 100, 62, 40, 6);
    }
    // cartel de la estación
    ctx.fillStyle = "#F4F1E9"; rr(ctx, 1000, 120, 220, 64, 8); ctx.fill();
    ctx.fillStyle = "#3A9DD8"; ctx.fillRect(1000, 168, 220, 8);
    ctx.fillStyle = "#223143"; ctx.textAlign = "center"; ctx.font = "bold 28px 'M PLUS Rounded 1c', sans-serif"; ctx.fillText("あさがお", 1110, 152);
    ctx.font = "13px 'M PLUS Rounded 1c', sans-serif"; ctx.fillText("Asagao", 1110, 166);
    ctx.fillStyle = "#26364A"; ctx.fillRect(1030, 62, 4, 58); ctx.fillRect(1186, 62, 4, 58);
    // tren estacionado
    if (o.train !== false) train(ctx, 0, 440, t, o.trainDoor);
    ctx.restore();
  }
  function train(ctx, x, y, t, door) {
    ctx.save(); ctx.translate(x, y);
    ctx.fillStyle = "#CFD6DD"; rr(ctx, -40, -230, 520, 220, 18); ctx.fill();
    ctx.fillStyle = "#8ED9CB"; ctx.fillRect(-40, -92, 520, 14);
    ctx.fillStyle = "#B9A6E6"; ctx.fillRect(-40, -76, 520, 5);
    for (let i = 0; i < 4; i++) { ctx.fillStyle = "#30455E"; rr(ctx, 10 + i * 110, -200, 80, 70, 8); ctx.fill(); ctx.fillStyle = "rgba(242,196,109,0.25)"; rr(ctx, 14 + i * 110, -196, 72, 30, 6); ctx.fill(); }
    // puerta
    const d = door === undefined ? 1 : door;
    ctx.fillStyle = "#1E2A33"; ctx.fillRect(380, -200, 70, 190);
    ctx.fillStyle = "#AEB8C2"; ctx.fillRect(380 - 34 * d, -200, 35, 190); ctx.fillRect(415 + 34 * d, -200, 35, 190);
    ctx.fillStyle = "#1A222C"; ctx.fillRect(-40, -12, 520, 12);
    ctx.restore();
  }

  // ---------- escenas del prólogo ----------
  const scenes = {
    arrival(ctx, t, W, H) {
      const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, PAL.bg); g.addColorStop(0.6, "#2A3550"); g.addColorStop(1, "#D9845E");
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      for (let i = 0; i < 12; i++) { const bx = i * 90 - 20, bh = 160 + ((i * 71) % 180); ctx.fillStyle = "#1B2636"; ctx.fillRect(bx, 440 - bh, 80, bh); ctx.fillStyle = "rgba(242,196,109,0.8)"; for (let wy = 450 - bh; wy < 430; wy += 22) if ((wy + i * 3) % 3 === 0) ctx.fillRect(bx + 14, wy, 8, 10); }
      // tienda con farolillo
      ctx.fillStyle = "#3B2F2A"; ctx.fillRect(560, 300, 260, 140); ctx.fillStyle = "#D9472B"; ctx.fillRect(550, 290, 280, 16);
      ctx.fillStyle = "#F2C46D"; ctx.fillRect(600, 330, 80, 70); ctx.fillStyle = "#B9A6E6"; ctx.fillRect(700, 330, 80, 70);
      ctx.fillStyle = "#D9472B"; rr(ctx, 528, 310, 22, 34, 8); ctx.fill(); ctx.fillStyle = "rgba(242,196,109,0.3)"; ctx.beginPath(); ctx.arc(539, 327, 30 + Math.sin(t * 3) * 3, 0, 7); ctx.fill();
      ctx.fillStyle = "#2B3A4D"; ctx.fillRect(0, 440, W, 100);
      character(ctx, 320, 470, { f: 1, t, walk: 0.5 }, "mugi");
      character(ctx, 200, 470, { f: 1, t: t + 0.4, walk: 0.5 }, "sumi");
    },
    album(ctx, t, W, H) {
      ctx.fillStyle = PAL.bg; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = "#3B2F2A"; ctx.fillRect(0, 380, W, 160);
      album(ctx, 480, 260, 420, 260, { t, glow: 0.7 + 0.3 * Math.sin(t * 2) });
      photo(ctx, 585, 260, 150, 150, { c: 0.15, decay: 1, t, rot: 0.05 });
      character(ctx, 170, 520, { f: 1, t }, "mugi");
      character(ctx, 820, 520, { f: -1, t: t + 1 }, "sumi");
    },
    train(ctx, t, W, H, stop) {
      ctx.fillStyle = "#30455E"; ctx.fillRect(0, 0, W, H);
      // ventana con luces pasando (se frenan al detenerse)
      ctx.fillStyle = PAL.bg; rr(ctx, 120, 90, 720, 240, 18); ctx.fill();
      const speed = stop ? Math.max(0, 1 - stop) : 1;
      ctx.save(); ctx.beginPath(); rr(ctx, 120, 90, 720, 240, 18); ctx.clip();
      const off = (t * 900 * speed + (stop ? 300 : 0)) % 200;
      for (let i = -1; i < 6; i++) { ctx.fillStyle = "rgba(242,196,109,0.7)"; ctx.fillRect(120 + i * 200 - off, 160, speed > 0.2 ? 120 * speed + 10 : 10, 6); ctx.fillStyle = "#1B2636"; ctx.fillRect(120 + i * 200 - off + 40, 220, 90, 110); }
      ctx.restore();
      ctx.fillStyle = "#CFD6DD"; ctx.fillRect(0, 330, W, 30); ctx.fillStyle = "#5E7186"; ctx.fillRect(0, 360, W, 180);
      ctx.fillStyle = "#1E2A33"; rr(ctx, 380, 30, 200, 40, 6); ctx.fill();
      ctx.fillStyle = "#F2C46D"; ctx.font = "bold 18px 'M PLUS Rounded 1c', sans-serif"; ctx.textAlign = "center"; ctx.fillText(stop ? "あさがお  Asagao" : "つぎは  あさがお", 480, 57);
      const lurch = stop && stop < 0.4 ? Math.sin(stop * 30) * 6 * (0.4 - stop) : 0;
      character(ctx, 590 + lurch, 432, { f: 1, t }, "mugi");
      character(ctx, 400 + lurch, 432, { f: 1, t: t + 1 }, "sumi"); // Sumi solo tiene dibujos hacia la derecha
    }
  };

  root.MUGI_ART = { PAL, mix, faded, character, brush, monster, inkBlob, inkDrop, gate, emptySpace, photo, album, icCard, station, train, scenes, rr };
})(typeof self !== "undefined" ? self : this);
