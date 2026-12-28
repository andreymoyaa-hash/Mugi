// Objetos originales en pixel art. 1 píxel = 2 px de la panorámica, la misma densidad que el andén de Gemini.
var LISTO;
(async () => {
  const rnd = (a, b) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); };
  const OSC = "#242838";
  const R = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  // rectángulo con esquinas comidas a escalones
  const RR = (g, x, y, w, h, c, r = 3) => { g.fillStyle = c; for (let i = 0; i < r; i++) { const k = r - i - Math.round(Math.sqrt(r * r - (r - i - .5) ** 2) - (r - i) + (r - i)) + i; const q = Math.max(0, Math.round(r - Math.sqrt(Math.max(0, r * r - (r - i - .5) ** 2)))); g.fillRect(x + q, y + i, w - q * 2, 1); g.fillRect(x + q, y + h - 1 - i, w - q * 2, 1); } g.fillRect(x, y + r, w, h - r * 2); };
  const hueco = (g, x, y, w, h, r) => { g.save(); g.globalCompositeOperation = "destination-out"; RR(g, x, y, w, h, "#000", r); g.restore(); };
  const trama = (g, x, y, w, h, c, d, s = 1) => { g.fillStyle = c; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (rnd((x + i) >> s, (y + j) >> s) < d) g.fillRect(x + i, y + j, 1, 1); };

  // ================= TREN =================
  const TW = 1744, TH = 250, F = 246, c1 = TW; // c1: punta de la trompa
  const PUERTAS = [c1 - 165, c1 - 465, c1 - 765, c1 - 874 - 105, c1 - 874 - 405, c1 - 874 - 705];
  const VENT = [c1 - 315, c1 - 615, c1 - 874 - 255, c1 - 874 - 555, c1 - 874 - 818];
  const PW = 104, PT = 71;
  { // interior iluminado
    const c = lienzo(TW, TH), g = c.g; R(g, 4, 30, TW - 70, F - 30, "#E9CF97");
    R(g, 4, 30, TW - 70, 34, "#F7E7BD"); for (let x = 20; x < TW - 140; x += 96) { R(g, x, 58, 70, 5, "#FFFBEA"); R(g, x, 63, 70, 2, "#D8B878"); }
    for (let x = 12; x < TW - 90; x += 75) { // ventanas del otro lado, con la ciudad al atardecer
      RR(g, x, 96, 58, 62, "#8A7A62", 4); RR(g, x + 3, 99, 52, 56, "#D98A6E", 3); R(g, x + 3, 118, 52, 37, "#5A5068"); for (let k = 0; k < 6; k++) { const h = 8 + rnd(x, k) * 26; R(g, x + 4 + k * 8, 154 - h, 8, h, k % 2 ? "#4A4560" : "#413C56"); if (rnd(k, x) > .4) R(g, x + 6 + k * 8, 158 - h, 2, 2, "#F6CF78"); } R(g, x + 3, 99, 52, 2, "#F3E3C0"); }
    R(g, 4, 170, TW - 70, 26, "#3F8F82"); R(g, 4, 170, TW - 70, 3, "#69B5A5"); R(g, 4, 196, TW - 70, 14, "#357A70"); for (let x = 4; x < TW - 70; x += 26) R(g, x, 172, 1, 36, "#2F6E66");
    R(g, 4, 210, TW - 70, 20, "#A98F66"); R(g, 4, 228, TW - 70, 18, "#8B7C6B"); R(g, 4, 228, TW - 70, 2, "#6D604F");
    for (let x = 30; x < TW - 90; x += 34) { R(g, x, 64, 1, 17, "#8F7C58"); RR(g, x - 4, 80, 9, 10, "#F6F0DC", 3); RR(g, x - 2, 82, 5, 6, "#CDB27C", 2); }
    R(g, 4, 66, TW - 70, 2, "#B79C69"); for (const p of PUERTAS) for (const s of [-1, 1]) { R(g, p + s * 64 - 1, 40, 3, F - 40, "#D9DDE0"); R(g, p + s * 64 + 1, 40, 1, F - 40, "#8C8F96"); }
    guarda("tren_interior.png", c);
  }
  { // carrocería, con los huecos de puertas y ventanas
    const c = lienzo(TW, TH), g = c.g;
    const coche = (x0, x1, nariz) => {
      const fin = nariz ? x1 - 50 : x1;
      R(g, x0, 26, fin - x0, F - 26, OSC); R(g, x0 + 2, 28, fin - x0 - 2, F - 30, "#A6A9B2");
      R(g, x0 + 2, 28, fin - x0 - 2, 3, "#D3D7DC"); R(g, x0 + 2, 31, fin - x0 - 2, 10, "#B6B9C1");
      trama(g, x0 + 2, 60, fin - x0 - 2, 120, "#AFB2BA", .12, 2); trama(g, x0 + 2, 100, fin - x0 - 2, 80, "#9C9FAA", .1, 2);
      for (let x = x0 + 2; x < fin; x++) { const h = 4 + rnd(x >> 1, 7) * 12; R(g, x, 62, 1, h, "#9DA0AA"); }
      R(g, x0 + 2, 43, fin - x0 - 2, 11, "#3E9A8A"); R(g, x0 + 2, 43, fin - x0 - 2, 2, "#66BBA9"); R(g, x0 + 2, 53, fin - x0 - 2, 2, "#2C6F68");
      R(g, x0 + 2, 182, fin - x0 - 2, 21, "#3E9A8A"); R(g, x0 + 2, 182, fin - x0 - 2, 2, "#66BBA9"); R(g, x0 + 2, 199, fin - x0 - 2, 4, "#2F7F75"); R(g, x0 + 2, 203, fin - x0 - 2, 1, "#5C5F6B");
      R(g, x0 + 2, 204, fin - x0 - 2, 34, "#92959F"); for (const y of [213, 223]) { R(g, x0 + 6, y, fin - x0 - 12, 1, "#C0C3CA"); R(g, x0 + 6, y + 1, fin - x0 - 12, 1, "#70737F"); }
      R(g, x0 + 2, 236, fin - x0 - 2, 3, "#6B6E7A"); R(g, x0, 239, fin - x0, 7, "#2B2F3D"); trama(g, x0, 240, fin - x0, 6, "#3B4050", .3, 2);
      // techo
      R(g, x0 + 4, 13, fin - x0 - 4, 14, OSC); R(g, x0 + 6, 15, fin - x0 - 6, 11, "#666A75"); R(g, x0 + 6, 15, fin - x0 - 6, 2, "#8D919B"); R(g, x0 + 6, 22, fin - x0 - 6, 4, "#50545F");
      for (let x = x0 + 60; x < fin - 160; x += 260) { RR(g, x, 3, 150, 13, OSC, 4); RR(g, x + 2, 5, 146, 11, "#8B8F98", 4); R(g, x + 6, 5, 138, 2, "#B4B8BF"); for (let k = 0; k < 8; k++) R(g, x + 12 + k * 17, 10, 11, 2, "#4C505B"); }
    };
    coche(2, c1 - 874, false); coche(c1 - 870, c1, true); R(g, c1 - 875, 30, 6, F - 32, "#1B1F2B"); for (let y = 34; y < F - 6; y += 6) R(g, c1 - 875, y, 6, 2, "#343A4A");
    // trompa
    for (let y = 14; y < 240; y++) { const t = y < 60 ? Math.sqrt(1 - ((60 - y) / 48) ** 2 || 0) : 1, w = 30 + 20 * Math.max(0, t) - (y > 205 ? (y - 205) * .25 : 0); R(g, c1 - 52, y, w, 1, OSC); if (y > 16 && y < 238) { R(g, c1 - 52, y, w - 2, 1, y < 40 ? "#EEF3F0" : "#DDE3E1"); R(g, c1 - 52, y, 3, 1, "#B9BFC2"); R(g, c1 - 52 + w - 8, y, 6, 1, "#BAC4C5"); } }
    R(g, c1 - 52, 182, 48, 21, "#3E9A8A"); R(g, c1 - 52, 182, 48, 2, "#66BBA9"); R(g, c1 - 52, 199, 48, 4, "#2F7F75");
    for (let y = 44; y < 172; y++) { const s = y < 56 ? (56 - y) * .7 : 0; R(g, c1 - 33 + s * .4, y, 31 - s, 1, "#1D2130"); if (y > 46 && y < 168) R(g, c1 - 30 + s * .4, y, 25 - s, 1, y < 72 ? "#323A50" : "#282E40"); }
    for (let k = 0; k < 26; k++) R(g, c1 - 27 + k * .6, 118 - k * 2.2, 5, 3, "#46536C"); R(g, c1 - 28, 58, 8, 10, "#D9A768"); R(g, c1 - 14, 58, 6, 10, "#D9A768"); R(g, c1 - 18, 74, 2, 92, "#151824"); R(g, c1 - 30, 150, 25, 18, "#14171F");
    for (const x of [c1 - 32, c1 - 12]) { RR(g, x, 184, 10, 14, OSC, 2); RR(g, x + 2, 186, 6, 10, "#FFF3CF", 1); } R(g, c1 - 20, 211, 9, 13, "#7D3A34"); R(g, c1 - 20, 211, 9, 2, "#C4695A"); R(g, c1 - 46, 228, 44, 5, "#F1F4F1"); R(g, c1 - 46, 233, 42, 2, "#8F969B");
    // ventanilla y puerta de cabina
    RR(g, c1 - 104, 74, 38, 164, "#6D707C", 4); RR(g, c1 - 102, 76, 34, 162, "#A9ACB5", 3); RR(g, c1 - 96, 92, 22, 54, OSC, 3); RR(g, c1 - 94, 94, 18, 50, "#4A566B", 2); for (let k = 0; k < 14; k++) R(g, c1 - 92 + k, 126 - k * 2, 4, 2, "#8795A6"); R(g, c1 - 100, 160, 9, 3, "#E4E7EA"); R(g, c1 - 106, 120, 2, 80, "#D9DDE0");
    // cartel de destino y número
    for (const x of [c1 - 330, c1 - 874 - 270]) { RR(g, x - 6, 41, 62, 15, OSC, 2); R(g, x - 4, 43, 58, 11, "#14171F"); }
    for (const x of VENT) { RR(g, x - 48, 88, 96, 84, "#5B5F6B", 6); RR(g, x - 46, 90, 92, 80, "#D4D8DC", 5); RR(g, x - 43, 93, 86, 74, OSC, 4); hueco(g, x - 41, 95, 82, 70, 3); g.fillStyle = "rgba(190,215,235,.16)"; g.fillRect(x - 41, 95, 82, 70); g.fillStyle = "rgba(240,250,255,.30)"; for (let k = 0; k < 44; k++) g.fillRect(x - 36 + k * .7, 164 - k * 1.55, 9, 2); for (let k = 0; k < 44; k++) g.fillRect(x - 20 + k * .7, 164 - k * 1.55, 3, 2); R(g, x - 2, 93, 4, 74, OSC); R(g, x - 41, 95, 82, 2, "rgba(20,24,36,.5)"); }
    for (const p of PUERTAS) { const x = p - PW / 2; RR(g, x - 6, PT - 6, PW + 12, F - PT + 8, "#5B5F6B", 5); RR(g, x - 4, PT - 4, PW + 8, F - PT + 6, "#D4D8DC", 4); R(g, x - 1, PT - 1, PW + 2, F - PT + 1, OSC); hueco(g, x, PT, PW, F - PT - 3, 2); R(g, x - 1, F - 3, PW + 2, 3, "#E5C04E"); for (let k = 0; k < PW; k += 6) R(g, x + k, F - 2, 3, 1, "#8D7430"); RR(g, p - 7, PT - 15, 14, 6, OSC, 2); R(g, p - 4, PT - 13, 8, 2, "#E8734A"); }
    guarda("tren_cuerpo.png", c);
  }
  { // una hoja de puerta (la otra es la misma, en espejo)
    const w = PW / 2, h = F - PT - 3, c = lienzo(w, h), g = c.g; R(g, 0, 0, w, h, OSC); R(g, 1, 0, w - 2, h, "#B1B4BC"); R(g, 1, 0, 3, h, "#D3D7DB"); R(g, w - 5, 0, 3, h, "#8B8E99"); R(g, w - 2, 0, 2, h, "#1B1E2A");
    trama(g, 4, 90, w - 9, 70, "#A5A8B2", .2, 2); RR(g, 9, 20, 32, 86, "#70737F", 5); RR(g, 10, 21, 30, 84, "#E1E4E7", 4); RR(g, 12, 23, 26, 80, OSC, 4); hueco(g, 14, 25, 22, 76, 3); g.fillStyle = "rgba(190,215,235,.18)"; g.fillRect(14, 25, 22, 76); g.fillStyle = "rgba(240,250,255,.32)"; for (let k = 0; k < 28; k++) g.fillRect(15 + k * .5, 98 - k * 2, 6, 2);
    R(g, w - 12, 122, 3, 16, "#6B6E7A"); R(g, w - 12, 122, 1, 16, "#DDE0E3"); RR(g, 13, 128, 13, 13, "#E8A33C", 2); R(g, 18, 131, 3, 5, "#3A2C1A"); R(g, 18, 137, 3, 2, "#3A2C1A");
    guarda("tren_hoja.png", c);
  }

  // ================= VAGÓN POR DENTRO =================
  const VW = 912, VH = 512;
  { const c = lienzo(VW, VH), g = c.g, V = [[70, 128, 212, 142], [338, 128, 212, 142]], PX = 640;
    R(g, 0, 0, VW, VH, "#D9D2BF"); R(g, 0, 0, VW, 62, "#C9C5B8"); for (let x = 0; x < VW; x += 114) { R(g, x, 0, 2, 62, "#AFAA9B"); } R(g, 0, 20, VW, 18, "#FFFDF0"); R(g, 0, 16, VW, 4, "#A9A697"); R(g, 0, 38, VW, 4, "#A9A697"); R(g, 0, 58, VW, 5, "#908C7F");
    trama(g, 0, 64, VW, 220, "#D1C9B4", .12, 2);
    // publicidades sobre las ventanas
    const AF = ["#7FB6C9", "#E8A36F", "#93B987", "#C7A4C9", "#E3C46B"]; for (let k = 0; k < 5; k++) { const x = 34 + k * 116; RR(g, x, 74, 100, 38, "#8C887C", 2); R(g, x + 2, 76, 96, 34, AF[k]); R(g, x + 6, 80, 30, 26, "#F6F1E2"); R(g, x + 10, 86 + k % 3, 22, 14, "#5E7C74"); for (let j = 0; j < 3; j++) R(g, x + 42, 82 + j * 8, 48 - j * 11, 3, "#F6F1E2"); }
    for (const [x, y, w, h] of V) { RR(g, x - 8, y - 8, w + 16, h + 16, "#8F8B7E", 8); RR(g, x - 6, y - 6, w + 12, h + 12, "#F0EBDC", 7); RR(g, x - 2, y - 2, w + 4, h + 4, OSC, 5); hueco(g, x, y, w, h, 4); R(g, x + w / 2 - 3, y, 6, h, "#5A5D68"); R(g, x + w / 2 - 3, y, 2, h, "#9599A3"); g.fillStyle = "rgba(255,255,255,.14)"; for (let k = 0; k < 90; k++) { g.fillRect(x + 20 + k * .8, y + h - 2 - k * 1.55, 22, 2); g.fillRect(x + 126 + k * .5, y + h - 2 - k * 1.55, 12, 2); } }
    // portaequipaje
    R(g, 0, 118, PX - 26, 3, "#7A7D88"); R(g, 0, 121, PX - 26, 1, "#D7DADF"); for (let x = 8; x < PX - 30; x += 14) R(g, x, 112, 2, 7, "#8F929C");
    // asientos
    const as = (x, w) => { RR(g, x, 276, w, 52, "#23504C", 6); RR(g, x + 2, 278, w - 4, 48, "#3F8F82", 5); R(g, x + 6, 279, w - 12, 3, "#69B5A5"); trama(g, x + 6, 286, w - 12, 36, "#357D73", .22, 2); for (let k = x + 53; k < x + w - 10; k += 53) R(g, k, 280, 2, 46, "#2C6C64"); RR(g, x - 4, 324, w + 8, 24, "#23504C", 5); RR(g, x - 2, 326, w + 4, 19, "#4A9E90", 4); R(g, x + 2, 327, w - 4, 3, "#77C2B2"); R(g, x, 348, w, 26, "#5E5B58"); R(g, x, 348, w, 4, "#403E3E"); for (let k = x + 10; k < x + w - 6; k += 9) R(g, k, 356, 5, 12, "#4B4947"); };
    as(24, 268); as(318, 268); for (const x of [14, 300, 594]) { R(g, x, 236, 8, 138, "#8A8D97"); R(g, x + 1, 236, 3, 138, "#D9DDE1"); }
    // puerta y pantalla
    RR(g, PX - 14, 104, 176, 270, "#8F8B7E", 5); RR(g, PX - 11, 107, 170, 267, "#EDE8D9", 4); for (const k of [0, 1]) { const x = PX + k * 75; R(g, x, 118, 74, 256, "#6D707C"); R(g, x + 1, 119, 72, 255, "#B4B7BF"); R(g, x + 1, 119, 3, 255, "#D8DBE0"); RR(g, x + 13, 140, 48, 126, "#6D707C", 6); RR(g, x + 15, 142, 44, 122, OSC, 5); hueco(g, x + 17, 144, 40, 118, 4); g.fillStyle = "rgba(255,255,255,.16)"; for (let q = 0; q < 56; q++) g.fillRect(x + 18 + q * .45, 260 - q * 2, 12, 2); RR(g, x + 28, 284, 18, 18, "#E8A33C", 3); R(g, x + 36, 288, 3, 7, "#3A2C1A"); R(g, x + 36, 297, 3, 2, "#3A2C1A"); }
    R(g, PX, 366, 149, 8, "#E5C04E"); for (let k = 0; k < 149; k += 8) R(g, PX + k, 369, 4, 2, "#A78A38");
    RR(g, PX - 6, 72, 162, 30, "#5A5D68", 3); RR(g, PX - 4, 74, 158, 26, "#14171F", 2);
    // tabique derecho
    R(g, 806, 62, 106, 312, "#CFC7B2"); R(g, 806, 62, 3, 312, "#8F8B7E"); RR(g, 830, 120, 64, 90, "#8F8B7E", 3); R(g, 833, 123, 58, 84, "#F6F1E2"); R(g, 838, 128, 48, 30, "#6F9FC0"); R(g, 838, 146, 48, 12, "#7FA77F"); for (let j = 0; j < 5; j++) R(g, 838, 166 + j * 7, 48 - (j * 13) % 22, 3, "#A8A08C");
    // piso
    R(g, 0, 374, VW, VH - 374, "#A9A296"); R(g, 0, 374, VW, 4, "#6F6A62"); R(g, 0, 378, VW, 3, "#C4BDB0"); trama(g, 0, 381, VW, 131, "#9D968A", .16, 2); for (let x = -60; x < VW; x += 96) for (let k = 0; k < 131; k++) R(g, x + k * .4, 381 + k, 1, 1, "#958E82"); g.fillStyle = "rgba(255,250,225,.20)"; for (const [x, , w] of V) for (let k = 0; k < 60; k++) g.fillRect(x + 20 + k * .8, 392 + k, w - 50, 1); R(g, 0, 470, VW, 42, "#8A8479"); R(g, 0, 470, VW, 2, "#6F6A62");
    for (const x of [306, 600]) { R(g, x, 62, 6, 312, "#7D808A"); R(g, x + 1, 62, 2, 312, "#E8EBEE"); }
    guarda("vagon.png", c); }
  { // correa y manija
    const c = lienzo(17, 58), g = c.g; R(g, 7, 0, 3, 36, "#6B5B45"); R(g, 7, 0, 1, 36, "#A08A68"); RR(g, 1, 34, 15, 20, OSC, 5); RR(g, 2, 35, 13, 18, "#F6F1E2", 5); R(g, 4, 36, 8, 2, "#FFFFFF"); hueco(g, 5, 39, 7, 10, 3); R(g, 5, 38, 7, 1, "#B9B19C"); guarda("correa.png", c); }
  // ciudad en movimiento: dos planos, de día y al atardecer; se repiten sin costura
  const ciudad = (n, w, h, cerca, pal) => { const c = lienzo(w, h), g = c.g; let x = 0, k = 0;
    while (x < w - 6) { let q = Math.min(w - x, cerca ? 46 + Math.floor(rnd(k, 3) * 40) : 34 + Math.floor(rnd(k, 5) * 40)); if (w - x - q < 26) q = w - x;
      if (cerca) { const b = 30 + Math.floor(rnd(k, 8) * 16), y = h - b; if (k % 4 === 3) { for (let i = 0; i < q; i++) { const t = 14 + Math.round(Math.sin(i * .4) * 3 + rnd(i >> 2, k) * 7); R(g, x + i, h - t, 1, t, pal.verde); R(g, x + i, h - t, 1, 2, pal.verde2); } } else { R(g, x + 3, y, q - 6, b, pal.casa[k % 3]); R(g, x + 3, y, 3, b, pal.som); for (let i = 0; i < 15; i++) R(g, x + i * 1.1 - 1, y - i, q - i * 2.2 + 2, 1, i < 1 ? pal.som : pal.techo[k % 3]); RR(g, x + 11, y + 9, 13, 11, pal.som, 1); R(g, x + 12, y + 10, 11, 9, rnd(k, 1) > .35 ? pal.luz : pal.apag); if (q > 60) { RR(g, x + q - 27, y + 9, 13, 11, pal.som, 1); R(g, x + q - 26, y + 10, 11, 9, pal.apag); } } if (k % 5 === 1) { R(g, x + q - 4, h - 92, 4, 92, pal.palo); R(g, x + q - 14, h - 86, 24, 3, pal.palo); R(g, x + q - 11, h - 78, 18, 2, pal.palo); } }
      else { const b = 60 + Math.floor(rnd(k, 2) * 92), y = h - b, col = pal.torre[k % 3]; R(g, x, y, q, b, col); R(g, x, y, 1, b, pal.som2); R(g, x, y, q, 1, pal.filo); if (k % 3 === 0) R(g, x + 7, y - 7, 12, 7, col); for (let j = y + 6; j < h - 2; j += 7) for (let i = x + 5; i < x + q - 4; i += 6) R(g, i, j, 3, 3, rnd(i, j) > pal.enc ? pal.luz : pal.apag2); }
      x += q; k++; } if (cerca) for (let i = 0; i < w; i++) for (const o of [0, 5, 10]) { const y = h - 86 + o + Math.round(Math.sin((i / w) * Math.PI * 2 * 3) * 3); R(g, i, y, 1, 1, pal.palo); }
    guarda(n, c); };
  const DIA = { torre: ["#8FA6BC", "#9DB3C6", "#86A0B8"], filo: "#C4D6E3", som2: "#7C95AD", luz: "#DDEEF6", apag2: "#7D97AE", enc: .7, casa: ["#C9BDA8", "#B9B3AC", "#D3C6B4"], techo: [["#7A5B58"], ["#58677A"], ["#8A6250"]].map((q) => q[0]), som: "#5E6370", apag: "#8FB0C4", verde: "#5F9468", verde2: "#86B57F", palo: "#59606E" };
  const TAR = { torre: ["#45415C", "#4E4964", "#3D3A54"], filo: "#7A6880", som2: "#34314A", luz: "#F6CF78", apag2: "#5C5872", enc: .62, casa: ["#6E6272", "#5F5A6E", "#776876"], techo: ["#4A3444", "#363A52", "#573A44"], som: "#2B2A3C", apag: "#4B4A62", verde: "#2F4746", verde2: "#456053", palo: "#262636" };
  ciudad("ciudad_lejos_dia.png", 760, 170, false, DIA); ciudad("ciudad_cerca_dia.png", 700, 100, true, DIA); ciudad("ciudad_lejos_tarde.png", 760, 170, false, TAR); ciudad("ciudad_cerca_tarde.png", 700, 100, true, TAR);

  // ================= SALIDA CON LECTOR IC =================
  const mueble = (n, cerca) => { const c = lienzo(150, 104), g = c.g, B = 100;
    RR(g, 6, B - 5, 136, 6, "#1A1E2A", 2);
    RR(g, 4, B - 70, 140, 68, OSC, 7); RR(g, 6, B - 68, 136, 64, cerca ? "#C3C8CE" : "#A3A9B3", 6); R(g, 8, B - 62, 132, 3, cerca ? "#E9EDF0" : "#BFC5CC"); R(g, 6, B - 20, 136, 12, cerca ? "#8F96A2" : "#7B8290"); R(g, 6, B - 9, 136, 4, "#4A505E");
    RR(g, 2, B - 76, 144, 13, OSC, 5); RR(g, 4, B - 75, 140, 10, cerca ? "#4B5262" : "#3E4454", 4); R(g, 8, B - 74, 132, 2, "#7C8596");
    R(g, 6, B - 34, 136, 5, "#3E9A8A"); R(g, 6, B - 34, 136, 1, "#66BBA9"); trama(g, 10, B - 58, 128, 22, cerca ? "#B8BDC5" : "#989EA9", .16, 2);
    if (cerca) { for (const x of [48, 104]) { R(g, x, B - 60, 1, 50, "#8D94A0"); R(g, x + 1, B - 60, 1, 50, "#E4E8EB"); } R(g, 56, B - 55, 40, 16, "#AEB4BD"); R(g, 56, B - 55, 40, 1, "#7F8794"); for (let k = 0; k < 4; k++) R(g, 60, B - 51 + k * 3, 32, 1, "#8D94A0"); R(g, 128, B - 27, 5, 5, "#6D7482");
      RR(g, 8, B - 60, 32, 24, OSC, 3); RR(g, 10, B - 58, 28, 20, "#2B6CB8", 2); R(g, 11, B - 57, 26, 2, "#6FA6E0"); // panel del lector
      const L = ["1110111", "0100100", "0100100", "0100100", "1110111"]; L.forEach((f, j) => [...f].forEach((b, i) => { if (b === "1") R(g, 17 + i * 2, B - 53 + j * 2, 2, 2, "#FFFFFF"); })); }
    guarda(n, c); };
  mueble("salida_cerca.png", true); mueble("salida_lejos.png", false);
  { const c = lienzo(40, 26), g = c.g; RR(g, 0, 2, 40, 22, OSC, 5); RR(g, 2, 4, 36, 18, "#5AA0E8", 4); RR(g, 5, 7, 30, 12, "#CFE8FF", 3); R(g, 8, 9, 24, 2, "#FFFFFF"); guarda("salida_lector.png", c); }
  { const c = lienzo(30, 58), g = c.g; // aleta: panel inclinado en profundidad
    for (let x = 0; x < 30; x++) { const o = Math.round((29 - x) * .72); const y = o, h = 34; R(g, x, y, 1, h, OSC); if (x > 0 && x < 29) { R(g, x, y + 2, 1, h - 4, x < 4 ? "#F9C9A8" : "#EE8A5A"); R(g, x, y + 2, 1, 2, "#FFD9BE"); R(g, x, y + h - 6, 1, 4, "#C45F3C"); if (x > 9 && x < 21) R(g, x, y + 14, 1, 6, "#FFF6EA"); } }
    guarda("salida_aleta.png", c); }

  // ================= ÁLBUM, PINCEL, CORAZONES, AVIÓN =================
  const pincel = (g, x, y) => { R(g, x + 1, y, 3, 2, OSC); R(g, x, y + 2, 5, 4, OSC); R(g, x + 1, y + 2, 3, 3, "#3B3547"); R(g, x - 1, y + 5, 7, 7, OSC); R(g, x, y + 5, 5, 6, "#F3E9E0"); R(g, x + 3, y + 7, 2, 4, "#CDBFC0"); R(g, x, y + 12, 5, 4, OSC); R(g, x + 1, y + 12, 3, 3, "#5A5262"); R(g, x, y + 16, 5, 18, OSC); R(g, x + 1, y + 16, 3, 17, "#E9B378"); R(g, x + 3, y + 16, 1, 17, "#C58B55"); };
  { const c = lienzo(9, 36); pincel(c.g, 2, 0); guarda("pincel.png", c); }
  const tapa = (n, conPincel) => { const c = lienzo(54, 42), g = c.g; RR(g, 6, 2, 46, 38, OSC, 3); R(g, 10, 4, 41, 34, "#F2E8D2"); for (let k = 0; k < 5; k++) R(g, 47 - 0, 6 + k * 7, 4, 1, "#CDBE9F"); RR(g, 7, 3, 41, 36, "#6A3F55", 3); R(g, 9, 4, 37, 2, "#9A6480"); trama(g, 14, 8, 30, 28, "#5E374B", .18, 1); RR(g, 18, 11, 24, 18, "#C9A35A", 1); R(g, 20, 13, 20, 14, "#F0E4C8"); R(g, 23, 20, 14, 5, "#8ED9CB"); R(g, 28, 15, 5, 5, "#8890DA"); R(g, 7, 3, 7, 36, "#4A2B3E"); for (const [a, b] of [[44, 3], [44, 35]]) R(g, a, b, 4, 4, "#C9A35A");
    if (conPincel) { pincel(g, 4, 3); R(g, 1, 20, 13, 3, "#EAA078"); R(g, 1, 29, 13, 3, "#EAA078"); R(g, 1, 23, 13, 1, "#A7603F"); } guarda(n, c); };
  tapa("album_cerrado.png", false); tapa("album_con_pincel.png", true);
  { const c = lienzo(320, 184), g = c.g; RR(g, 0, 0, 320, 184, OSC, 6); RR(g, 2, 2, 316, 180, "#6A3F55", 5); R(g, 6, 3, 308, 2, "#9A6480"); for (const [a, b] of [[2, 2], [306, 2], [2, 170], [306, 170]]) RR(g, a, b, 12, 12, "#C9A35A", 2);
    for (const s of [0, 1]) { const x = s ? 161 : 9; for (const k of [3, 2, 1, 0]) RR(g, x + (s ? k : -k), 8 + k, 150, 168 - k, k ? (k % 2 ? "#CDBE9F" : "#E6DAC0") : "#F4EAD5", 2); trama(g, x + 2, 10, 146, 164, "#EBDFC7", .16, 2); for (let k = 0; k < 14; k++) { g.fillStyle = `rgba(90,60,60,${.24 * (1 - k / 14)})`; g.fillRect(s ? x + k : x + 149 - k, 8, 1, 168); } }
    for (let k = 0; k < 6; k++) { RR(g, 154, 20 + k * 27, 12, 7, OSC, 3); R(g, 156, 21 + k * 27, 8, 2, "#D8DBE0"); R(g, 156, 23 + k * 27, 8, 2, "#8E919C"); }
    guarda("album_abierto.png", c); }
  { const P = ["...ooo...ooo...", "..orrro.orrro..", ".orwrrrorrrrro.", "orwwrrrrrrrrrdo", "orwrrrrrrrrrrdo", "orrrrrrrrrrrddo", ".orrrrrrrrrrdo.", "..orrrrrrrrdo..", "...orrrrrrdo...", "....orrrrdo....", ".....orrdo.....", "......odo......", ".......o......."];
    const pinta = (n, col) => { const c = lienzo(19, 17), g = c.g; for (let j = 0; j < 13; j++) for (let i = 0; i < 15; i++) if (P[j][i] !== ".") R(g, i, j + 1, 5, 4, "#F4F1E9"); for (let j = 0; j < 13; j++) for (let i = 0; i < 15; i++) if (P[j][i] !== ".") R(g, i + 1, j + 2, 3, 2, "#161F2B"); for (let j = 0; j < 13; j++) for (let i = 0; i < 15; i++) if (col[P[j][i]]) R(g, i + 2, j + 2, 1, 1, col[P[j][i]]); guarda(n, c); };
    pinta("corazon.png", { o: "#161F2B", r: "#EE6A5B", w: "#FFE3D6", d: "#B93F4B" }); pinta("corazon_vacio.png", { o: "#161F2B", r: "#34455B", w: "#4B6079", d: "#26354A" }); }
  { const c = lienzo(64, 26), g = c.g; RR(g, 6, 9, 52, 9, "#5D6F86", 4); RR(g, 7, 10, 50, 7, "#F4F8FB", 3); R(g, 10, 14, 44, 2, "#3E9A8A"); for (let k = 0; k < 9; k++) R(g, 16 + k * 4, 12, 2, 1, "#6E8CA8"); for (let k = 0; k < 9; k++) R(g, 5 + k * .5, 1 + k, 7, 1, "#3E9A8A"); for (let k = 0; k < 9; k++) R(g, 24 - k * .9, 15 + k, 14 - k * .8, 1, "#C3D0DC"); R(g, 54, 12, 3, 2, "#4E657F"); guarda("avion.png", c); }
  LISTO = 1;
})();
