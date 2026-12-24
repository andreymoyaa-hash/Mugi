"""Región 3 · Nara. Capítulos 11 a 15."""
import sys, math, random
sys.path.insert(0, "/home/user/ad/tools")
from pxl import *
from elem import *
from kyo_common import *
from reg_kyoto import inari_zones, maple
from reg_kyoto2 import machiya_row, stone_pave
from loc_asagao import city

GY = GROUND_Y
DEER = C("#A8784A")


def deer(L, x, gy, s=1.0, f=1, stag=False, c=DEER, spots=True, bow=False, grazing=False):
    """ciervo sika de perfil: cuerpo marrón, vientre claro, cola blanca, astas en el macho"""
    belly = lt(c, 0.35)
    legs = [(x - 9 * s, x - 7 * s), (x - 5 * s, x - 3 * s), (x + 5 * s, x + 7 * s), (x + 9 * s, x + 11 * s)]
    for a, b in legs:
        L.rect(a, gy - 10 * s, b, gy, dk(c, 0.2))
        L.rect(a, gy - 1, b, gy, dk(c, 0.5))
    body = L.mell(x + f * 1 * s, gy - 14 * s, 12 * s, 6 * s)
    shade_form(L, body, c, light=(-1, -1), hi=0.18, lo=0.25)
    L.fill(body & L.mrect(0, gy - 11 * s, L.w, L.h), belly)
    hy = gy - (16 if grazing else (24 if not bow else 18)) * s
    hx = x + f * (12 if not grazing else 15) * s
    neck = L.mpoly([(x + f * 7 * s, gy - 17 * s), (x + f * 11 * s, gy - 18 * s), (hx + f * 1 * s, hy + 2 * s), (hx - f * 3 * s, hy + 3 * s)])
    L.fill(neck, c)
    head = L.mell(hx + f * 2 * s, hy, 3.5 * s, 2.6 * s)
    L.fill(head, c)
    L.fill(L.mell(hx + f * 5 * s, hy + 1 * s, 1.6 * s, 1.4 * s), dk(c, 0.15))
    L.px(hx + f * 2 * s, hy - 1 * s, C("#1A1410"))
    L.px(hx + f * 6.5 * s, hy + 1 * s, C("#1A1410"))
    L.poly([(hx - f * 1 * s, hy - 2 * s), (hx - f * 4 * s, hy - 5 * s), (hx - f * 1 * s, hy - 1 * s)], c)  # oreja
    L.fill(L.mell(x - f * 11 * s, gy - 17 * s, 2 * s, 2 * s), C("#F4F1E9"))  # cola blanca
    if spots:
        rr = random.Random(int(x))
        for _ in range(int(8 * s)):
            px_ = x + rr.uniform(-9, 8) * s
            py = gy - 15 * s + rr.uniform(-3, 1) * s
            L.px(px_, py, lt(c, 0.5))
    if stag:
        for k in (-1, 1):
            ax = hx + f * k * 0.5 * s
            L.line([(ax, hy - 2 * s), (ax - f * 2 * s, hy - 10 * s), (ax - f * 4 * s, hy - 14 * s)], C("#D8C8A8"))
            L.line([(ax - f * 2 * s, hy - 8 * s), (ax + f * 1 * s, hy - 11 * s)], C("#D8C8A8"))
    return body


def grassland(L, y0, y1, c, rng, flowers=None):
    m = L.mrect(0, y0, L.w, y1)
    L.grad(m, [lt(c, 0.12), c, dk(c, 0.15)], y0, y1)
    n = vnoise2(L.w, L.h, 2, 5, 2)
    L.fill(m & (n > 0.66), lt(c, 0.22))
    L.fill(m & (n < 0.3), dk(c, 0.12))
    grass_tufts(L, rng, 0, L.w, y0 + 1, [lt(c, 0.3), dk(c, 0.1)], L.w // 3, 3)
    if flowers:
        for _ in range(L.w // 12):
            L.px(rng.randrange(L.w), rng.randint(y0 + 2, y1 - 1), rng.choice(flowers))


def kofukuji_pagoda(L, cx, base, h, light=-1):
    """pagoda de cinco pisos de Kōfuku-ji: madera oscura, techos de teja gris"""
    pagoda(L, cx, base, h * 0.42, h, 5, C("#5A4232"), C("#4A4E58"), light=light, trim=C("#E8DCC4"))


def senbei_stall(L, x, gy):
    L.rect(x, gy - 22, x + 34, gy, C("#8A6A4A"))
    L.rect(x + 2, gy - 18, x + 32, gy - 8, C("#E8D8B4"))
    for k in range(5):
        L.ell(x + 6 + k * 6, gy - 13, 2.5, 2.5, C("#C89A5A"))
    L.rect(x - 2, gy - 28, x + 36, gy - 22, C("#C2463A"))
    L.text(x + 17, gy - 25, "鹿せんべい", C("#FFF6DC"), size=9, font=FONT_GOTHIC, anchor="mm", thresh=100)


# ============================================================ 11 · Parque de Nara
def park_a(seed=4101):
    s = Scene(640, 270, seed)
    r = s.rng
    sky(s["cielo"], [C("#7EAAD0"), C("#A4C4DC"), C("#D4E0E2")], 0, 200)
    cloud_band(s["cielo"], r, 40, 14, (C("#B8C6D0"), C("#E6ECF0"), C("#FFFFFF")), 6)
    Pl = s["paisaje"]
    mountains_kyoto(Pl, r, 160, [C("#6A8A6A"), C("#5E7E5E")], 30)  # monte Kasuga y Wakakusa
    haze(Pl, 90, 160, C("#D0E0DC"), 120)
    Af = s["arquitectura_lejana"]
    kofukuji_pagoda(Af, 520, 186, 140)
    V = s["vegetacion"]
    for x in (60, 180, 330, 620):
        tree_broad(V, r, x, 196, r.randint(60, 80), ramp(C("#4E7A46"), 4, 0.45), C("#5A4636"), w=70)
    O = s["interactivos"]
    deer(O, 250, 206, 1.4, 1, stag=True)
    deer(O, 420, 206, 1.2, -1, grazing=True)
    deer(O, 470, 204, 1.0, 1)
    senbei_stall(O, 560, 206)
    G = s["superficie"]
    grassland(G, 196, 230, C("#7AA05A"), r, [C("#F4F1E9"), C("#E8D86A")])
    m = G.mrect(0, 206, 640, 220)
    G.fill(m, C("#C8B898"))
    G.fill(edge(m, 0, -1), C("#A89878"))
    F = s["primer_plano"]
    F.rect(0, 230, 640, 270, C("#5E8A46"))
    grass_tufts(F, r, 0, 640, 232, [C("#7AA05A"), C("#4E7A3E")], 200, 5)
    s.meta["mugi_x"] = 110
    inari_zones(s, (206, 222))
    s.zone("interactivo:ciervos", 220, 170, 490, 206, "ciervos que se inclinan: vocabulario 鹿")
    s.zone("interactivo:puesto", 556, 176, 596, 206, "鹿せんべい")
    return s


def park_b(seed=4102):
    """niebla de la mañana: siluetas de ciervos bajo grandes árboles, rayos de luz"""
    s = Scene(640, 270, seed)
    r = s.rng
    sky(s["cielo"], [C("#B8C4C4"), C("#CED6D2"), C("#E2E6DE")], 0, 200)
    Pl = s["paisaje"]
    for x in range(0, 640, 60):
        tree_broad(Pl, r, x + 20, 200, 120, ramp(C("#8A9A8A"), 4, 0.25), C("#8A8A80"), w=90)
    haze(Pl, 0, 200, C("#E2E6DE"), 200)
    V = s["vegetacion"]
    for x in (100, 420):
        tree_broad(V, r, x, 206, 150, ramp(C("#3E5A40"), 4, 0.4), C("#3A3028"), w=120)
    O = s["interactivos"]
    for x, f, st in ((230, 1, True), (300, -1, False), (520, 1, False)):
        deer(O, x, 206, 1.3, f, stag=st, c=C("#6A5A4A"), spots=False)
    G = s["superficie"]
    grassland(G, 200, 232, C("#6A8A5A"), r)
    F = s["primer_plano"]
    F.rect(0, 232, 640, 270, C("#2E3A2E"))
    Li = s["iluminacion"]
    for x in (150, 260, 480):
        Li.poly([(x, 0), (x + 20, 0), (x + 90, 206), (x + 50, 206)], C("#FFF8E0"), 40)
    At = s["atmosfera"]
    At.fill(At.mrect(0, 150, 640, 220), C("#F0F2EC"), 60)
    s.meta["mugi_x"] = 120
    inari_zones(s, (206, 232))
    return s


def park_c(seed=4103):
    s = Scene(640, 270, seed)
    r = s.rng
    sky(s["cielo"], [C("#1E2E2A"), C("#2A443A"), C("#3E5E4A")], 0, 200)
    Pl = s["paisaje"]
    mountains_kyoto(Pl, r, 170, [C("#1E3028"), C("#243A30")], 30)
    Af = s["arquitectura_lejana"]
    kofukuji_pagoda(Af, 120, 186, 150)
    V = s["vegetacion"]
    # árbol de tinta con hojas que son kana
    trunk(V, 420, 206, 110, 10, C("#141A18"))
    for k in range(5):
        ink_stroke(V, [(420, 140 - k * 6), (420 + (k - 2) * 30, 90 - k * 4)], 4, 1, C("#141A18"))
    for i, ch in enumerate("しかのもり"):
        kana_glow(V, 360 + i * 30, 70 + (i % 2) * 18, ch, C("#BFEFE3"), 16)
    O = s["interactivos"]
    m = deer(O, 300, 206, 1.6, 1, stag=True, c=C("#1A2420"), spots=False)
    O.fill(outline_of(m), C("#8ED9CB"))
    # gotitas de luz entre los árboles
    At = s["atmosfera"]
    fireflies(At, r, 30, C("#CFF3B0"), (0, 40, 640, 200))
    G = s["superficie"]
    grassland(G, 200, 232, C("#2E4A36"), r)
    F = s["primer_plano"]
    F.rect(0, 232, 640, 270, C("#141E18"))
    s.meta["mugi_x"] = 120
    inari_zones(s, (206, 232))
    s.zone("enemigo", 260, 150, 340, 206, "ciervo guardián de tinta")
    return s


def park_d(seed=4104):
    s = Scene(1000, 270, seed)
    r = s.rng
    sky(s["cielo"], [C("#7EAAD0"), C("#A4C4DC"), C("#D4E0E2")], 0, 200)
    Pl = s["paisaje"]
    mountains_kyoto(Pl, r, 170, [C("#6A8A6A"), C("#5E7E5E")], 30)
    Af = s["arquitectura_lejana"]
    kofukuji_pagoda(Af, 820, 190, 150)
    V = s["vegetacion"]
    for x in (40, 300, 600, 960):
        tree_broad(V, r, x, 206, 90, ramp(C("#4E7A46"), 4, 0.45), C("#5A4636"), w=80)
    O = s["interactivos"]
    # rocas, tocón y estanque Sarusawa como plataformas
    for x0, w, h in ((180, 40, 14), (240, 26, 24), (420, 60, 10)):
        m = O.mell(x0 + w / 2, 206 - h / 2, w / 2, h / 2 + 2) & O.mrect(0, 0, 1000, 206)
        shade_form(O, m, C("#8A8478"), light=(-1, -1), hi=0.25, lo=0.25)
    trunk(O, 520, 206, 186, 18, C("#6A5040"))
    O.rect(510, 184, 531, 187, C("#C8A880"))
    comp = s.composite()
    I = s["elementos_intermedios"]
    water(I, 186, 206, (C("#2E4A4A"), C("#4E6E68"), C("#E8F0E8")), r)
    I.a[:, :620, 3] = 0
    I.a[:, 760:, 3] = 0
    for x, f in ((350, 1), (580, -1), (880, 1)):
        deer(O, x, 206, 1.2, f, stag=(x == 580))
    senbei_stall(O, 940, 206)
    for x, y in ((200, 186), (252, 176), (450, 190), (520, 176), (680, 176), (720, 176), (860, 196)):
        ink_blot(O, r, x, y, 4, C("#141820"), C("#8ED9CB"))
    G = s["superficie"]
    grassland(G, 200, 230, C("#7AA05A"), r)
    F = s["primer_plano"]
    F.rect(0, 230, 1000, 270, C("#5E8A46"))
    s.meta["mugi_x"] = 60
    s.zone("suelo", 0, 206, 1000, 230, "pradera")
    s.zone("inicio", 20, 140, 70, 226, "inicio")
    s.zone("plataforma:rocas", 180, 180, 480, 206, "rocas")
    s.zone("plataforma:tocon", 510, 182, 532, 206, "tocón")
    s.zone("plataforma:estanque", 620, 186, 760, 206, "estanque Sarusawa (agua)")
    s.zone("interactivo:ciervos", 330, 170, 900, 206, "ciervos")
    s.zone("combate", 260, 100, 520, 226, "pradera abierta")
    s.zone("enemigo", 460, 110, 520, 206, "monstruo")
    s.zone("tinta", 180, 160, 880, 200, "gotas")
    s.zone("escritura", 20, 10, 520, 60, "cielo")
    s.zone("salida", 960, 160, 996, 206, "camino a Tōdai-ji")
    s.meta["exit_rect"] = [962, 166, 994, 206]
    return s


def park_e(seed=4105):
    """otoño al atardecer: hojas de arce, pagoda a contraluz y un ciervo que se inclina"""
    s = Scene(640, 270, seed)
    r = s.rng
    sky(s["cielo"], [C("#3A4A6A"), C("#7A6A84"), C("#D08A70"), C("#F2B880"), C("#FAD8A8")], 0, 200)
    cloud_band(s["cielo"], r, 50, 10, (C("#9A7080"), C("#D89080"), C("#F8C8A0")), 5)
    Pl = s["paisaje"]
    mountains_kyoto(Pl, r, 170, [C("#7A6A7A"), C("#6A5E70")], 30)
    Af = s["arquitectura_lejana"]
    kofukuji_pagoda(Af, 470, 190, 160, light=1)
    m = Af.a[..., 3] > 0
    Af.recolor(m, lambda x: x * 0.45 + np.array([40, 24, 30]))
    V = s["vegetacion"]
    for x in (40, 150, 600):
        maple(V, r, x, 206, 76, r.choice([C("#C8402E"), C("#E87A3A")]))
    O = s["interactivos"]
    deer(O, 300, 206, 1.5, 1, stag=True, bow=True)
    deer(O, 360, 206, 1.1, -1)
    G = s["superficie"]
    grassland(G, 200, 230, C("#9A8A4A"), r, [C("#C8402E"), C("#E87A3A")])
    F = s["primer_plano"]
    F.rect(0, 230, 640, 270, C("#4A3A28"))
    At = s["atmosfera"]
    petals(At, r, 70, [C("#C8402E"), C("#E87A3A"), C("#E8B04A")], (0, 40, 640, 220))
    Li = s["iluminacion"]
    Li.fill(Li.mrect(0, 0, 640, 230), C("#FFB070"), 18)
    glow(Li, 470, 130, 90, C("#FFE0A8"), 40, 5)
    frames = []
    for k in range(4):
        f = Layer(50, 40)
        deer(f, 24, 38, 1.0, 1, bow=(k in (1, 2)))
        frames.append(f)
    s.anims["ciervo_reverencia"] = frames
    s.meta.setdefault("anim_pos", {})["ciervo_reverencia"] = [400, 168]
    s.meta.setdefault("anim_fps", {})["ciervo_reverencia"] = 3
    s.meta["mugi_x"] = 120
    inari_zones(s, (206, 230))
    return s


LOC_PARK = {
    "id": "location-011-parque-de-nara", "chapter": 11, "region": "Nara", "name": "Parque de Nara", "name_ja": "奈良公園", "real_place": True,
    "summary": "Praderas y bosques con más de mil ciervos sika que se inclinan, puestos de galletas para ciervos y la pagoda de cinco pisos de Kōfuku-ji.",
    "research": ["Ciervos sika en libertad, considerados mensajeros de los dioses; se inclinan ante quien les ofrece shika senbei", "Pagoda de cinco pisos de Kōfuku-ji junto al parque", "Montes Kasuga y Wakakusa al fondo"],
    "references": [
        {"title": "Turismo de la ciudad de Nara · parque de Nara", "url": "https://narashikanko.or.jp/en/spot/park/narakoen/"},
        {"title": "JR West · parque de Nara", "url": "https://www.westjr.co.jp/travel-information/en/explore-west-japan/destinations-nara/nara-park/"},
        {"title": "Wikipedia · Nara Park", "url": "https://www.Wikipedia.com/wiki/Nara_Park"},
    ],
    "vocab": [["鹿", "しか", "ciervo"], ["公園", "こうえん", "parque"], ["森", "もり", "bosque"], ["せんべい", "せんべい", "galleta de arroz"]],
}
INFO_PARK = {
    "a": {"title": "Pradera con ciervos", "style": "autenticidad", "time": "día", "weather": "despejado",
          "description": "Ciervos en la pradera, un macho con astas, puesto de 鹿せんべい, árboles grandes y la pagoda de Kōfuku-ji."},
    "b": {"title": "Niebla matinal", "style": "cinematográfica", "time": "amanecer", "weather": "niebla",
          "description": "Árboles en capas de niebla, rayos de luz y siluetas de ciervos."},
    "c": {"title": "Ciervo guardián de tinta", "style": "aventura mágica", "time": "noche", "weather": "mágico",
          "description": "Un ciervo de tinta con borde menta bajo un árbol cuyas hojas son las kana しかのもり; luces entre los árboles."},
    "d": {"title": "Pradera y estanque", "style": "exploración RPG", "time": "día", "weather": "despejado",
          "description": "Nivel ancho: rocas y tocón como plataformas, estanque Sarusawa, ciervos interactivos y puesto de galletas al final."},
    "e": {"title": "Reverencia al atardecer", "style": "premium", "time": "atardecer", "weather": "otoño",
          "description": "Pagoda a contraluz, arces, hojas en el aire y un ciervo animado que hace la reverencia."},
}


# ============================================================ 12 · Tōdai-ji
def daibutsuden(L, cx, base, w, h, light=-1, gold=C("#E2B44A")):
    """Gran Salón del Buda: dos niveles de techo, shibi dorados, ventana central sobre el karahafu"""
    roofc = C("#3E4048")
    rp = ramp(roofc, 4, 0.4)
    bh = h * 0.3
    m = L.mrect(cx - w * 0.44, base - bh, cx + w * 0.44, base)
    shade_form(L, m, C("#E6DECC"), light=(light, 0), hi=0.06, lo=0.15)
    for x in range(int(cx - w * 0.44), int(cx + w * 0.44) + 1, max(8, int(w / 11))):
        L.rect(x, base - bh, x + 4, base, C("#7A4A32"))
    L.rect(cx - w * 0.12, base - bh * 0.8, cx + w * 0.12, base, C("#4A2E22"))
    roof(L, cx - w * 0.5, cx + w * 0.5, base - bh, h * 0.16, (rp[0], rp[1], rp[2], lt(roofc, 0.3)), up=4, ridge_w=0.9, thick=2, ridge_cap=False)
    # nivel superior
    y2 = base - bh - h * 0.14
    m = L.mrect(cx - w * 0.36, y2 - h * 0.14, cx + w * 0.36, y2)
    L.fill(m, C("#E6DECC"))
    for x in range(int(cx - w * 0.36), int(cx + w * 0.36) + 1, max(8, int(w / 11))):
        L.rect(x, y2 - h * 0.14, x + 3, y2, C("#7A4A32"))
    # ventana kannon (karahafu curvo al centro)
    for k in range(-14, 15):
        yy = y2 - h * 0.1 - math.cos(k / 14 * math.pi / 2) * 6
        L.rect(cx + k, yy, cx + k + 1, y2 - h * 0.02, rp[1])
    L.rect(cx - 8, y2 - h * 0.1, cx + 8, y2 - h * 0.02, gold)
    top = y2 - h * 0.14
    roof(L, cx - w * 0.47, cx + w * 0.47, top, h * 0.27, (rp[0], rp[1], rp[2], lt(roofc, 0.3)), up=6, ridge_w=0.64, thick=3, ridge_cap=False)
    ry = top - h * 0.27
    L.rect(cx - w * 0.28, ry - 2, cx + w * 0.28, ry + 1, rp[0])
    for sx in (cx - w * 0.28, cx + w * 0.28):
        L.poly([(sx - 3, ry), (sx + 3, ry), (sx + 2, ry - 9), (sx - 1, ry - 7)], gold)  # shibi


def nandaimon(L, cx, base, w, h, light=-1):
    roofc = C("#3E4048")
    rp = ramp(roofc, 4, 0.4)
    for k in range(6):
        x = cx - w * 0.42 + k * w * 0.168
        m = L.mrect(x - 3, base - h * 0.62, x + 3, base)
        shade_form(L, m, C("#8A5A3A"), light=(light, 0), hi=0.15, lo=0.3)
    for y in (base - h * 0.62, base - h * 0.4):
        L.rect(cx - w * 0.45, y, cx + w * 0.45, y + 4, C("#7A4E34"))
    # sashi-hijiki (ménsulas apiladas del estilo daibutsu)
    for y in range(int(base - h * 0.62) - 8, int(base - h * 0.62), 3):
        L.rect(cx - w * 0.47, y, cx + w * 0.47, y + 2, C("#8A5A3A"))
    roof(L, cx - w * 0.55, cx + w * 0.55, base - h * 0.62 - 8, h * 0.1, (rp[0], rp[1], rp[2], lt(roofc, 0.3)), up=3, ridge_w=0.9, thick=2, ridge_cap=False)
    y2 = base - h * 0.62 - 8 - h * 0.08
    L.rect(cx - w * 0.4, y2 - h * 0.14, cx + w * 0.4, y2, C("#8A5A3A"))
    roof(L, cx - w * 0.52, cx + w * 0.52, y2 - h * 0.14, h * 0.2, (rp[0], rp[1], rp[2], lt(roofc, 0.3)), up=4, ridge_w=0.55, thick=3)
    # guardianes Niō en sombra a los lados
    for sx in (cx - w * 0.3, cx + w * 0.3):
        L.rect(sx - 6, base - h * 0.4, sx + 6, base, C("#2A2420"))
        L.ell(sx, base - h * 0.42, 5, 5, C("#3A3028"))


def todai_a(seed=4201):
    s = Scene(640, 270, seed)
    r = s.rng
    sky(s["cielo"], [C("#7EAAD0"), C("#A4C4DC"), C("#D4E0E2")], 0, 200)
    cloud_band(s["cielo"], r, 30, 12, (C("#B8C6D0"), C("#E6ECF0"), C("#FFFFFF")), 5)
    Pl = s["paisaje"]
    mountains_kyoto(Pl, r, 150, [C("#6A8A6A"), C("#5E7E5E")], 26)
    A = s["arquitectura_principal"]
    daibutsuden(A, 400, 180, 300, 170)
    I = s["elementos_intermedios"]
    # galería (kairō) baja a ambos lados
    I.rect(0, 166, 250, 180, C("#E6DECC"))
    roof(I, -10, 250, 166, 8, ramp(C("#3E4048"), 4, 0.4), up=0, ridge_w=0.95, thick=1, ridge_cap=False)
    toro(I, 400, 206, 30, C("#7A7468"))  # gran farol de bronce sugerido en piedra
    O = s["interactivos"]
    deer(O, 160, 206, 1.2, 1)
    deer(O, 560, 206, 1.1, -1, grazing=True)
    G = s["superficie"]
    flagstones(G, r, 180, 206, C("#B8B0A0"), C("#7E766A"))
    gravel(G, 206, 232, C("#D0C8B6"), r)
    F = s["primer_plano"]
    F.rect(0, 232, 640, 270, C("#6A8A5A"))
    s.meta["mugi_x"] = 110
    inari_zones(s, (206, 232))
    s.zone("salida", 380, 150, 420, 206, "entrada del Gran Salón")
    s.meta["exit_rect"] = [382, 150, 418, 180]
    return s


def todai_b(seed=4202):
    """contrapicado del Nandaimon: escala monumental, guardianes en penumbra"""
    s = Scene(640, 270, seed)
    r = s.rng
    sky(s["cielo"], [C("#4A6A90"), C("#7A94B0"), C("#C8C8C0")], 0, 200)
    A = s["arquitectura_principal"]
    nandaimon(A, 320, 210, 520, 210)
    G = s["superficie"]
    flagstones(G, r, 210, 234, C("#9A9488"), C("#6A6458"))
    O = s["interactivos"]
    deer(O, 470, 210, 1.3, -1, stag=True)
    F = s["primer_plano"]
    F.rect(0, 234, 640, 270, C("#3A342E"))
    Li = s["iluminacion"]
    Li.fill(Li.mrect(0, 60, 640, 210), C("#1A1410"), 40)
    Li.poly([(200, 210), (440, 210), (360, 120), (280, 120)], C("#FFE8C0"), 26)
    s.meta["mugi_x"] = 220
    inari_zones(s, (210, 234))
    s.zone("salida", 300, 150, 340, 210, "paso bajo el Nandaimon")
    s.meta["exit_rect"] = [298, 150, 342, 210]
    return s


def todai_c(seed=4203):
    s = Scene(640, 270, seed)
    r = s.rng
    sky(s["cielo"], [C("#1A1E2A"), C("#2A2A3A"), C("#4A3E46")], 0, 200)
    A = s["arquitectura_principal"]
    daibutsuden(A, 320, 196, 320, 180, gold=C("#F2C46D"))
    # por la ventana sale la mano del Buda hecha de tinta dorada (gesto de no temer)
    O = s["interactivos"]
    glow(O, 320, 92, 60, C("#FFE6A8"), 80, 5)
    for i, ch in enumerate("だいぶつ"):
        kana_glow(O, 260 + i * 40, 30, ch, C("#FFE6A8"), 16)
    for k in range(12):
        a = k / 12 * math.tau
        ink_stroke(O, [(320, 92), (320 + math.cos(a) * 70, 92 + math.sin(a) * 40)], 2, 1, C("#F2C46D"))
    G = s["superficie"]
    flagstones(G, r, 196, 230, C("#5A5650"), C("#3A3632"))
    F = s["primer_plano"]
    F.rect(0, 230, 640, 270, C("#1A1818"))
    At = s["atmosfera"]
    ink_motes(At, r, 90, [C("#F2C46D"), C("#FFE6A8"), C("#8ED9CB")], (0, 0, 640, 230))
    s.meta["mugi_x"] = 120
    inari_zones(s, (206, 230))
    s.zone("foto", 290, 80, 350, 110, "ventana del Buda")
    return s


def todai_d(seed=4204):
    s = Scene(1000, 270, seed)
    r = s.rng
    sky(s["cielo"], [C("#7EAAD0"), C("#A4C4DC"), C("#D4E0E2")], 0, 200)
    Pl = s["paisaje"]
    mountains_kyoto(Pl, r, 150, [C("#6A8A6A"), C("#5E7E5E")], 26)
    A = s["arquitectura_principal"]
    nandaimon(A, 160, 206, 220, 150)
    daibutsuden(A, 800, 196, 260, 150)
    O = s["interactivos"]
    # el pilar con el agujero (del tamaño de la nariz del Buda) como interacción, y lámparas
    O.rect(470, 120, 486, 206, C("#8A5A3A"))
    O.ell(478, 196, 4, 4, C("#2A1A10"))
    O.rect(500, 176, 540, 192, C("#F4F1E9"))
    O.text(520, 184, "東大寺", C("#1B1F27"), size=11, font=FONT_GOTHIC, anchor="mm", thresh=100)
    O.rect(519, 192, 521, 206, C("#5A4232"))
    stone_steps(O, 640, 700, 206, 2, 5, 30, C("#A49C8E"))
    O.rect(700, 196, 1000, 206, C("#A49C8E"))
    for x, f in ((330, 1), (600, -1)):
        deer(O, x, 206, 1.2, f, stag=(f < 0))
    for x, y in ((90, 196), (250, 196), (400, 196), (478, 110), (560, 196), (720, 186), (900, 186)):
        ink_blot(O, r, x, y, 4, C("#141820"), C("#8ED9CB"))
    G = s["superficie"]
    flagstones(G, r, 206, 232, C("#B8B0A0"), C("#7E766A"))
    F = s["primer_plano"]
    F.rect(0, 232, 1000, 270, C("#6A8A5A"))
    s.meta["mugi_x"] = 60
    s.zone("suelo", 0, 206, 1000, 232, "camino de piedra")
    s.zone("inicio", 20, 140, 70, 228, "inicio")
    s.zone("salida:nandaimon", 140, 120, 180, 206, "paso bajo el Nandaimon")
    s.zone("interactivo:pilar", 466, 120, 490, 206, "pilar con agujero (atravesarlo = buena suerte)")
    s.zone("interactivo:cartel", 500, 176, 540, 206, "cartel 東大寺")
    s.zone("plataforma:escalones", 640, 186, 1000, 206, "escalinata del Gran Salón")
    s.zone("combate", 260, 100, 640, 228, "explanada")
    s.zone("enemigo", 580, 110, 640, 206, "monstruo")
    s.zone("tinta", 80, 100, 920, 200, "gotas")
    s.zone("escritura", 300, 10, 680, 60, "cielo")
    s.zone("salida", 784, 150, 816, 196, "entrada del Gran Salón")
    s.meta["exit_rect"] = [786, 160, 814, 196]
    return s


def todai_e(seed=4205):
    """amanecer de invierno con nieve ligera, el estanque Kagami-ike reflejando el salón"""
    s = Scene(640, 270, seed)
    r = s.rng
    sky(s["cielo"], [C("#4A5A80"), C("#8A8EA8"), C("#E0B8A8"), C("#F6DCC0")], 0, 200)
    Pl = s["paisaje"]
    mountains_kyoto(Pl, r, 140, [C("#8A8AA0"), C("#7A7C94")], 26)
    A = s["arquitectura_principal"]
    daibutsuden(A, 360, 160, 280, 150)
    m = A.a[..., 3] > 0
    yy = np.arange(270)[:, None] * np.ones((1, 640))
    snowc = C("#F4F2EE")
    roofs = m & (A.a[..., 0] < 90) & (A.a[..., 1] < 90)
    A.fill(roofs & ~shift(roofs, 0, 1) & (yy < 160), snowc)
    A.fill(roofs & ~shift(roofs, 0, 2) & (yy < 160), lt(snowc, 0.1))
    comp = s.composite()
    I = s["elementos_intermedios"]
    water(I, 160, 200, (C("#3A4058"), C("#6A6A80"), C("#F6DCC0")), r, src=comp, refl_strength=0.6)
    V = s["vegetacion"]
    for x in (40, 620):
        tree_pine(V, r, x, 206, 80, [C("#2A3A34"), C("#E8ECF0"), C("#F4F6F8"), C("#FFFFFF")], C("#3A3028"))
    G = s["superficie"]
    m = G.mrect(0, 200, 640, 230)
    G.grad(m, [C("#F4F2EE"), C("#DAD8D8")], 200, 230)
    O = s["interactivos"]
    deer(O, 470, 214, 1.2, -1, c=C("#8A6A4A"), spots=False)
    F = s["primer_plano"]
    F.rect(0, 230, 640, 270, C("#E0E0E4"))
    At = s["atmosfera"]
    snow(At, r, 260, C("#FFFFFF"))
    Li = s["iluminacion"]
    Li.fill(Li.mrect(0, 0, 640, 230), C("#FFD8B8"), 16)
    s.meta["mugi_x"] = 120
    inari_zones(s, (206, 230))
    return s


LOC_TODAI = {
    "id": "location-012-todai-ji", "chapter": 12, "region": "Nara", "name": "Tōdai-ji", "name_ja": "東大寺", "real_place": True,
    "summary": "El Nandaimon de estilo daibutsu con sus guardianes Niō y el Gran Salón del Buda, con dos niveles de techo, shibi dorados y la ventana central que deja ver la cara del Buda.",
    "research": ["Nandaimon: cinco vanos, techo doble de cadera y gablete, 25 m sobre su plinto; guardianes Niō de 8,4 m", "Daibutsuden: enorme salón de madera con shibi dorados y ventana sobre el karahafu", "Pilar con agujero que los visitantes atraviesan"],
    "references": [
        {"title": "Tōdai-ji · Nandaimon (sitio oficial)", "url": "https://www.todaiji.or.jp/en/information/nandaimon/"},
        {"title": "Japan Guide · Tōdai-ji", "url": "https://www.japan-guide.com/e/e4100.html"},
        {"title": "Nippon.com · Tōdaiji", "url": "https://www.nippon.com/en/guide-to-japan/gu900248"},
    ],
    "vocab": [["寺", "てら", "templo budista"], ["大仏", "だいぶつ", "gran Buda"], ["門", "もん", "puerta"], ["大きい", "おおきい", "grande"]],
}
INFO_TODAI = {
    "a": {"title": "El Gran Salón", "style": "autenticidad", "time": "día", "weather": "despejado",
          "description": "Daibutsuden de frente con shibi dorados y ventana central, galería lateral, farol y ciervos en el patio."},
    "b": {"title": "Bajo el Nandaimon", "style": "cinematográfica", "time": "día", "weather": "nublado",
          "description": "Contrapicado monumental de la puerta con sus ménsulas apiladas y los guardianes en penumbra."},
    "c": {"title": "La ventana del Buda", "style": "aventura mágica", "time": "noche", "weather": "mágico",
          "description": "Rayos de tinta dorada salen de la ventana central con la palabra だいぶつ."},
    "d": {"title": "Del portón al salón", "style": "exploración RPG", "time": "día", "weather": "despejado",
          "description": "Nivel ancho: Nandaimon, pilar con agujero, cartel 東大寺, ciervos y escalinata hasta el Gran Salón."},
    "e": {"title": "Amanecer nevado", "style": "premium", "time": "amanecer", "weather": "nieve",
          "description": "Techos con nieve, reflejo en el estanque Kagami-ike, pinos nevados y un ciervo."},
}


# ============================================================ 13 · Kasuga Taisha
def stone_lantern_row(L, rng, x0, x1, gy, h, step, stone, moss=MOSS, lit=False):
    for x in range(int(x0), int(x1), step):
        toro(L, x, gy, h * rng.uniform(0.9, 1.1), stone, lit=lit, glowc=C("#FFD890"))
        if rng.random() < 0.8:  # musgo en el capuchón
            L.rect(x - 6 * h / 30, gy - 22 * h / 30, x + 6 * h / 30, gy - 21 * h / 30, moss)


def bronze_lanterns(L, x0, x1, y, step, c=C("#5E7A5A"), lit=False):
    L.rect(x0, y - 2, x1, y, C("#4A3A30"))
    for x in range(int(x0) + 6, int(x1), step):
        L.rect(x, y, x + 1, y + 4, C("#3A2E28"))
        m = L.mpoly([(x - 4, y + 4), (x + 5, y + 4), (x + 4, y + 14), (x - 3, y + 14)])
        shade_form(L, m, c, light=(-1, 0), hi=0.2, lo=0.3)
        L.poly([(x - 5, y + 4), (x + 6, y + 4), (x + 0.5, y + 1)], dk(c, 0.15))
        L.rect(x - 1, y + 7, x + 2, y + 11, C("#FFD890") if lit else dk(c, 0.4))


def kasuga_corridor(L, x0, x1, base, h=60):
    """galería bermellón con muros blancos y celosía"""
    L.rect(x0, base - h, x1, base, C("#F0E8D8"))
    for x in range(int(x0), int(x1), 16):
        L.rect(x, base - h, x + 4, base, VERM)
    L.rect(x0, base - h, x1, base - h + 4, VERM)
    L.rect(x0, base - h * 0.4, x1, base - h * 0.4 + 3, VERM)
    for x in range(int(x0) + 6, int(x1), 16):
        lattice(L, x, base - h + 8, x + 8, base - h * 0.4, C("#3A6A4A"), 2)
    roof(L, x0 - 6, x1 + 6, base - h, 14, ramp(C("#6A5040"), 4, 0.4), up=0, ridge_w=0.95, thick=2, ridge_cap=False)


def kasu_a(seed=4301):
    s = Scene(640, 270, seed)
    r = s.rng
    sky(s["cielo"], [C("#A8C4C8"), C("#C4D6D2"), C("#DCE4DC")], 0, 200)
    Pl = s["paisaje"]
    for x in range(0, 640, 14):
        tree_cedar(Pl, r, x, 206, r.randint(150, 210), ramp(C("#2E4A38"), 4, 0.4), C("#4A3A2E"))
    haze(Pl, 0, 200, C("#C8D8D0"), 140)
    A = s["arquitectura_principal"]
    kasuga_corridor(A, 380, 640, 190, 64)
    bronze_lanterns(A, 380, 640, 128, 20)
    I = s["elementos_intermedios"]
    stone_lantern_row(I, r, 20, 360, 206, 40, 34, C("#9A968A"))
    G = s["superficie"]
    gravel(G, 206, 230, C("#B8B0A0"), r)
    F = s["primer_plano"]
    F.rect(0, 230, 640, 270, C("#4A6A3E"))
    hedge(F, r, 0, 640, 248, 14, ramp(C("#3E5A36"), 4, 0.45))
    Li = s["iluminacion"]
    for x in (100, 300):
        Li.poly([(x, 0), (x + 10, 0), (x + 60, 206), (x + 40, 206)], C("#FFFCE0"), 30)
    s.meta["mugi_x"] = 120
    inari_zones(s, (206, 230))
    return s


def kasu_b(seed=4302):
    """Mantōrō: todos los faroles encendidos en la noche (festival de faroles)"""
    s = Scene(640, 270, seed)
    r = s.rng
    sky(s["cielo"], [C("#060A10"), C("#0C141C"), C("#121C24")], 0, 200)
    Pl = s["paisaje"]
    for x in range(0, 640, 16):
        tree_cedar(Pl, r, x, 206, r.randint(150, 210), ramp(C("#0E1A14"), 4, 0.3), C("#1A1410"))
    A = s["arquitectura_principal"]
    kasuga_corridor(A, 0, 640, 170, 60)
    m = A.a[..., 3] > 0
    A.recolor(m, lambda x: x * 0.5)
    bronze_lanterns(A, 0, 640, 112, 22, lit=True)
    I = s["elementos_intermedios"]
    stone_lantern_row(I, r, 14, 640, 206, 36, 40, C("#6A665E"), lit=True)
    G = s["superficie"]
    gravel(G, 206, 230, C("#4A4640"), r)
    F = s["primer_plano"]
    F.rect(0, 230, 640, 270, C("#10140E"))
    Li = s["iluminacion"]
    for x in range(11 + 6, 640, 22):
        glow(Li, x, 121, 12, C("#FFC870"), 70, 3)
    s.meta["mugi_x"] = 120
    inari_zones(s, (206, 230))
    frames = []
    for k in range(4):
        f = Layer(16, 16)
        glow(f, 8, 8, 6 + (k % 2), C("#FFC870"), 90 + 20 * (k % 2), 3)
        frames.append(f)
    s.anims["farol_titila"] = frames
    s.meta.setdefault("anim_fps", {})["farol_titila"] = 4
    return s


def kasu_c(seed=4303):
    s = Scene(640, 270, seed)
    r = s.rng
    sky(s["cielo"], [C("#14221E"), C("#1E3428"), C("#2E4A36")], 0, 200)
    Pl = s["paisaje"]
    for x in range(0, 640, 16):
        tree_cedar(Pl, r, x, 206, r.randint(150, 210), ramp(C("#1A2E22"), 4, 0.35), C("#1A1410"))
    I = s["elementos_intermedios"]
    stone_lantern_row(I, r, 14, 640, 206, 40, 46, C("#6A6E66"), lit=True)
    # el musgo se vuelve tinta que sube y forma kana
    O = s["interactivos"]
    for i, ch in enumerate("ひかり"):
        kana_glow(O, 230 + i * 90, 90 + (i % 2) * 20, ch, C("#CFF3B0"), 16)
    for x in range(14, 640, 46):
        ink_stroke(O, [(x, 180), (x + 3, 150), (x - 2, 120)], 2, 1, C("#3E6A3A"), edge_c=C("#CFF3B0"))
    At = s["atmosfera"]
    fireflies(At, r, 40, C("#CFF3B0"), (0, 40, 640, 200))
    G = s["superficie"]
    gravel(G, 206, 230, C("#3A4A3A"), r)
    F = s["primer_plano"]
    F.rect(0, 230, 640, 270, C("#0E1810"))
    s.meta["mugi_x"] = 120
    inari_zones(s, (206, 230))
    return s


def kasu_d(seed=4304):
    s = Scene(1000, 270, seed)
    r = s.rng
    sky(s["cielo"], [C("#A8C4C8"), C("#C4D6D2"), C("#DCE4DC")], 0, 200)
    Pl = s["paisaje"]
    for x in range(0, 1000, 16):
        tree_cedar(Pl, r, x, 206, r.randint(150, 210), ramp(C("#2E4A38"), 4, 0.4), C("#4A3A2E"))
    A = s["arquitectura_principal"]
    torii(A, 120, 206, 100, 110, VERM, VERM_D, black_top=False, base_black=False)
    kasuga_corridor(A, 700, 1000, 186, 60)
    bronze_lanterns(A, 700, 1000, 126, 22)
    I = s["elementos_intermedios"]
    stone_lantern_row(I, r, 200, 640, 206, 40, 44, C("#9A968A"))
    O = s["interactivos"]
    # faroles grandes como plataformas (saltar sobre los capuchones), escalones
    for x in (300, 388, 476):
        O.rect(x - 9, 178, x + 9, 181, C("#8A867A"))
    stone_steps(O, 600, 700, 206, 4, 5, 25, C("#A49C8E"))
    O.rect(700, 186, 1000, 190, C("#A49C8E"))
    O.rect(560, 170, 600, 186, C("#F4F1E9"))
    O.text(580, 178, "春日大社", C("#1B1F27"), size=10, font=FONT_GOTHIC, anchor="mm", thresh=100)
    O.rect(579, 186, 581, 206, C("#5A4232"))
    deer(O, 250, 206, 1.1, 1)
    for x, y in ((80, 196), (300, 170), (388, 170), (476, 170), (650, 186), (780, 176), (900, 176)):
        ink_blot(O, r, x, y, 4, C("#141820"), C("#8ED9CB"))
    G = s["superficie"]
    gravel(G, 206, 230, C("#B8B0A0"), r)
    F = s["primer_plano"]
    F.rect(0, 230, 1000, 270, C("#4A6A3E"))
    s.meta["mugi_x"] = 50
    s.zone("suelo", 0, 206, 1000, 230, "sendero")
    s.zone("inicio", 20, 140, 70, 226, "inicio")
    s.zone("salida:torii", 80, 110, 160, 206, "torii de entrada")
    s.zone("plataforma:faroles", 290, 170, 490, 182, "capuchones de los faroles")
    s.zone("interactivo:cartel", 560, 170, 600, 206, "cartel 春日大社")
    s.zone("plataforma:escalones", 600, 180, 1000, 206, "escalones al santuario")
    s.zone("combate", 700, 80, 960, 186, "galería bermellón")
    s.zone("enemigo", 900, 90, 960, 186, "monstruo")
    s.zone("tinta", 60, 140, 920, 200, "gotas")
    s.zone("escritura", 200, 10, 680, 60, "cielo entre cedros")
    s.zone("salida", 960, 130, 996, 186, "salida")
    s.meta["exit_rect"] = [962, 140, 994, 186]
    return s


def kasu_e(seed=4305):
    """otoño: galería bermellón, glicinias secas no; arces y faroles con musgo, luz baja dorada"""
    s = Scene(640, 270, seed)
    r = s.rng
    sky(s["cielo"], [C("#4A5A6A"), C("#8A8A84"), C("#D0A47A"), C("#F2C890")], 0, 200)
    Pl = s["paisaje"]
    for x in range(0, 640, 16):
        tree_cedar(Pl, r, x, 200, r.randint(140, 200), ramp(C("#2A4434"), 4, 0.4), C("#3A2E24"))
    haze(Pl, 60, 200, C("#E8B888"), 120)
    A = s["arquitectura_principal"]
    kasuga_corridor(A, 260, 640, 186, 64)
    bronze_lanterns(A, 260, 640, 122, 22, lit=True)
    I = s["elementos_intermedios"]
    stone_lantern_row(I, r, 14, 250, 206, 42, 40, C("#9A968A"))
    V = s["vegetacion"]
    for x in (60, 200):
        maple(V, r, x, 206, 70, C("#D04A2E"))
    G = s["superficie"]
    gravel(G, 206, 230, C("#B8A890"), r)
    for _ in range(100):
        G.px(r.randrange(640), r.randrange(206, 230), r.choice([C("#D04A2E"), C("#E87A3A")]))
    F = s["primer_plano"]
    F.rect(0, 230, 640, 270, C("#3E4A30"))
    At = s["atmosfera"]
    petals(At, r, 50, [C("#D04A2E"), C("#E87A3A")], (0, 40, 640, 220))
    Li = s["iluminacion"]
    for x in range(-60, 640, 70):
        Li.poly([(x, 0), (x + 14, 0), (x + 90, 206), (x + 70, 206)], C("#FFD69A"), 24)
    s.meta["mugi_x"] = 120
    inari_zones(s, (206, 230))
    return s


LOC_KASU = {
    "id": "location-013-kasuga-taisha", "chapter": 13, "region": "Nara", "name": "Kasuga Taisha", "name_ja": "春日大社", "real_place": True,
    "summary": "Santuario en el bosque de cedros con miles de faroles de piedra cubiertos de musgo y faroles de bronce colgados en galerías bermellón de muros blancos.",
    "research": ["Unos 3.000 faroles de piedra y de bronce donados", "Galerías bermellón con muros blancos y celosías verdes", "Mantōrō: festival en que se encienden todos los faroles (febrero y agosto)"],
    "references": [
        {"title": "Nippon.com · Kasuga Taisha", "url": "https://nippon.com/en/guide-to-japan/gu900252"},
        {"title": "Japan Travel · Kasuga Taisha", "url": "https://jal.japantravel.com/nara/kasuga-taisha-shrine/13428"},
    ],
    "vocab": [["神社", "じんじゃ", "santuario sintoísta"], ["灯籠", "とうろう", "farol"], ["光", "ひかり", "luz"], ["森", "もり", "bosque"]],
}
INFO_KASU = {
    "a": {"title": "Sendero de faroles", "style": "autenticidad", "time": "día", "weather": "despejado",
          "description": "Fila de faroles de piedra con musgo bajo cedros altos y la galería bermellón con faroles de bronce."},
    "b": {"title": "Mantōrō", "style": "cinematográfica", "time": "noche", "weather": "despejado",
          "description": "Todos los faroles encendidos en la oscuridad del bosque; faroles de bronce titilando."},
    "c": {"title": "Musgo de luz", "style": "aventura mágica", "time": "noche", "weather": "mágico",
          "description": "El musgo sube como tinta verde luminosa y forma la palabra ひかり; luciérnagas de luz."},
    "d": {"title": "Al santuario por los faroles", "style": "exploración RPG", "time": "día", "weather": "despejado",
          "description": "Nivel ancho: torii, faroles como plataformas, cartel 春日大社, ciervo, escalones y galería como arena."},
    "e": {"title": "Luz dorada de otoño", "style": "premium", "time": "atardecer", "weather": "otoño",
          "description": "Rayos dorados entre cedros, arces, galería con faroles de bronce encendidos y hojas en el aire."},
}


# ============================================================ 14 · Naramachi
def migawari_zaru(L, x, y, n=4):
    """amuletos rojos de mono (migawari-zaru) colgados en fila bajo el alero"""
    L.rect(x, y, x + 1, y + n * 6, C("#3A2A20"))
    for k in range(n):
        cy = y + 3 + k * 6
        L.ell(x + 0.5, cy, 3, 2.5, C("#C8302A"))
        L.px(x + 0.5, cy - 1, C("#F4F1E9"))


def naramachi_row(L, rng, x0, x1, base, lit=False):
    x = x0
    i = 0
    while x < x1:
        w = rng.randint(56, 74)
        machiya(L, rng, x, x + w, base, two=True, red_wall=False, lit=lit, inuyarai=(i % 2 == 0))
        for k in range(rng.randint(1, 3)):
            migawari_zaru(L, x + 6 + k * 8, base - 30, rng.randint(3, 5))
        x += w + 2
        i += 1


def nmachi_a(seed=4401):
    s = Scene(640, 270, seed)
    r = s.rng
    sky(s["cielo"], [C("#86AED0"), C("#AAC6DA"), C("#D8E2E2")], 0, 200)
    cloud_band(s["cielo"], r, 40, 12, (C("#B8C6D0"), C("#E6ECF0"), C("#FFFFFF")), 5)
    Pl = s["paisaje"]
    kofukuji_pagoda(Pl, 520, 160, 120)
    A = s["arquitectura_principal"]
    naramachi_row(A, r, -10, 650, 206)
    pole_and_wires(s["elementos_intermedios"], [40, 330, 610], 108, 206, C("#5A5450"), C("#3A3632"), 6)
    G = s["superficie"]
    m = G.mrect(0, 206, 640, 230)
    G.grad(m, [C("#9A948A"), C("#86807A")], 206, 230)
    F = s["primer_plano"]
    F.rect(0, 230, 640, 270, C("#6A645C"))
    F.rect(0, 230, 640, 232, C("#B8B2A8"))
    s.meta["mugi_x"] = 120
    inari_zones(s, (206, 230))
    s.zone("interactivo:monos", 0, 176, 640, 206, "migawari-zaru: amuletos rojos")
    return s


def nmachi_b(seed=4402):
    s = Scene(640, 270, seed)
    r = s.rng
    sky(s["cielo"], [C("#141A26"), C("#1E2636"), C("#3A3446")], 0, 200)
    moon(s["cielo"], 100, 40, 9, C("#F2EEDC"))
    A = s["arquitectura_principal"]
    naramachi_row(A, r, -10, 650, 206, lit=True)
    m = A.a[..., 3] > 0
    A.recolor(m, lambda x: x * 0.6)
    I = s["elementos_intermedios"]
    for x in range(40, 640, 110):
        chochin(I, x, 168, 10, 13, C("#F4E6C0"), C("#2A1E18"), lit=True)
    G = s["superficie"]
    m = G.mrect(0, 206, 640, 230)
    G.grad(m, [C("#4A4848"), C("#3A3838")], 206, 230)
    F = s["primer_plano"]
    F.rect(0, 230, 640, 270, C("#16161A"))
    Li = s["iluminacion"]
    for x in range(40, 640, 110):
        glow(Li, x, 176, 34, C("#FFD890"), 70, 5)
    At = s["atmosfera"]
    # gato callejero sobre un tejado bajo
    At.ell(470, 150, 5, 3, C("#2A2624"))
    At.ell(475, 147, 2.5, 2.5, C("#2A2624"))
    At.px(476, 146, C("#E8C84A"))
    s.meta["mugi_x"] = 120
    inari_zones(s, (206, 230))
    return s


def nmachi_c(seed=4403):
    s = Scene(640, 270, seed)
    r = s.rng
    sky(s["cielo"], [C("#E9E2D0"), C("#E0D8C6")], 0, 200)
    A = s["arquitectura_principal"]
    naramachi_row(A, r, -10, 650, 206)
    m = A.a[..., 3] > 0
    A.recolor(m, lambda x: x.mean(1, keepdims=True) * np.ones((1, 3)) * 0.5 + 100)
    # solo los monos conservan el rojo y saltan del alero
    O = s["interactivos"]
    for k in range(8):
        x, y = 80 + k * 70, 120 - (k % 3) * 18
        O.ell(x, y, 5, 4, C("#C8302A"))
        O.px(x, y - 1, C("#F4F1E9"))
        ink_stroke(O, [(x, y + 4), (x - 8, y + 20), (x - 14, y + 40)], 2, 1, C("#C8302A"))
    kana_glow(O, 320, 40, "さる", C("#C8302A"), 16, halo=False)
    G = s["superficie"]
    m = G.mrect(0, 206, 640, 230)
    G.grad(m, [C("#C8C0B0"), C("#B0A898")], 206, 230)
    F = s["primer_plano"]
    F.rect(0, 230, 640, 270, C("#A8A090"))
    s.meta["mugi_x"] = 120
    inari_zones(s, (206, 230))
    s.zone("enemigo", 300, 80, 460, 140, "monos de tinta roja")
    return s


def nmachi_d(seed=4404):
    s = Scene(1000, 270, seed)
    r = s.rng
    sky(s["cielo"], [C("#86AED0"), C("#AAC6DA"), C("#D8E2E2")], 0, 200)
    A = s["arquitectura_principal"]
    naramachi_row(A, r, -10, 1010, 206)
    O = s["interactivos"]
    # tienda de dulces con banco, macetas, tejadillos para saltar
    for x in (210, 600):
        O.rect(x, 194, x + 40, 198, C("#C8402E"))
        O.rect(x + 2, 198, x + 4, 206, C("#5A4232"))
        O.rect(x + 36, 198, x + 38, 206, C("#5A4232"))
    for x in (120, 420, 760):
        O.ell(x, 200, 7, 6, C("#8A5A3A"))
        foliage(O, r, x, 190, 8, 6, ramp(C("#4E7A46"), 4, 0.45))
    O.rect(470, 170, 516, 186, C("#F4F1E9"))
    O.text(493, 178, "ならまち", C("#1B1F27"), size=10, font=FONT_GOTHIC, anchor="mm", thresh=100)
    O.rect(492, 186, 494, 206, C("#5A4232"))
    for x, y in ((140, 140), (230, 186), (360, 140), (620, 186), (700, 140), (880, 140), (960, 196)):
        ink_blot(O, r, x, y, 4, C("#141820"), C("#8ED9CB"))
    G = s["superficie"]
    m = G.mrect(0, 206, 1000, 230)
    G.grad(m, [C("#9A948A"), C("#86807A")], 206, 230)
    F = s["primer_plano"]
    F.rect(0, 230, 1000, 270, C("#6A645C"))
    s.meta["mugi_x"] = 60
    s.zone("suelo", 0, 206, 1000, 230, "callejón")
    s.zone("inicio", 20, 140, 70, 226, "inicio")
    s.zone("plataforma:tejados", 0, 140, 1000, 152, "tejados bajos")
    s.zone("plataforma:bancos", 210, 188, 640, 198, "bancos")
    s.zone("interactivo:cartel", 470, 170, 516, 206, "cartel ならまち")
    s.zone("interactivo:monos", 0, 176, 1000, 206, "amuletos de mono")
    s.zone("combate", 520, 100, 800, 226, "callejón ancho")
    s.zone("enemigo", 740, 110, 800, 206, "monstruo")
    s.zone("tinta", 120, 130, 980, 200, "gotas")
    s.zone("escritura", 200, 10, 800, 60, "cielo")
    s.zone("salida", 950, 170, 990, 206, "puerta de machiya")
    s.meta["exit_rect"] = [952, 176, 988, 206]
    return s


def nmachi_e(seed=4405):
    s = Scene(640, 270, seed)
    r = s.rng
    sky(s["cielo"], [C("#3A4A6A"), C("#7A7088"), C("#D09478"), C("#F4C890")], 0, 200)
    cloud_band(s["cielo"], r, 50, 10, (C("#9A7080"), C("#D89080"), C("#F8C8A0")), 5)
    Pl = s["paisaje"]
    kofukuji_pagoda(Pl, 470, 170, 130, light=1)
    m = Pl.a[..., 3] > 0
    Pl.recolor(m, lambda x: x * 0.5 + np.array([50, 30, 30]))
    A = s["arquitectura_principal"]
    naramachi_row(A, r, -10, 650, 206, lit=True)
    pole_and_wires(s["elementos_intermedios"], [40, 330, 610], 108, 206, C("#3A3436"), C("#2A2628"), 6)
    G = s["superficie"]
    m = G.mrect(0, 206, 640, 230)
    G.grad(m, [C("#A0908A"), C("#86787A")], 206, 230)
    F = s["primer_plano"]
    F.rect(0, 230, 640, 270, C("#4A4040"))
    Li = s["iluminacion"]
    Li.fill(Li.mrect(0, 0, 640, 230), C("#FFB070"), 16)
    frames = []
    for k in range(4):
        f = Layer(10, 30)
        sway = int(round(math.sin(k * 1.57) * 1))
        migawari_zaru(f, 4 + sway, 0, 4)
        frames.append(f)
    s.anims["monos_meciendose"] = frames
    s.meta.setdefault("anim_fps", {})["monos_meciendose"] = 3
    s.meta.setdefault("anim_pos", {})["monos_meciendose"] = [10, 176]
    s.meta["mugi_x"] = 120
    inari_zones(s, (206, 230))
    return s


LOC_NMACHI = {
    "id": "location-014-naramachi", "chapter": 14, "region": "Nara", "name": "Naramachi", "name_ja": "ならまち", "real_place": True,
    "summary": "Antiguo barrio de comerciantes con casas machiya de celosía y, bajo los aleros, filas de amuletos rojos de mono (migawari-zaru) que protegen a la familia.",
    "research": ["Casas de comerciantes de la era Edo con fachadas de celosía", "Migawari-zaru: monos rojos de tela colgados que reciben la desgracia en lugar de los habitantes", "Calles estrechas cerca de Kōfuku-ji y su pagoda"],
    "references": [
        {"title": "Turismo de Nara · Naramachi", "url": "https://narashikanko.or.jp/en/feature/naramachi/"},
        {"title": "Japan Travel · migawari-zaru de Naramachi", "url": "https://en.japantravel.com/nara/the-migawari-zaru-of-naramachi/37025"},
        {"title": "Japan Times · amuletos de mono", "url": "https://www.japantimes.co.jp/news/2016/01/13/national/nara-districts-monkey-charms-win-locals-visitors/"},
    ],
    "vocab": [["町", "まち", "barrio, pueblo"], ["さる", "さる", "mono"], ["家", "いえ", "casa"], ["赤", "あか", "rojo"]],
}
INFO_NMACHI = {
    "a": {"title": "Callejón de comerciantes", "style": "autenticidad", "time": "día", "weather": "despejado",
          "description": "Machiya con celosías, filas de amuletos rojos de mono bajo los aleros, cables y la pagoda de Kōfuku-ji asomando."},
    "b": {"title": "Noche de faroles", "style": "cinematográfica", "time": "noche", "weather": "despejado",
          "description": "Callejón en penumbra con faroles cálidos, luna y un gato en el tejado."},
    "c": {"title": "Monos de tinta roja", "style": "aventura mágica", "time": "día", "weather": "mágico",
          "description": "El barrio perdió el color salvo los monos rojos, que saltan de los aleros con la palabra さる."},
    "d": {"title": "Callejón de bancos y tejados", "style": "exploración RPG", "time": "día", "weather": "despejado",
          "description": "Nivel ancho: bancos y tejados bajos como plataformas, macetas, cartel ならまち y salida por una puerta de machiya."},
    "e": {"title": "Atardecer en Naramachi", "style": "premium", "time": "atardecer", "weather": "despejado",
          "description": "Luz naranja, pagoda a contraluz, faroles encendidos y amuletos de mono animados."},
}


# ============================================================ 15 · Monte Wakakusa
def wakakusa_hill(L, rng, base, top, c, x0=0, x1=None):
    """colina de pasto de suave perfil escalonado (tres lomas)"""
    x1 = L.w if x1 is None else x1
    xs = np.arange(L.w)
    t = np.clip((xs - x0) / max(1, x1 - x0), 0, 1)
    prof = base - (base - top) * (np.sin(t * math.pi) ** 0.8) * (0.9 + 0.1 * np.sin(t * 9))
    yy = np.arange(L.h)[:, None]
    m = (yy >= prof[None, :]) & ((xs >= x0) & (xs < x1))[None, :]
    L.grad(m, [lt(c, 0.15), c, dk(c, 0.12)], top, base)
    n = vnoise2(L.w, L.h, 3, 11, 2)
    L.fill(m & (n > 0.7), lt(c, 0.25))
    return m, prof


def waka_zones(s, g=(206, 230)):
    inari_zones(s, g)


def waka_a(seed=4501):
    """vista desde la cima: la ciudad de Nara, el Gran Salón y montañas"""
    s = Scene(640, 270, seed)
    r = s.rng
    sky(s["cielo"], [C("#6E9CCC"), C("#94B8D8"), C("#C8DAE4"), C("#E6ECE8")], 0, 200)
    cloud_band(s["cielo"], r, 40, 14, (C("#B8C6D0"), C("#E6ECF0"), C("#FFFFFF")), 6)
    Pl = s["paisaje"]
    ridge(Pl, r, 120, 20, 90, C("#8A9AB0"))  # montes Ikoma al oeste
    haze(Pl, 80, 120, C("#D0DCE6"), 160)
    Af = s["arquitectura_lejana"]
    city(Af, r, 176, [C("#9AA4AE"), C("#A4ACB4")], C("#D8E0E6"), C("#94A0AA"), 4, 14, 8, 20, p_lit=0.2, tanks=False, red_lights=False)
    daibutsuden(Af, 200, 170, 80, 46)
    kofukuji_pagoda(Af, 420, 172, 40)
    haze(Af, 120, 176, C("#D8E2E6"), 120)
    V = s["vegetacion"]
    for x in range(0, 640, 26):
        foliage(V, r, x, 186, 18, 10, ramp(C("#5E8A56"), 4, 0.45))
    G = s["superficie"]
    m, prof = wakakusa_hill(G, r, 300, 196, C("#8AB05A"), -260, 900)
    grass_tufts(G, r, 0, 640, 206, [C("#A8C870"), C("#7AA04A")], 200, 4)
    O = s["interactivos"]
    deer(O, 460, int(prof[460]) + 2, 1.2, -1, grazing=True)
    O.rect(540, 186, 580, 202, C("#F4F1E9"))
    O.text(560, 194, "若草山", C("#1B1F27"), size=11, font=FONT_GOTHIC, anchor="mm", thresh=100)
    O.rect(559, 202, 561, 212, C("#5A4232"))
    At = s["atmosfera"]
    for _ in range(4):
        x, y = r.randint(40, 600), r.randint(30, 90)
        At.line([(x - 3, y), (x, y + 2), (x + 3, y)], C("#3A3A40"))
    s.meta["mugi_x"] = 120
    s.meta["mugi_ground"] = int(prof[130]) + 2
    waka_zones(s, (int(prof[320]), 232))
    return s


def waka_b(seed=4502):
    """Yamayaki: la colina arde de noche con fuegos artificiales (enero)"""
    s = Scene(640, 270, seed)
    r = s.rng
    sky(s["cielo"], [C("#060810"), C("#0E1020"), C("#1A1424")], 0, 200)
    S = s["cielo"]
    for cx, cy, c in ((180, 60, C("#F2C46D")), (420, 40, C("#E86FA0")), (540, 80, C("#8ED9CB"))):
        for k in range(24):
            a = k / 24 * math.tau
            S.line([(cx + math.cos(a) * 8, cy + math.sin(a) * 8), (cx + math.cos(a) * 26, cy + math.sin(a) * 26)], c)
            S.px(cx + math.cos(a) * 28, cy + math.sin(a) * 28, lt(c, 0.4))
        glow(S, cx, cy, 30, c, 50, 4)
    Pl = s["paisaje"]
    m, prof = wakakusa_hill(Pl, r, 206, 90, C("#3A2A1A"), 60, 600)
    yy = np.arange(270)[:, None] * np.ones((1, 640))
    th = np.tile(BAYER, (68, 160))[:270, :640]
    n = vnoise2(640, 270, 4, 3, 2)
    fire = m & (n > 0.55)
    Pl.fill(fire, C("#E86A2A"))
    Pl.fill(fire & (n > 0.68), C("#F2C46D"))
    Pl.fill(edge(m, 0, -1), C("#FFE6A8"))
    Li = s["iluminacion"]
    glow(Li, 330, 150, 220, C("#E86A2A"), 50, 6, ry=80)
    A = s["arquitectura_principal"]
    city(A, r, 206, [C("#14141C"), C("#18181E")], C("#E9B565"), C("#1E1E26"), 6, 22, 10, 26, p_lit=0.3, tanks=False)
    G = s["superficie"]
    m2 = G.mrect(0, 206, 640, 232)
    G.grad(m2, [C("#3A3632"), C("#2A2624")], 206, 232)
    F = s["primer_plano"]
    F.rect(0, 232, 640, 270, C("#0C0A0C"))
    At = s["atmosfera"]
    for _ in range(80):
        At.px(r.randrange(60, 600), r.randrange(60, 200), r.choice([C("#F2C46D"), C("#E86A2A")]))
    s.meta["mugi_x"] = 120
    waka_zones(s, (206, 232))
    return s


def waka_c(seed=4503):
    s = Scene(640, 270, seed)
    r = s.rng
    sky(s["cielo"], [C("#1A3030"), C("#2A4A44"), C("#5A8A78"), C("#A8D2BA")], 0, 200)
    Pl = s["paisaje"]
    m, prof = wakakusa_hill(Pl, r, 206, 80, C("#3A6A4A"), 0, 640)
    # la colina es un enorme trazo de tinta que dibuja やま
    O = s["interactivos"]
    kana_glow(O, 320, 60, "やま", C("#CFF3E4"), 16)
    pts = [(40 + k * 14, 206 - math.sin(k / 40 * math.pi) * 120) for k in range(41)]
    ink_stroke(O, pts, 3, 6, C("#0E1A16"), edge_c=C("#8ED9CB"))
    for x in (200, 300, 420):
        m2 = deer(O, x, 206 - math.sin((x - 40) / 560 * math.pi) * 110 + 4, 1.0, 1, c=C("#0E1A16"), spots=False)
        O.fill(outline_of(m2), C("#8ED9CB"))
    G = s["superficie"]
    grassland(G, 206, 232, C("#2E4A36"), r)
    F = s["primer_plano"]
    F.rect(0, 232, 640, 270, C("#0E1A12"))
    At = s["atmosfera"]
    ink_motes(At, r, 90, [C("#8ED9CB"), C("#CFF3E4"), C("#F2C46D")], (0, 20, 640, 220))
    s.meta["mugi_x"] = 120
    waka_zones(s, (206, 232))
    return s


def waka_d(seed=4504):
    """subida por la ladera en tres lomas, con escalones de madera y vallas"""
    s = Scene(1000, 270, seed)
    r = s.rng
    sky(s["cielo"], [C("#6E9CCC"), C("#94B8D8"), C("#C8DAE4"), C("#E6ECE8")], 0, 200)
    Af = s["arquitectura_lejana"]
    city(Af, r, 200, [C("#9AA4AE"), C("#A4ACB4")], C("#D8E0E6"), C("#94A0AA"), 4, 14, 8, 20, p_lit=0.2, tanks=False, red_lights=False)
    haze(Af, 140, 200, C("#D8E2E6"), 120)
    O = s["interactivos"]
    # terrazas de la ladera
    levels = [(0, 240, 206), (240, 520, 170), (520, 800, 136), (800, 1000, 110)]
    for x0, x1, y in levels:
        m = O.mrect(x0, y, x1, 232)
        O.grad(m, [C("#9ABE66"), C("#7AA04A"), C("#5E8A3E")], y, 232)
        O.fill(edge(m, 0, -1), C("#B8D880"))
        grass_tufts(O, r, x0, x1, y + 1, [C("#A8C870"), C("#6A9040")], (x1 - x0) // 4, 3)
    for x0, _, y in levels[1:]:
        for k in range(5):
            O.rect(x0 - 30 + k * 6, y + (5 - k) * 7 - 2, x0 - 24 + k * 6, y + (5 - k) * 7, C("#8A6A4A"))
    for x in range(250, 520, 30):
        O.rect(x, 160, x + 2, 170, C("#7A5A3E"))
    O.rect(250, 162, 520, 163, C("#7A5A3E"))
    deer(O, 650, 136, 1.1, -1, grazing=True)
    F = s["primer_plano"]
    F.rect(0, 232, 1000, 270, C("#4E7A36"))
    hedge(F, r, 0, 1000, 250, 10, ramp(C("#4E7A3E"), 4, 0.45))
    O.rect(860, 86, 900, 102, C("#F4F1E9"))
    O.text(880, 94, "山頂", C("#1B1F27"), size=11, font=FONT_GOTHIC, anchor="mm", thresh=100)
    O.rect(879, 102, 881, 110, C("#5A4232"))
    for x, y in ((120, 196), (300, 160), (420, 160), (600, 126), (720, 126), (860, 100), (950, 100)):
        ink_blot(O, r, x, y, 4, C("#141820"), C("#8ED9CB"))
    s.meta["mugi_x"] = 60
    s.zone("suelo", 0, 206, 240, 232, "pie de la colina")
    s.zone("plataforma:loma1", 240, 170, 520, 180, "primera loma")
    s.zone("plataforma:loma2", 520, 136, 800, 146, "segunda loma")
    s.zone("plataforma:cima", 800, 110, 1000, 120, "cima")
    s.zone("inicio", 20, 140, 70, 226, "inicio")
    s.zone("interactivo:cartel", 860, 86, 900, 110, "cartel 山頂 (cima)")
    s.zone("combate", 540, 50, 780, 136, "segunda loma")
    s.zone("enemigo", 720, 60, 780, 136, "monstruo")
    s.zone("tinta", 100, 90, 960, 200, "gotas")
    s.zone("escritura", 20, 10, 500, 60, "cielo")
    s.zone("salida", 950, 70, 990, 110, "mirador de la cima")
    s.meta["exit_rect"] = [952, 76, 988, 110]
    return s


def waka_e(seed=4505):
    """atardecer desde la cima: la ciudad se enciende y los ciervos en contraluz"""
    s = Scene(640, 270, seed)
    r = s.rng
    sky(s["cielo"], [C("#2E3A5E"), C("#5A5A7A"), C("#C07A6A"), C("#F2A870"), C("#FAD49A")], 0, 190)
    cloud_band(s["cielo"], r, 60, 10, (C("#8A6070"), C("#D08070"), C("#F8C090")), 6)
    Pl = s["paisaje"]
    ridge(Pl, r, 130, 22, 90, C("#6A5A78"))
    haze(Pl, 90, 130, C("#F2A870"), 140)
    Af = s["arquitectura_lejana"]
    city(Af, r, 182, [C("#4A4660"), C("#504A64")], C("#FFD890"), C("#4E4A62"), 4, 14, 8, 20, p_lit=0.5, tanks=False)
    daibutsuden(Af, 220, 176, 80, 46)
    m = Af.a[..., 3] > 0
    Af.recolor(m, lambda x: x * 0.6 + np.array([40, 26, 40]))
    G = s["superficie"]
    m, prof = wakakusa_hill(G, r, 300, 198, C("#6A7A3A"), -260, 900)
    O = s["interactivos"]
    for x, f, st in ((380, 1, True), (440, -1, False), (500, 1, False)):
        m2 = deer(O, x, int(prof[x]) + 2, 1.3, f, stag=st, c=C("#2A2020"), spots=False)
    Li = s["iluminacion"]
    glow(Li, 520, 150, 120, C("#FFC880"), 50, 5, ry=60)
    At = s["atmosfera"]
    petals(At, r, 30, [C("#FFE0B0")], (0, 60, 640, 200))
    frames = []
    for k in range(4):
        f = Layer(120, 20)
        rr = random.Random(3)
        for j in range(30):
            x, y = rr.randrange(120), rr.randrange(20)
            if (j + k) % 3:
                f.px(x, y, C("#FFD890"))
        frames.append(f)
    s.anims["luces_ciudad"] = frames
    s.meta.setdefault("anim_pos", {})["luces_ciudad"] = [260, 164]
    s.meta.setdefault("anim_fps", {})["luces_ciudad"] = 2
    s.meta["mugi_x"] = 120
    s.meta["mugi_ground"] = int(prof[130]) + 2
    waka_zones(s, (int(prof[320]), 232))
    return s


LOC_WAKA = {
    "id": "location-015-monte-wakakusa", "chapter": 15, "region": "Nara", "name": "Monte Wakakusa", "name_ja": "若草山", "real_place": True,
    "summary": "Colina cubierta de pasto, de perfil suave en tres lomas, con ciervos y vista sobre la ciudad de Nara; en enero se quema el pasto en el festival Yamayaki con fuegos artificiales.",
    "research": ["Colina de 342 m cubierta de césped, con tres lomas", "Vista panorámica de Nara, Tōdai-ji y la llanura", "Yamayaki: quema del pasto en enero con fuegos artificiales"],
    "references": [
        {"title": "Japan Guide · Yamayaki (23 ene 2027)", "url": "https://www.japan-guide.com/e/e4118.html"},
        {"title": "Japan Travel · monte Wakakusa", "url": "https://www.japan.travel/en/spot/1007/"},
        {"title": "Wikipedia · Mount Wakakusa", "url": "https://en.wikipedia.org/wiki/Mount_Wakakusa"},
    ],
    "vocab": [["山", "やま", "montaña"], ["山頂", "さんちょう", "cima"], ["草", "くさ", "pasto"], ["火", "ひ", "fuego"]],
}
INFO_WAKA = {
    "a": {"title": "Vista desde la cima", "style": "autenticidad", "time": "día", "weather": "despejado",
          "description": "Ladera de pasto con un ciervo, cartel 若草山 y la ciudad de Nara con el Gran Salón y la pagoda en la bruma."},
    "b": {"title": "Yamayaki", "style": "cinematográfica", "time": "noche", "weather": "despejado",
          "description": "La colina ardiendo de noche con fuegos artificiales y la ciudad en silueta."},
    "c": {"title": "La montaña de tinta", "style": "aventura mágica", "time": "crepúsculo", "weather": "mágico",
          "description": "La colina es un gran trazo de tinta que escribe やま, con ciervos de tinta sobre la cresta."},
    "d": {"title": "Subida por las lomas", "style": "exploración RPG", "time": "día", "weather": "despejado",
          "description": "Nivel ancho: tres terrazas de pasto con escalones de madera y vallas, ciervo, cartel 山頂 y mirador como salida."},
    "e": {"title": "Atardecer en la cima", "style": "premium", "time": "atardecer", "weather": "despejado",
          "description": "Ciervos a contraluz, ciudad que se enciende con luces animadas y montes violetas."},
}

LOCS = [(LOC_PARK, {"a": park_a, "b": park_b, "c": park_c, "d": park_d, "e": park_e}, INFO_PARK),
        (LOC_TODAI, {"a": todai_a, "b": todai_b, "c": todai_c, "d": todai_d, "e": todai_e}, INFO_TODAI),
        (LOC_KASU, {"a": kasu_a, "b": kasu_b, "c": kasu_c, "d": kasu_d, "e": kasu_e}, INFO_KASU),
        (LOC_NMACHI, {"a": nmachi_a, "b": nmachi_b, "c": nmachi_c, "d": nmachi_d, "e": nmachi_e}, INFO_NMACHI),
        (LOC_WAKA, {"a": waka_a, "b": waka_b, "c": waka_c, "d": waka_d, "e": waka_e}, INFO_WAKA)]
