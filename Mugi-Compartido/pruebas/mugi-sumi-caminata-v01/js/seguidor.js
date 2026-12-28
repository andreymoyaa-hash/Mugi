/* Seguimiento de Sumi en el modo manual: arranca y frena suave, y se detiene del todo al llegar. */
(function (root) {
  const ACEL = 420, FRENO = 300;      // px lógicos por segundo al cuadrado
  // s: { x, v }; meta: lugar de seguimiento; crucero: velocidad de Mugi. Devuelve true si camina.
  function seguir(s, meta, crucero, dt) {
    const d = meta - s.x;
    if (d <= 0.5) { s.v = 0; if (d > 0) s.x = meta; return false; }  // nunca retrocede ni oscila
    if (s.v === 0 && d < 6) return false;                            // margen para no arrancar por casi nada
    const deseada = Math.min(crucero * 1.25, Math.sqrt(2 * FRENO * d));
    s.v = deseada > s.v ? Math.min(deseada, s.v + ACEL * dt) : deseada;
    s.x += Math.min(d, s.v * dt);
    return true;
  }
  root.Seguidor = { seguir };
  if (typeof module !== "undefined" && module.exports) module.exports = root.Seguidor;
})(typeof self !== "undefined" ? self : globalThis);
