"""elem.py · elementos reutilizables (naturaleza, arquitectura japonesa, efectos)."""
import math
import numpy as np
from pxl import *


# ============================================================ cielo y luz
def sky(L, stops, y0=0, y1=None):
    L.grad(L.mrect(0, 0, L.w, L.h), stops, y0, y1 if y1 is not None else L.h)


def stars(L, rng, n, y1, cols, y0=0):
    for _ in range(n):
        x, y = rng.randrange(L.w), rng.randrange(y0, y1)
        c = rng.choice(cols)
        L.px(x, y, c)
        if rng.random() < 0.08:
            for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                L.px(x + dx, y + dy, c, 120)


def glow(L, cx, cy, r, c, amax=150, steps=5, ry=None):
    """halo escalonado y tramado (pixel art, sin desenfoque)"""
    ry = ry or r
    for i in range(steps):
        k = 1 - i / steps
        rr, rry = r * k, ry * k
        m = L.mell(cx, cy, rr, rry)
        a = int(amax * (i + 1) / steps * 0.45)
        L.fill(m, c, a)


def moon(L, cx, cy, r, c, shadow=None, phase=0.0):
    L.ell(cx, cy, r, r, c)
    if shadow is not None and phase:
        m = L.mell(cx, cy, r, r) & L.mell(cx + phase * r * 2, cy - 1, r, r)
        L.fill(m, shadow)
    # cráteres suaves
    L.fill(L.mell(cx - r * 0.3, cy - r * 0.2, r * 0.22, r * 0.18), dk(c, 0.12))
    L.fill(L.mell(cx + r * 0.25, cy + r * 0.3, r * 0.15, r * 0.12), dk(c, 0.10))


def cloud(L, rng, x, y, w, h, cols, flat=True):
    """cols: (sombra, medio, luz). Nube cúmulo de bolas con base plana."""
    m = np.zeros((L.h, L.w), bool)
    n = max(3, int(w / (h * 0.7)))
    for i in range(n):
        t = (i + 0.5) / n
        cx = x + w * t + rng.uniform(-2, 2)
        bump = math.sin(t * math.pi)
        r = h * (0.45 + 0.55 * bump) * rng.uniform(0.75, 1.05)
        m |= L.mell(cx, y + h - r * 0.8, r * 1.15, r)
    if flat:
        m &= L.mrect(0, 0, L.w, y + h)
    L.fill(m, cols[1])
    # sombra inferior
    yy = np.arange(L.h)[:, None] * np.ones((1, L.w))
    low = m & (yy > y + h * 0.62)
    L.dither(low, cols[1], cols[0], np.clip((yy - (y + h * 0.55)) / (h * 0.35), 0, 1))
    L.fill(edge(m, 0, -1) | edge(m, -1, 0) & (yy < y + h * 0.6), cols[2])
    return m


def cloud_band(L, rng, y, h, cols, count=6, xspan=None):
    xs = xspan or (-40, L.w + 40)
    for i in range(count):
        w = rng.randint(50, 130)
        cloud(L, rng, rng.randint(*xs), y + rng.randint(-h // 2, h // 2), w, rng.randint(int(h * 0.6), h), cols)


# ============================================================ terreno lejano
def ridge(L, rng, base, amp, scale, c, top_hi=None, octaves=3, x0=0, x1=None, seedline=None):
    x1 = L.w if x1 is None else x1
    n = vnoise1(L.w + 4, scale, rng, octaves) if seedline is None else seedline
    ys = base - n[:L.w] * amp
    m = np.zeros((L.h, L.w), bool)
    yy = np.arange(L.h)[:, None]
    m = (yy >= ys[None, :]) & (np.arange(L.w)[None, :] >= x0) & (np.arange(L.w)[None, :] < x1)
    L.fill(m, c)
    if top_hi is not None:
        L.fill(edge(m, 0, -1), top_hi)
    return m, ys


def haze(L, y0, y1, c, amax=160):
    yy = np.arange(L.h)[:, None] * np.ones((1, L.w))
    lv = np.clip((yy - y0) / max(1, y1 - y0), 0, 1)
    m = L.a[..., 3] > 0
    th = np.tile(BAYER, (L.h // 4 + 1, L.w // 4 + 1))[:L.h, :L.w]
    sel = m & (lv * (amax / 255) > th)
    L.tint(sel, c, 0.55)


def fuji(L, cx, base, hw, h, rock, snow, light=-1, snowline=0.42, rng=None):
    """Fuji con laderas cóncavas, cráter plano y nieve en surcos"""
    top_hw = hw * 0.09
    pts = []
    N = 60
    for i in range(N + 1):
        t = i / N
        x = cx - hw + (hw - top_hw) * t
        y = base - h * (t ** 1.55)  # cóncava
        pts.append((x, y))
    pts.append((cx + top_hw, base - h))
    for i in range(N + 1):
        t = 1 - i / N
        x = cx + hw - (hw - top_hw) * t
        y = base - h * (t ** 1.55)
        pts.append((x, y))
    pts.append((cx + hw, base + 2))
    pts.append((cx - hw, base + 2))
    m = L.mpoly(pts)
    L.fill(m, rock)
    xs = np.arange(L.w)[None, :] * np.ones((L.h, 1))
    yy = np.arange(L.h)[:, None] * np.ones((1, L.w))
    side = (xs - cx) * light > 0
    L.dither(m & side, rock, dk(rock, 0.18), 0.5)
    # nieve: por encima de snowline con surcos
    rng = rng or random.Random(3)
    sl = base - h * (1 - snowline)
    streak = np.zeros(L.w)
    for x in range(L.w):
        streak[x] = 0
    noise = vnoise1(L.w + 4, 3, rng, 2)[:L.w]
    depth = (np.abs(np.sin((np.arange(L.w) - cx) * 0.9)) * 0.6 + noise) * h * 0.22
    snowm = m & (yy < sl + depth[None, :])
    L.fill(snowm, snow)
    L.fill(snowm & side, dk(snow, 0.16))
    L.fill(edge(snowm, 0, 1) & ~side, dk(snow, 0.08))
    return m


# ============================================================ vegetación
def foliage(L, rng, cx, cy, rx, ry, pal, n=None, rmin=2, rmax=5, top_bias=0.6):
    """pal: 4 tonos oscuro->claro. Nube de racimos con luz arriba-izquierda."""
    n = n or int(rx * ry / 6)
    blobs = []
    for _ in range(n):
        a = rng.random() * math.tau
        d = math.sqrt(rng.random())
        x = cx + math.cos(a) * rx * d
        y = cy + math.sin(a) * ry * d
        r = rng.uniform(rmin, rmax)
        blobs.append((y, x, r))
    blobs.sort()
    allm = np.zeros((L.h, L.w), bool)
    for y, x, r in blobs:
        allm |= L.mell(x, y, r, r)
    L.fill(dilate(allm, 1) & ~allm, pal[0])
    L.fill(allm, pal[1])
    for y, x, r in blobs:
        # tono por altura relativa
        tt = (y - (cy - ry)) / (2 * ry)
        base = pal[2] if tt < top_bias else pal[1]
        L.fill(L.mell(x - 0.6, y - 0.6, r * 0.8, r * 0.8), base)
        if tt < 0.55 and r > 2.5:
            L.fill(L.mell(x - r * 0.35, y - r * 0.4, r * 0.38, r * 0.32), pal[3])
    L.fill(edge(allm, 0, 1) | edge(allm, 1, 0), pal[0])
    return allm


def trunk(L, x, gy, top, w, c, lean=0, light=-1):
    pts = [(x - w / 2, gy), (x + w / 2, gy), (x + w * 0.3 + lean, top), (x - w * 0.3 + lean, top)]
    m = L.mpoly(pts)
    shade_form(L, m, c, light=(light, 0), hi=0.2, lo=0.3)
    return m


def tree_broad(L, rng, x, gy, h, pal, bark, w=None):
    w = w or h * 0.8
    trunk(L, x, gy, gy - h * 0.55, max(3, h * 0.08), bark, lean=rng.uniform(-2, 2))
    for i in range(3):
        foliage(L, rng, x + rng.uniform(-w * 0.2, w * 0.2), gy - h * (0.62 + 0.12 * i), w * (0.42 - 0.07 * i),
                h * (0.22 - 0.03 * i), pal)


def tree_pine(L, rng, x, gy, h, pal, bark, lean=None):
    """kuromatsu: tronco sinuoso, almohadillas planas"""
    lean = rng.uniform(-0.35, 0.35) if lean is None else lean
    pts = []
    tw = max(3, h * 0.07)
    px_, py = x, gy
    seg = 6
    path = []
    for i in range(seg + 1):
        t = i / seg
        path.append((x + lean * h * t + math.sin(t * 4 + x) * h * 0.05, gy - h * 0.8 * t))
    for i in range(seg):
        (x0, y0), (x1, y1) = path[i], path[i + 1]
        ww = tw * (1 - i / seg * 0.6)
        m = L.mpoly([(x0 - ww / 2, y0), (x0 + ww / 2, y0), (x1 + ww * 0.4, y1), (x1 - ww * 0.4, y1)])
        shade_form(L, m, bark, light=(-1, 0), hi=0.18, lo=0.3)
    # almohadillas
    for i in range(4):
        t = 0.45 + 0.18 * i
        bx, by = path[min(seg, int(t * seg))]
        side = -1 if i % 2 else 1
        cx = bx + side * h * rng.uniform(0.12, 0.3)
        cy = by - h * 0.06
        L.line([(bx, by), (cx, cy + 2)], bark, 2)
        pad_w = h * (0.36 - 0.05 * i)
        foliage(L, rng, cx, cy, pad_w, h * 0.07, pal, rmin=1.5, rmax=3.5, top_bias=0.45)
    foliage(L, rng, path[-1][0], path[-1][1] - 2, h * 0.18, h * 0.07, pal, rmin=1.5, rmax=3.5)


def tree_cedar(L, rng, x, gy, h, pal, bark):
    """sugi: cono alto y oscuro"""
    trunk(L, x, gy, gy - h * 0.3, max(2, h * 0.05), bark)
    tiers = int(h / 9)
    for i in range(tiers):
        t = i / tiers
        cy = gy - h * 0.25 - (h * 0.75) * t
        rw = (h * 0.2) * (1 - t * 0.85) + 2
        foliage(L, rng, x, cy, rw, 5, pal, rmin=1.5, rmax=3, top_bias=0.5)


def tree_sakura(L, rng, x, gy, h, pink, bark, w=None):
    w = w or h * 1.1
    tw = max(3, h * 0.09)
    trunk(L, x, gy, gy - h * 0.45, tw, bark)
    for s in (-1, 1):
        L.line([(x, gy - h * 0.42), (x + s * w * 0.3, gy - h * 0.72)], bark, max(1, int(tw * 0.5)))
    for i in range(5):
        foliage(L, rng, x + rng.uniform(-w * 0.32, w * 0.32), gy - h * rng.uniform(0.6, 0.85),
                w * rng.uniform(0.18, 0.28), h * rng.uniform(0.12, 0.18), pink, rmin=2, rmax=4.5)


def bamboo(L, x, gy, top, w, pal, rng, lean=0.0):
    """pal: (oscuro, medio, claro, nudo). Tallo con nudos y brillo vertical."""
    h = gy - top
    for y in range(int(top), int(gy)):
        t = (gy - y) / max(1, h)
        cx = x + lean * t * h
        x0 = int(round(cx - w / 2))
        for k in range(int(w)):
            if k == 0 or k == int(w) - 1:
                c = pal[0]
            elif k == 1 and w > 3:
                c = pal[2]
            else:
                c = pal[1]
            L.px(x0 + k, y, c)
    yn = gy - rng.randint(4, 12)
    while yn > top + 4:
        t = (gy - yn) / max(1, h)
        cx = x + lean * t * h
        L.rect(round(cx - w / 2) - 0, yn, round(cx + w / 2), yn + 1, pal[3])
        L.px(round(cx - w / 2) + 1, yn - 1, pal[2])
        yn -= rng.randint(12, 18)


def grass_tufts(L, rng, x0, x1, y, pal, n=40, hmax=4):
    for _ in range(n):
        x = rng.randint(int(x0), int(x1))
        hh = rng.randint(1, hmax)
        L.line([(x, y), (x + rng.choice((-1, 0, 1)), y - hh)], rng.choice(pal))


def hedge(L, rng, x0, x1, y, h, pal):
    w = x1 - x0
    for i in range(int(w / 10) + 1):
        foliage(L, rng, x0 + i * 10 + 5, y - h / 2, 8, h / 2, pal, rmin=2, rmax=3.5)


# ============================================================ arquitectura
def roof(L, x0, x1, y_eave, h, pal, up=4, ridge_w=0.5, thick=3, kind="irimoya", ridge_cap=True, light=-1):
    """techo japonés en alzado frontal. pal: (oscuro, medio, claro, borde/alero)
    devuelve máscara. Aleros curvos levantados en las puntas."""
    span = x1 - x0
    xc = (x0 + x1) / 2
    xs = np.arange(L.w)
    inside = (xs >= x0) & (xs <= x1)
    u = np.clip(np.abs((xs - xc) / (span / 2)), 0, 1)
    eave = y_eave - up * u ** 3.2
    rw = ridge_w / 2
    tt = np.clip((u - rw) / (1 - rw), 0, 1)
    if kind == "hip":
        top = y_eave - h + h * tt ** 1.0
    else:
        top = y_eave - h + h * (tt ** 1.8)
    top = np.minimum(top, eave - 1)
    yy = np.arange(L.h)[:, None]
    m = (yy >= top[None, :]) & (yy <= eave[None, :] + thick) & inside[None, :]
    L.fill(m, pal[1])
    # tejas: franjas verticales
    stripe = (xs - int(x0)) % 3 == 0
    L.fill(m & stripe[None, :] & (yy < eave[None, :]), pal[0])
    # luz en un lado
    side = ((xs - xc) * light > 0)[None, :]
    L.dither(m & side & (yy < eave[None, :]), pal[1], pal[2], 0.35)
    # alero (borde inferior)
    em = m & (yy >= eave[None, :] - 1)
    L.fill(em, pal[3])
    L.fill(m & (yy > eave[None, :] + 1), pal[0])
    if ridge_cap:
        rx0, rx1 = xc - span * rw - 1, xc + span * rw + 1
        L.rect(rx0, y_eave - h - 2, rx1, y_eave - h + 1, pal[0])
        L.rect(rx0, y_eave - h - 2, rx1, y_eave - h - 1, pal[2])
        # onigawara
        for ex in (rx0 - 1, rx1 - 2):
            L.rect(ex, y_eave - h - 4, ex + 3, y_eave - h + 1, pal[0])
    return m


def torii(L, cx, gy, w, h, red, dark, style="myojin", light=-1, black_top=True, base_black=True, scale=1.0):
    """torii myōjin: kasagi curvo con shimaki, nuki pasante, gakuzuka, pilares inclinados"""
    hw = w / 2
    pil = max(2, round(w * 0.075))
    tilt = max(1, round(w * 0.03))
    redm = ramp(red, 4, 0.5)
    # pilares
    for s in (-1, 1):
        bx = cx + s * hw * 0.72
        tx = bx - s * tilt
        m = L.mpoly([(bx - pil / 2, gy), (bx + pil / 2, gy), (tx + pil / 2, gy - h * 0.86), (tx - pil / 2, gy - h * 0.86)])
        shade_form(L, m, red, light=(light, 0), hi=0.18, lo=0.32)
        if base_black:
            bm = m & L.mrect(0, gy - h * 0.1, L.w, gy + 1)
            shade_form(L, bm, dark, light=(light, 0), hi=0.15, lo=0.2)
            L.rect(bx - pil / 2 - 1, gy - h * 0.1, bx + pil / 2 + 1, gy - h * 0.1 + 1, lt(dark, 0.2))
    # nuki
    ny = gy - h * 0.66
    nth = max(2, round(h * 0.045))
    nm = L.mrect(cx - hw * 0.86, ny, cx + hw * 0.86, ny + nth)
    shade_form(L, nm, red, light=(0, -1), hi=0.18, lo=0.3)
    # gakuzuka
    L.rect(cx - max(1, pil // 2), gy - h * 0.86, cx + max(1, pil // 2) + 1, ny, dk(red, 0.15))
    # shimaki + kasagi curvos
    xs = np.arange(L.w)
    u = np.clip(np.abs((xs - cx) / (hw * 1.08)), 0, 1)
    inside = np.abs(xs - cx) <= hw * 1.08
    yk = gy - h * 0.88 - (u ** 2.6) * h * 0.09
    kth = max(2, round(h * 0.06))
    yy = np.arange(L.h)[:, None]
    sm = (yy >= (yk + 0)[None, :]) & (yy < (yk + kth)[None, :]) & (np.abs(xs - cx) <= hw * 1.0)[None, :]
    shade_form(L, sm, red, light=(0, -1), hi=0.15, lo=0.28)
    km = (yy >= (yk - kth)[None, :]) & (yy < yk[None, :]) & inside[None, :]
    if black_top:
        shade_form(L, km, dark, light=(0, -1), hi=0.25, lo=0.2)
    else:
        shade_form(L, km, red, light=(0, -1), hi=0.25, lo=0.3)
    return nm | sm | km


def chochin(L, cx, top, w, h, c, dark, text=None, tc=None, font_size=None, lit=False):
    """farol de papel: cuerpo con costillas horizontales y tapas negras"""
    m = L.mell(cx, top + h / 2, w / 2, h / 2) & L.mrect(cx - w / 2, top + 2, cx + w / 2 + 1, top + h - 1)
    m |= L.mrect(cx - w * 0.42, top + 2, cx + w * 0.42 + 1, top + h - 2)
    base = lt(c, 0.25) if lit else c
    shade_form(L, m, base, light=(-1, 0), hi=0.2, lo=0.25)
    for y in range(int(top + 4), int(top + h - 2), 3):
        L.fill(m & L.mrect(0, y, L.w, y + 1), dk(base, 0.12))
    L.rect(cx - w * 0.34, top, cx + w * 0.34 + 1, top + 3, dark)
    L.rect(cx - w * 0.34, top + h - 2, cx + w * 0.34 + 1, top + h + 1, dark)
    if text:
        fs = font_size or 16
        L.text(cx, top + h / 2, text, tc or dark, size=fs, anchor="mm")
    return m


def toro(L, cx, gy, h, stone, light=-1, lit=False, glowc=None):
    """tōrō de piedra (kasuga): base, poste, hibukuro, kasa, hōju"""
    pal = ramp(stone, 4, 0.45)
    s = h / 30
    parts = [
        (gy - 3 * s, gy, 7 * s),      # kiso
        (gy - 13 * s, gy - 3 * s, 3 * s),  # sao
        (gy - 15 * s, gy - 13 * s, 6 * s),  # chūdai
        (gy - 21 * s, gy - 15 * s, 4.5 * s),  # hibukuro
    ]
    for y0, y1, hw in parts:
        m = L.mrect(cx - hw, y0, cx + hw + 1, y1)
        shade_form(L, m, stone, light=(light, -1), hi=0.2, lo=0.3)
    # ventana
    wc = glowc if lit else dk(stone, 0.5)
    L.rect(cx - 2 * s, gy - 20 * s, cx + 2 * s + 1, gy - 16 * s, wc)
    # kasa
    m = L.mpoly([(cx - 8 * s, gy - 21 * s), (cx + 8 * s, gy - 21 * s), (cx + 3 * s, gy - 26 * s), (cx - 3 * s, gy - 26 * s)])
    shade_form(L, m, stone, light=(light, -1), hi=0.22, lo=0.3)
    L.ell(cx, gy - 27.5 * s, 1.8 * s, 2 * s, pal[2])
    if lit and glowc:
        glow(L, cx, gy - 18 * s, 10 * s, glowc, 120)


def pole_and_wires(L, xs, top, gy, c, wire, sag=6):
    for x in xs:
        L.rect(x - 1, top, x + 2, gy, c)
        L.rect(x - 1, top, x + 1, gy, lt(c, 0.15))
        L.rect(x - 6, top + 6, x + 7, top + 7, dk(c, 0.2))
        L.rect(x - 4, top + 14, x + 5, top + 15, dk(c, 0.2))
        L.rect(x + 2, top + 18, x + 6, top + 24, dk(c, 0.25))  # transformador
    for a, b in zip(xs, xs[1:]):
        for k, yo in enumerate((6, 6, 14)):
            off = (-5, 5, 0)[k]
            pts = []
            for i in range(21):
                t = i / 20
                pts.append((a + off + (b - a) * t, top + yo + sag * math.sin(t * math.pi)))
            L.line(pts, wire)


def vending(L, x, gy, c, lit=(240, 240, 220), h=34, w=18):
    m = L.mrect(x, gy - h, x + w, gy)
    shade_form(L, m, c, light=(-1, -1), hi=0.2, lo=0.3)
    L.rect(x + 2, gy - h + 3, x + w - 2, gy - h + 18, lit)
    for r in range(3):
        for k in range(4):
            col = [(200, 70, 60), (70, 120, 190), (230, 190, 80), (90, 160, 110)][(r + k) % 4]
            L.rect(x + 3 + k * 3.4, gy - h + 5 + r * 4, x + 5 + k * 3.4, gy - h + 8 + r * 4, col)
    L.rect(x + 3, gy - 10, x + w - 3, gy - 5, dk(c, 0.45))
    glow(L, x + w / 2, gy - h + 10, 14, lit, 60)


def window_grid(L, x0, y0, x1, y1, cw, ch, gap, lit_c, dark_c, rng, p_lit=0.5, frame=None):
    y = y0
    while y + ch <= y1:
        x = x0
        while x + cw <= x1:
            c = lit_c if rng.random() < p_lit else dark_c
            L.rect(x, y, x + cw, y + ch, c)
            if frame is not None:
                L.rect(x, y + ch - 1, x + cw, y + ch, frame)
            x += cw + gap
        y += ch + gap


def lattice(L, x0, y0, x1, y1, c, step=2, vertical=True):
    if vertical:
        for x in range(int(x0), int(x1), step):
            L.rect(x, y0, x + 1, y1, c)
    else:
        for y in range(int(y0), int(y1), step):
            L.rect(x0, y, x1, y + 1, c)


def noren(L, x0, x1, y0, h, c, panels=3, text=None, tc=None):
    w = (x1 - x0) / panels
    for i in range(panels):
        m = L.mrect(x0 + i * w + 0.5, y0, x0 + (i + 1) * w - 0.5, y0 + h)
        shade_form(L, m, c, light=(-1, -1), hi=0.15, lo=0.25)
    L.rect(x0 - 1, y0 - 1, x1 + 1, y0, dk(c, 0.5))
    if text:
        L.text((x0 + x1) / 2, y0 + h * 0.45, text, tc, size=12, font=FONT_GOTHIC, anchor="mm", thresh=120)


# ============================================================ agua
def water(L, y0, y1, pal, rng, src=None, refl_strength=0.45, wave=1):
    """pal: (profundo, medio, brillo). src: Layer compuesto para reflejar (opcional)"""
    m = L.mrect(0, y0, L.w, y1)
    L.grad(m, [pal[1], pal[0]], y0, y1)
    if src is not None:
        H = y1 - y0
        for y in range(int(y0), int(y1)):
            sy = int(y0 - (y - y0) * 1.0 - 1)
            if sy < 0:
                break
            off = int(round(math.sin(y * 0.9) * wave))
            row = src.a[sy].astype(float)
            row = np.roll(row, off, axis=0)
            a = row[:, 3:4] / 255 * refl_strength * (1 - (y - y0) / H * 0.7)
            cur = L.a[y].astype(float)
            cur[:, :3] = cur[:, :3] * (1 - a) + row[:, :3] * a
            L.a[y, :, :3] = cur[:, :3].astype(np.uint8)
    for _ in range(int(L.w * (y1 - y0) / 40)):
        x, y = rng.randrange(L.w), rng.randrange(int(y0), int(y1))
        ln = rng.randint(2, 7)
        L.rect(x, y, x + ln, y + 1, pal[2], 160)


# ============================================================ partículas y tinta
def petals(L, rng, n, cols, region=None):
    x0, y0, x1, y1 = region or (0, 0, L.w, L.h)
    for _ in range(n):
        x, y = rng.randint(x0, x1), rng.randint(y0, y1)
        c = rng.choice(cols)
        L.px(x, y, c)
        if rng.random() < 0.6:
            L.px(x + 1, y, c)
        if rng.random() < 0.3:
            L.px(x, y + 1, dk(c, 0.15))


def fireflies(L, rng, n, c, region):
    x0, y0, x1, y1 = region
    for _ in range(n):
        x, y = rng.randint(x0, x1), rng.randint(y0, y1)
        glow(L, x, y, 3, c, 90, 3)
        L.px(x, y, lt(c, 0.5))


def rain(L, rng, n, c, alpha=110, ln=6, slant=1):
    for _ in range(n):
        x, y = rng.randrange(-10, L.w), rng.randrange(L.h)
        L.line([(x, y), (x + slant, y + ln)], c, 1, alpha)


def snow(L, rng, n, c):
    for _ in range(n):
        x, y = rng.randrange(L.w), rng.randrange(L.h)
        L.px(x, y, c)
        if rng.random() < 0.25:
            L.rect(x, y, x + 2, y + 2, c)


def ink_blot(L, rng, cx, cy, r, c, hi=None):
    m = L.mell(cx, cy, r, r * 0.8)
    for _ in range(6):
        a = rng.random() * math.tau
        d = r * rng.uniform(0.6, 1.1)
        m |= L.mell(cx + math.cos(a) * d, cy + math.sin(a) * d * 0.7, r * rng.uniform(0.2, 0.45), r * rng.uniform(0.2, 0.4))
    L.fill(m, c)
    if hi:
        L.fill(L.mell(cx - r * 0.35, cy - r * 0.3, r * 0.25, r * 0.15), hi)
    return m


def ink_stroke(L, pts, w0, w1, c, edge_c=None):
    """trazo de pincel: grosor de w0 a w1 a lo largo de pts"""
    n = len(pts)
    m = np.zeros((L.h, L.w), bool)
    for i in range(n - 1):
        t = i / max(1, n - 2)
        w = w0 + (w1 - w0) * t
        (x0, y0), (x1, y1) = pts[i], pts[i + 1]
        m |= L.mline([(x0, y0), (x1, y1)], max(1, int(round(w))))
        m |= L.mell(x0, y0, w / 2, w / 2)
    L.fill(m, c)
    if edge_c:
        L.fill(edge(m, 0, -1), edge_c)
    return m


def ink_motes(L, rng, n, cols, region):
    x0, y0, x1, y1 = region
    for _ in range(n):
        x, y = rng.randint(x0, x1), rng.randint(y0, y1)
        c = rng.choice(cols)
        s = rng.choice((1, 1, 2))
        L.rect(x, y, x + s, y + s, c)
        if s == 2 and rng.random() < 0.5:
            glow(L, x + 1, y + 1, 4, c, 70, 2)


def kana_glow(L, cx, cy, ch, c, size=16, halo=True):
    if halo:
        glow(L, cx, cy, size * 0.9, c, 80, 4)
    L.text(cx, cy, ch, c, size=size, anchor="mm")


# ============================================================ suelo
def ground_band(L, y0, y1, top, mid, dark, rng=None, noise_seed=1, speck=None):
    m = L.mrect(0, y0, L.w, y1)
    L.grad(m, [top, mid, dark], y0, y1)
    if speck:
        n = vnoise2(L.w, L.h, 3, noise_seed, 2)
        L.fill(m & (n > 0.72), speck)
    L.fill(L.mrect(0, y0, L.w, y0 + 1), lt(top, 0.25))
    return m


def flagstones(L, rng, y0, y1, c, gap_c, sizes=(10, 18)):
    y = y0
    row = 0
    while y < y1:
        h = rng.randint(4, 6) + row
        x = -rng.randint(0, 10)
        while x < L.w:
            w = rng.randint(*sizes) + row * 2
            m = L.mrect(x + 1, y + 1, x + w, y + h)
            cc = mix(c, rng.choice([lt(c, 0.12), dk(c, 0.1), c]), 0.7)
            shade_form(L, m, cc, light=(-1, -1), hi=0.15, lo=0.2)
            x += w
        L.rect(0, y, L.w, y + 1, gap_c)
        y += h
        row += 1


def gravel(L, y0, y1, c, rng, seed=4):
    m = L.mrect(0, y0, L.w, y1)
    L.fill(m, c)
    n = vnoise2(L.w, L.h, 1.2, seed, 1)
    L.fill(m & (n > 0.7), lt(c, 0.18))
    L.fill(m & (n < 0.25), dk(c, 0.18))


def shadow_ellipse(L, cx, gy, rx, c=(0, 0, 0), a=80):
    L.ell(cx, gy, rx, max(1, rx * 0.22), c, a)
