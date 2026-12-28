/*
 * Datos de trazos de kana para Mugi Aprende Japonés.
 *
 * Los trazados de あ い う え お provienen de KanjiVG (kanji/03042, 03044, 03046, 03048 y 0304a.svg),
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
      order: "primero la horizontal, luego la vertical y al final la curva",
      crossing: "La línea larga hacia abajo tiene que cruzar la horizontal y la curva.",
      detail: "El último trazo da una vuelta entera y cruza al segundo.",
      // Pistas que Sumi usa al enseñar cada trazo.
      tips: [
        "Trazo 1: una línea casi horizontal, de izquierda a derecha.",
        "Trazo 2: una línea larga hacia abajo que cruza la primera.",
        "Trazo 3: baja a la izquierda, da una vuelta y se abre hacia la derecha."
      ]
    },
    "い": {
      romaji: "i", source: "KanjiVG 03044.svg", viewBox: 109,
      strokes: [
        "M21.5,29.66c2.01,2.17,2.61,4.68,2.17,7.43c-3.09,19.16-1.03,32.01,7.93,41.45c6.12,6.45,6.26,3.14,7.04-5.21",
        "M72.96,36.51c9.44,8.05,17.79,18.82,18.41,33.83"
      ],
      order: "primero el trazo largo de la izquierda y después el corto de la derecha",
      detail: "El de la izquierda es más largo y termina en un ganchito hacia arriba.",
      tips: [
        "Trazo 1: baja por la izquierda y termina con un ganchito hacia arriba.",
        "Trazo 2: más corto, a la derecha, con una curva suave hacia abajo."
      ]
    },
    "う": {
      romaji: "u", source: "KanjiVG 03046.svg", viewBox: 109,
      strokes: [
        "M42,15.5c5.62,2.12,9.62,3,12.88,3c8.27,0,8,1.12-0.38,5.5",
        "M33,42.38c2.12,1.12,4.12,2.88,8.5,1.38c4.38-1.5,12.75-7.12,18.5-7c5.75,0.12,10.25,5,10.25,18c0,15.49-8.25,30.24-24.37,41.24"
      ],
      order: "primero el trazo corto de arriba y después la curva grande",
      detail: "La curva sube apenas, dobla como una oreja y cae hacia la izquierda.",
      tips: [
        "Trazo 1: una marca corta arriba, inclinada hacia la derecha.",
        "Trazo 2: sale de la izquierda, dobla y baja en una curva grande."
      ]
    },
    "え": {
      romaji: "e", source: "KanjiVG 03048.svg", viewBox: 109,
      strokes: [
        "M40.52,13.25c5.62,2.12,10,3,14.12,3c8.27,0,8,1.12-0.38,5.5",
        "M32.52,45.12c1.88,1.25,4.5,1.75,7.38,0.62c3.29-1.29,17-7.88,21.25-9.88c4.25-2,8.32,0.04,4.38,4.62c-12.26,14.27-27.26,31.52-39.51,44.4c-3.26,3.42-0.58,3.54,1.5,1.37c13.5-14.12,18.12-20.12,23.62-20.12c7.13,0,3.5,16.75,6.75,22.38c3.25,5.63,19.12,3.75,26.12,2.12"
      ],
      order: "primero el trazo corto de arriba y después el zigzag",
      detail: "El segundo va todo de una vez: derecha, diagonal abajo y una ola final.",
      tips: [
        "Trazo 1: una marca corta arriba, igual que en う.",
        "Trazo 2: a la derecha, baja en diagonal, vuelve a subir y termina en una ola. Sin levantar."
      ]
    },
    "お": {
      romaji: "o", source: "KanjiVG 0304a.svg", viewBox: 109,
      strokes: [
        "M22.88,35.12c1.38,1,3.62,2.38,6,2.12c2.38-0.26,19.62-5.12,21.12-5.74c1.5-0.62,4-1.25,5.88-2",
        "M41.5,16.12c2.25,1,3.59,4.39,3.12,7.38c-2.5,16.12-3.37,45.53-2.25,58.38c0.75,8.62-0.64,10.45-7.12,7.12c-5.13-2.62-13.75-8-13.75-12.38c0-7.5,24.38-23.62,44.75-23.62c17.25,0,25,8.25,25,17.25c0,8.25-9.38,18.88-26.75,21",
        "M73,22.12c5.38,2.62,8.88,5.88,10.62,8.25c2.27,3.08,0.38,4.5-1.12,5"
      ],
      order: "primero la horizontal, luego el trazo largo con la vuelta y al final la marca de la derecha",
      crossing: "El trazo largo tiene que cruzar la horizontal.",
      detail: "Se parece a あ, pero el trazo largo da la vuelta solo y la marca final queda suelta a la derecha.",
      tips: [
        "Trazo 1: una horizontal corta, a la izquierda.",
        "Trazo 2: baja cruzando la primera, da la vuelta abajo y se abre a la derecha. Sin levantar.",
        "Trazo 3: una marca corta arriba a la derecha, separada del resto."
      ]
    }
  };
  if (typeof module !== "undefined" && module.exports) module.exports = KANA;
  else root.MUGI_KANA = KANA;
})(typeof self !== "undefined" ? self : this);
