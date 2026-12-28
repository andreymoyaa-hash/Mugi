/*
 * Datos de trazos de kana para Mugi Aprende Japonés.
 *
 * Los trazados de "あ" provienen de KanjiVG (archivo kanji/03042.svg),
 * Copyright (C) 2009-2026 Ulrich Apel, https://kanjivg.tagaini.net
 * Licencia: Creative Commons Attribution-Share Alike 3.0
 * https://creativecommons.org/licenses/by-sa/3.0/
 *
 * Los trazados se copian sin cambios (cuadro de 109 x 109 de KanjiVG).
 * Este archivo, como obra derivada de esos datos, se distribuye bajo la
 * misma licencia CC BY-SA 3.0.
 */
(function (root) {
  const KANA = {
    "あ": {
      romaji: "a",
      source: "KanjiVG 03042.svg",
      viewBox: 109,
      strokes: [
        "M31.01,33c0.88,0.88,2.75,1.82,5.25,1.75c8.62-0.25,20-2.12,29.5-4.25c1.51-0.34,4.62-0.88,6.62-0.5",
        "M49.76,17.62c0.88,1,1.82,3.26,1.38,5.25c-3.75,16.75-6.25,38.13-5.13,53.63c0.41,5.7,1.88,10.88,3.38,13.62",
        "M65.63,44.12c0.75,1.12,1.16,4.39,0.5,6.12c-4.62,12.26-11.24,23.76-25.37,35.76c-6.86,5.83-15.88,3.75-16.25-8.38c-0.34-10.87,13.38-23.12,32.38-26.74c12.42-2.37,27,1.38,30.5,12.75c4.05,13.18-3.76,26.37-20.88,30.49"
      ],
      // Pistas que Sumi usa al enseñar cada trazo.
      tips: [
        "Trazo 1: una línea casi horizontal, de izquierda a derecha.",
        "Trazo 2: una línea larga hacia abajo que cruza la primera.",
        "Trazo 3: baja a la izquierda, da una vuelta y se abre hacia la derecha."
      ]
    }
  };
  if (typeof module !== "undefined" && module.exports) module.exports = KANA;
  else root.MUGI_KANA = KANA;
})(typeof self !== "undefined" ? self : this);
