"""Instrumentos japoneses sintetizados con numpy (bocetos, no samples).

Todo se genera por cálculo: no hay grabaciones de terceros, así que los archivos
que salen de aquí son del proyecto Mugi. Son aproximaciones para probar ánimo,
tempo y escalas; la música final necesita instrumentos reales o samples con licencia.
"""
import numpy as np

SR = 44100
RNG = np.random.default_rng(7)


def t_axis(dur):
    return np.arange(int(dur * SR)) / SR


def env_adsr(n, a=0.005, d=0.0, s=1.0, r=0.05, hold=None):
    """Envolvente simple: ataque, caída, sostén y relajación (en segundos)."""
    e = np.ones(n) * s
    na = max(1, int(a * SR))
    e[:na] = np.linspace(0, 1, na)
    nd = int(d * SR)
    if nd:
        e[na:na + nd] = np.linspace(1, s, len(e[na:na + nd]))
    nr = int(r * SR)
    if nr and nr < n:
        e[-nr:] *= np.linspace(1, 0, nr)
    return e


def bandnoise(n, lo, hi):
    """Ruido blanco filtrado por banda con FFT."""
    x = RNG.standard_normal(n)
    X = np.fft.rfft(x)
    f = np.fft.rfftfreq(n, 1 / SR)
    X[(f < lo) | (f > hi)] = 0
    y = np.fft.irfft(X, n)
    return y / (np.max(np.abs(y)) + 1e-9)


def lowpass(x, cutoff):
    X = np.fft.rfft(x)
    f = np.fft.rfftfreq(len(x), 1 / SR)
    X *= 1 / (1 + (f / cutoff) ** 4)
    return np.fft.irfft(X, len(x))


def plucked(f, dur, bright=0.6, decay=2.5, pos=0.18, buzz=0.0, inharm=0.0004, nh=18):
    """Cuerda pulsada aditiva (koto, shamisen, biwa).

    bright: cuánto brillan los armónicos altos; decay: segundos de caída del fundamental;
    pos: punto de pulsación (da el timbre); buzz: zumbido tipo sawari del shamisen.
    """
    t = t_axis(dur)
    y = np.zeros_like(t)
    for k in range(1, nh + 1):
        fk = f * k * np.sqrt(1 + inharm * k * k)
        if fk > SR / 2 - 500:
            break
        amp = abs(np.sin(np.pi * k * pos)) / k ** (1.6 - bright)
        tau = decay / (1 + 0.35 * (k - 1) * (1.2 - bright))
        if buzz:
            tau *= 1 + buzz * 0.6 * (k > 4)  # el sawari mantiene los armónicos altos
        y += amp * np.exp(-t / tau) * np.sin(2 * np.pi * fk * t + RNG.uniform(0, 6.28))
    if buzz:
        # zumbido: modulación rápida de los armónicos altos
        hi = y - lowpass(y, 1500)
        y += buzz * hi * (0.6 + 0.4 * np.sign(np.sin(2 * np.pi * f * t))) * np.exp(-t / (decay * 0.5))
    # golpe del plectro (tsume del koto o bachi del shamisen)
    nc = int(0.012 * SR)
    click = bandnoise(nc, 1500, 7000) * np.linspace(1, 0, nc) ** 2
    y[:nc] += click * (0.25 + buzz * 0.5)
    y *= env_adsr(len(t), a=0.002, r=0.03)
    return y / (np.max(np.abs(y)) + 1e-9)


def koto(f, dur=1.8, bend=0.0):
    y = plucked(f, dur, bright=0.55, decay=1.6, pos=0.2)
    if bend:
        # oshide: el dedo presiona la cuerda detrás del puente y sube la altura
        t = t_axis(dur)
        ratio = 2 ** (bend / 12 * np.clip((t - 0.15) / 0.2, 0, 1))
        idx = np.cumsum(ratio)
        idx = idx[idx < len(y) - 1]
        y = np.interp(idx, np.arange(len(y)), y)
        y = np.pad(y, (0, int(dur * SR) - len(y)))
    return y


def shamisen(f, dur=0.6):
    return plucked(f, dur, bright=0.85, decay=0.35, pos=0.08, buzz=0.5)


def biwa(f, dur=1.4):
    return plucked(f, dur, bright=0.7, decay=0.9, pos=0.1, buzz=0.8, inharm=0.001)


def flute(f, dur, kind="shakuhachi", bend=0.0):
    """Shakuhachi, shinobue o nōkan: fundamental + armónicos + aliento."""
    t = t_axis(dur)
    if kind == "shakuhachi":
        harm = [1, 0.35, 0.12, 0.05]; breath = 0.35; vib = 5.0; vdepth = 0.012
    elif kind == "shinobue":
        harm = [1, 0.5, 0.25, 0.1]; breath = 0.2; vib = 6.0; vdepth = 0.008
    else:  # nokan: más áspero
        harm = [1, 0.7, 0.5, 0.3, 0.2]; breath = 0.3; vib = 6.5; vdepth = 0.015
    vibrato = 1 + vdepth * np.sin(2 * np.pi * vib * t) * np.clip((t - 0.25) / 0.3, 0, 1)
    bendc = 2 ** (bend / 12 * (1 - np.clip(t / 0.18, 0, 1))) if bend else 1  # entra desde abajo (meri)
    ph = 2 * np.pi * np.cumsum(f * vibrato * bendc) / SR
    y = sum(a * np.sin((i + 1) * ph) for i, a in enumerate(harm))
    n = len(t)
    y += breath * bandnoise(n, f * 0.8, f * 4) * (0.5 + 0.5 * np.exp(-t / 0.08))
    e = env_adsr(n, a=0.06 if kind == "shakuhachi" else 0.03, r=min(0.12, dur / 3))
    y *= e
    return y / (np.max(np.abs(y)) + 1e-9)


def taiko(kind="odaiko", dur=None):
    """Tambores: ōdaiko grave, nagadō, shime-daiko agudo o 'ka' en el borde."""
    if kind == "odaiko":
        f0, f1, d, dur = 95, 52, 0.7, dur or 1.4
    elif kind == "nagado":
        f0, f1, d, dur = 150, 90, 0.35, dur or 0.8
    elif kind == "shime":
        f0, f1, d, dur = 420, 330, 0.08, dur or 0.25
    else:  # ka
        t = t_axis(0.08)
        y = bandnoise(len(t), 1800, 6000) * np.exp(-t / 0.012)
        y += 0.6 * np.sin(2 * np.pi * 2300 * t) * np.exp(-t / 0.02)
        return y / np.max(np.abs(y))
    t = t_axis(dur)
    f = f1 + (f0 - f1) * np.exp(-t / 0.06)
    ph = 2 * np.pi * np.cumsum(f) / SR
    y = np.sin(ph) * np.exp(-t / d) + 0.3 * np.sin(1.6 * ph) * np.exp(-t / (d * 0.5))
    nc = int(0.03 * SR)
    y[:nc] += bandnoise(nc, 200, 3000) * np.linspace(1, 0, nc) * 0.5
    return y / np.max(np.abs(y))


def metal(partials, base, decays, dur, amps=None):
    t = t_axis(dur)
    amps = amps or [1.0] * len(partials)
    y = sum(a * np.sin(2 * np.pi * base * p * t + RNG.uniform(0, 6)) * np.exp(-t / d)
            for p, d, a in zip(partials, decays, amps))
    return y / np.max(np.abs(y))


def kane(dur=0.5):  # atarigane (gong de mano)
    return metal([1, 2.76, 5.4, 8.9], 1150, [0.25, 0.15, 0.08, 0.05], dur)


def bonsho(dur=7.0):  # campana grande de templo, con batido lento
    y = metal([0.5, 0.503, 1, 1.19, 1.56, 2, 2.5, 3.01], 98,
              [6, 6, 4, 3, 2.5, 1.8, 1.2, 0.8], dur, [0.6, 0.6, 1, 0.5, 0.4, 0.3, 0.2, 0.1])
    nc = int(0.05 * SR)
    y[:nc] += bandnoise(nc, 80, 1200) * np.linspace(1, 0, nc) * 0.6
    return y / np.max(np.abs(y))


def orin(dur=3.0):  # cuenco de templo
    return metal([1, 2.71, 5.1], 880, [2.5, 1.2, 0.5], dur, [1, 0.4, 0.15])


def mokugyo(f=600):  # pez de madera de templo
    return metal([1, 2.3], f, [0.05, 0.02], 0.2, [1, 0.3])


def hyoshigi():  # dos tablas de madera
    t = t_axis(0.12)
    y = metal([1, 1.47, 2.1], 1900, [0.03, 0.02, 0.012], 0.12)
    y += bandnoise(len(t), 2000, 8000) * np.exp(-t / 0.005) * 0.6
    return y / np.max(np.abs(y))


def suzu(dur=0.8, n=6):  # cascabeles de santuario
    y = np.zeros(int(dur * SR))
    for i in range(n):
        s = metal([1, 1.51, 2.2], RNG.uniform(3800, 5200), [0.12, 0.08, 0.05], 0.3)
        st = int(RNG.uniform(0, dur - 0.3) * SR)
        y[st:st + len(s)] += s * RNG.uniform(0.4, 1)
    return y / np.max(np.abs(y))


def sho(freqs, dur):  # órgano de boca del gagaku: acorde que crece lento
    t = t_axis(dur)
    y = np.zeros_like(t)
    for f in freqs:
        for k, a in [(1, 1), (2, 0.4), (3, 0.3), (4, 0.15)]:
            y += a * np.sin(2 * np.pi * f * k * (1 + RNG.uniform(-0.0008, 0.0008)) * t)
    y *= env_adsr(len(t), a=min(1.5, dur / 3), r=min(1.5, dur / 3))
    return y / np.max(np.abs(y))


def square(f, dur, duty=0.5, decay=None):  # chiptune, con límite de banda
    t = t_axis(dur)
    y = np.zeros_like(t)
    k = 1
    while f * k < 9000:
        y += np.sin(np.pi * k * duty) / k * np.cos(2 * np.pi * f * k * t)
        k += 1
    y *= env_adsr(len(t), a=0.003, r=0.03)
    if decay:
        y *= np.exp(-t / decay)
    return y / (np.max(np.abs(y)) + 1e-9)


def pad(freqs, dur):
    t = t_axis(dur)
    y = sum(np.sin(2 * np.pi * f * d * t) for f in freqs for d in (0.997, 1.003))
    y = lowpass(y + 0.3 * np.sign(y) * np.abs(y) ** 2, 1200)
    y *= env_adsr(len(t), a=min(0.8, dur / 3), r=min(0.8, dur / 3))
    return y / (np.max(np.abs(y)) + 1e-9)


def bubbles(dur=1.0, n=5):
    y = np.zeros(int(dur * SR))
    for i in range(n):
        d = RNG.uniform(0.04, 0.09)
        t = t_axis(d)
        f0 = RNG.uniform(500, 1400)
        s = np.sin(2 * np.pi * np.cumsum(f0 * (1 + 3 * t / d)) / SR) * np.sin(np.pi * t / d)
        st = int(RNG.uniform(0, dur - d) * SR)
        y[st:st + len(s)] += s
    return y / (np.max(np.abs(y)) + 1e-9)


def reverb_circular(x, rt=2.0, wet=0.25, bright=4000):
    """Reverberación por convolución circular: la cola da la vuelta y el loop queda sin costura."""
    n = len(x)
    nir = min(n, int(rt * SR))
    ir = RNG.standard_normal(nir) * np.exp(-6.9 * np.arange(nir) / nir)
    ir = lowpass(ir, bright)
    ir /= np.sqrt(np.sum(ir ** 2))
    irp = np.zeros(n); irp[:nir] = ir
    out = np.empty_like(x)
    for ch in range(x.shape[1]):
        out[:, ch] = np.fft.irfft(np.fft.rfft(x[:, ch]) * np.fft.rfft(irp), n)
    return x * (1 - wet) + out * wet * 1.4
