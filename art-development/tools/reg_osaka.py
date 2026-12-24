"""Región 1 · Osaka. Capítulos 01 a 05."""
import sys, math, random
sys.path.insert(0, "/home/user/ad/tools")
from pxl import *
from elem import *
from loc_asagao import (city, canopy, column, train, screen_doors, floor, platform_face, tracks, station_sign,
                        exit_sign, ticket_gate, low_town, back_wall)

GY = GROUND_Y
JRW_BLUE = C("#0072BC")
LOOP_ORANGE = C("#F08A24")


# =========================================================== utilidades comunes de Osaka
def big_roof(L, y_edge, y_top, steel, glass, alpha=110, rib=40):
    """gran cubierta arqueada de Osaka Station City (vista lateral): arco con cerchas y paneles de vidrio"""
    W = L.w
    xs = np.arange(W)
    yarc = y_top + (y_edge - y_top) * ((xs - W / 2) / (W / 2)) ** 2 * 0.6
    yy = np.arange(L.h)[:, None]
    band = (yy >= yarc[None, :]) & (yy < (yarc + 14)[None, :])
    above = yy < yarc[None, :]
    L.fill(above, glass, alpha)
    L.fill(band, steel)
    L.fill(band & (yy < (yarc + 2)[None, :]), lt(steel, 0.25))
    L.fill(band & (yy >= (yarc + 12)[None, :]), dk(steel, 0.35))
    # celosía en la banda
    for x in range(0, W, 7):
        y0 = int(yarc[min(W - 1, x)])
        L.line([(x, y0 + 2), (x + 7, y0 + 12)], dk(steel, 0.25))
    # costillas de vidrio
    for x in range(rib // 2, W, rib):
        y0 = int(yarc[x])
        L.line([(x, 0), (x, y0)], steel)
        L.line([(x + 1, 0), (x + 1, y0)], lt(steel, 0.2))
    for y in range(6, int(yarc.max()), 18):
        m = above & (yy == y)
        L.fill(m, steel)
    return yarc


def neon_sign(L, x, y, w, h, c, text=None, size=12, vertical=False, frame=(30, 26, 34), font=FONT_GOTHIC, glow_a=80):
    m = L.mrect(x, y, x + w, y + h)
    L.fill(m, frame)
    L.fill(outline_of(m), c)
    L.fill(outline_of(erode(m, 2)), dk(c, 0.3))
    if text:
        if vertical:
            step = size + 1
            for i, ch in enumerate(text):
                L.text(x + w / 2, y + 4 + size / 2 + i * step, ch, lt(c, 0.25), size=size, font=font, anchor="mm", thresh=105)
        else:
            L.text(x + w / 2, y + h / 2, text, lt(c, 0.25), size=size, font=font, anchor="mm", thresh=105)
    glow(L, x + w / 2, y + h / 2, max(w, h) * 0.9, c, glow_a, 4, ry=max(w, h) * (0.9 if vertical else 0.6))


def chochin_row(L, x0, x1, y, c, dark, step=14, w=9, h=12, lit=True, text=None):
    L.line([(x0, y), (x1, y)], dark)
    i = 0
    for x in range(int(x0) + 4, int(x1), step):
        chochin(L, x, y + 1, w, h, c, dark, lit=lit)
        i += 1


def building_face(L, rng, x0, x1, top, base, c, win, dark_win, p_lit=0.5, cols=2, signs=None):
    m = L.mrect(x0, top, x1, base)
    shade_form(L, m, c, light=(-1, 0), hi=0.12, lo=0.22)
    window_grid(L, x0 + 3, top + 4, x1 - 3, base - 8, 3, 4, 2, win, dark_win, rng, p_lit)
    L.rect(x0, top, x1, top + 2, dk(c, 0.3))


# =========================================================== 01 · Estación de Osaka
def osaka_station_base(s, r, P, roof_alpha=110, train_x=(-20, 340), lit=False, sign_x=470):
    big_roof(s["arquitectura_lejana"], 70, 18, P["steel"], P["glass"], roof_alpha)
    A = s["arquitectura_principal"]
    canopy(A, 0, s.w, 74, 10, P["steel2"], P["roof"], P["lamp"], lamp_step=56)
    for x in range(80, s.w, 200):
        column(A, x, 88, 206, P["steel2"], 5)
    train(A, train_x[0], train_x[1], 206, P["body"], LOOP_ORANGE, dk(LOOP_ORANGE, 0.3), P["glass2"], r, doors_open=2, lit=lit)
    station_sign(A, sign_x, 110, C("#F4F1E9"), JRW_BLUE, C("#1B1F27"), kana="おおさか", kanji="大阪", romaji="Ōsaka", code="JR-O11")


def osaka_station_a(seed=1101):
    s = Scene(640, 270, seed)
    r = s.rng
    P = dict(steel=C("#8A96A6"), glass=C("#B9D3E3"), steel2=C("#6F7C8E"), roof=C("#4A5568"), lamp=(255, 250, 230),
             body=C("#CDD3DA"), glass2=C("#5F7891"))
    sky(s["cielo"], [C("#6FA4D0"), C("#8DB8DC"), C("#B4D0E6"), C("#DDE8EE")], 0, 200)
    cloud_band(s["cielo"], r, 40, 12, (C("#B6C8D8"), C("#E4ECF2"), C("#FFFFFF")), 6)
    # torres de Umeda detrás del techo
    Pl = s["paisaje"]
    city(Pl, r, 190, [C("#7C93AA"), C("#88A0B6"), C("#6F86A0")], C("#C9DCE8"), C("#6A8098"), 50, 150, 26, 60, p_lit=0.4, tanks=False)
    haze(Pl, 40, 190, C("#C8DCEA"), 120)
    osaka_station_base(s, r, P)
    I = s["elementos_intermedios"]
    screen_doors(I, 340, 640, 168, 206, C("#6F7C8E"), C("#C6CCD4"), C("#7F96AE"))
    I.rect(380, 194, 420, 197, C("#3E6FA6"))  # banco azul JR West
    I.rect(382, 197, 384, 206, C("#4A4E58"))
    I.rect(416, 197, 418, 206, C("#4A4E58"))
    # tablero de salidas
    I.rect(250, 96, 330, 112, C("#141A24"))
    I.text(266, 104, "環状線", LOOP_ORANGE, size=10, font=FONT_GOTHIC, anchor="mm", thresh=100)
    I.text(306, 104, "10:24", C("#9FE07A"), size=9, font=FONT_GOTHIC, anchor="mm", thresh=100)
    I.rect(289, 88, 290, 96, C("#2A303A"))
    G = s["superficie"]
    floor(G, r, 206, 229, C("#9A9C9E"), C("#E8C34A"), C("#ECE8DE"))
    platform_face(G, 229, 246, C("#76787E"))
    tracks(s["primer_plano"], 246, 270, C("#56504C"), C("#5E5248"), C("#9AA0A8"))
    Li = s["iluminacion"]
    # luz cenital filtrada por el vidrio: franjas
    for x in range(0, 640, 40):
        Li.poly([(x + 20, 80), (x + 30, 80), (x + 46, 206), (x + 34, 206)], C("#FFFFFF"), 18)
    s.meta["mugi_x"] = 150
    _station_zones(s, 600)
    s.meta["exit_rect"] = [596, 168, 632, 206]
    return s


def _station_zones(s, xg):
    s.zone("suelo", 0, 206, s.w, 229, "andén")
    s.zone("inicio", 40, 150, 100, 222, "puerta del tren")
    s.zone("combate", int(s.w * 0.4), 120, int(s.w * 0.75), 224, "andén despejado")
    s.zone("enemigo", int(s.w * 0.62), 130, int(s.w * 0.75), 210, "aparición del monstruo")
    s.zone("tinta", int(s.w * 0.45), 196, int(s.w * 0.62), 214, "gotas de tinta")
    s.zone("escritura", int(s.w * 0.3), 20, int(s.w * 0.65), 70, "lienzo de hiragana (bajo el arco)")
    s.zone("salida", xg - 10, 160, xg + 34, 222, "puerta / torniquete")


def osaka_station_b(seed=1102):
    """noche desde el puente Toki no Hiroba, trenes iluminados abajo"""
    s = Scene(640, 270, seed)
    r = s.rng
    sky(s["cielo"], [C("#0B1424"), C("#122036"), C("#1C2E48")], 0, 200)
    stars(s["cielo"], r, 40, 60, [C("#C9D6E6")])
    Pl = s["paisaje"]
    city(Pl, r, 200, [C("#17243A"), C("#1B2A42")], C("#9FC6E6"), C("#22314A"), 60, 160, 26, 60, p_lit=0.3, tanks=False)
    big_roof(s["arquitectura_lejana"], 60, 10, C("#3A4A60"), C("#2A4466"), 90)
    Af = s["arquitectura_lejana"]
    for x in range(30, 640, 40):  # luces del techo
        glow(Af, x, 22 + int(((x - 320) / 320) ** 2 * 30), 5, C("#FFE4A8"), 120, 3)
    A = s["arquitectura_principal"]
    # trenes en dos vías por debajo del puente (vista en contrapicado lateral)
    train(A, -30, 300, 180, C("#7E8896"), LOOP_ORANGE, dk(LOOP_ORANGE, 0.3), C("#2A3242"), r, lit=True, h=70)
    train(A, 320, 680, 186, C("#8A929E"), JRW_BLUE, C("#2C4E7A"), C("#2A3242"), r, lit=True, h=66)
    # barandilla de vidrio del puente
    I = s["elementos_intermedios"]
    I.rect(0, 176, 640, 206, C("#7FA8C8"), 60)
    I.rect(0, 175, 640, 177, C("#C9D3DE"))
    for x in range(0, 640, 30):
        I.rect(x, 177, x + 2, 206, C("#5A6878"))
    # reloj dorado del Toki no Hiroba
    O = s["interactivos"]
    O.rect(486, 96, 488, 176, C("#5A5040"))
    O.ell(487, 92, 14, 14, C("#C99A3E"))
    O.ell(487, 92, 11, 11, C("#F4F1E9"))
    for k in range(12):
        a = k / 12 * math.tau
        O.px(487 + math.cos(a) * 9, 92 + math.sin(a) * 9, C("#3A3020"))
    O.line([(487, 92), (487, 85)], C("#2A2018"))
    O.line([(487, 92), (492, 94)], C("#2A2018"))
    glow(O, 487, 92, 26, C("#F2C46D"), 70, 4)
    G = s["superficie"]
    m = G.mrect(0, 206, 640, 230)
    G.grad(m, [C("#5A6070"), C("#3E4452"), C("#2C3240")], 206, 230)
    for x in range(0, 640, 16):
        G.rect(x, 206, x + 1, 230, C("#4A5060"))
    G.rect(0, 206, 640, 207, C("#9AA4B4"))
    F = s["primer_plano"]
    F.rect(0, 230, 640, 270, C("#141A26"))
    F.rect(0, 230, 640, 232, C("#2A3446"))
    for x in range(10, 640, 120):  # macetas
        foliage(F, r, x + 20, 228, 16, 8, ramp(C("#2E5A48"), 4, 0.5))
    Li = s["iluminacion"]
    Li.fill(Li.mrect(0, 140, 640, 206), C("#F2C46D"), 18)
    for x in range(0, 640, 64):
        glow(Li, x + 30, 150, 28, C("#FFD8A0"), 50, 4, ry=18)
    s.meta["mugi_x"] = 120
    _station_zones(s, 560)
    s.zone("interactivo:reloj", 470, 76, 504, 176, "reloj del Toki no Hiroba")
    s.meta["exit_rect"] = [556, 160, 596, 206]
    return s


def osaka_station_c(seed=1103):
    s = Scene(640, 270, seed)
    r = s.rng
    sky(s["cielo"], [C("#14323A"), C("#1E4A50"), C("#2E6A66"), C("#5A9A8A"), C("#A8D2BA")], 0, 200)
    S = s["cielo"]
    # el techo de vidrio se convierte en hoja de papel con kana flotando
    for i, ch in enumerate("おおさか"):
        kana_glow(S, 140 + i * 110, 34 + (i % 2) * 10, ch, C("#CFF3E4"), 16)
    Pl = s["paisaje"]
    city(Pl, r, 196, [C("#244A50"), C("#2A545A")], C("#BFEFE3"), C("#2E5A60"), 40, 120, 26, 60, p_lit=0.35, tanks=False)
    haze(Pl, 60, 196, C("#8FCBB8"), 140)
    P = dict(steel=C("#3E6A6E"), glass=C("#9FD6C6"), steel2=C("#4A7276"), roof=C("#2E4E52"), lamp=(200, 245, 232),
             body=C("#D0D6D8"), glass2=C("#4E7488"))
    osaka_station_base(s, r, P, roof_alpha=70, train_x=(300, 680))
    V = s["vegetacion"]
    # tinta que fluye del techo como enredaderas de jade
    for x in (80, 280, 480):
        pts = [(x + math.sin(k * 0.3) * 4, 88 + k * 3) for k in range(38)]
        ink_stroke(V, pts, 3, 1, C("#1A2A2E"), edge_c=C("#5FC9B7"))
    O = s["interactivos"]
    # vagón de tinta: silueta borrosa del tren que se va desdibujando
    for k in range(10):
        x = 40 + k * 22
        O.rect(x, 126, x + 18, 206, C("#0E1618"), max(20, 200 - k * 18))
    ink_blot(O, r, 200, 204, 14, C("#0E1618"), C("#5FC9B7"))
    O.rect(150, 150, 190, 180, C("#F4F1E9"))  # foto del álbum
    O.rect(153, 153, 187, 174, C("#A8B0A8"))
    glow(O, 170, 165, 30, C("#8ED9CB"), 70, 4)
    G = s["superficie"]
    floor(G, r, 206, 229, C("#8A9894"), C("#E8C34A"), C("#E9E6DE"))
    platform_face(G, 229, 246, C("#5A6A68"))
    water(s["primer_plano"], 246, 270, (C("#0E2024"), C("#1C3A3E"), C("#8ED9CB")), r)
    At = s["atmosfera"]
    ink_motes(At, r, 110, [C("#8ED9CB"), C("#F2C46D"), C("#CFF3E4")], (0, 20, 640, 240))
    s.meta["mugi_x"] = 260
    _station_zones(s, 600)
    s.zone("foto", 150, 150, 190, 180, "foto descolorida del tren")
    s.zone("inicio", 240, 150, 290, 222, "Mugi llega")
    s.meta["exit_rect"] = [40, 126, 260, 206]
    return s


def osaka_station_d(seed=1104):
    """vestíbulo con torniquetes JR West, tiendas y escalera al andén"""
    s = Scene(1000, 270, seed)
    r = s.rng
    S = s["cielo"]
    S.fill(S.mrect(0, 0, 1000, 270), C("#3A4658"))
    A = s["arquitectura_lejana"]
    # muro del vestíbulo con paneles y carteles de salida
    A.rect(0, 30, 1000, 206, C("#C9CCD0"))
    for x in range(0, 1000, 50):
        A.rect(x, 30, x + 1, 206, C("#AEB2B8"))
    for x in range(0, 1000, 125):
        A.rect(x, 46, x + 10, 206, C("#B4B8BE"))
        A.rect(x, 46, x + 2, 206, C("#D6D9DE"))
    for x in range(30, 1000, 125):
        A.rect(x + 20, 70, x + 56, 120, C("#2E3E58"))
        A.rect(x + 22, 72, x + 54, 104, r.choice([C("#E8A06A"), C("#6FA8C8"), C("#8EC09A"), C("#D88A9A")]))
        A.rect(x + 22, 106, x + 54, 118, C("#F4F1E9"))
    A.rect(0, 30, 1000, 46, C("#2A3446"))
    for x, t in ((60, "中央口"), (420, "御堂筋口"), (800, "桜橋口")):
        A.rect(x, 33, x + 84, 44, C("#1B2230"))
        A.rect(x + 2, 34, x + 16, 43, C("#F8CE3C"))
        A.text(x + 9, 38, "出", C("#1B1F27"), size=9, font=FONT_GOTHIC, anchor="mm", thresh=100)
        A.text(x + 50, 38, t, C("#F4F1E9"), size=10, font=FONT_GOTHIC, anchor="mm", thresh=100)
    Am = s["arquitectura_principal"]
    canopy(Am, 0, 1000, 0, 24, C("#8A929E"), C("#5A6372"), (255, 250, 230), lamp_step=40)
    # tienda de ekiben y kiosco
    for x0, x1, c, t in ((110, 230, C("#7A4A32"), "駅弁"), (520, 620, C("#2E5E7A"), "売店")):
        Am.rect(x0, 120, x1, 206, C("#E9E2D2"))
        Am.rect(x0, 112, x1, 126, c)
        Am.text((x0 + x1) / 2, 119, t, C("#F4F1E9"), size=12, font=FONT_GOTHIC, anchor="mm", thresh=100)
        Am.rect(x0 + 6, 160, x1 - 6, 172, C("#BFA888"))
        for k in range(int(x0) + 10, int(x1) - 10, 12):
            Am.rect(k, 152, k + 8, 160, r.choice([C("#D9A55A"), C("#C2563F"), C("#6F9F5A"), C("#F2E6C8")]))
        noren(Am, x0 + 4, x1 - 4, 126, 14, c, 4)
    O = s["interactivos"]
    # taquillas (coin lockers) como plataformas
    for k in range(3):
        m = O.mrect(300 + k * 22, 160, 300 + k * 22 + 20, 206)
        shade_form(O, m, C("#8FA6B8"), light=(-1, -1), hi=0.2, lo=0.25)
        for yy in (170, 184, 198):
            O.rect(300 + k * 22 + 2, yy, 300 + k * 22 + 18, yy + 1, C("#6A7E90"))
    # escalera hacia el andén (sube a la izquierda)
    for i in range(7):
        m = O.mrect(380 + i * 8, 206 - (7 - i) * 6, 440, 206)
    for i in range(7):
        x = 432 - i * 8
        y = 206 - (i + 1) * 6
        m = O.mrect(x - 8, y, x, 206)
        shade_form(O, m, C("#A4A8AE"), light=(0, -1), hi=0.2, lo=0.2)
        O.rect(x - 8, y, x, y + 1, C("#E8C34A"))
    # fila de torniquetes
    for k, gx in enumerate((700, 740, 820, 860)):
        ticket_gate(O, gx, 206, C("#CDD0D6"), C("#E8EAEE"), C("#3C7FD1"), C("#F2A65A"))
    # hueco donde falta un torniquete
    for y in range(180, 206, 3):
        O.px(782, y, C("#8ED9CB"))
        O.px(812, y, C("#8ED9CB"))
    for x, y in ((150, 190), (330, 150), (352, 150), (400, 196), (480, 196), (560, 196), (650, 196)):
        ink_blot(O, r, x, y, 4, C("#141820"), C("#8ED9CB"))
    G = s["superficie"]
    m = G.mrect(0, 206, 1000, 270)
    G.grad(m, [C("#B8B4AC"), C("#A49F96"), C("#8E897F")], 206, 270)
    for y in range(212, 270, 8):
        G.rect(0, y, 1000, y + 1, C("#9A958C"))
    for x in range(0, 1000, 24):
        G.rect(x, 206, x + 1, 270, C("#A8A39A"))
    G.rect(0, 222, 1000, 226, C("#E8C34A"))  # guía táctil
    Li = s["iluminacion"]
    for x in range(20, 1000, 40):
        glow(Li, x + 7, 30, 16, (255, 248, 220), 50, 3, ry=8)
    s.meta["mugi_x"] = 60
    s.zone("suelo", 0, 206, 1000, 226, "vestíbulo")
    s.zone("inicio", 20, 150, 70, 222, "entrada al vestíbulo")
    s.zone("interactivo:tienda", 110, 112, 230, 206, "ekiben: vocabulario de comida")
    s.zone("plataforma:taquillas", 300, 156, 364, 206, "taquillas")
    s.zone("plataforma:escalera", 376, 164, 440, 206, "escalera")
    s.zone("combate", 450, 110, 690, 224, "zona amplia del vestíbulo")
    s.zone("enemigo", 620, 130, 690, 210, "monstruo")
    s.zone("tinta", 140, 140, 660, 200, "gotas")
    s.zone("escritura", 440, 50, 700, 110, "lienzo")
    s.zone("salida", 782, 160, 812, 206, "torniquete faltante")
    s.meta["exit_rect"] = [782, 176, 812, 206]
    return s


def osaka_station_e(seed=1105):
    """hora dorada: franjas de sombra de la gran cubierta, tres trenes a distintas profundidades"""
    s = Scene(640, 270, seed)
    r = s.rng
    sky(s["cielo"], [C("#3E5A84"), C("#7A86A4"), C("#D8A07A"), C("#F6C68A"), C("#FBE2B0")], 0, 200)
    cloud_band(s["cielo"], r, 50, 12, (C("#B88A80"), C("#E8B090"), C("#FFE0B8")), 6)
    Pl = s["paisaje"]
    city(Pl, r, 186, [C("#6A6A84"), C("#76728C")], C("#FFE0A8"), C("#6E6A84"), 60, 160, 26, 60, p_lit=0.3, tanks=False)
    haze(Pl, 40, 186, C("#F2C08E"), 150)
    Af = s["arquitectura_lejana"]
    yarc = big_roof(Af, 70, 18, C("#7A6E70"), C("#F6D6A8"), 80)
    train(Af, -10, 660, 176, C("#A9A6AA"), JRW_BLUE, C("#2C4E7A"), C("#5C6A80"), r, h=60)  # tren lejano
    A = s["arquitectura_principal"]
    canopy(A, 0, 640, 74, 10, C("#6E6670"), C("#4A4450"), (255, 236, 200), lamp_step=56)
    for x in (140, 360, 580):
        column(A, x, 88, 206, C("#6E6670"), 5, light=1)
    train(A, 380, 700, 206, C("#CFCBCB"), LOOP_ORANGE, dk(LOOP_ORANGE, 0.3), C("#6A7484"), r, doors_open=1)
    station_sign(A, 250, 112, C("#F4F1E9"), JRW_BLUE, C("#1B1F27"), kana="おおさか", kanji="大阪", romaji="Ōsaka", code="JR-O11")
    I = s["elementos_intermedios"]
    I.rect(40, 194, 84, 197, C("#3E6FA6"))
    I.rect(42, 197, 44, 206, C("#4A4E58"))
    I.rect(80, 197, 82, 206, C("#4A4E58"))
    vending(I, 92, 206, C("#E2DAD0"))
    G = s["superficie"]
    floor(G, r, 206, 229, C("#A49A94"), C("#E8C34A"), C("#F0E6D6"))
    platform_face(G, 229, 246, C("#7A706C"))
    tracks(s["primer_plano"], 246, 270, C("#5A4E48"), C("#5E5048"), C("#A09A98"))
    Li = s["iluminacion"]
    # franjas de luz dorada que atraviesan la cubierta
    for x in range(-120, 700, 46):
        Li.poly([(x, 0), (x + 18, 0), (x + 108, 229), (x + 90, 229)], C("#FFD69A"), 30)
    At = s["atmosfera"]
    petals(At, r, 50, [C("#FFE8C0"), C("#FFF4DC")], (0, 60, 640, 206))
    # palomas (animación) sobre la viga
    frames = []
    for k in range(4):
        f = Layer(16, 10)
        body = C("#8A8C94")
        f.ell(8, 6, 5, 3, body)
        f.ell(12, 3, 2, 2, body)
        f.px(14, 3, C("#E8B04A"))
        if k % 2:
            f.poly([(5, 5), (8, 0), (10, 5)], dk(body, 0.2))
        frames.append(f)
    s.anims["paloma"] = frames
    s.meta.setdefault("anim_pos", {})["paloma"] = [300, 76]
    s.meta.setdefault("anim_fps", {})["paloma"] = 4
    s.meta["mugi_x"] = 150
    _station_zones(s, 330)
    s.meta["exit_rect"] = [320, 160, 360, 206]
    return s


LOC_STATION = {
    "id": "location-001-estacion-de-osaka", "chapter": 1, "region": "Osaka", "name": "Estación de Osaka", "name_ja": "大阪駅",
    "real_place": True,
    "summary": "Andenes bajo la gran cubierta arqueada de Osaka Station City, con trenes de la línea circular (naranja) y señalización de JR West.",
    "research": ["Gran techo de vidrio y acero que cubre los andenes; plaza elevada Toki no Hiroba con relojes", "Línea circular de Osaka: color naranja", "JR West usa azul corporativo en señalización"],
    "references": [
        {"title": "Osaka Info · Osaka Station City", "url": "https://osaka-info.jp/experience/en/osaka/spot/544"},
        {"title": "Japan Guide · Osaka Station", "url": "https://www.japan-guide.com/e/e4020.html"},
        {"title": "Muza-chan · techo de vidrio de la estación de Osaka", "url": "https://muza-chan.net/japan/index.php/blog/japanese-modern-architecture-osaka-station-glass-roof"},
    ],
    "vocab": [["駅", "えき", "estación"], ["電車", "でんしゃ", "tren"], ["大阪", "おおさか", "Osaka"], ["出口", "でぐち", "salida"], ["駅弁", "えきべん", "comida de estación"]],
}
INFO_STATION = {
    "a": {"title": "Mañana bajo la gran cubierta", "style": "autenticidad", "time": "mañana", "weather": "despejado",
          "description": "Andén bajo el arco de vidrio, tren de la línea circular con franja naranja, cartel おおさか con banda azul de JR West, tablero 環状線 y torres de Umeda difuminadas."},
    "b": {"title": "Noche desde el puente", "style": "cinematográfica", "time": "noche", "weather": "despejado",
          "description": "Paseo sobre el puente de la plaza elevada, con barandilla de vidrio, reloj dorado y dos trenes iluminados pasando por debajo."},
    "c": {"title": "Tren que se borra", "style": "aventura mágica", "time": "crepúsculo", "weather": "mágico",
          "description": "La cubierta se vuelve papel con おおさか flotando, la tinta cae como enredadera de jade y el tren de la izquierda se deshace en manchas."},
    "d": {"title": "Vestíbulo de torniquetes", "style": "exploración RPG", "time": "interior", "weather": "interior",
          "description": "Nivel ancho: salidas 中央口, 御堂筋口 y 桜橋口, puesto de 駅弁 y 売店, taquillas como plataforma, escalera al andén y fila de torniquetes con el hueco."},
    "e": {"title": "Hora dorada en franjas", "style": "premium", "time": "atardecer", "weather": "despejado",
          "description": "Luz dorada que atraviesa la cubierta en franjas, tres planos de tren, palomas animadas sobre la viga y motas de polvo."},
}


# =========================================================== 02 · Dōtonbori
def canal_buildings(L, rng, x0, x1, base, pal, sign_cols, texts, top_min=40, top_max=110):
    """fachadas de Dōtonbori: pocas ventanas, carteles grandes que cubren el frente"""
    x = x0
    i = 0
    while x < x1:
        w = rng.randint(40, 66)
        top = rng.randint(top_min, top_max)
        c = rng.choice(pal)
        m = L.mrect(x, top, x + w, base)
        shade_form(L, m, c, light=(-1, 0), hi=0.1, lo=0.22)
        # ventanas solo en pisos altos
        window_grid(L, x + 4, top + 4, x + w - 4, top + 22, 4, 3, 4, C("#E9B86A"), dk(c, 0.3), rng, 0.35)
        # gran cartel horizontal con borde de bombillas
        sc = sign_cols[i % len(sign_cols)]
        by = top + 26
        bh = rng.randint(18, 28)
        if by + bh < base - 30:
            bm = L.mrect(x + 2, by, x + w - 2, by + bh)
            L.fill(bm, dk(sc, 0.55))
            L.fill(erode(bm, 2), dk(sc, 0.35))
            ol = outline_of(bm)
            xs = np.arange(L.w)[None, :] * np.ones((L.h, 1))
            L.fill(ol & ((xs.astype(int) % 2) == 0), lt(sc, 0.45))
            L.fill(ol & ((xs.astype(int) % 2) == 1), sc)
            t = texts[i % len(texts)]
            L.text(x + w / 2, by + bh / 2, t, lt(sc, 0.6), size=12, font=FONT_GOTHIC, anchor="mm", thresh=105)
            glow(L, x + w / 2, by + bh / 2, w * 0.6, sc, 60, 4, ry=bh)
        # cartel vertical saliente
        vt = texts[(i + 3) % len(texts)]
        if len(vt) <= 4 and rng.random() < 0.7:
            vc = sign_cols[(i + 2) % len(sign_cols)]
            neon_sign(L, x + w - 13, by + bh + 4, 11, 12 * len(vt) + 6, vc, vt, size=11, vertical=True, glow_a=60)
        # planta baja: entrada iluminada con noren
        L.rect(x + 4, base - 22, x + w - 4, base, C("#F2D9A0"))
        noren(L, x + 6, x + w - 6, base - 22, 9, rng.choice([C("#2E4A6A"), C("#7A2E2A"), C("#2E5A48")]), 3)
        L.rect(x, base - 24, x + w, base - 22, dk(c, 0.4))
        x += w + rng.randint(0, 2)
        i += 1


FOOD = ["たこ焼き", "ラーメン", "寿司", "串カツ", "お好み焼", "うどん", "焼肉", "ふぐ"]
NEON = [C("#E8594A"), C("#F2B23A"), C("#4FC9B6"), C("#E86FA0"), C("#6FA8E8"), C("#9FE07A")]


def ebisu_bridge(L, x0, x1, y, c, rail):
    m = L.mpoly([(x0, y), (x1, y), (x1 - 10, y + 22), (x0 + 10, y + 22)])
    L.fill(m, c)
    xs = np.arange(L.w)
    # arco inferior
    for x in range(int(x0) + 10, int(x1) - 10):
        t = (x - (x0 + 10)) / (x1 - x0 - 20)
        yb = y + 22 - math.sin(t * math.pi) * 10
        L.a[int(yb):int(y + 23), x, 3] = 0
    L.fill(m & L.mrect(0, y + 18, L.w, y + 23), dk(c, 0.3))
    L.rect(x0, y - 8, x1, y - 6, rail)
    for x in range(int(x0), int(x1), 8):
        L.rect(x, y - 8, x + 1, y, rail)
    L.rect(x0, y, x1, y + 2, lt(c, 0.2))


def dotonbori_base(s, r, night=True, sign_alpha=1.0, canal_y=(214, 270), wall=C("#3A3A40")):
    pass


def doton_a(seed=1201):
    s = Scene(640, 270, seed)
    r = s.rng
    sky(s["cielo"], [C("#101828"), C("#1A2438"), C("#2A3048"), C("#3A3650")], 0, 160)
    Af = s["arquitectura_lejana"]
    city(Af, r, 120, [C("#1C2436"), C("#20283A")], C("#C9A266"), C("#262E40"), 40, 100, 30, 60, p_lit=0.25, tanks=False)
    A = s["arquitectura_principal"]
    canal_buildings(A, r, -10, 650, 178, [C("#3A3440"), C("#433A44"), C("#2E3442"), C("#4A3E3A")], NEON, FOOD)
    # paseo Tombori: tablones de madera junto al canal
    G = s["superficie"]
    m = G.mrect(0, 196, 640, 222)
    G.grad(m, [C("#8A6A50"), C("#6E523E"), C("#5A4232")], 196, 222)
    for x in range(0, 640, 6):
        G.rect(x, 196, x + 1, 222, C("#5A4232"))
    G.rect(0, 196, 640, 197, C("#A88464"))
    # barandilla del paseo
    I = s["elementos_intermedios"]
    I.rect(0, 178, 640, 196, C("#2A2A30"))
    for x in range(0, 640, 20):
        I.rect(x, 180, x + 2, 196, C("#4A4A52"))
    I.rect(0, 180, 640, 182, C("#6A6A72"))
    # puente Ebisu a la derecha, en primer plano del canal
    O = s["interactivos"]
    ebisu_bridge(O, 470, 640, 178, C("#5A5048"), C("#8A8070"))
    # canal con reflejos
    comp = s.composite()
    F = s["primer_plano"]
    water(F, 222, 270, (C("#0C121E"), C("#1A2236"), C("#F2C46D")), r, src=comp, refl_strength=0.5, wave=2)
    F.rect(0, 222, 640, 224, C("#3A3430"))
    # barco turístico
    F.rect(60, 236, 170, 246, C("#E9E2D2"))
    F.rect(70, 228, 160, 236, C("#2E6A8A"), 200)
    F.rect(60, 244, 170, 246, C("#C2563F"))
    Li = s["iluminacion"]
    Li.fill(Li.mrect(0, 0, 640, 196), C("#E86FA0"), 10)
    s.meta["mugi_x"] = 140
    s.zone("suelo", 0, 196, 640, 222, "paseo Tombori")
    s.zone("inicio", 30, 140, 80, 216, "bajada al paseo")
    s.zone("combate", 220, 110, 460, 218, "paseo amplio")
    s.zone("enemigo", 400, 120, 460, 200, "monstruo sobre el agua")
    s.zone("tinta", 250, 186, 420, 204, "gotas")
    s.zone("escritura", 200, 10, 460, 60, "cielo despejado entre letreros")
    s.zone("salida", 480, 140, 540, 196, "escalera al puente Ebisu")
    s.meta["exit_rect"] = [486, 150, 530, 196]
    return s


def doton_b(seed=1202):
    """vista desde el puente, canal en profundidad, lluvia fina y reflejos largos"""
    s = Scene(640, 270, seed)
    r = s.rng
    sky(s["cielo"], [C("#0A0E18"), C("#121A2A"), C("#24203A")], 0, 150)
    A = s["arquitectura_principal"]
    # dos orillas en perspectiva: edificios a izquierda y derecha que convergen
    for side in (-1, 1):
        for k in range(8):
            t = k / 8
            x = 320 + side * (300 - t * 240)
            w = 70 * (1 - t * 0.7)
            top = 30 + t * 70
            base = 200 - t * 40
            c = mix(C("#3A3442"), C("#22202E"), t)
            m = A.mrect(min(x, x + side * w), top, max(x, x + side * w), base)
            A.fill(m, c)
            window_grid(A, min(x, x + side * w) + 2, top + 3, max(x, x + side * w) - 2, base - 3, 2, 3, 2,
                        C("#F2C46D"), dk(c, 0.3), r, 0.3)
            sc = NEON[(k + (side > 0) * 3) % len(NEON)]
            sx = x + side * w * 0.2
            neon_sign(A, sx - 4, top + 4, 8, (base - top) * 0.6, sc, None, glow_a=90)
    # agua en el centro hacia el horizonte
    G = s["superficie"]
    G.rect(0, 200, 640, 214, C("#4A3E36"))
    G.rect(0, 200, 640, 201, C("#8A7464"))
    for x in range(0, 640, 7):
        G.rect(x, 201, x + 1, 214, C("#3A302A"))
    comp = s.composite()
    F = s["primer_plano"]
    water(F, 214, 270, (C("#080C16"), C("#141C2E"), C("#E8594A")), r, src=comp, refl_strength=0.6, wave=2)
    I = s["elementos_intermedios"]
    # barandilla del puente en primer plano superior al suelo
    I.rect(0, 186, 640, 188, C("#7A7068"))
    for x in range(0, 640, 12):
        I.rect(x, 188, x + 1, 200, C("#5A524C"))
    At = s["atmosfera"]
    rain(At, r, 400, C("#B8C4DC"), 70, 5, 0)
    Li = s["iluminacion"]
    glow(Li, 320, 150, 140, C("#E86FA0"), 40, 5, ry=60)
    s.meta["mugi_x"] = 110
    s.zone("suelo", 0, 200, 640, 214, "puente Ebisu")
    s.zone("inicio", 40, 140, 90, 210, "extremo del puente")
    s.zone("combate", 200, 100, 460, 212, "centro del puente")
    s.zone("enemigo", 400, 110, 460, 196, "monstruo")
    s.zone("tinta", 240, 190, 420, 206, "gotas")
    s.zone("escritura", 200, 10, 440, 50, "franja de cielo")
    s.zone("salida", 560, 140, 620, 210, "salida a Ebisubashi-suji")
    s.meta["exit_rect"] = [566, 150, 610, 200]
    return s


def doton_c(seed=1203):
    s = Scene(640, 270, seed)
    r = s.rng
    sky(s["cielo"], [C("#0E1A26"), C("#14303A"), C("#1E4A4A")], 0, 170)
    S = s["cielo"]
    for i in range(5):
        y = r.randint(20, 80)
        x = r.randint(0, 560)
        pts = [(x + k * 7, y + math.sin(k * 0.5) * 4) for k in range(18)]
        ink_stroke(S, pts, 6, 1, C("#0A1218"), edge_c=C("#2E6A66"))
    A = s["arquitectura_principal"]
    canal_buildings(A, r, -10, 650, 182, [C("#2A3438"), C("#30383A"), C("#263034")], [C("#4FC9B6"), C("#9FE07A"), C("#F2B23A")], FOOD, 50, 100)
    # un letrero gigante de pulpo de tinta (original) que cobra vida
    O = s["interactivos"]
    ink_blot(O, r, 330, 96, 26, C("#101820"), C("#4FC9B6"))
    for k in range(6):
        a = math.pi * (0.15 + 0.7 * k / 5)
        pts = [(330 + math.cos(a) * (20 + j * 5), 110 + math.sin(a) * (10 + j * 4) + math.sin(j * 0.9 + k) * 3) for j in range(9)]
        ink_stroke(O, pts, 6, 2, C("#101820"), edge_c=C("#4FC9B6"))
    O.ell(320, 90, 4, 4, C("#F4F1E9"))
    O.ell(340, 90, 4, 4, C("#F4F1E9"))
    O.px(321, 91, C("#101820"))
    O.px(341, 91, C("#101820"))
    kana_glow(O, 330, 60, "た", C("#CFF3E4"), 16)
    G = s["superficie"]
    m = G.mrect(0, 196, 640, 222)
    G.grad(m, [C("#6E5A48"), C("#5A4A3C")], 196, 222)
    for x in range(0, 640, 6):
        G.rect(x, 196, x + 1, 222, C("#4A3C30"))
    comp = s.composite()
    F = s["primer_plano"]
    water(F, 222, 270, (C("#081014"), C("#102026"), C("#4FC9B6")), r, src=comp, refl_strength=0.55, wave=2)
    At = s["atmosfera"]
    ink_motes(At, r, 100, [C("#4FC9B6"), C("#F2B23A"), C("#CFF3E4")], (0, 20, 640, 260))
    s.meta["mugi_x"] = 120
    s.zone("suelo", 0, 196, 640, 222, "paseo")
    s.zone("inicio", 40, 140, 90, 216, "inicio")
    s.zone("enemigo", 290, 60, 370, 150, "letrero-pulpo de tinta (jefe)")
    s.zone("combate", 180, 120, 480, 218, "paseo")
    s.zone("tinta", 220, 186, 440, 204, "gotas")
    s.zone("escritura", 420, 10, 640, 60, "lienzo")
    s.zone("salida", 560, 140, 620, 196, "salida")
    s.meta["exit_rect"] = [566, 150, 610, 196]
    return s


def doton_d(seed=1204):
    s = Scene(1000, 270, seed)
    r = s.rng
    sky(s["cielo"], [C("#141C2C"), C("#1E2638"), C("#2E3048")], 0, 150)
    A = s["arquitectura_principal"]
    canal_buildings(A, r, -10, 1010, 170, [C("#3A3440"), C("#433A44"), C("#2E3442")], NEON, FOOD)
    O = s["interactivos"]
    # puestos de comida callejera como plataformas, faroles
    for x0, t, c in ((150, "たこ焼き", C("#C2563F")), (520, "串カツ", C("#2E6A8A"))):
        O.rect(x0, 160, x0 + 70, 166, c)
        O.text(x0 + 35, 163, t, C("#F4F1E9"), size=9, font=FONT_GOTHIC, anchor="mm", thresh=100)
        O.rect(x0 + 4, 180, x0 + 66, 196, C("#8A6A50"))
        O.rect(x0 + 4, 180, x0 + 66, 182, C("#B08A66"))
        O.rect(x0 + 2, 166, x0 + 4, 196, C("#4A3A2E"))
        O.rect(x0 + 66, 166, x0 + 68, 196, C("#4A3A2E"))
        chochin_row(O, x0, x0 + 70, 168, C("#E8594A"), C("#2A1E1A"), step=16, w=8, h=10)
    # escaleras y puente Ebisu con plataforma alta
    ebisu_bridge(O, 760, 960, 150, C("#5A5048"), C("#8A8070"))
    for i in range(6):
        x = 700 + i * 10
        y = 196 - (i + 1) * 7
        m = O.mrect(x, y, x + 10, 196)
        shade_form(O, m, C("#7A6A5A"), light=(0, -1), hi=0.2, lo=0.2)
    # barcas como plataformas sobre el agua
    for x0 in (300, 420):
        O.rect(x0, 222, x0 + 60, 230, C("#B08A66"))
        O.rect(x0, 222, x0 + 60, 223, C("#D0AA86"))
    for x, y in ((185, 172), (555, 172), (330, 214), (450, 214), (760, 150), (860, 140), (240, 190), (640, 190)):
        ink_blot(O, r, x, y, 4, C("#141820"), C("#8ED9CB"))
    G = s["superficie"]
    m = G.mrect(0, 196, 1000, 222)
    G.grad(m, [C("#8A6A50"), C("#6E523E"), C("#5A4232")], 196, 222)
    for x in range(0, 1000, 6):
        G.rect(x, 196, x + 1, 222, C("#5A4232"))
    comp = s.composite()
    F = s["primer_plano"]
    water(F, 222, 270, (C("#0C121E"), C("#1A2236"), C("#F2C46D")), r, src=comp, refl_strength=0.45, wave=2)
    s.meta["mugi_x"] = 60
    s.zone("suelo", 0, 196, 1000, 222, "paseo")
    s.zone("inicio", 20, 140, 70, 216, "inicio")
    s.zone("plataforma:puesto", 150, 176, 220, 182, "techo del puesto de takoyaki")
    s.zone("plataforma:barcas", 300, 216, 480, 230, "barcas")
    s.zone("plataforma:puente", 700, 142, 960, 196, "escalera y puente")
    s.zone("interactivo:menu", 520, 156, 590, 196, "puesto 串カツ: vocabulario")
    s.zone("combate", 240, 100, 500, 218, "paseo")
    s.zone("enemigo", 440, 110, 500, 196, "monstruo")
    s.zone("tinta", 150, 130, 900, 216, "gotas")
    s.zone("escritura", 240, 10, 520, 50, "lienzo")
    s.zone("salida", 900, 100, 960, 150, "salida sobre el puente")
    s.meta["exit_rect"] = [906, 108, 950, 150]
    return s


def doton_e(seed=1205):
    s = Scene(640, 270, seed)
    r = s.rng
    sky(s["cielo"], [C("#1A2440"), C("#2C3456"), C("#5A4A6A"), C("#9A6478"), C("#D88A7A")], 0, 150)
    S = s["cielo"]
    stars(S, r, 20, 40, [C("#E6E9F2")])
    Af = s["arquitectura_lejana"]
    city(Af, r, 120, [C("#2A2E48"), C("#30344E")], C("#E9B86A"), C("#383C56"), 30, 90, 30, 60, p_lit=0.3, tanks=False)
    A = s["arquitectura_principal"]
    canal_buildings(A, r, -10, 650, 180, [C("#4A3E48"), C("#523E44"), C("#3A3C4E"), C("#5A4842")], NEON, FOOD, 40, 100)
    I = s["elementos_intermedios"]
    chochin_row(I, 0, 640, 160, C("#E8594A"), C("#2A1E1A"), step=34, w=10, h=13)
    G = s["superficie"]
    m = G.mrect(0, 196, 640, 222)
    G.grad(m, [C("#9A7656"), C("#7A5A42"), C("#5E4434")], 196, 222)
    for x in range(0, 640, 6):
        G.rect(x, 196, x + 1, 222, C("#5E4434"))
    G.rect(0, 196, 640, 197, C("#C29C74"))
    I.rect(0, 180, 640, 182, C("#8A7A6A"))
    for x in range(0, 640, 16):
        I.rect(x, 182, x + 2, 196, C("#4A3E36"))
    O = s["interactivos"]
    ebisu_bridge(O, 380, 560, 176, C("#6A5A50"), C("#9A8A78"))
    comp = s.composite()
    F = s["primer_plano"]
    water(F, 222, 270, (C("#0E1222"), C("#1E2438"), C("#F2C46D")), r, src=comp, refl_strength=0.6, wave=2)
    At = s["atmosfera"]
    Li = s["iluminacion"]
    for x in range(4, 640, 34):
        glow(Li, x, 168, 12, C("#FFB070"), 60, 3)
    # animación: reflejo ondulante del agua (tira)
    frames = []
    for k in range(4):
        f = Layer(64, 16)
        for y in range(16):
            off = int(round(math.sin(y * 0.9 + k * 1.57) * 2))
            f.rect(10 + off, y, 54 + off, y + 1, C("#F2C46D"), 60 if y % 3 else 120)
        frames.append(f)
    s.anims["reflejo_agua"] = frames
    s.meta.setdefault("anim_pos", {})["reflejo_agua"] = [200, 236]
    s.meta.setdefault("anim_fps", {})["reflejo_agua"] = 6
    s.meta["mugi_x"] = 120
    s.zone("suelo", 0, 196, 640, 222, "paseo Tombori")
    s.zone("inicio", 30, 140, 80, 216, "inicio")
    s.zone("combate", 160, 110, 380, 218, "paseo")
    s.zone("enemigo", 320, 120, 380, 200, "monstruo")
    s.zone("tinta", 180, 186, 360, 204, "gotas")
    s.zone("escritura", 160, 10, 420, 40, "cielo del atardecer")
    s.zone("salida", 560, 140, 620, 196, "salida")
    s.meta["exit_rect"] = [570, 150, 610, 196]
    return s


LOC_DOTON = {
    "id": "location-002-dotonbori", "chapter": 2, "region": "Osaka", "name": "Dōtonbori", "name_ja": "道頓堀", "real_place": True,
    "summary": "Canal del siglo XVII con el paseo de madera Tombori, el puente Ebisu y fachadas cubiertas de carteles luminosos de comida.",
    "research": ["Canal artificial del siglo XVII; paseo Tombori junto al agua", "Puente Ebisu como punto de referencia", "Restaurantes compiten con neones y carteles 3D. Se evitan marcas registradas (Glico, Kani Doraku): solo palabras de comida reales"],
    "references": [
        {"title": "MLIT · Dotonbori", "url": "https://www.mlit.go.jp/tagengo-db/en/R4-00636.html"},
        {"title": "MLIT · paseo en barco por el canal", "url": "https://www.mlit.go.jp/tagengo-db/en/R4-00635.html"},
        {"title": "Lonely Planet · Dōtombori", "url": "https://www.lonelyplanet.com/japan/osaka/attractions/dotombori/a/poi-sig/1318652/356689"},
    ],
    "vocab": [["たこ焼き", "たこやき", "bolitas de pulpo"], ["寿司", "すし", "sushi"], ["水", "みず", "agua"], ["橋", "はし", "puente"]],
}
INFO_DOTON = {
    "a": {"title": "Paseo Tombori", "style": "autenticidad", "time": "noche", "weather": "despejado",
          "description": "Paseo de tablones junto al canal, fachadas con carteles verticales たこ焼き, ラーメン, 寿司, 串カツ, barco turístico y el puente Ebisu."},
    "b": {"title": "Canal en profundidad bajo la lluvia", "style": "cinematográfica", "time": "noche", "weather": "lluvia fina",
          "description": "Desde el puente: dos orillas de neón que convergen al fondo, reflejos largos en el agua y lluvia fina."},
    "c": {"title": "El letrero-pulpo de tinta", "style": "aventura mágica", "time": "noche", "weather": "mágico",
          "description": "Un letrero de pulpo original hecho de tinta cobra vida sobre el canal con la た brillando; neones verde jade y motas de tinta."},
    "d": {"title": "Ruta de puestos y barcas", "style": "exploración RPG", "time": "noche", "weather": "despejado",
          "description": "Nivel ancho: puestos de たこ焼き y 串カツ como plataformas, barcas sobre el agua, escalera al puente Ebisu y salida arriba."},
    "e": {"title": "Atardecer de faroles", "style": "premium", "time": "atardecer", "weather": "despejado",
          "description": "Cielo de atardecer, fila de chōchin rojos, barandilla, puente y reflejos dorados con tira animada de agua."},
}

LOCS = [(LOC_STATION, {"a": osaka_station_a, "b": osaka_station_b, "c": osaka_station_c, "d": osaka_station_d, "e": osaka_station_e}, INFO_STATION),
        (LOC_DOTON, {"a": doton_a, "b": doton_b, "c": doton_c, "d": doton_d, "e": doton_e}, INFO_DOTON)]
