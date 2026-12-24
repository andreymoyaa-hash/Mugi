"""Piezas comunes de Kioto, Nara y Fuji: pagodas, machiya, kitsune, salas de madera, pilares."""
import sys, math, random
sys.path.insert(0, "/home/user/ad/tools")
from pxl import *
from elem import *

VERM = C("#D9502E")      # bermellón de santuario
VERM_D = C("#2A2224")    # negro de kasagi y nemaki
WOOD = C("#7A5236")
WOOD_D = C("#4A3222")
PLASTER = C("#EDE6D6")
TILE = C("#4A505C")
MOSS = C("#5E7A4A")


def pagoda(L, cx, base, w, h, stories, wall, roofc, light=-1, sorin=True, rng=None, trim=None):
    """pagoda de n pisos: aleros amplios, cuerpos pequeños, sōrin (aguja con anillos)"""
    rp = ramp(roofc, 4, 0.45)
    y = base
    seg = h / (stories + 0.9)
    for i in range(stories):
        tw = w * (1 - i * 0.08)
        bw = tw * 0.42
        bh = seg * 0.45
        m = L.mrect(cx - bw / 2, y - bh, cx + bw / 2, y)
        shade_form(L, m, wall, light=(light, 0), hi=0.12, lo=0.25)
        L.rect(cx - bw * 0.15, y - bh * 0.8, cx + bw * 0.15, y, dk(wall, 0.35))
        if trim:
            L.rect(cx - bw / 2, y - bh, cx + bw / 2, y - bh + 1, trim)
        ry = y - bh
        roof(L, cx - tw / 2, cx + tw / 2, ry, seg * 0.5, (rp[0], rp[1], rp[2], lt(roofc, 0.3)), up=max(2, seg * 0.25),
             ridge_w=0.2, thick=2, ridge_cap=False, kind="hip", light=light)
        y = ry - seg * 0.5 + 2
    if sorin:
        L.rect(cx - 1, y - seg * 1.1, cx + 1, y, C("#5A4E3A"))
        for k in range(9):
            L.rect(cx - 2, y - 4 - k * seg * 0.1, cx + 3, y - 3 - k * seg * 0.1, C("#8A7A50"))
        L.ell(cx, y - seg * 1.15, 2, 2, C("#C8A44A"))
    return y


def kitsune(L, cx, gy, s, stone, bib=C("#C8402E"), light=-1, flip=False):
    """zorro de piedra sentado sobre pedestal, con babero rojo"""
    f = -1 if flip else 1
    ped = L.mrect(cx - 7 * s, gy - 8 * s, cx + 7 * s, gy)
    shade_form(L, ped, dk(stone, 0.1), light=(light, -1), hi=0.15, lo=0.25)
    body = L.mell(cx, gy - 15 * s, 4.5 * s, 7 * s)
    head = L.mell(cx + f * 1.5 * s, gy - 24 * s, 3.2 * s, 3 * s)
    snout = L.mpoly([(cx + f * 3 * s, gy - 25 * s), (cx + f * 7 * s, gy - 23 * s), (cx + f * 3 * s, gy - 22 * s)])
    ears = L.mpoly([(cx - 1 * s + f, gy - 26 * s), (cx - 0.5 * s + f, gy - 30 * s), (cx + 1 * s + f, gy - 26.5 * s)])
    ears |= L.mpoly([(cx + 2 * s * f, gy - 26.5 * s), (cx + 3 * s * f, gy - 30 * s), (cx + 4 * s * f, gy - 26 * s)])
    tail = L.mell(cx - f * 4 * s, gy - 18 * s, 2 * s, 6 * s)
    m = body | head | snout | ears | tail
    shade_form(L, m, stone, light=(light, -1), hi=0.22, lo=0.3)
    L.fill(L.mpoly([(cx - 4 * s, gy - 20 * s), (cx + 4 * s, gy - 20 * s), (cx, gy - 15 * s)]), bib)
    return m


def machiya(L, rng, x0, x1, base, wood=WOOD, plaster=PLASTER, roofc=TILE, two=True, red_wall=False, lit=False,
            lantern_text=None, inuyarai=True):
    """casa machiya de Kioto: celosía de madera (kōshi), alero de teja intermedio, inuyarai al pie"""
    w = x1 - x0
    h1 = 30
    h2 = 24 if two else 0
    top = base - h1 - h2 - 4
    # cuerpo superior
    if two:
        wall2 = C("#B8463A") if red_wall else plaster
        m = L.mrect(x0 + 2, base - h1 - h2 - 2, x1 - 2, base - h1 - 4)
        shade_form(L, m, wall2, light=(-1, 0), hi=0.06, lo=0.18)
        # mushiko-mado (ventanas de rejilla de yeso)
        for wx in range(int(x0 + 8), int(x1 - 14), 22):
            L.rect(wx, base - h1 - h2 + 6, wx + 12, base - h1 - 10, dk(wood, 0.2))
            for k in range(wx + 1, wx + 12, 2):
                L.rect(k, base - h1 - h2 + 6, k + 1, base - h1 - 10, lt(wall2, 0.1) if not lit else C("#F2C46D"))
        roof(L, x0 - 2, x1 + 2, base - h1 - h2 - 2, 9, ramp(roofc, 4, 0.4), up=1, ridge_w=0.9, thick=1, ridge_cap=False)
    # alero intermedio (hisashi)
    L.rect(x0 - 3, base - h1 - 4, x1 + 3, base - h1, roofc)
    L.rect(x0 - 3, base - h1 - 4, x1 + 3, base - h1 - 3, lt(roofc, 0.25))
    for x in range(int(x0) - 3, int(x1) + 3, 3):
        L.px(x, base - h1 - 2, dk(roofc, 0.3))
    # planta baja: celosía
    m = L.mrect(x0, base - h1, x1, base)
    L.fill(m, dk(wood, 0.25))
    inner = C("#F2D9A0") if lit else dk(wood, 0.5)
    L.rect(x0 + 2, base - h1 + 2, x1 - 2, base - 2, inner)
    lattice(L, x0 + 2, base - h1 + 2, x1 - 2, base - 2, wood, 2)
    # puerta con noren
    dx = x0 + w * 0.6
    L.rect(dx, base - h1 + 2, dx + 16, base, C("#2A2018"))
    noren(L, dx, dx + 16, base - h1 + 2, 10, rng.choice([C("#2E3A5A"), C("#6A2A2A"), C("#3A4A3A")]), 2)
    if lantern_text:
        chochin(L, x0 + 8, base - h1 + 2, 8, 12, C("#F4EEDC"), C("#2A2018"), lit=lit)
    if inuyarai:
        # inuyarai: cerca curva de bambú
        for x in range(int(x0 + 1), int(dx - 2), 2):
            L.line([(x, base), (x + 2, base - 4), (x + 3, base - 9)], C("#A8884E"))
        L.rect(x0, base - 10, dx - 2, base - 9, C("#7A5E36"))


def stage_frame(L, x0, x1, top, bottom, wood, step=12, beams=4):
    """estructura kakezukuri: rejilla de pilares y travesaños de madera"""
    for x in range(int(x0), int(x1) + 1, step):
        m = L.mrect(x, top, x + 4, bottom)
        shade_form(L, m, wood, light=(-1, 0), hi=0.18, lo=0.3)
    for k in range(beams):
        y = top + (bottom - top) * (k + 0.5) / beams
        m = L.mrect(x0 - 2, y, x1 + 6, y + 3)
        shade_form(L, m, dk(wood, 0.05), light=(0, -1), hi=0.2, lo=0.3)


def temple_hall(L, cx, base, w, h, wall, pillar, roofc, light=-1, gold=None, roof_scale=1.0):
    """sala de templo: pilares, muros, gran techo irimoya"""
    rp = ramp(roofc, 4, 0.45)
    bh = h * 0.42
    m = L.mrect(cx - w * 0.42, base - bh, cx + w * 0.42, base)
    shade_form(L, m, wall, light=(light, 0), hi=0.08, lo=0.2)
    for x in range(int(cx - w * 0.42), int(cx + w * 0.42) + 1, max(6, int(w / 9))):
        L.rect(x, base - bh, x + 3, base, pillar)
    L.rect(cx - w * 0.42, base - bh, cx + w * 0.42, base - bh + 3, dk(pillar, 0.1))
    rh = h * 0.58 * roof_scale
    roof(L, cx - w / 2, cx + w / 2, base - bh, rh, (rp[0], rp[1], rp[2], lt(roofc, 0.3)), up=h * 0.1,
         ridge_w=0.45 if roof_scale >= 1 else 0.62, thick=3, light=light)
    if gold:
        L.rect(cx - w * 0.2, base - bh - rh - 3, cx - w * 0.2 + 2, base - bh - rh + 1, gold)
        L.rect(cx + w * 0.2 - 2, base - bh - rh - 3, cx + w * 0.2, base - bh - rh + 1, gold)


def maple(L, rng, x, gy, h, red=C("#C8402E"), bark=C("#4A3428"), w=None):
    pal = ramp(red, 4, 0.45)
    w = w or h * 0.9
    trunk(L, x, gy, gy - h * 0.5, max(2, h * 0.06), bark, lean=rng.uniform(-3, 3))
    for i in range(4):
        foliage(L, rng, x + rng.uniform(-w * 0.3, w * 0.3), gy - h * rng.uniform(0.55, 0.85), w * rng.uniform(0.2, 0.3),
                h * rng.uniform(0.12, 0.18), pal, rmin=1.5, rmax=3.5)


def stone_steps(L, x0, x1, y0, n, rise, run, c, light=-1):
    for i in range(n):
        x = x0 + i * run
        y = y0 - (i + 1) * rise
        m = L.mrect(x, y, x1, y + rise + 1)
        shade_form(L, m, c, light=(light, -1), hi=0.2, lo=0.2)


def mountains_kyoto(L, rng, base, cols, amp=40):
    """montes Higashiyama: colinas redondeadas y boscosas"""
    for i, c in enumerate(cols):
        m, ys = ridge(L, rng, base - i * 4, amp * (1 - i * 0.25), 80 - i * 15, c, lt(c, 0.12), octaves=2)
