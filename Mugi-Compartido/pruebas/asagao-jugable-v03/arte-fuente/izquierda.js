// Mugi hacia la izquierda sin pincel: la máscara es la capa «pincel_visible» aprobada; el buzo se completa con lo que rodea al hueco.
var LISTO;
(async () => {
  for (const n of ["walk_left", "idle_left"]) {
    const a = copia(await img("mugi/" + n + "/spritesheet.png")), m = copia(await img("../arte-fuente/capas/" + n + "_pincel.png")), w = a.width, h = a.height;
    NOTAS.push([n, w, h, m.width, m.height]);
    const im = a.g.getImageData(0, 0, w, h), d = im.data, k = m.g.getImageData(0, 0, w, h).data, hu = new Uint8Array(w * h); let lista = [];
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) if (k[(y * w + x) * 4 + 3] > 20) { hu[y * w + x] = 1; }
    { const b = hu.slice(); for (let y = 3; y < h - 3; y++) for (let x = 3; x < w - 3; x++) if (b[y * w + x]) for (let j = -3; j <= 3; j++) for (let q = -3; q <= 3; q++) { const i = (y + j) * w + x + q, p = i * 4; if (q * q + j * j > 9 || hu[i] || d[p + 3] < 20) continue; const l = d[p] + d[p + 1] + d[p + 2], viol = d[p] > 120 && d[p + 2] > d[p + 1] + 30, mano = Math.abs(d[p] - 82) < 20 && Math.abs(d[p + 1] - 70) < 18 && Math.abs(d[p + 2] - 78) < 20 && l > 175; if (!viol && !(mano && q * q + j * j > 2)) hu[i] = 1; } }
    for (let i = 0; i < w * h; i++) if (hu[i]) lista.push(i);
    const orig = hu.slice();
    while (lista.length) { const sig = [], resto = [];
      for (const i of lista) { const cs = []; for (const o of [-1, 1, -w, w, -w - 1, -w + 1, w - 1, w + 1]) if (!hu[i + o]) cs.push((i + o) * 4); if (cs.length < 3) { resto.push(i); continue; }
        const vacios = cs.filter((q) => d[q + 3] < 60).length; if (vacios * 2 >= cs.length) sig.push([i, 0, 0, 0, 0]); else { const vv = cs.filter((q) => d[q + 3] >= 60), vi = vv.filter((q) => d[q] > 130 && d[q] < 200 && d[q + 1] < 142 && d[q + 2] > d[q + 1] + 45), v = (vi.length ? vi : vv).sort((p, q) => (d[p] + d[p + 1] + d[p + 2]) - (d[q] + d[q + 1] + d[q + 2])), q = v[Math.min(v.length - 1, Math.ceil(v.length * .6))]; sig.push([i, d[q], d[q + 1], d[q + 2], 255]); } }
      if (!sig.length) break; for (const [i, r, g, b, al] of sig) { d[i * 4] = r; d[i * 4 + 1] = g; d[i * 4 + 2] = b; d[i * 4 + 3] = al; hu[i] = 0; } lista = resto; }
    for (let i = w * 3; i < w * h - w * 3; i++) if (orig[i] && d[i * 4 + 3] > 200) { let b = 0; for (const o of [-1, 1, -w, w, -2, 2, -2 * w, 2 * w]) if (d[(i + o) * 4 + 3] < 60) b = 1; if (b) { d[i * 4] = 26; d[i * 4 + 1] = 24; d[i * 4 + 2] = 40; } }
    a.g.putImageData(im, 0, 0); guarda("mugi_" + n + "_sp.png", a);
  }
  LISTO = 1;
})();
