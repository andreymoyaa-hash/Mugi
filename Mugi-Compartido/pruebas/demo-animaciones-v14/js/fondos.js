/*
 * Fondos de la estación Asagao. Cada fondo trae su encuadre y la distribución que le corresponde.
 *
 * - "anterior": el fondo dibujado en art/art.js (station), con las posiciones originales del demo.
 * - "prueba": art/fondos/asagao-prueba-2x.jpg como UNA imagen estática (sin capas ni parallax).
 *   La escala es uniforme: 2500 / 3792 en los dos ejes. Lo que sobra de alto se recorta arriba y abajo.
 *
 * Las medidas en «px de la imagen» salen de la ilustración de 3792 x 1024.
 * La versión anterior (asagao-prueba.jpg, 1896 x 512) se conserva: sus medidas eran la mitad (feetY 412, landingY 298).
 */
(function (root) {
  const GROUND = 440, WORLD_W = 2500;
  const IMG = { src: "art/fondos/asagao-prueba-2x.jpg", w: 3792, h: 1024, feetY: 824, landingY: 596 }; // feetY: franja gris del andén
  const K = WORLD_W / IMG.w;
  const imgY = (y) => GROUND + (y - IMG.feetY) * K; // px de la imagen → mundo

  const FONDOS = {
    anterior: {
      label: "Anterior",
      gateX: 1720, gateY: GROUND, monsterX: 1720, combatCam: 1150,
      shift: 0,            // desplazamiento de la zona de combate respecto de la original
      arenaMin: 1170, sumiCombat: 1185,
      exitMax: 2300, exitWalk: 2050, exitAt: 2020, sumiEnd: 1980,
      ramp: null, dropsFly: false,
      solids: [
        { x: 860, w: 140, h: 44, kind: "bench" },
        { x: 1190, w: 74, h: 84, kind: "bags" }
      ],
      draw(ctx, cam, t, W, H, o) { root.MUGI_ART.station(ctx, cam, t, W, H, o); }
    },
    prueba: {
      label: "Nuevo (prueba)",
      // La puerta es un elemento aparte: se apoya en el descanso, delante de la pared vacía.
      gateX: 2352, gateY: imgY(IMG.landingY), monsterX: 2320, combatCam: 1528, // 12 px de margen para el temblor
      shift: 390,
      arenaMin: 1612, sumiCombat: 1590, // Mugi entra completo en el cuadro
      exitMax: 2460, exitWalk: 2450, exitAt: 2430, sumiEnd: 2300,
      ramp: { x0: 2035, x1: 2205 }, // escalera: del andén al descanso
      dropsFly: true,
      solids: [
        { x: 670, w: 137, h: 45, kind: "bench", painted: true }, // la banca ya está pintada en la imagen: solo colisión
        { x: 1190, w: 74, h: 84, kind: "bags" }
      ],
      draw(ctx, cam) {
        ctx.save();
        ctx.imageSmoothingEnabled = !sharp; ctx.imageSmoothingQuality = "high";
        ctx.drawImage(img, -cam, imgY(0), IMG.w * K, IMG.h * K);
        ctx.restore();
      }
    }
  };

  // TEMPORAL: comparación «Suavizado / Nítido». Solo cambia cómo se escala la imagen, no su tamaño ni su lugar.
  const KEY_SHARP = "mugi-fondo-nitido";
  let sharp = false;
  try { sharp = localStorage.getItem(KEY_SHARP) === "1"; } catch (e) { /* sin almacenamiento */ }

  const KEY = "mugi-fondo";
  const img = new Image();
  let loaded = false, wanted = "prueba";
  try { if (FONDOS[localStorage.getItem(KEY)]) wanted = localStorage.getItem(KEY); } catch (e) { /* sin almacenamiento */ }
  const ready = new Promise((res) => { img.onload = () => { loaded = true; res(); }; img.onerror = () => res(); });
  img.src = IMG.src;

  root.MugiFondos = {
    FONDOS, ready,
    get sharp() { return sharp; },
    setSharp(v) { sharp = !!v; try { localStorage.setItem(KEY_SHARP, sharp ? "1" : "0"); } catch (e) { /* sin almacenamiento */ } },
    // Si la imagen no cargó, se usa el fondo anterior.
    id: () => wanted === "prueba" && !loaded ? "anterior" : wanted,
    current() { return FONDOS[this.id()]; },
    choose(id) { if (!FONDOS[id]) return; wanted = id; try { localStorage.setItem(KEY, id); } catch (e) { /* sin almacenamiento */ } }
  };
})(typeof self !== "undefined" ? self : this);
