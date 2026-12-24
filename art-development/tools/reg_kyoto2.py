"""Región 2 · Kioto (cont.). Capítulos 09 y 10: Gion y Kiyomizu-dera."""
import sys, math, random
sys.path.insert(0, "/home/user/ad/tools")
from pxl import *
from elem import *
from kyo_common import *
from reg_kyoto import inari_zones
from loc_asagao import city

GY = GROUND_Y


def machiya_row(L, rng, x0, x1, base, lit=False, red_every=4, two=True):
    x = x0
    i = 0
    while x < x1:
        w = rng.randint(54, 76)
        machiya(L, rng, x, x + w, base, two=two, red_wall=(i % red_every == 2), lit=lit, lantern_text=True)
        x += w + 2
        i += 1


def stone_pave(L, rng, y0, y1, c):
    flagstones(L, rng, y0, y1, c, dk(c, 0.35), sizes=(14, 26))


def yasaka_pagoda(L, cx, base, h, light=-1):
    """pagoda de Yasaka (Hōkan-ji): cinco pisos de madera oscura"""
    pagoda(L, cx, base, h * 0.42, h, 5, C("#6A4A34"), C("#4A4E58"), light=light)


def gion_a(seed=3101):
    """Hanamikoji al atardecer: machiya, inuyarai, faroles, adoquines"""
    s = Scene(640, 270, seed)
    r = s.rng
    sky(s["cielo"], [C("#4A5A7A"), C("#7A7A92"), C("#C89A88"), C("#EAC09A")], 0, 200)
    cloud_band(s["cielo"], r, 50, 10, (C("#8A7888"), C("#C8988A"), C("#F2C8A0")), 6)
    Pl = s["paisaje"]
    mountains_kyoto(Pl, r, 150, [C("#6A6A82"), C("#5E6078")], 40)
    yasaka_pagoda(Pl, 470, 170, 120, light=1)
    haze(Pl, 60, 170, C("#C89A88"), 90)
    A = s["arquitectura_principal"]
    machiya_row(A, r, -10, 650, 206, lit=True)
    G = s["superficie"]
    stone_pave(G, r, 206, 232, C("#8E8880"))
    F = s["primer_plano"]
    F.rect(0, 232, 640, 270, C("#5A544C"))
    F.rect(0, 232, 640, 234, C("#A49E94"))
    Li = s["iluminacion"]
    Li.fill(Li.mrect(0, 0, 640, 232), C("#FFB070"), 14)
    for x in range(10, 640, 64):
        glow(Li, x + 10, 186, 18, C("#FFD890"), 60, 4)
    s.meta["mugi_x"] = 120
    inari_zones(s, (206, 232))
    return s


def gion_b(seed=3102):
    """noche de lluvia: faroles reflejados en las losas mojadas, paraguas de papel"""
    s = Scene(640, 270, seed)
    r = s.rng
    sky(s["cielo"], [C("#0C1018"), C("#141A24"), C("#1C2230")], 0, 200)
    A = s["arquitectura_principal"]
    machiya_row(A, r, -10, 650, 206, lit=True)
    m = A.mrect(0, 0, 640, 270) & (A.a[..., 3] > 0)
    A.recolor(m, lambda x: x * 0.55)
    I = s["elementos_intermedios"]
    for x in range(30, 640, 90):
        chochin(I, x, 150, 12, 16, C("#F4E6C0"), C("#2A1E18"), lit=True)
    G = s["superficie"]
    stone_pave(G, r, 206, 232, C("#4A4A4E"))
    comp = s.composite()
    for y in range(207, 232):
        sy = 206 - (y - 206) * 2
        row = comp.a[max(0, sy)].astype(float)
        cur = G.a[y].astype(float)
        bright = (row[:, :3].sum(1) > 330)[:, None]
        cur[:, :3] = np.where(bright, cur[:, :3] * 0.6 + row[:, :3] * 0.4, cur[:, :3])
        G.a[y, :, :3] = cur[:, :3].astype(np.uint8)
    O = s["interactivos"]
    # paraguas de papel (wagasa) abierto, apoyado
    O.poly([(470, 186), (500, 176), (530, 186)], C("#C2463A"))
    for k in range(7):
        O.line([(500, 177), (472 + k * 9, 186)], dk(C("#C2463A"), 0.3))
    O.line([(500, 177), (500, 206)], C("#5A4232"))
    F = s["primer_plano"]
    F.rect(0, 232, 640, 270, C("#14161C"))
    At = s["atmosfera"]
    rain(At, r, 520, C("#9AAAC0"), 80, 6, 1)
    Li = s["iluminacion"]
    for x in range(30, 640, 90):
        glow(Li, x, 158, 30, C("#FFD890"), 80, 5)
    s.meta["mugi_x"] = 120
    inari_zones(s, (206, 232))
    return s


def gion_c(seed=3103):
    s = Scene(640, 270, seed)
    r = s.rng
    sky(s["cielo"], [C("#1A2030"), C("#2A2A40"), C("#4A3A4A")], 0, 200)
    S = s["cielo"]
    moon(S, 520, 40, 12, C("#F2EEDC"))
    Pl = s["paisaje"]
    yasaka_pagoda(Pl, 520, 206, 170)
    m = Pl.a[..., 3] > 0
    Pl.recolor(m, lambda x: x * 0.35 + 10)
    A = s["arquitectura_principal"]
    machiya_row(A, r, -10, 650, 206, lit=True)
    # faroles que se escapan volando como peces de tinta
    O = s["interactivos"]
    for k in range(7):
        x, y = 100 + k * 70, 60 + (k % 3) * 22
        chochin(O, x, y, 10, 13, C("#F4E6C0"), C("#141418"), lit=True)
        ink_stroke(O, [(x, y + 13), (x - 6, y + 22), (x + 4, y + 30)], 2, 1, C("#141418"))
        glow(O, x, y + 6, 14, C("#FFE6B0"), 60, 3)
    for i, ch in enumerate("ぎおん"):
        kana_glow(O, 280 + i * 40, 26, ch, C("#FFE6B0"), 16)
    G = s["superficie"]
    stone_pave(G, r, 206, 232, C("#6A6460"))
    F = s["primer_plano"]
    F.rect(0, 232, 640, 270, C("#1E1C20"))
    At = s["atmosfera"]
    ink_motes(At, r, 80, [C("#FFE6B0"), C("#8ED9CB")], (0, 20, 640, 220))
    s.meta["mugi_x"] = 120
    inari_zones(s, (206, 232))
    s.zone("enemigo", 360, 40, 460, 120, "faroles-pez de tinta")
    return s


def gion_d(seed=3104):
    """recorrido: Hanamikoji, tejados como plataformas y canal Shirakawa con el puente Tatsumi"""
    s = Scene(1000, 270, seed)
    r = s.rng
    sky(s["cielo"], [C("#6A90B8"), C("#94B0C8"), C("#D0D8D8")], 0, 200)
    Pl = s["paisaje"]
    mountains_kyoto(Pl, r, 150, [C("#6A7A6A"), C("#5A6A5A")], 30)
    A = s["arquitectura_principal"]
    machiya_row(A, r, -10, 560, 206, two=True)
    O = s["interactivos"]
    # cubos y bancos de madera (shōgi) frente a las casas
    for x in (150, 330):
        O.rect(x, 192, x + 40, 196, C("#C8402E"))  # banco con tela roja
        O.rect(x + 2, 196, x + 4, 206, C("#5A4232"))
        O.rect(x + 36, 196, x + 38, 206, C("#5A4232"))
    # canal Shirakawa con muro de piedra, sauces y puente Tatsumi
    I = s["elementos_intermedios"]
    I.rect(600, 206, 1000, 214, C("#7A766E"))
    water(I, 214, 232, (C("#2A4A4A"), C("#4A6E68"), C("#E8F0E8")), r)
    I.a[:, :600, 3] = 0
    V = s["vegetacion"]
    for x in (640, 760, 900):
        trunk(V, x, 206, 150, 4, C("#5A4A38"))
        for k in range(14):
            pts = [(x + (k - 7) * 3 + math.sin(t * 0.2) * 2, 150 + t * 3) for t in range(14)]
            V.line(pts, C("#7AAA5A") if k % 2 else C("#5E8A46"))
    ebm = O.mpoly([(800, 206), (860, 206), (850, 196), (810, 196)])
    O.fill(ebm, C("#B8B0A0"))
    O.rect(806, 190, 854, 192, C("#8A4A3A"))
    for x in range(806, 854, 8):
        O.rect(x, 190, x + 1, 196, C("#8A4A3A"))
    machiya(A, r, 870, 1000, 206, two=True, lit=False)
    O.rect(560, 176, 600, 192, C("#F4F1E9"))
    O.text(580, 184, "祇園", C("#1B1F27"), size=12, font=FONT_GOTHIC, anchor="mm", thresh=100)
    O.rect(579, 192, 581, 206, C("#5A4232"))
    for x, y in ((100, 196), (170, 186), (350, 186), (280, 140), (420, 140), (830, 186), (930, 196)):
        ink_blot(O, r, x, y, 4, C("#141820"), C("#8ED9CB"))
    G = s["superficie"]
    stone_pave(G, r, 206, 232, C("#8E8880"))
    F = s["primer_plano"]
    F.rect(0, 232, 1000, 270, C("#5A544C"))
    s.meta["mugi_x"] = 60
    s.zone("suelo", 0, 206, 1000, 232, "calle de piedra")
    s.zone("inicio", 20, 140, 70, 228, "inicio")
    s.zone("plataforma:tejados", 0, 140, 560, 152, "tejados bajos de las machiya")
    s.zone("plataforma:bancos", 150, 186, 370, 196, "bancos de madera")
    s.zone("interactivo:cartel", 560, 176, 600, 206, "cartel 祇園")
    s.zone("plataforma:puente", 800, 186, 860, 206, "puente Tatsumi")
    s.zone("combate", 380, 100, 640, 228, "cruce de la calle")
    s.zone("enemigo", 580, 110, 640, 206, "monstruo")
    s.zone("tinta", 90, 130, 940, 200, "gotas")
    s.zone("escritura", 560, 10, 940, 60, "cielo")
    s.zone("salida", 930, 160, 970, 206, "puerta de casa de té")
    s.meta["exit_rect"] = [934, 176, 966, 206]
    return s


def gion_e(seed=3105):
    """Shirakawa de noche con cerezos en flor iluminados y la pagoda de Yasaka al fondo"""
    s = Scene(640, 270, seed)
    r = s.rng
    sky(s["cielo"], [C("#101828"), C("#1A2438"), C("#2A3048")], 0, 200)
    stars(s["cielo"], r, 40, 80, [C("#DDE4F0")])
    Pl = s["paisaje"]
    mountains_kyoto(Pl, r, 160, [C("#1E2638"), C("#222A3C")], 26)
    Af = s["arquitectura_lejana"]
    yasaka_pagoda(Af, 120, 190, 150, light=1)
    glow(Af, 120, 120, 50, C("#FFD8A0"), 40, 4, ry=80)
    A = s["arquitectura_principal"]
    machiya_row(A, r, 200, 650, 190, lit=True)
    V = s["vegetacion"]
    pink = ramp(C("#F0B8C4"), 4, 0.4)
    for x in (230, 380, 540):
        tree_sakura(V, r, x, 196, 76, pink, C("#3A2A2A"))
    comp = s.composite()
    I = s["elementos_intermedios"]
    I.rect(0, 190, 640, 196, C("#6A665E"))
    water(I, 196, 206, (C("#141C28"), C("#22304A"), C("#F0B8C4")), r)
    G = s["superficie"]
    stone_pave(G, r, 206, 232, C("#5E5A56"))
    F = s["primer_plano"]
    F.rect(0, 232, 640, 270, C("#1A1A20"))
    At = s["atmosfera"]
    petals(At, r, 140, [C("#F0B8C4"), C("#F8DCE2")], (0, 0, 640, 260))
    Li = s["iluminacion"]
    for x in (230, 380, 540):
        glow(Li, x, 140, 50, C("#FFD8E0"), 50, 5)
    for x in range(210, 640, 64):
        glow(Li, x + 10, 170, 16, C("#FFD890"), 60, 4)
    frames = []
    for k in range(6):
        f = Layer(48, 48)
        for j in range(10):
            x = (j * 13 + k * 3) % 48
            y = (j * 7 + k * 8) % 48
            f.px(x, y, C("#F0B8C4"))
            f.px(x + 1, y, C("#F8DCE2"))
        frames.append(f)
    s.anims["petalos"] = frames
    s.meta.setdefault("anim_fps", {})["petalos"] = 8
    s.meta["mugi_x"] = 120
    inari_zones(s, (206, 232))
    return s


LOC_GION = {
    "id": "location-009-gion", "chapter": 9, "region": "Kioto", "name": "Gion (Hanamikoji y Shirakawa)", "name_ja": "祇園", "real_place": True,
    "summary": "Calle Hanamikoji con casas machiya de celosía de madera, cercas inuyarai de bambú, faroles y losas; el canal Shirakawa con sauces y la pagoda de Yasaka cerca.",
    "research": ["Machiya de dos pisos con kōshi (celosía), mushiko-mado y aleros de teja", "Inuyarai: cercas curvas de bambú al pie de las fachadas", "Canal Shirakawa con sauces, cerezos y el puente Tatsumi; pagoda de Yasaka (Hōkan-ji)"],
    "references": [
        {"title": "GLTJP · Hanamikoji-dori", "url": "https://www.gltjp.com/en/directory/item/12624/"},
        {"title": "Japan Experience · Gion", "url": "https://www.japan-experience.com/all-about-japan/kyoto/attractions-and-excursions/gion-kyoto"},
        {"title": "Wikipedia · Gion", "url": "https://en.wikipedia.org/wiki/Gion"},
    ],
    "vocab": [["祇園", "ぎおん", "Gion"], ["町家", "まちや", "casa de comerciantes"], ["雨", "あめ", "lluvia"], ["桜", "さくら", "cerezo"]],
}
INFO_GION = {
    "a": {"title": "Hanamikoji al atardecer", "style": "autenticidad", "time": "atardecer", "weather": "despejado",
          "description": "Fila de machiya con celosías, muros rojos de una casa de té, inuyarai, noren y faroles sobre losas de piedra."},
    "b": {"title": "Noche de lluvia", "style": "cinematográfica", "time": "noche", "weather": "lluvia",
          "description": "Faroles que se reflejan en las losas mojadas, fachadas en penumbra y un paraguas de papel rojo."},
    "c": {"title": "Faroles que vuelan", "style": "aventura mágica", "time": "noche", "weather": "mágico",
          "description": "Los faroles se escapan como peces de tinta bajo la luna; la pagoda en sombra y ぎおん en el cielo."},
    "d": {"title": "Calle y canal", "style": "exploración RPG", "time": "día", "weather": "despejado",
          "description": "Nivel ancho: tejados bajos y bancos como plataformas, cartel 祇園, canal Shirakawa con sauces y puente Tatsumi."},
    "e": {"title": "Shirakawa en flor", "style": "premium", "time": "noche", "weather": "primavera",
          "description": "Cerezos iluminados sobre el canal, pagoda de Yasaka al fondo, faroles y pétalos animados."},
}


# ============================================================ 10 · Kiyomizu-dera
def kiyomizu_main(L, cx, base, w, stage_h, light=-1, wood=C("#8A6444"), roofc=C("#5A4636")):
    """sala principal con techo de corteza de ciprés y el escenario sobre la estructura kakezukuri"""
    stage_frame(L, cx - w * 0.5, cx + w * 0.3, base - stage_h, base, wood, step=11, beams=4)
    deck = base - stage_h
    L.rect(cx - w * 0.55, deck - 4, cx + w * 0.35, deck, C("#A88058"))
    L.rect(cx - w * 0.55, deck - 10, cx + w * 0.35, deck - 9, C("#6A4A34"))
    for x in range(int(cx - w * 0.55), int(cx + w * 0.35), 8):
        L.rect(x, deck - 10, x + 1, deck - 4, C("#6A4A34"))
    temple_hall(L, cx + w * 0.1, deck - 4, w * 0.95, w * 0.42, C("#C8A880"), C("#8A5A3A"), roofc, light=light, roof_scale=0.55)


def niomon(L, cx, base, w, light=-1):
    m = L.mrect(cx - w / 2, base - w * 0.55, cx + w / 2, base)
    shade_form(L, m, VERM, light=(light, 0), hi=0.12, lo=0.25)
    L.rect(cx - w * 0.15, base - w * 0.4, cx + w * 0.15, base, C("#3A2A24"))
    L.rect(cx - w / 2, base - w * 0.32, cx + w / 2, base - w * 0.3, C("#F2E8D8"))
    roof(L, cx - w * 0.62, cx + w * 0.62, base - w * 0.55, w * 0.32, ramp(C("#5A606A"), 4, 0.4), up=4, ridge_w=0.5, thick=2)


def kiyo_hill(L, rng, base, top_y, pal):
    m, ys = ridge(L, rng, base, base - top_y, 120, pal[1], None, octaves=2)
    for _ in range(220):
        x = rng.randrange(L.w)
        if ys[x] < base:
            y = rng.randint(int(ys[x]) + 2, int(base))
            L.ell(x, y, rng.randint(3, 6), rng.randint(2, 4), rng.choice(pal))


def kiyo_a(seed=3201):
    """otoño: el escenario sobre los arces visto desde Okunoin"""
    s = Scene(640, 270, seed)
    r = s.rng
    sky(s["cielo"], [C("#7AA6CE"), C("#A0C0D8"), C("#D2DEE2")], 0, 200)
    cloud_band(s["cielo"], r, 40, 12, (C("#B8C6D0"), C("#E6ECF0"), C("#FFFFFF")), 5)
    Pl = s["paisaje"]
    kiyo_hill(Pl, r, 200, 90, [C("#5E7A4A"), C("#4E6A40"), C("#C8582E"), C("#D88A3A")])
    Af = s["arquitectura_lejana"]
    pagoda(Af, 560, 150, 46, 80, 3, VERM, C("#5A606A"))
    for k in range(5):
        foliage(Af, r, 520 + k * 20, 156, 16, 8, ramp(C("#4E6A40"), 4, 0.45))
    A = s["arquitectura_principal"]
    kiyomizu_main(A, 300, 190, 220, 80)
    V = s["vegetacion"]
    for x in range(0, 640, 34):
        maple(V, r, x, 206, r.randint(40, 60), r.choice([C("#C8402E"), C("#D8602E"), C("#E89A3A")]))
    G = s["superficie"]
    flagstones(G, r, 206, 230, C("#A49C8E"), C("#6E665C"))
    F = s["primer_plano"]
    F.rect(0, 230, 640, 270, C("#4A3A30"))
    At = s["atmosfera"]
    petals(At, r, 50, [C("#C8402E"), C("#E89A3A")], (0, 40, 640, 220))
    s.meta["mugi_x"] = 120
    inari_zones(s, (206, 230))
    return s


def kiyo_b(seed=3202):
    """iluminación nocturna de otoño con el haz de luz azul en el cielo"""
    s = Scene(640, 270, seed)
    r = s.rng
    sky(s["cielo"], [C("#060A16"), C("#0E1426"), C("#18203A")], 0, 200)
    stars(s["cielo"], r, 50, 90, [C("#C8D4E8")])
    Af = s["arquitectura_lejana"]
    Af.poly([(470, 110), (478, 110), (600, 0), (560, 0)], C("#7AB8F0"), 70)  # haz de luz
    Af.poly([(471, 110), (476, 110), (585, 0), (575, 0)], C("#BFE0FF"), 90)
    Pl = s["paisaje"]
    kiyo_hill(Pl, r, 206, 110, [C("#3A1E1A"), C("#5A2A20"), C("#A03A24"), C("#C8602E")])
    A = s["arquitectura_principal"]
    kiyomizu_main(A, 260, 196, 230, 84)
    pagoda(A, 470, 160, 40, 74, 3, VERM, C("#4A4E58"))
    for k in range(5):
        foliage(A, r, 430 + k * 20, 166, 16, 8, ramp(C("#5A2A20"), 4, 0.45))
    Li = s["iluminacion"]
    glow(Li, 260, 120, 140, C("#FFC880"), 50, 5, ry=80)
    Li.fill(Li.mrect(0, 140, 640, 210), C("#E8603A"), 22)
    G = s["superficie"]
    flagstones(G, r, 206, 230, C("#4A4440"), C("#2A2624"))
    F = s["primer_plano"]
    F.rect(0, 230, 640, 270, C("#120E10"))
    for x in range(0, 640, 60):
        maple(F, r, x + 30, 270, 46, C("#7A2018"))
    s.meta["mugi_x"] = 520
    inari_zones(s, (206, 230))
    s.zone("inicio", 500, 140, 550, 226, "inicio")
    return s


def kiyo_c(seed=3203):
    s = Scene(640, 270, seed)
    r = s.rng
    sky(s["cielo"], [C("#E9E2D0"), C("#E2D8C6"), C("#D6CAB6")], 0, 200)
    Pl = s["paisaje"]
    for k in range(3):  # montañas en pinceladas
        ridge(Pl, r, 160 + k * 12, 40 - k * 8, 90, mix(C("#B8AE9E"), C("#6A6258"), k / 2))
    A = s["arquitectura_principal"]
    kiyomizu_main(A, 300, 196, 220, 84, wood=C("#3A3430"), roofc=C("#2A2624"))
    # el escenario cuelga sobre una cascada de tinta (Otowa) que se desborda
    O = s["interactivos"]
    for k in range(3):
        x = 330 + k * 14
        ink_stroke(O, [(x, 112), (x + 2, 150), (x - 2, 200)], 4, 2, C("#1A2428"), edge_c=C("#8ED9CB"))
    ink_blot(O, r, 346, 204, 18, C("#1A2428"), C("#8ED9CB"))
    kana_glow(O, 300, 40, "みず", C("#8ED9CB"), 16)
    V = s["vegetacion"]
    for x in range(0, 640, 50):
        maple(V, r, x, 206, 46, C("#C8402E"))
    m = V.a[..., 3] > 0
    V.recolor(m & V.mrect(320, 0, 640, 270), lambda x: x.mean(1, keepdims=True) * np.ones((1, 3)) * 0.4 + 120)
    G = s["superficie"]
    flagstones(G, r, 206, 230, C("#B8B0A0"), C("#7E766A"))
    F = s["primer_plano"]
    F.rect(0, 230, 640, 270, C("#C8BCA8"))
    At = s["atmosfera"]
    ink_motes(At, r, 70, [C("#8ED9CB"), C("#1A2428")], (0, 0, 640, 220))
    s.meta["mugi_x"] = 120
    inari_zones(s, (206, 230))
    s.zone("enemigo", 320, 120, 380, 206, "cascada de tinta")
    return s


def kiyo_d(seed=3204):
    """subida: Niōmon, escaleras, pagoda y el escenario como meta"""
    s = Scene(1000, 270, seed)
    r = s.rng
    sky(s["cielo"], [C("#7AA6CE"), C("#A0C0D8"), C("#D2DEE2")], 0, 200)
    Pl = s["paisaje"]
    city(Pl, r, 186, [C("#9AA8B4"), C("#A4B0BA")], C("#DDE4EA"), C("#9AA6B0"), 6, 20, 12, 26, p_lit=0.2, tanks=False, red_lights=False)
    haze(Pl, 120, 186, C("#DCE4E8"), 150)
    A = s["arquitectura_principal"]
    niomon(A, 140, 206, 90)
    O = s["interactivos"]
    stone_steps(O, 220, 420, 206, 7, 7, 26, C("#A49C8E"))
    O.rect(402, 157, 620, 206, C("#8A8274"))
    pagoda(A, 520, 157, 40, 76, 3, VERM, C("#5A606A"))
    kiyomizu_main(A, 820, 206, 240, 70)
    # pasarela de madera hacia el escenario
    O.rect(620, 134, 700, 138, C("#A88058"))
    for x in range(622, 700, 12):
        O.rect(x, 138, x + 3, 206, C("#7A5A3E"))
    O.rect(420, 140, 460, 156, C("#F4F1E9"))
    O.text(440, 148, "清水寺", C("#1B1F27"), size=11, font=FONT_GOTHIC, anchor="mm", thresh=100)
    for x, y in ((80, 196), (260, 190), (330, 176), (460, 146), (580, 146), (650, 124), (760, 124)):
        ink_blot(O, r, x, y, 4, C("#141820"), C("#8ED9CB"))
    V = s["vegetacion"]
    for x in (30, 230, 940, 990):
        maple(V, r, x, 206, 50, C("#C8402E"))
    G = s["superficie"]
    flagstones(G, r, 206, 230, C("#A49C8E"), C("#6E665C"))
    F = s["primer_plano"]
    F.rect(0, 230, 1000, 270, C("#5A4A3C"))
    s.meta["mugi_x"] = 60
    s.zone("suelo", 0, 206, 1000, 230, "acceso")
    s.zone("inicio", 20, 140, 70, 226, "inicio")
    s.zone("interactivo:niomon", 95, 150, 185, 206, "Niōmon")
    s.zone("plataforma:escaleras", 220, 150, 420, 206, "escaleras de piedra")
    s.zone("plataforma:terraza", 402, 150, 620, 160, "terraza de la pagoda")
    s.zone("interactivo:cartel", 420, 140, 460, 156, "cartel 清水寺")
    s.zone("plataforma:pasarela", 620, 128, 700, 138, "pasarela al escenario")
    s.zone("combate", 700, 60, 940, 136, "escenario de madera")
    s.zone("enemigo", 880, 70, 940, 130, "monstruo")
    s.zone("tinta", 60, 110, 800, 200, "gotas")
    s.zone("escritura", 560, 4, 940, 40, "cielo")
    s.zone("salida", 950, 90, 990, 136, "salida del escenario")
    s.meta["exit_rect"] = [952, 96, 988, 136]
    return s


def kiyo_e(seed=3205):
    """primavera al amanecer: panorama de Kioto desde el escenario, cerezos y bruma"""
    s = Scene(640, 270, seed)
    r = s.rng
    sky(s["cielo"], [C("#6A86B0"), C("#A4B4CC"), C("#E8C8C0"), C("#F8E4C8")], 0, 200)
    cloud_band(s["cielo"], r, 50, 10, (C("#C8B0B8"), C("#EED8D0"), C("#FFF6EC")), 5)
    Pl = s["paisaje"]
    mountains_kyoto(Pl, r, 140, [C("#9AA0B8"), C("#8A92AC")], 24)
    city(Pl, r, 176, [C("#A8A8BC"), C("#B0AEC0")], C("#F8E8D0"), C("#A4A4B8"), 4, 16, 10, 22, p_lit=0.2, tanks=False, red_lights=False)
    haze(Pl, 90, 176, C("#F4DCD0"), 170)
    A = s["arquitectura_principal"]
    # el borde del escenario en primer plano (vemos desde el escenario mismo)
    A.rect(0, 196, 640, 206, C("#A88058"))
    A.rect(0, 186, 640, 188, C("#6A4A34"))
    for x in range(0, 640, 14):
        A.rect(x, 186, x + 2, 196, C("#6A4A34"))
    temple_hall(A, 560, 196, 220, 110, C("#C8A880"), C("#8A5A3A"), C("#5A4636"), light=1, roof_scale=0.55)
    pagoda(A, 120, 170, 44, 90, 3, VERM, C("#5A606A"))
    V = s["vegetacion"]
    pink = ramp(C("#F0B8C4"), 4, 0.4)
    for x in (220, 330):
        tree_sakura(V, r, x, 186, 60, pink, C("#5A4040"))
    G = s["superficie"]
    m = G.mrect(0, 206, 640, 230)
    G.grad(m, [C("#B89068"), C("#9A7654")], 206, 230)
    for x in range(0, 640, 5):
        G.rect(x, 206, x + 1, 230, C("#8A6648"))
    F = s["primer_plano"]
    stage_frame(F, 0, 640, 230, 270, C("#7A5A3E"), step=20, beams=2)
    At = s["atmosfera"]
    petals(At, r, 120, [C("#F0B8C4"), C("#F8DCE2")], (0, 20, 640, 230))
    Li = s["iluminacion"]
    Li.fill(Li.mrect(0, 0, 640, 230), C("#FFE0C8"), 18)
    s.meta["mugi_x"] = 300
    inari_zones(s, (206, 230))
    s.zone("inicio", 280, 140, 330, 226, "Mugi en el escenario")
    return s


LOC_KIYO = {
    "id": "location-010-kiyomizu-dera", "chapter": 10, "region": "Kioto", "name": "Kiyomizu-dera", "name_ja": "清水寺", "real_place": True,
    "summary": "Sala principal con techo de corteza de ciprés sobre un escenario de madera sostenido por una rejilla de pilares (kakezukuri), Niōmon y pagoda de tres pisos bermellón, con vistas sobre Kioto.",
    "research": ["Escenario sobre estructura kakezukuri de pilares y travesaños sin clavos", "Niōmon y pagoda de tres pisos bermellón", "Iluminación de otoño con haz de luz azul; cascada Otowa"],
    "references": [
        {"title": "Kiyomizu-dera · sitio oficial", "url": "https://www.kiyomizudera.or.jp/en/learn"},
        {"title": "Agencia de Asuntos Culturales · Kiyomizu-dera", "url": "https://online.bunka.go.jp/suisensyo/kyoto/MAINTEXT/3b-D.html"},
        {"title": "World History · Kiyomizu-dera", "url": "https://www.worldhistory.org/Kiyomizu-dera"},
    ],
    "vocab": [["寺", "てら", "templo budista"], ["清水", "きよみず", "agua pura"], ["水", "みず", "agua"], ["門", "もん", "puerta"]],
}
INFO_KIYO = {
    "a": {"title": "El escenario en otoño", "style": "autenticidad", "time": "día", "weather": "otoño",
          "description": "La sala sobre su rejilla de pilares, colina con arces, pagoda de tres pisos y sendero de losas."},
    "b": {"title": "Iluminación nocturna", "style": "cinematográfica", "time": "noche", "weather": "otoño",
          "description": "Templo iluminado con el haz de luz azul cruzando el cielo y arces rojos encendidos."},
    "c": {"title": "Cascada de tinta", "style": "aventura mágica", "time": "día", "weather": "mágico",
          "description": "Pintura de tinta: el escenario derrama una cascada de tinta con bordes menta y la palabra みず."},
    "d": {"title": "La subida al escenario", "style": "exploración RPG", "time": "día", "weather": "despejado",
          "description": "Nivel ancho: Niōmon, escaleras, terraza de la pagoda, cartel 清水寺 y pasarela hasta el escenario como arena final."},
    "e": {"title": "Amanecer de primavera", "style": "premium", "time": "amanecer", "weather": "primavera",
          "description": "Desde el propio escenario: panorama brumoso de Kioto, cerezos, pagoda y la estructura de madera en primer plano."},
}

LOCS = [(LOC_GION, {"a": gion_a, "b": gion_b, "c": gion_c, "d": gion_d, "e": gion_e}, INFO_GION),
        (LOC_KIYO, {"a": kiyo_a, "b": kiyo_b, "c": kiyo_c, "d": kiyo_d, "e": kiyo_e}, INFO_KIYO)]
