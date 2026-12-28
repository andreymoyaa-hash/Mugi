/* Sumi por capas (sumi_capas_v02, bocas de sumi_capas_v03 y correcciones de sumi_capas_v04). Cada pieza se mueve rígida: nunca se escala ni se deforma un PNG.
   Con la pose neutral, el lienzo coincide píxel por píxel con sumi_pose_maestra_v03.png. */
(function (root) {
  'use strict';
  const LADO = 1024;
  const PIVOTE = { cola: [345, 810], cabeza: [552, 501] }; // medidos en manifest.json
  const CAPAS = ['cola_neutral', 'cuerpo_base', 'cabeza_base', 'ojos_abiertos', 'ojos_apertura_intermedia',
    'ojos_medio_cerrados', 'ojos_cerrados', 'boca_cerrada_amable_sin_conexion', 'boca_v03_abierta',
    'boca_apertura_pequena', 'boca_apertura_mediana', 'boca_redondeada_centrada'];
  const CERRADA = 'boca_cerrada_amable_sin_conexion', PEQUENA = 'boca_apertura_pequena', MEDIANA = 'boca_apertura_mediana', REDONDA = 'boca_redondeada_centrada';

  /* Borde inferior de la chaqueta y del vientre: [desde x, y]. Lo que está encima es «torso» y lo
     de abajo «piernas». Al exhalar, el torso baja y tapa unos píxeles de los muslos: no se estira
     nada, no queda hueco y los pies siguen apoyados. */
  const RUEDO = [[0, 826], [348, 817], [360, 825], [376, 833], [408, 841], [448, 849], [496, 840], [504, 832],
    [512, 840], [536, 848], [608, 841], [640, 832], [648, 825], [656, 817], [664, 808], [672, 825], [680, 833], [712, 825]];
  /* Dos motas de contorno de cuerpo_base.png pertenecen a la cabeza y a la cola: acompañan a su pieza. */
  const MOTA_CABEZA = [350, 473, 12, 10], MOTA_COLA = [260, 702, 5, 11];
  /* Al revés, cola_neutral.png trae un filo del contorno de la chaqueta y del muslo. Se dibuja quieto con
     su pieza y, debajo, la cola se completa con su propio pelaje de 12 px a la izquierda. */
  const FILO_TORSO = [[312, 768, 4, 25], [316, 792, 8, 1], [320, 793, 4, 7], [320, 800, 12, 1], [328, 801, 4, 7], [328, 808, 12, 1], [336, 809, 4, 15]];
  const FILO_PIERNAS = [[336, 824, 10, 1], [344, 825, 2, 31]];

  // Topes comprobados en verificacion/ejecutar.py: dentro de ellos no aparecen huecos.
  const LIMITES = { torso: 5, cola: [-4, 2], cabeza: 1 };

  const lienzo = () => { const c = document.createElement('canvas'); c.width = c.height = LADO; const x = c.getContext('2d'); x.imageSmoothingEnabled = false; return x; };

  function cargar(carpeta) {
    return Promise.all(CAPAS.map(n => new Promise((si, no) => {
      const i = new Image(); i.onload = () => si([n, i]); i.onerror = () => no(new Error('No se pudo cargar ' + n + '.png')); i.src = carpeta + n + '.png';
    }))).then(pares => {
      const img = Object.fromEntries(pares), copiar = (x, r) => x.drawImage(img.cuerpo_base, ...r, ...r);
      const torso = lienzo(), piernas = lienzo(), cola = lienzo(), mota = lienzo();
      torso.drawImage(img.cuerpo_base, 0, 0); piernas.drawImage(img.cuerpo_base, 0, 0);
      RUEDO.forEach(([x, y], i) => {
        const ancho = (RUEDO[i + 1] ? RUEDO[i + 1][0] : LADO) - x;
        torso.clearRect(x, y, ancho, LADO - y); piernas.clearRect(x, 0, ancho, y);
      });
      torso.clearRect(...MOTA_CABEZA); torso.clearRect(...MOTA_COLA);
      cola.drawImage(img.cola_neutral, 0, 0); copiar(cola, MOTA_COLA);
      // Raíz oculta tras la chaqueta: se quita un filo que asomaba al girar y se prolonga el borde superior.
      cola.drawImage(img.cola_neutral, 302, 756, 14, 4, 316, 756, 14, 4);
      cola.drawImage(img.cola_neutral, 312, 745, 8, 7, 320, 745, 8, 7);
      copiar(mota, MOTA_CABEZA);
      for (const [x, filos] of [[torso, FILO_TORSO], [piernas, FILO_PIERNAS]]) for (const [a, b, w, h] of filos) {
        x.drawImage(img.cola_neutral, a, b, w, h, a, b, w, h); cola.drawImage(img.cola_neutral, a - 12, b, w, h, a, b, w, h);
      }
      return { img, torso: torso.canvas, piernas: piernas.canvas, cola: cola.canvas, mota: mota.canvas, grupo: lienzo() };
    });
  }

  const NEUTRAL = Object.freeze({ torso: 0, cabeza: 0, giro: 0, cola: 0, ojos: 'ojos_abiertos', boca: 'boca_v03_abierta' });

  function girada(x, pieza, [px, py], grados, dy) {
    if (!grados) { x.drawImage(pieza, 0, dy); return; } // sin remuestreo: conserva cada píxel
    x.save(); x.translate(px, py + dy); x.rotate(grados * Math.PI / 180); x.translate(-px, -py); x.drawImage(pieza, 0, 0); x.restore();
  }

  function dibujar(x, p, pose) {
    x.imageSmoothingEnabled = false; x.clearRect(0, 0, LADO, LADO);
    girada(x, p.cola, PIVOTE.cola, pose.cola, 0);
    x.drawImage(p.piernas, 0, 0);
    x.drawImage(p.torso, 0, pose.torso);
    // Cabeza, ojos y boca se unen primero y giran como una sola pieza.
    const g = p.grupo; g.clearRect(0, 0, LADO, LADO);
    for (const n of [p.mota, p.img.cabeza_base, p.img[pose.ojos], p.img[pose.boca]]) g.drawImage(n, 0, 0);
    girada(x, g.canvas, PIVOTE.cabeza, pose.giro, pose.cabeza);
  }

  /* Tamaño real en el juego: el Sumi actual mide 118 de las 540 unidades de alto de la escena; esta
     figura ocupa 884 de los 1024 px del lienzo. anchoEscena = ancho del lienzo del juego, en píxeles reales. */
  const ladoEnJuego = anchoEscena => Math.max(1, Math.round(LADO * 118 / 884 * anchoEscena / 960));
  /* Se achica por mitades: de un solo golpe se pierden tramos de las líneas finas, como la sonrisa cerrada. */
  const mitades = [];
  function reducir(x, origen, lado, suavizado = true) {
    let n = LADO, i = 0;
    while (suavizado && n / 2 >= lado) {
      n /= 2; const m = mitades[i] || (mitades[i] = lienzo()); i++;
      m.canvas.width = m.canvas.height = n; m.imageSmoothingEnabled = true; m.drawImage(origen, 0, 0, n, n); origen = m.canvas;
    }
    x.clearRect(0, 0, lado, lado); x.imageSmoothingEnabled = suavizado; x.drawImage(origen, 0, 0, lado, lado);
  }

  const ESTADOS = {
    reposo: { nombre: 'Reposo', ojos: 'ojos_abiertos', boca: 'boca_cerrada_amable_sin_conexion', ciclo: 3.8, aire: 5, cola: 3, vaiven: 1.9, pausa: [2, 5], cabeza: 1 },
    contento: { nombre: 'Contento', ojos: 'ojos_abiertos', boca: 'boca_v03_abierta', ciclo: 3.1, aire: 5, cola: 4, vaiven: 1.25, pausa: [1.2, 3], cabeza: 1 },
    descanso: { nombre: 'Descanso', ojos: 'ojos_cerrados', boca: 'boca_cerrada_amable_sin_conexion', ciclo: 5.2, aire: 5, cola: 1.8, vaiven: 2.8, pausa: [5, 9], cabeza: 0 },
    neutral: { nombre: 'Neutral v03', ojos: 'ojos_abiertos', boca: 'boca_v03_abierta', ciclo: 3.8, aire: 0, cola: 0, vaiven: 2, pausa: [2, 5], cabeza: 0 }
  };
  const suave = u => { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); };

  class Motor {
    constructor(azar = Math.random) {
      this.azar = azar; this.id = 'reposo'; this.pausado = false; this.reducido = false;
      this.ojos = 'ojos_abiertos'; this.boca = ESTADOS.reposo.boca; this.parpadeos = []; this.habla = null;
      this.aquietar(); this.proximoParpadeo();
    }
    entre(a, b) { return a + (b - a) * this.azar(); }
    get estado() { return ESTADOS[this.id]; }

    aquietar() { // vuelve a la pose quieta y reinicia los ritmos
      this.t = this.t || 0; this.fase = 0; this.aire = 0; this.cola = null; this.cabeza = null; this.pasos = [];
      this.esperaCola = this.entre(.8, 2); this.esperaCabeza = this.entre(3, 6);
    }
    proximoParpadeo() { // 2,8 a 5,5 s; a veces, uno doble
      this.doble = !this.doble && this.azar() < .16;
      this.esperaOjos = this.doble ? this.entre(.14, .24) : this.entre(2.8, 5.5);
    }
    asentar() { this.habla = null; this.pasos = []; this.ojos = this.estado.ojos; this.boca = this.estado.boca; }

    cambiar(id) {
      if (!ESTADOS[id]) return;
      this.callar(); this.id = id;
      if (this.reducido || this.pausado) { this.asentar(); if (id === 'neutral') this.aquietar(); return; }
      // La boca se cambia con los ojos cerrados: cambio duro, sin fundidos ni bocas intermedias.
      this.pasos = [];
      if (this.ojos !== 'ojos_cerrados') this.pasos.push({ ojos: 'ojos_medio_cerrados', dura: .045 });
      this.pasos.push({ ojos: 'ojos_cerrados', dura: .07, boca: this.estado.boca });
      this.abrir();
    }
    /* Diálogo de prueba: ritmo aproximado, sin voz ni sincronización fonética. Son 3 o 4 frases con pausas;
       cada boca es un PNG completo que reemplaza al anterior, sin fundidos. */
    hablar() {
      if (this.id !== 'reposo') this.cambiar('reposo');
      const frases = this.azar() < .5 ? 3 : 4, cola = [{ boca: CERRADA, dura: .3 }];
      const conRedonda = Math.floor(this.azar() * frases); // una sola frase del diálogo la usa
      for (let f = 0; f < frases; f++) {
        const silabas = 4 + Math.floor(this.azar() * 4), redonda = f === conRedonda ? 1 + Math.floor(this.azar() * (silabas - 1)) : -1;
        let abierta = this.azar() < .7 ? PEQUENA : MEDIANA;
        for (let i = 0; i < silabas; i++) {
          cola.push(i === redonda ? { boca: REDONDA, dura: this.entre(.13, .2) } : { boca: abierta, dura: this.entre(.09, .17) });
          if (i !== redonda) abierta = abierta === PEQUENA ? MEDIANA : PEQUENA;
          if (i < silabas - 1 && this.azar() < .5) cola.push({ boca: CERRADA, dura: this.entre(.07, .12) });
        }
        cola.push({ boca: CERRADA, dura: f < frases - 1 ? this.entre(.4, .8) : .2 });
      }
      this.habla = cola;
    }
    callar() { if (this.habla) { this.habla = null; this.boca = CERRADA; } }
    avanzarBoca(dt) {
      while (this.habla) {
        const p = this.habla[0]; if (!p) { this.callar(); return; }
        this.boca = p.boca; p.dura -= dt; if (p.dura > 0) return;
        dt = -p.dura; this.habla.shift();
      }
    }
    abrir() { if (this.estado.ojos !== 'ojos_cerrados') this.pasos.push({ ojos: 'ojos_apertura_intermedia', dura: .05 }, { ojos: this.estado.ojos, dura: 0 }); }
    reducir(si) { this.reducido = si; this.aquietar(); this.asentar(); }

    avanzar(dt) {
      if (this.pausado) return;
      this.t += dt;
      this.avanzarBoca(dt);
      if (this.reducido) return; // sin respiración, cola, cabeza ni parpadeo
      this.avanzarOjos(dt);
      const e = this.estado, inclina = e.cabeza && !this.habla; // al hablar no inclina la cabeza: nariz y hocico quedan firmes
      // La amplitud cambia poco a poco para que un cambio de estado no dé un salto.
      this.aire += (e.aire - this.aire) * (1 - Math.exp(-dt * 4)); if (Math.abs(this.aire - e.aire) < .05) this.aire = e.aire;
      this.fase = this.aire ? (this.fase + dt / e.ciclo) % 1 : 0;

      if (this.cola) { this.cola.u += dt / this.cola.dura; if (this.cola.u >= 1) { this.cola = null; this.esperaCola = this.entre(...e.pausa); } }
      else if (e.cola && (this.esperaCola -= dt) <= 0) {
        const vueltas = this.azar() < .5 ? 1 : 2;
        this.cola = { u: 0, vueltas, dura: vueltas * e.vaiven, amplitud: e.cola * this.entre(.65, 1), sentido: this.azar() < .5 ? -1 : 1 };
      }
      if (this.cabeza) {
        this.cabeza.t += dt;
        if (this.cabeza.t >= this.cabeza.sube * 2 + this.cabeza.queda) { this.cabeza = null; this.esperaCabeza = this.entre(6, 12); }
      } else if (inclina && (this.esperaCabeza -= dt) <= 0) {
        this.cabeza = { t: 0, sube: .7, queda: this.entre(1.1, 2.4), angulo: LIMITES.cabeza * this.entre(.6, 1) * (this.azar() < .5 ? -1 : 1) };
      }
      // Al pasar a un estado más quieto, el movimiento en curso se apaga suavemente.
      const baja = Math.exp(-dt * 5);
      if (this.cola && this.cola.amplitud > e.cola) { this.cola.amplitud *= baja; if (!e.cola && this.cola.amplitud < .1) this.cola = null; }
      if (this.cabeza && !inclina) { this.cabeza.angulo *= baja; if (Math.abs(this.cabeza.angulo) < .05) this.cabeza = null; }
    }
    avanzarOjos(dt) {
      if (!this.pasos.length) {
        if (this.id === 'neutral' || this.estado.ojos === 'ojos_cerrados' || (this.esperaOjos -= dt) > 0) return;
        this.pasos = [{ ojos: 'ojos_medio_cerrados', dura: .045 }, { ojos: 'ojos_cerrados', dura: .06 }];
        this.abrir(); this.parpadeos.push(this.t); if (this.parpadeos.length > 200) this.parpadeos.shift();
        this.proximoParpadeo(); dt = 0;
      }
      while (this.pasos.length) {
        const p = this.pasos[0]; this.ojos = p.ojos; if (p.boca) this.boca = p.boca;
        p.dura -= dt; if (p.dura > 0) return;
        dt = -p.dura; this.pasos.shift();
      }
    }

    pose() {
      const baja = f => Math.round(Math.min(this.aire, LIMITES.torso) * (1 - Math.cos(f * 2 * Math.PI)) / 2);
      const torso = baja(this.fase);
      const c = this.cabeza, giro = !c ? 0 : c.angulo * Math.min(suave(c.t / c.sube), suave((c.sube * 2 + c.queda - c.t) / c.sube));
      const k = this.cola, cola = !k ? 0 : k.amplitud * (.75 * k.sentido * Math.sin(2 * Math.PI * k.vueltas * k.u) - .25) * Math.sin(Math.PI * k.u) ** 2; // sube la mitad de lo que baja: más arriba rozaría la manga
      // La cabeza sigue al torso con un leve retraso y nunca se separa de él hacia arriba; al
      // inclinarse se asienta un poco más para que no asome la reserva del cuello.
      const cabeza = Math.max(torso, baja(this.fase - .07)) + Math.ceil(Math.abs(giro) * 2.6);
      return { torso, cabeza, giro, cola, ojos: this.ojos, boca: this.boca };
    }
  }
  root.SumiAnimado = { LADO, PIVOTE, LIMITES, NEUTRAL, ESTADOS, cargar, dibujar, ladoEnJuego, reducir, Motor };
})(globalThis);
