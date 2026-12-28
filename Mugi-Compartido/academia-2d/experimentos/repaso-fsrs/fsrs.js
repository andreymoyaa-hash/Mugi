// Repaso espaciado para Mugi: elige qué kana trae el próximo monstruo.
// Implementación propia de las fórmulas públicas de FSRS (19 parámetros por defecto).
// Experimento: no está conectado a la app principal.
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.MugiRepaso = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  const W = [0.40255, 1.18385, 3.173, 15.69105, 7.1949, 0.5345, 1.4604, 0.0046, 1.54575, 0.1192,
    1.01925, 1.9395, 0.11, 0.29605, 2.2698, 0.2315, 2.9898, 0.51655, 0.6621];
  const F = 19 / 81, C = -0.5, DIA = 86400000;
  const NOTA = { olvido: 1, dificil: 2, bien: 3, facil: 4 };
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));

  const recuerdo = (t, S) => Math.pow(1 + F * t / S, C);
  const intervalo = (S, ret = 0.9) => Math.max(1, Math.round(S * (Math.pow(ret, 1 / C) - 1) / F));
  const d0 = g => clamp(W[4] - Math.exp(W[5] * (g - 1)) + 1, 1, 10);

  function nuevaDificultad(D, g) {
    const dp = D + (-W[6] * (g - 3)) * ((10 - D) / 9);
    return clamp(W[7] * d0(4) + (1 - W[7]) * dp, 1, 10);
  }
  function estabilidadExito(D, S, R, g) {
    const h = g === 2 ? W[15] : 1, b = g === 4 ? W[16] : 1;
    return S * (1 + (11 - D) * Math.pow(S, -W[9]) * (Math.exp(W[10] * (1 - R)) - 1) * h * b * Math.exp(W[8]));
  }
  function estabilidadFallo(D, S, R) {
    const sf = Math.pow(D, -W[12]) * (Math.pow(S + 1, W[13]) - 1) * Math.exp(W[14] * (1 - R)) * W[11];
    return Math.min(sf, S);
  }

  /** Traduce un intento de escritura a una nota de FSRS. */
  function notaDeIntento({ correcto, pistas = 0, segundos = 0, trazosEsperados = 3 }) {
    if (!correcto) return NOTA.olvido;
    if (pistas > 0) return NOTA.dificil;
    if (segundos > 0 && segundos <= 1.2 * trazosEsperados) return NOTA.facil;
    return NOTA.bien;
  }

  /** Aplica un repaso a la tarjeta de un kana. `ahora` en milisegundos. */
  function repasar(tarjeta, g, ahora) {
    const t = { ...tarjeta };
    if (!t.repasos) {
      t.S = W[g - 1]; t.D = d0(g);
    } else {
      const dias = Math.max(0, (ahora - t.ultimo) / DIA);
      const R = recuerdo(dias, t.S);
      t.S = g === 1 ? estabilidadFallo(t.D, t.S, R) : estabilidadExito(t.D, t.S, R, g);
      t.D = nuevaDificultad(t.D, g);
    }
    t.repasos = (t.repasos || 0) + 1;
    t.fallos = (t.fallos || 0) + (g === 1 ? 1 : 0);
    t.ultimo = ahora;
    t.vence = ahora + intervalo(t.S) * DIA;
    return t;
  }

  /**
   * Elige el kana del próximo monstruo: primero el vencido con menor probabilidad de recuerdo;
   * si no hay vencidos y quedan nuevos por aprender, el siguiente nuevo (máximo `nuevosPorDia`);
   * si no, el de menor recuerdo de todos (práctica libre).
   */
  function elegir(mazo, ahora, { nuevosPorDia = 3, nuevosHoy = 0 } = {}) {
    const vistos = mazo.filter(k => k.repasos);
    const R = k => recuerdo(Math.max(0, (ahora - k.ultimo) / DIA), k.S);
    const vencidos = vistos.filter(k => k.vence <= ahora).sort((a, b) => R(a) - R(b));
    if (vencidos.length) return { kana: vencidos[0].kana, motivo: 'vencido', recuerdo: R(vencidos[0]) };
    const nuevo = mazo.find(k => !k.repasos);
    if (nuevo && nuevosHoy < nuevosPorDia) return { kana: nuevo.kana, motivo: 'nuevo', recuerdo: 0 };
    if (!vistos.length) return null;
    const peor = [...vistos].sort((a, b) => R(a) - R(b))[0];
    return { kana: peor.kana, motivo: 'practica', recuerdo: R(peor) };
  }

  return { W, NOTA, recuerdo, intervalo, repasar, elegir, notaDeIntento, DIA };
});
