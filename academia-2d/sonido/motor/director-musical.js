// Director musical de Mugi: música por lugar con capas que entran al recuperar el color.
// Web Audio puro, sin dependencias. Pensado para la app Next.js (usar solo en el cliente).
//
//   const dm = new DirectorMusical({ base: "/audio/musica/", formatos: [".ogg", ".mp3"] });
//   await dm.desbloquear();                 // llamar desde el primer toque del jugador (iOS lo exige)
//   await dm.irA("o1", { color: 0 });       // entra a la Estación de Osaka sin color (solo base)
//   dm.color(1);                            // el jugador recupera color: entra el ritmo
//   await dm.combate("jefe");               // stinger + tema de jefe en el próximo compás
//   await dm.victoria("o1");                // vuelve al lugar con todo el color
//   dm.volumen("musica", 0.7); dm.efecto("acierto");
//
// Cada pista es un juego de capas del mismo largo (base, ritmo, melodia) y un manifiesto con
// segundos, bpm y tiempos por compás (el que escribe herramientas/bocetos.py sirve tal cual).

export class DirectorMusical {
  constructor({ base = "audio/", formatos = [".ogg", ".mp3"], manifiesto = "manifiesto.json", fundido = 1.5 } = {}) {
    this.base = base; this.formatos = formatos; this.rutaMan = manifiesto; this.fundido = fundido;
    this.cache = new Map(); this.actual = null; this.nivel = 0; this.ext = null;
  }

  async desbloquear() {
    if (!this.ctx) {
      const AC = globalThis.AudioContext || globalThis.webkitAudioContext;
      this.ctx = new AC();
      // tres canales con volumen propio, como pide investigacion/13-sonido.md
      this.canal = {};
      for (const n of ["musica", "efectos", "voz"]) { const g = this.ctx.createGain(); g.connect(this.ctx.destination); this.canal[n] = g; }
      // la música baja un poco cuando suena una voz (ducking)
      this.duck = this.ctx.createGain(); this.duck.connect(this.canal.musica);
      const a = new Audio();
      this.ext = this.formatos.find(f => a.canPlayType(f === ".ogg" ? 'audio/ogg; codecs="opus"' : "audio/mpeg")) || ".mp3";
      this.man = await (await fetch(this.base + this.rutaMan)).json();
    }
    if (this.ctx.state === "suspended") await this.ctx.resume();
  }

  pista(id) { return this.man.pistas.find(p => p.id === id); }

  async cargar(nombre) {
    if (this.cache.has(nombre)) return this.cache.get(nombre);
    const prom = fetch(this.base + nombre + this.ext).then(r => r.arrayBuffer()).then(b => this.ctx.decodeAudioData(b)).then(buf => {
      // el MP3 agrega silencio al inicio: se salta para que el loop no tenga hueco
      const d = buf.getChannelData(0); let i = 0;
      while (i < 4000 && Math.abs(d[i]) < 1e-4) i++;
      return { buf, off: i >= 4000 ? 0 : i / buf.sampleRate };
    });
    this.cache.set(nombre, prom);
    return prom;
  }

  precargar(id) { return Promise.all(["base", "ritmo", "melodia"].map(c => this.cargar(`${id}-${c}`))); }

  // próximo inicio de compás de la pista que suena (los cambios caen a tiempo)
  proximoCompas(margen = 0.05) {
    const t = this.ctx.currentTime + margen;
    if (!this.actual) return t;
    const p = this.actual.pista, compas = (60 / p.bpm) * parseInt(p.compas);
    const trans = t - this.actual.t0;
    return this.actual.t0 + Math.ceil(trans / compas) * compas;
  }

  async irA(id, { color = this.nivel, alCompas = true } = {}) {
    const p = this.pista(id); if (!p) throw new Error("pista desconocida: " + id);
    if (this.actual?.id === id) return this.color(color);
    const capas = await this.precargar(id);
    const t = alCompas ? this.proximoCompas() : this.ctx.currentTime + 0.05;
    const f = this.fundido, grupo = { id, pista: p, t0: t, out: this.ctx.createGain(), gains: [], srcs: [] };
    grupo.out.gain.setValueAtTime(0, t); grupo.out.gain.linearRampToValueAtTime(1, t + f); grupo.out.connect(this.duck);
    this.nivel = color;
    capas.forEach((c, i) => {
      const s = this.ctx.createBufferSource(); s.buffer = c.buf; s.loop = true;
      s.loopStart = c.off; s.loopEnd = c.off + p.segundos;
      const g = this.ctx.createGain(); g.gain.value = i <= color ? 1 : 0;
      s.connect(g); g.connect(grupo.out); s.start(t, c.off);
      grupo.gains.push(g); grupo.srcs.push(s);
    });
    const viejo = this.actual;
    if (viejo) {
      viejo.out.gain.cancelScheduledValues(t); viejo.out.gain.setValueAtTime(viejo.out.gain.value, t);
      viejo.out.gain.linearRampToValueAtTime(0, t + f); viejo.srcs.forEach(s => s.stop(t + f + 0.05));
    }
    this.actual = grupo;
  }

  // color 0: solo base · 1: base y ritmo · 2: todo (se liga a la barra de color del lugar)
  color(n) {
    this.nivel = Math.max(0, Math.min(2, n));
    if (!this.actual) return;
    const t = this.ctx.currentTime;
    this.actual.gains.forEach((g, i) => {
      g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(g.gain.value, t);
      g.gain.linearRampToValueAtTime(i <= this.nivel ? 1 : 0, t + 0.8);
    });
  }

  async combate(idJefe = "jefe") {
    await this.precargar(idJefe);
    this.efecto("jefe_aparece");
    this.volverA = this.actual?.id;
    await new Promise(r => setTimeout(r, 1400)); // el stinger dura ~1,5 s
    await this.irA(idJefe, { color: 2, alCompas: false });
  }

  async victoria(idLugar = this.volverA) {
    this.efecto("jefe_vencido");
    setTimeout(() => this.efecto("color_vuelve"), 500);
    if (idLugar) await this.irA(idLugar, { color: 2, alCompas: false });
  }

  async efecto(id, { canal = "efectos", tono = 0.04, gan = 1 } = {}) {
    const c = await this.cargar("sfx-" + id);
    const s = this.ctx.createBufferSource(); s.buffer = c.buf;
    s.playbackRate.value = 1 + (Math.random() * 2 - 1) * tono; // variar un poco el tono en sonidos repetidos
    const g = this.ctx.createGain(); g.gain.value = gan;
    s.connect(g); g.connect(this.canal[canal]); s.start(0, c.off);
    if (canal === "voz") {
      const t = this.ctx.currentTime;
      this.duck.gain.setTargetAtTime(0.5, t, 0.05);
      s.onended = () => this.duck.gain.setTargetAtTime(1, this.ctx.currentTime, 0.2);
    }
  }

  volumen(canal, v) { this.canal[canal].gain.setTargetAtTime(v, this.ctx.currentTime, 0.05); }

  // pausar al salir de la pestaña o minimizar en el teléfono
  pausar() { return this.ctx?.suspend(); }
  seguir() { return this.ctx?.resume(); }
}
