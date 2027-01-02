"""Bocetos de música por lugar de Osaka y efectos de sonido para Mugi.

Uso:  python3 bocetos.py <carpeta_salida>
Sale un MP3 por capa (base, ritmo, melodía) de cada lugar, los efectos y manifiesto.json.
Cada capa dura exactamente un loop: las colas dan la vuelta, así que el loop no tiene costura.
"""
import json, os, subprocess, sys
import numpy as np
import instrumentos as I

SR = I.SR
ESCALAS = {
    "yo": [0, 2, 5, 7, 9],            # brillante, folclórica (min'yō alegre)
    "in": [0, 1, 5, 7, 8],            # miyako-bushi: melancólica, de templo y koto
    "minyo": [0, 3, 5, 7, 10],        # ryūkyū no, min'yō urbano: festivo
    "kumoi": [0, 2, 3, 7, 9],         # suave, moderna
    "hirajoshi": [0, 2, 3, 7, 8],     # tensa, de combate
}


def midi(m):
    return 440.0 * 2 ** ((m - 69) / 12)


class Pista:
    def __init__(self, id, nombre, bpm, compases, tiempos, escala, raiz, swing=0.0):
        self.id, self.nombre, self.bpm = id, nombre, bpm
        self.beat = 60 / bpm
        self.tiempos = tiempos
        self.L = int(round(compases * tiempos * self.beat * SR))
        self.escala, self.raiz, self.swing = ESCALAS[escala], raiz, swing
        self.nombre_escala = escala
        self.capas = {c: np.zeros((self.L, 2)) for c in ("base", "ritmo", "melodia")}
        self.instrumentos = {c: set() for c in self.capas}

    def nota(self, grado, octava=1):
        g = int(grado)
        return midi(self.raiz + 12 * octava + self.escala[g % 5] + 12 * (g // 5))

    def pos(self, beat):
        frac = beat % 1
        if self.swing and abs(frac - 0.5) < 1e-6:
            beat += self.swing
        return int(round(beat * self.beat * SR))

    def poner(self, capa, y, beat, gan=1.0, pan=0.0, nombre=None):
        """Suma y (mono) en la capa, con vuelta circular al final del loop."""
        st = self.pos(beat) % self.L
        y = y[: self.L]
        idx = (st + np.arange(len(y))) % self.L
        l, r = np.sqrt((1 - pan) / 2), np.sqrt((1 + pan) / 2)
        np.add.at(self.capas[capa][:, 0], idx, y * gan * l)
        np.add.at(self.capas[capa][:, 1], idx, y * gan * r)
        if nombre:
            self.instrumentos[capa].add(nombre)

    def melodia(self, capa, spec, inst, octava=1, gan=1.0, pan=0.0, desde=0.0, eco=None):
        b = desde
        for tok in spec.replace("|", " ").split():
            g, d = tok.split("/")
            d = float(d)
            if g != "r":
                bend = 0
                if g.endswith("^"):
                    g, bend = g[:-1], 1.0
                if g.endswith("~"):
                    g, bend = g[:-1], -1.5
                f = self.nota(g, octava)
                y = inst(f, d * self.beat, bend)
                self.poner(capa, y, b, gan, pan, inst.__name__)
                if eco:
                    self.poner(capa, y, b + eco, gan * 0.35, -pan, None)
            b += d

    def dron(self, capa, freqs, gan=0.3, lfo=0.25, nombre="shō"):
        """Dron sin costura: cada frecuencia se redondea para dar ciclos enteros en el loop."""
        t = np.arange(self.L) / SR
        dur = self.L / SR
        y = np.zeros(self.L)
        for f in freqs:
            for k, a in [(1, 1), (2, 0.35), (3, 0.25), (4, 0.1)]:
                fq = round(f * k * dur) / dur
                y += a * np.sin(2 * np.pi * fq * t)
        y *= 1 - lfo + lfo * np.cos(2 * np.pi * 2 * t / dur)
        y /= np.max(np.abs(y))
        self.poner(capa, y, 0, gan, 0.0, nombre)

    def patron(self, capa, sonido, beats, compases=None, gan=1.0, pan=0.0, nombre=None, var=0.15):
        total = self.L / SR / self.beat
        compases = compases or int(round(total / self.tiempos))
        for c in range(compases):
            for b in beats:
                g = gan * (1 + I.RNG.uniform(-var, var))
                self.poner(capa, sonido, c * self.tiempos + b, g, pan, nombre)


# instrumentos con firma (f, dur, bend)
def koto(f, d, bend=0): return I.koto(f, max(1.4, d * 1.6), bend)
def koto_corto(f, d, bend=0): return I.koto(f, 0.5)
def shamisen(f, d, bend=0): return I.shamisen(f, max(0.35, d))
def biwa(f, d, bend=0): return I.biwa(f, max(1.0, d * 1.2))
def shakuhachi(f, d, bend=0): return I.flute(f, d, "shakuhachi", bend)
def shinobue(f, d, bend=0): return I.flute(f, d, "shinobue", bend)
def nokan(f, d, bend=0): return I.flute(f, d, "nokan", bend)
def chip(f, d, bend=0): return I.square(f, d * 0.9, 0.25)
def chip_arp(f, d, bend=0): return I.square(f, 0.2, 0.5, decay=0.08)
def clarinete(f, d, bend=0): return I.lowpass(I.square(f, d * 0.95, 0.5), 2500)
for fn, n in [(koto, "koto"), (koto_corto, "koto"), (shamisen, "shamisen"), (biwa, "biwa"),
              (shakuhachi, "shakuhachi"), (shinobue, "shinobue"), (nokan, "nōkan"),
              (chip, "chiptune"), (chip_arp, "chiptune"), (clarinete, "clarinete (chindon-ya)")]:
    fn.__name__ = n


def arpegio(p, capa, raices, inst, figura, octava=0, gan=0.5, pan=0.0, paso=0.5):
    for c, raiz in enumerate(raices):
        for i, g in enumerate(figura):
            f = p.nota(raiz + g, octava)
            p.poner(capa, inst(f, paso), c * p.tiempos + i * paso, gan, pan, inst.__name__)


def pistas():
    P = []
    S = {k: v for k, v in [("tick", I.mokugyo(1500)), ("tock", I.mokugyo(1100)), ("moku", I.mokugyo(600)),
                           ("shime", I.taiko("shime")), ("ka", I.taiko("ka")), ("nagado", I.taiko("nagado")),
                           ("odaiko", I.taiko("odaiko")), ("kane", I.kane()), ("hyoshigi", I.hyoshigi()),
                           ("suzu", I.suzu(0.6, 4)), ("orin", I.orin(3.0)), ("bonsho", I.bonsho(7.0))]}
    palmada = I.bandnoise(int(0.05 * SR), 800, 5000) * np.exp(-np.arange(int(0.05 * SR)) / (0.008 * SR))

    # 1 · Estación de Osaka: bullicio, reloj, andén
    p = Pista("o1", "Estación de Osaka", 132, 8, 4, "yo", 50)
    arpegio(p, "base", [0, 0, 3, 3, 0, 0, 2, 0], koto_corto, [0, 3, 5, 3, 0, 3, 5, 3], octava=0, gan=0.45, pan=-0.3)
    p.dron("base", [midi(50), midi(57)], gan=0.12, nombre="pad")
    p.patron("ritmo", S["tick"], [0, 2], gan=0.35, pan=0.4, nombre="mokugyo (reloj)")
    p.patron("ritmo", S["tock"], [1, 3], gan=0.3, pan=0.4)
    p.patron("ritmo", S["shime"], [0, 0.5, 1.5, 2, 2.5, 3.5], gan=0.4, pan=-0.1, nombre="shime-daiko")
    p.patron("ritmo", S["kane"], [1.5, 3.5], gan=0.18, pan=0.2, nombre="atarigane")
    p.melodia("melodia", "2/.5 3/.5 4/.5 3/.5 2/1 0/1 | 1/.5 2/.5 3/1 r/.5 2/.5 0/1 | 4/.5 5/.5 4/.5 3/.5 2/.5 3/.5 4/1 |"
              " 3/.5 2/.5 1/.5 0/.5 1/2 | 2/.5 3/.5 4/.5 3/.5 2/1 0/1 | 1/.5 2/.5 3/1 4/.5 5/.5 6/1 |"
              " 5/.5 4/.5 3/.5 2/.5 3/.5 4/.5 5/1 | 4/.5 3/.5 2/.5 1/.5 0/2", shamisen, 1, 0.55, 0.15)
    P.append((p, "Bullicio de andén: shamisen ágil, reloj de madera en cada tiempo (Zorigami)."))

    # 2 · Dōtonbori: chindon-ya, comida y neón
    p = Pista("o2", "Dōtonbori", 120, 8, 4, "minyo", 55, swing=0.12)
    arpegio(p, "base", [0, 0, 3, 3, 2, 2, 0, 0], shamisen, [-5, 0, -3, 0, -5, 0, -3, 0], octava=0, gan=0.4, pan=-0.35)
    p.patron("ritmo", S["nagado"], [0, 2], gan=0.6, pan=-0.1, nombre="tambor chindon (nagadō)")
    p.patron("ritmo", S["kane"], [1, 3, 3.5], gan=0.25, pan=0.3, nombre="kane (el «chin»)")
    p.patron("ritmo", S["shime"], [1.5, 2.5], gan=0.35, pan=0.1, nombre="shime-daiko")
    p.melodia("melodia", "0/1 2/.5 3/.5 4/1 3/1 | 2/.5 3/.5 2/.5 1/.5 0/2 | 4/1 5/.5 4/.5 3/1 2/1 | 1/.5 2/.5 1/.5 -1/.5 0/2 |"
              " 0/1 2/.5 3/.5 4/1 5/1 | 6/.5 5/.5 4/.5 3/.5 4/2 | 3/.5 4/.5 3/.5 2/.5 1/1 2/1 | 1/.5 0/.5 -1/.5 -2/.5 0/2",
              clarinete, 1, 0.42, 0.2)
    P.append((p, "Fiesta cómica al estilo chindon-ya (nació en Osaka): tambor, gong de mano, shamisen y clarinete."))

    # 3 · Mercado Kuromon
    p = Pista("o3", "Mercado Kuromon", 112, 8, 4, "yo", 57)
    arpegio(p, "base", [0, 3, 1, 2, 0, 3, 2, 0], koto_corto, [0, 2, 4, 2, 0, 2, 4, 2], octava=0, gan=0.4, pan=-0.3)
    p.patron("ritmo", S["moku"], [0, 1, 2, 3, 3.5], gan=0.35, pan=0.3, nombre="mokugyo")
    p.patron("ritmo", palmada, [1, 3], gan=0.35, pan=-0.2, nombre="palmas")
    p.patron("ritmo", S["ka"], [0.5, 2.5], gan=0.2, pan=0.1, nombre="ka (borde del taiko)")
    p.melodia("melodia", "0/.5 0/.5 2/.5 3/.5 4/1 3/1 | 2/.5 3/.5 2/.5 1/.5 0/1 r/1 | 3/.5 3/.5 4/.5 5/.5 6/1 5/1 |"
              " 4/.5 3/.5 2/.5 1/.5 2/2 | 0/.5 0/.5 2/.5 3/.5 4/1 3/1 | 2/.5 3/.5 4/.5 5/.5 6/1 r/1 |"
              " 5/.5 4/.5 3/.5 4/.5 5/1 3/1 | 2/.5 1/.5 2/.5 1/.5 0/2", koto, 1, 0.5, 0.1)
    p.melodia("melodia", "r/16 7/2 6/2 | 5/4 | 7/2 8/2 | 7/4", shinobue, 1, 0.25, -0.2)
    P.append((p, "Mercado con prisa alegre: koto saltarín, palmas y madera; flauta al final."))

    # 4 · Nakanoshima (3/4, flotante)
    p = Pista("o4", "Nakanoshima", 92, 8, 3, "yo", 53)
    arpegio(p, "base", [0, 3, 1, 2, 0, 3, 2, 0], koto_corto, [0, 2, 4, 5, 4, 2], octava=0, gan=0.38, pan=-0.3)
    p.dron("base", [midi(53), midi(60)], gan=0.08, nombre="pad")
    p.patron("ritmo", S["suzu"], [0], gan=0.18, pan=0.4, nombre="suzu")
    p.patron("ritmo", S["shime"], [0, 2], gan=0.22, pan=-0.1, nombre="shime-daiko")
    p.melodia("melodia", "2/2 3/1 | 4/3 | 5/2 4/1 | 3/2 2/1 | 2/2 3/1 | 4/1 5/1 6/1 | 5/2 4/1 | 5/3", shinobue, 1, 0.5, 0.1)
    P.append((p, "Vals sobre el río: arpegios de koto y shinobue que vuela como la tela de Ittan-momen."))

    # 5 · Shitennō-ji (templo, gagaku)
    p = Pista("o5", "Shitennō-ji", 66, 6, 4, "in", 52)
    p.dron("base", [midi(64), midi(71), midi(69), midi(76)], gan=0.2, lfo=0.4, nombre="shō")
    p.poner("base", S["bonsho"], 0, 0.5, 0.0, "bonshō (campana de templo)")
    p.patron("ritmo", S["moku"], [0, 1, 2, 3], gan=0.25, pan=0.25, nombre="mokugyo", var=0.05)
    p.poner("ritmo", S["orin"], 8, 0.25, -0.3, "orin")
    p.poner("ritmo", S["orin"], 20, 0.25, -0.3)
    p.melodia("melodia", "r/2 2~/3 1/1 | 0/4 | r/1 3/2 4/1 | 2~/4 | r/2 1/1 0/1 | -1/4", shakuhachi, 1, 0.55, 0.1)
    P.append((p, "Templo en calma: shakuhachi con notas que entran desde abajo, shō y campana (hablar bajo)."))

    # 6 · Umeda Sky Building (moderno, cielo)
    p = Pista("o6", "Umeda Sky Building", 100, 8, 4, "kumoi", 48)
    arpegio(p, "base", [0, 1, 3, 2, 0, 1, 3, 4], chip_arp, [0, 2, 4, 7, 4, 2, 4, 7], octava=1, gan=0.18, pan=0.3)
    p.dron("base", [midi(48), midi(55), midi(62)], gan=0.14, nombre="pad")
    p.patron("ritmo", S["ka"], [1, 3], gan=0.18, pan=-0.2, nombre="ka (borde del taiko)")
    p.patron("ritmo", S["shime"], [0, 2.5], gan=0.25, pan=0.1, nombre="shime-daiko")
    p.patron("ritmo", I.orin(1.5) * 0.6, [0], compases=4, gan=0.15, pan=0.5, nombre="orin agudo (vidrio)")
    p.melodia("melodia", "4/1 3/.5 2/.5 3/2 | 1/1 2/1 0/2 | 4/1 5/.5 6/.5 7/2 | 6/1 5/1 4/2 | 3/1 4/.5 5/.5 4/2 |"
              " 2/1 3/1 1/2 | 0/1 1/.5 2/.5 3/1 4/1 | 5/4", koto, 1, 0.45, -0.1, eco=0.75)
    P.append((p, "Mirador de vidrio: koto con eco sobre arpegios chiptune, cielo abierto."))

    # 7 · Shinsekai y Tsūtenkaku (retro, persecución)
    p = Pista("o7", "Shinsekai y Tsūtenkaku", 140, 8, 4, "minyo", 57)
    arpegio(p, "base", [0, 0, 3, 3, 2, 2, 4, 0], chip, [-5, 0, -5, 0, -5, 0, -5, 0], octava=-1, gan=0.3, pan=0.0)
    arpegio(p, "base", [0, 0, 3, 3, 2, 2, 4, 0], shamisen, [r for r in (0, 2, 0, 2, 0, 2, 0, 2)], octava=0, gan=0.22, pan=-0.4, paso=0.5)
    p.patron("ritmo", S["nagado"], [0, 1.5, 2], gan=0.55, pan=-0.1, nombre="nagadō-daiko")
    p.patron("ritmo", S["shime"], [0.5, 1, 2.5, 3, 3.5], gan=0.3, pan=0.15, nombre="shime-daiko")
    p.patron("ritmo", S["kane"], [1, 3], gan=0.2, pan=0.35, nombre="atarigane")
    p.melodia("melodia", "0/.5 2/.5 3/.5 4/.5 5/1 4/.5 3/.5 | 2/.5 3/.5 2/.5 0/.5 1/1 0/1 | 4/.5 5/.5 6/.5 5/.5 4/1 3/1 |"
              " 2/.5 3/.5 4/.5 2/.5 3/2 | 0/.5 2/.5 3/.5 4/.5 5/1 6/.5 7/.5 | 8/.5 7/.5 6/.5 5/.5 6/1 5/1 |"
              " 4/.5 5/.5 4/.5 3/.5 2/.5 3/.5 2/.5 1/.5 | 0/2 r/1 0/.5 0/.5", chip, 1, 0.32, 0.15)
    P.append((p, "Barrio retro con neón: chiptune y shamisen a toda velocidad, tambores de matsuri."))

    # 8 · Sumiyoshi Taisha (santuario, koto melancólico)
    p = Pista("o8", "Sumiyoshi Taisha", 72, 6, 4, "in", 50)
    p.dron("base", [midi(62), midi(69), midi(74)], gan=0.15, lfo=0.35, nombre="shō")
    arpegio(p, "base", [0, 0, 3, 2, 0, 0], koto_corto, [-5, 0, 2, 0], octava=0, gan=0.3, pan=-0.35, paso=1)
    p.patron("ritmo", S["suzu"], [0], gan=0.22, pan=0.35, nombre="kagura suzu")
    p.patron("ritmo", S["nagado"], [0, 2.5], gan=0.25, pan=-0.1, nombre="taiko suave", var=0.05)
    p.melodia("melodia", "4/1 3/1 2/2 | 3/1 2/1 1^/1 0/1 | -1/2 0/1 1/1 | 2/4 | 4/1 5/1 4/.5 3/.5 2/1 | 1/1 2/.5 1/.5 0/2",
              koto, 1, 0.55, 0.1)
    P.append((p, "Santuario de pinos: koto solo con notas dobladas (oshide), shō y cascabeles kagura."))

    # 9 · Kaiyūkan y Tempōzan (acuario)
    p = Pista("o9", "Kaiyūkan y Tempōzan", 84, 8, 4, "yo", 51)
    p.dron("base", [midi(51), midi(58), midi(63)], gan=0.16, lfo=0.3, nombre="pad")
    p.patron("base", I.bubbles(1.2, 4), [0, 2.5], compases=8, gan=0.12, pan=0.4, nombre="burbujas")
    arpegio(p, "ritmo", [0, 2, 3, 1, 0, 2, 3, 0], koto_corto, [5, 7, 9, 7], octava=0, gan=0.16, pan=-0.4, paso=1)
    p.patron("ritmo", S["ka"], [3.5], gan=0.1, pan=0.2, nombre="ka (borde del taiko)")
    p.melodia("melodia", "5/1.5 4/.5 3/2 | 2/1.5 3/.5 4/2 | 5/1.5 6/.5 7/2 | 6/4 | 5/1.5 4/.5 3/2 | 2/1.5 1/.5 2/2 |"
              " 3/1 4/1 3/1 2/1 | 0/4", koto, 1, 0.45, 0.15, eco=1.5)
    P.append((p, "Bajo el agua: koto lento con eco largo, burbujas y un pad que respira."))

    # 10 · Castillo de Osaka (final del capítulo)
    p = Pista("o10", "Castillo de Osaka", 104, 8, 4, "in", 45)
    arpegio(p, "base", [0, 0, 3, 3, 0, 0, 2, 0], biwa, [0, 0, 3, 0], octava=0, gan=0.38, pan=-0.3, paso=1)
    p.patron("ritmo", S["odaiko"], [0, 2.5], gan=0.7, pan=0.0, nombre="ōdaiko")
    p.patron("ritmo", S["nagado"], [1, 1.5, 3], gan=0.4, pan=-0.2, nombre="nagadō-daiko")
    p.patron("ritmo", S["ka"], [0.5, 2, 3.5], gan=0.2, pan=0.3, nombre="ka (borde del taiko)")
    p.melodia("melodia", "4~/2 3/1 4/1 | 5/2 4/1 3/1 | 2/1 3/1 1/2 | 0/4 | 4/1 5/1 6/1 7/1 | 8~/2 7/1 6/1 | 5/1 4/1 3/1 2/1 | 0/4",
              nokan, 1, 0.42, 0.1)
    P.append((p, "Castillo: biwa grave, ōdaiko y la flauta nōkan del teatro Noh (Menreiki, las máscaras)."))

    # Tema de jefe (1 a 9)
    p = Pista("jefe", "Tema de jefe", 150, 8, 4, "hirajoshi", 52)
    arpegio(p, "base", [0, 0, 3, 3, 2, 2, 4, 0], shamisen, [0, 0, 5, 0, 0, 5, 3, 0], octava=-1, gan=0.45, pan=-0.3)
    p.patron("base", S["odaiko"], [0, 2], gan=0.45, nombre="ōdaiko")
    p.patron("ritmo", S["shime"], [x / 4 for x in range(16)], gan=0.22, pan=0.15, nombre="shime-daiko", var=0.3)
    p.patron("ritmo", S["ka"], [1.5, 3.5], gan=0.25, pan=-0.2, nombre="ka (borde del taiko)")
    p.patron("ritmo", S["kane"], [1, 3], gan=0.2, pan=0.35, nombre="atarigane")
    p.melodia("melodia", "0/.5 1/.5 2/1 4/1 3/1 | 2/.5 3/.5 2/.5 1/.5 0/2 | 5/.5 6/.5 7/1 6/1 5/1 | 4/.5 3/.5 2/.5 1/.5 2/2 |"
              " 0/.5 1/.5 2/1 4/1 5/1 | 7/1 6/.5 5/.5 4/1 3/1 | 2/.5 3/.5 4/.5 5/.5 6/.5 5/.5 4/.5 3/.5 | 2/1 1/1 0/2",
              shinobue, 1, 0.45, 0.1)
    P.append((p, "Combate sin miedo: shamisen que empuja, shime-daiko en semicorcheas y shinobue."))
    return P


def efectos():
    E = {}
    # acierto: dos notas de koto que suben (yo) + brillo de suzu
    y = np.zeros(int(0.9 * SR)); a = I.koto(midi(74), 0.8); b = I.koto(midi(79), 0.8)
    y[:len(a)] += a; y[int(0.08 * SR):int(0.08 * SR) + len(b)][:len(b)] += b[: len(y) - int(0.08 * SR)]
    y[: int(0.6 * SR)] += 0.2 * I.suzu(0.6, 3)
    E["acierto"] = ("Acierto del quiz", y)
    # error suave: madera grave, nunca un buzzer
    y = I.mokugyo(330) * 0.9
    y = np.concatenate([y, np.zeros(int(0.1 * SR))]); y[int(0.1 * SR):int(0.1 * SR) + len(I.mokugyo(280))] += 0.6 * I.mokugyo(280)[: len(y) - int(0.1 * SR)]
    E["error_suave"] = ("Error del quiz (suave)", y)
    # kana completo: arpegio de koto
    y = np.zeros(int(1.6 * SR))
    for i, m in enumerate([62, 64, 67, 69, 74]):
        s = I.koto(midi(m), 1.2); st = int(i * 0.07 * SR); y[st:st + len(s)] += s[: len(y) - st] * 0.7
    E["kana_completo"] = ("Kana completo", y)
    # trazo de pincel: roce de ruido
    n = int(0.25 * SR); t = np.arange(n) / SR
    E["trazo"] = ("Trazo de pincel", I.bandnoise(n, 1500, 6000) * np.sin(np.pi * t / 0.25) ** 2 * 0.7)
    # golpe de tinta
    y = I.taiko("nagado") * 0.9; s = I.bandnoise(int(0.3 * SR), 300, 3000) * np.exp(-np.arange(int(0.3 * SR)) / (0.06 * SR))
    y[: len(s)] += 0.5 * s
    E["golpe_tinta"] = ("Golpe de tinta", y)
    # color que vuelve: glissando de koto hacia arriba + suzu
    y = np.zeros(int(2.4 * SR))
    for i, m in enumerate([50, 52, 55, 57, 59, 62, 64, 67, 69, 71, 74, 76, 79]):
        s = I.koto(midi(m), 1.2); st = int(i * 0.06 * SR); y[st:st + len(s)] += s[: len(y) - st] * 0.5
    y[int(0.8 * SR):int(0.8 * SR) + int(0.8 * SR)] += 0.3 * I.suzu(0.8, 6)
    E["color_vuelve"] = ("Color que vuelve", y)
    # pasos
    E["paso_mugi"] = ("Paso de Mugi (madera corta)", np.concatenate([I.hyoshigi()[: int(0.05 * SR)] * 0.5, np.zeros(int(0.05 * SR))]))
    E["paso_sumi"] = ("Paso de Sumi (más blando)", np.concatenate([I.lowpass(I.bandnoise(int(0.06 * SR), 200, 2500), 1200) * np.exp(-np.arange(int(0.06 * SR)) / (0.015 * SR)) * 0.6, np.zeros(int(0.04 * SR))]))
    # diálogo: pulsación corta de koto
    E["dialogo"] = ("Letra del diálogo", I.koto(midi(81), 0.12) * 0.5)
    # interfaz
    E["menu_mover"] = ("Interfaz: mover", I.mokugyo(1500) * 0.5)
    E["menu_ok"] = ("Interfaz: confirmar", I.metal([1, 2.76], 1400, [0.15, 0.08], 0.3) * 0.6)
    E["menu_atras"] = ("Interfaz: volver", I.mokugyo(800) * 0.5)
    # jefe aparece: hyoshigi del kabuki acelerando + ōdaiko
    y = np.zeros(int(2.2 * SR)); h = I.hyoshigi()
    for i, tt in enumerate([0, 0.45, 0.8, 1.05, 1.22, 1.34, 1.43, 1.5]):
        st = int(tt * SR); y[st:st + len(h)] += h * 0.7
    o = I.taiko("odaiko"); st = int(1.6 * SR); y[st:] += o[: len(y) - st]
    E["jefe_aparece"] = ("Jefe aparece (hyoshigi de kabuki)", y)
    # jefe vencido: campana de templo + acorde
    y = I.bonsho(4.0) * 0.6
    E["jefe_vencido"] = ("Jefe vencido (vuelve a ser objeto)", y)
    return E


def guardar(x, ruta, estereo=True):
    """Escribe WAV temporal y lo pasa a MP3 con ffmpeg."""
    import wave
    tmp = ruta + ".wav"
    x = np.asarray(x)
    if x.ndim == 1:
        x = np.stack([x, x], 1)
    pcm = (np.clip(x, -1, 1) * 32767).astype("<i2")
    with wave.open(tmp, "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", tmp, "-c:a", "libmp3lame", "-b:a", "96k", ruta], check=True)
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", tmp, "-c:a", "libopus", "-b:a", "64k", ruta[:-4] + ".ogg"], check=True)
    os.remove(tmp)


def main(out):
    os.makedirs(out, exist_ok=True)
    man = {"pistas": [], "efectos": []}
    for p, ani in pistas():
        for c in p.capas:
            if c != "melodia":
                p.capas[c] = I.reverb_circular(p.capas[c], rt=1.6, wet=0.22)
            else:
                p.capas[c] = I.reverb_circular(p.capas[c], rt=2.4 if p.id in ("o5", "o8", "o9") else 1.6, wet=0.3)
        mezcla = sum(p.capas.values())
        rms = np.sqrt(np.mean(mezcla ** 2))
        k = 0.13 / rms
        pico = np.max(np.abs(mezcla)) * k
        if pico > 0.95:
            k *= 0.95 / pico
        for c, x in p.capas.items():
            guardar(x * k, os.path.join(out, f"{p.id}-{c}.mp3"))
        man["pistas"].append({
            "id": p.id, "nombre": p.nombre, "bpm": p.bpm, "compas": f"{p.tiempos}/4", "escala": p.nombre_escala,
            "segundos": round(p.L / SR, 4), "muestras": p.L, "animo": ani,
            "capas": {c: sorted(v) for c, v in p.instrumentos.items()},
        })
        print(p.id, round(p.L / SR, 2), "s", "pico", round(pico, 2))
    for k, (nombre, y) in efectos().items():
        y = np.asarray(y, float); y = y / (np.max(np.abs(y)) + 1e-9) * 0.8
        guardar(y, os.path.join(out, f"sfx-{k}.mp3"))
        man["efectos"].append({"id": k, "nombre": nombre, "segundos": round(len(y) / SR, 3)})
    with open(os.path.join(out, "manifiesto.json"), "w") as f:
        json.dump(man, f, ensure_ascii=False, indent=1)


if __name__ == "__main__":
    main(sys.argv[1])
