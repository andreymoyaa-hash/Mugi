"""Región 5 · Tokio. Capítulos 21 a 25."""
import sys, math, random
sys.path.insert(0, "/home/user/ad/tools")
from pxl import *
from elem import *
from kyo_common import *
from reg_osaka import neon_sign, chochin_row, building_face
from loc_asagao import city, train, canopy, column, floor, tracks, station_sign, exit_sign, ticket_gate

GY = GROUND_Y


def vdesat(x, k):
    m = x.mean(axis=-1, keepdims=True)
    return x * (1 - k) + m * k


def tz(s, g=(206, 230), exit_desc="salida"):
    s.zone("suelo", 0, g[0], s.w, g[1], "suelo transitable")
    s.zone("inicio", 30, 140, 80, g[1] - 4, "inicio")
    s.zone("combate", int(s.w * 0.38), 100, int(s.w * 0.72), g[1] - 4, "tramo amplio")
    s.zone("enemigo", int(s.w * 0.6), 120, int(s.w * 0.72), g[0] + 2, "monstruo")
    s.zone("tinta", int(s.w * 0.42), g[0] - 8, int(s.w * 0.6), g[0] + 10, "gotas")
    s.zone("escritura", int(s.w * 0.25), 4, int(s.w * 0.65), 36, "franja superior")
    s.zone("salida", int(s.w * 0.88), 130, int(s.w * 0.96), g[0] + 4, exit_desc)
    s.meta["exit_rect"] = [int(s.w * 0.89), 140, int(s.w * 0.95), g[0]]


def skytree(L, cx, base, h, c=C("#C8D2DC"), lit=False):
    """torre de difusión en celosía (silueta genérica de mástil alto) — referencia a Tokyo Skytree"""
    for y in range(int(base - h), int(base)):
        t = (base - y) / h
        hw = 1 + (1 - t) ** 1.6 * h * 0.07
        L.rect(cx - hw, y, cx + hw, y + 1, c if (y % 4) else dk(c, 0.15))
    for t, w in ((0.53, 7), (0.75, 5)):
        y = base - h * t
        L.rect(cx - w, y - 3, cx + w, y + 2, lt(c, 0.1))
        L.rect(cx - w, y - 1, cx + w, y, C("#6A88A8") if not lit else C("#8ED9F0"))
    L.rect(cx, base - h - 12, cx + 1, base - h, c)
    if lit:
        for t in (0.2, 0.4, 0.6, 0.85):
            L.px(cx, base - h * t, C("#B8E8FF"))


def kaminarimon(L, cx, base, w, h, lit=False, rng=None):
    """puerta Kaminarimon: dos aleros, pilares bermellón, nichos de Fūjin y Raijin, gran farol rojo 雷門"""
    rp = ramp(C("#3A3A44"), 4, 0.4)
    bh = h * 0.62
    m = L.mrect(cx - w * 0.46, base - bh, cx + w * 0.46, base)
    L.fill(m, C("#2A1A18"))
    for x in (cx - w * 0.46, cx - w * 0.2, cx + w * 0.2 - 4, cx + w * 0.46 - 4):
        L.rect(x, base - bh, x + 4, base, VERM)
    # nichos con los guardianes (siluetas genéricas, sin detalle de la estatua real)
    for sx, col in ((cx - w * 0.33, C("#3E5A7A")), (cx + w * 0.33, C("#7A3A2E"))):
        L.rect(sx - 8, base - bh + 8, sx + 8, base - 4, C("#1A1210"))
        L.ell(sx, base - bh + 20, 5, 6, col)
        L.rect(sx - 6, base - bh + 26, sx + 6, base - 10, col)
        L.rect(sx - 8, base - bh + 8, sx + 8, base - bh + 10, C("#C8A040"))
    L.rect(cx - w * 0.46, base - bh, cx + w * 0.46, base - bh + 4, VERM)
    roof(L, cx - w / 2, cx + w / 2, base - bh, h * 0.27, (rp[0], rp[1], rp[2], lt(rp[1], 0.3)), up=6, ridge_w=0.68, thick=3)
    # farol central
    lw, lh = w * 0.17, bh * 0.62
    lx, ly = cx, base - bh + 6
    m = L.mell(lx, ly + lh / 2, lw / 2, lh / 2) & L.mrect(lx - lw, ly + 2, lx + lw, ly + lh - 2)
    shade_form(L, m, C("#C8282A") if not lit else C("#E8402E"), light=(-1, 0), hi=0.2, lo=0.3)
    for k in range(1, 6):
        y = ly + lh * k / 6
        L.fill(m & L.mrect(0, y, L.w, y + 1), C("#8A1A1A"))
    L.rect(lx - lw * 0.42, ly, lx + lw * 0.42, ly + 3, C("#2A1A18"))
    L.rect(lx - lw * 0.42, ly + lh - 3, lx + lw * 0.42, ly + lh, C("#2A1A18"))
    L.text(lx, ly + lh * 0.52, "雷門", C("#1A1A1A"), size=max(10, int(lw * 0.55)), font=FONT_GOTHIC, anchor="mm", thresh=100)
    if lit:
        glow(L, lx, ly + lh / 2, lw * 1.6, C("#FF7A4A"), 70, 5)


def nakamise(L, rng, x0, x1, base, lit=False, roofc=C("#4A505C")):
    """tiendas de Nakamise: frentes bermellón bajos, toldos y faroles"""
    x = x0
    goods = ["人形焼", "せんべい", "雷おこし", "扇子", "おみやげ"]
    i = 0
    while x < x1:
        w = rng.randint(34, 46)
        m = L.mrect(x, base - 34, x + w - 2, base)
        shade_form(L, m, C("#B8442E"), light=(-1, 0), hi=0.1, lo=0.2)
        L.rect(x + 3, base - 22, x + w - 5, base, C("#F2E2C0") if lit else C("#D8C8A8"))
        for k in range(3):
            gx = x + 6 + k * (w - 12) / 3
            L.rect(gx, base - 12, gx + 6, base - 6, rng.choice([C("#E8B04A"), C("#C8402E"), C("#5A8A4E"), C("#3E5A8A")]))
        L.rect(x - 1, base - 38, x + w - 1, base - 34, dk(roofc, 0.1))
        roof(L, x - 2, x + w, base - 34, 8, tuple(ramp(roofc, 4, 0.4)[:3]) + (lt(roofc, 0.3),), up=1, ridge_w=0.8, thick=1, ridge_cap=False)
        L.rect(x + w / 2 - 12, base - 32, x + w / 2 + 12, base - 25, C("#F4F1E9"))
        for k in range(3):
            L.rect(x + w / 2 - 9 + k * 7, base - 30, x + w / 2 - 5 + k * 7, base - 27, C("#8A1A1A"))
        if lit:
            glow(L, x + w / 2, base - 16, 20, C("#FFD890"), 50, 3)
        x += w
        i += 1


def red_brick_station(L, x0, x1, base, h, dome_x, lit=False, rng=None):
    """estación de Tokio, lado Marunouchi: ladrillo rojo con franjas blancas y dos cúpulas octogonales"""
    brick = C("#A8442E")
    m = L.mrect(x0, base - h, x1, base)
    shade_form(L, m, brick, light=(-1, 0), hi=0.08, lo=0.18)
    for y in range(int(base - h), int(base), 3):
        L.fill(m & L.mrect(0, y, L.w, y + 1), dk(brick, 0.12))
    for yy in (base - h * 0.33, base - h * 0.66, base - h + 2):
        L.rect(x0, yy, x1, yy + 2, C("#E8E2D4"))
    step = 14
    for x in range(int(x0) + 6, int(x1) - 6, step):
        for row, y in enumerate((base - h * 0.62, base - h * 0.3)):
            wc = C("#FFE6A8") if (lit and (x // step + row) % 3) else C("#3A4A5A")
            L.rect(x, y, x + 6, y + 9, wc)
            L.rect(x - 1, y - 2, x + 7, y - 1, C("#E8E2D4"))
    L.rect(x0 - 2, base - h - 5, x1 + 2, base - h, C("#4A505C"))
    for dx in dome_x:
        # pabellón de la cúpula
        pw, ph = 70, h + 26
        mm = L.mrect(dx - pw / 2, base - ph, dx + pw / 2, base)
        shade_form(L, mm, brick, light=(-1, 0), hi=0.1, lo=0.2)
        for y in range(int(base - ph), int(base), 3):
            L.fill(mm & L.mrect(0, y, L.w, y + 1), dk(brick, 0.12))
        L.rect(dx - pw / 2, base - ph, dx + pw / 2, base - ph + 3, C("#E8E2D4"))
        L.rect(dx - 10, base - 34, dx + 10, base, C("#3A2E28"))
        L.ell(dx, base - 34, 10, 6, C("#3A2E28"))
        dm = L.mell(dx, base - ph, pw * 0.42, 30) & L.mrect(0, base - ph - 30, L.w, base - ph)
        shade_form(L, dm, C("#3E4A4E"), light=(-1, -1), hi=0.25, lo=0.25)
        for k in range(-3, 4):
            L.line([(dx + k * 8, base - ph), (dx + k * 3, base - ph - 26)], C("#2A3236"))
        L.rect(dx - 2, base - ph - 38, dx + 2, base - ph - 28, C("#2A3236"))
        L.px(dx, base - ph - 40, C("#E2B44A"))
        if lit:
            glow(L, dx, base - ph - 10, 50, C("#FFD890"), 50, 4)


def scramble(L, x0, x1, y0, y1, c=C("#F2F2EE"), road=C("#3A3C42")):
    """cruce peatonal en diagonal: franjas de cebra rectas y cruzadas"""
    L.rect(x0, y0, x1, y1, road)
    for x in range(int(x0), int(x1), 10):
        L.rect(x, y0 + 2, x + 6, y0 + 6, c)
        L.rect(x, y1 - 6, x + 6, y1 - 2, c)
    # cruce en diagonal: dos pasos en X en el centro, en perspectiva
    w = x1 - x0
    cx0, cx1 = x0 + w * 0.2, x0 + w * 0.8
    for k in range(int((cx1 - cx0) / 12)):
        t = k * 12 / (cx1 - cx0)
        bx = cx0 + k * 12
        yy = y1 - 9 - t * (y1 - y0 - 18)
        L.poly([(bx, yy + 3), (bx + 7, yy + 3), (bx + 10, yy - 2), (bx + 3, yy - 2)], c)
        yy2 = y0 + 9 + t * (y1 - y0 - 18)
        L.poly([(bx + 3, yy2 + 2), (bx + 10, yy2 + 2), (bx + 7, yy2 - 3), (bx, yy2 - 3)], c)
    # flechas pintadas en el asfalto
    for ax in (x0 + w * 0.1, x0 + w * 0.9):
        L.rect(ax - 1, (y0 + y1) / 2 - 4, ax + 1, (y0 + y1) / 2 + 3, c)


def big_screen(L, x, y, w, h, c1, c2, text=None, lit=True):
    L.rect(x - 2, y - 2, x + w + 2, y + h + 2, C("#1A1A20"))
    m = L.mrect(x, y, x + w, y + h)
    L.grad(m, [c1, c2], y, y + h)
    if text:
        L.text(x + w / 2, y + h / 2, text, C("#FFFFFF"), size=min(14, int(h * 0.6)), font=FONT_GOTHIC, anchor="mm", thresh=100)
    if lit:
        glow(L, x + w / 2, y + h / 2, w * 0.7, c2, 50, 4, ry=h)


def hachiko(L, x, gy, c=C("#4A4A3E")):
    """estatua de bronce de un perro akita sentado sobre pedestal"""
    L.rect(x - 14, gy - 18, x + 14, gy, C("#8A8478"))
    L.rect(x - 15, gy - 20, x + 15, gy - 18, C("#A49E92"))
    b = gy - 20
    m = L.mell(x, b - 10, 8, 10) | L.mrect(x - 8, b - 6, x + 6, b)
    m |= L.mell(x + 5, b - 22, 5, 5) | L.mrect(x + 8, b - 22, x + 13, b - 18)
    m |= L.mpoly([(x + 2, b - 26), (x + 4, b - 32), (x + 6, b - 27)]) | L.mpoly([(x + 6, b - 26), (x + 8, b - 32), (x + 9, b - 26)])
    m |= L.mrect(x + 2, b - 16, x + 9, b - 2)
    shade_form(L, m, c, light=(-1, -1), hi=0.3, lo=0.25)
    L.px(x + 8, b - 23, C("#1A1A16"))


def akiba_buildings(L, rng, x0, x1, base, night=False, words=None):
    """edificios estrechos con muchos letreros verticales (barrio de electrónica)"""
    words = words or ["でんき", "ゲーム", "カメラ", "パソコン", "アニメ", "ほん", "おもちゃ"]
    pal = [C("#D8D4CC"), C("#C8CCD0"), C("#E0D8C8"), C("#B8BCC4")] if not night else [C("#2A2A34"), C("#30303A"), C("#26262E")]
    sc = [C("#E8402E"), C("#2E7AD8"), C("#F2C43A"), C("#3AB86A"), C("#E86FA0"), C("#8ED9CB")]
    x = x0
    while x < x1:
        w = rng.randint(34, 56)
        top = base - rng.randint(90, 160)
        c = rng.choice(pal)
        building_face(L, rng, x, x + w - 2, top, base, c, C("#FFE6A8") if night else C("#BFD8E8"), dk(c, 0.35), 0.6 if night else 0.2)
        # planta baja: vitrina de tienda con toldo
        L.rect(x + 1, base - 24, x + w - 3, base, C("#2A2A30"))
        L.rect(x + 3, base - 20, x + w - 5, base - 2, C("#FFF0C8") if night else C("#D8E8F0"))
        for gx in range(int(x) + 5, int(x + w) - 7, 7):
            L.rect(gx, base - 12, gx + 4, base - 4, rng.choice(sc))
        L.rect(x, base - 27, x + w - 2, base - 24, rng.choice(sc))
        n = rng.randint(1, 2)
        for k in range(n):
            col = rng.choice(sc)
            word = rng.choice(words)
            sx = x + 4 + k * 16
            neon_sign(L, sx, top + 10, 13, min(base - top - 30, 12 * len(word) + 8), col, word, 10, vertical=True,
                      glow_a=70 if night else 0)
        if rng.random() < 0.6:
            col = rng.choice(sc)
            neon_sign(L, x + 2, top - 12, w - 6, 12, col, None, glow_a=60 if night else 0)
        x += w


# ============================================================ 21 · Asakusa / Sensō-ji
def asa_base(s, r, sky_stops, night=False, sky_tree=True, pagoda_on=True):
    sky(s["cielo"], sky_stops, 0, 200)
    Pl = s["paisaje"]
    city(Pl, r, 200, [C("#8A94A8"), C("#9AA2B4")] if not night else [C("#1A1E2E"), C("#20242E")],
         C("#E8E0C8") if not night else C("#FFD890"), C("#7A8496") if not night else C("#14161E"), 30, 80, 14, 36,
         p_lit=0.1 if not night else 0.4, tanks=False)
    if sky_tree:
        skytree(Pl, 560, 200, 180, C("#B8C4D0") if not night else C("#3A4A66"), lit=night)
    haze(Pl, 120, 200, C("#D0D8E4") if not night else C("#202638"), 110)
    if pagoda_on:
        pagoda(s["arquitectura_lejana"], 90, 200, 52, 120, 5, VERM, C("#3A3A44"))


def asa_a(seed=6101):
    s = Scene(640, 270, seed)
    r = s.rng
    asa_base(s, r, [C("#6FA2D4"), C("#94BCE0"), C("#C8DAE8"), C("#E6ECF0")])
    cloud_band(s["cielo"], r, 40, 12, (C("#C4D2E0"), C("#EEF2F6"), C("#FFFFFF")), 5)
    A = s["arquitectura_principal"]
    kaminarimon(A, 320, 206, 240, 150)
    I = s["elementos_intermedios"]
    nakamise(I, r, -10, 190, 206)
    nakamise(I, r, 450, 660, 206)
    G = s["superficie"]
    flagstones(G, r, 206, 232, C("#B4ACA0"), C("#8A8478"))
    F = s["primer_plano"]
    F.rect(0, 232, 640, 270, C("#5A5650"))
    s.meta["mugi_x"] = 120
    tz(s, exit_desc="paso bajo el farol de Kaminarimon hacia Nakamise")
    s.zone("interactivo:farol", 290, 96, 350, 150, "farol 雷門 (puerta del trueno)")
    return s


def asa_b(seed=6102):
    """noche de lluvia en Nakamise: faroles encendidos y reflejos en las losas"""
    s = Scene(640, 270, seed)
    r = s.rng
    asa_base(s, r, [C("#0C1020"), C("#141A2E"), C("#1E2438")], night=True, pagoda_on=False)
    A = s["arquitectura_principal"]
    pagoda(A, 520, 200, 60, 140, 5, dk(VERM, 0.35), C("#1A1A22"))
    Li = s["iluminacion"]
    glow(Li, 520, 120, 60, C("#FFB070"), 50, 4, ry=80)
    I = s["elementos_intermedios"]
    nakamise(I, r, -10, 660, 206, lit=True, roofc=C("#2A2E38"))
    chochin_row(I, 0, 640, 150, C("#E8402E"), C("#2A1A18"), step=40, w=12, h=16, lit=True)
    G = s["superficie"]
    flagstones(G, r, 206, 232, C("#4A4A50"), C("#2A2A30"))
    comp = s.composite()
    for y in range(207, 232):  # reflejo húmedo
        sy = 206 - (y - 206) * 2
        G.a[y, :, :3] = (G.a[y, :, :3].astype(float) * 0.65 + comp.a[max(0, sy), :, :3].astype(float) * 0.35).astype(np.uint8)
    F = s["primer_plano"]
    F.rect(0, 232, 640, 270, C("#14141A"))
    At = s["atmosfera"]
    rain(At, r, 320, C("#B8C8E0"), 90, 6, 1)
    s.meta["mugi_x"] = 120
    tz(s, exit_desc="Hōzōmon al fondo de la calle")
    return s


def asa_c(seed=6103):
    """el farol gigante goteaba tinta: el trueno se volvió kana"""
    s = Scene(640, 270, seed)
    r = s.rng
    asa_base(s, r, [C("#1A1424"), C("#2A1E30"), C("#4A2E3A")], night=True, sky_tree=False)
    A = s["arquitectura_principal"]
    kaminarimon(A, 320, 206, 240, 150)
    A.recolor(A.a[..., 3] > 0, lambda x: vdesat(x, 0.7) * 0.6)
    O = s["interactivos"]
    # relámpago de tinta que dibuja かみなり
    pts = [(320, 20), (300, 50), (330, 60), (305, 92)]
    ink_stroke(O, pts, 2, 5, C("#F2C46D"), edge_c=C("#FFF0C0"))
    for i, ch in enumerate("かみなり"):
        kana_glow(O, 210 + i * 70, 40 + (i % 2) * 12, ch, C("#F2C46D"), 16)
    for x in (300, 312, 330, 344):
        ink_stroke(O, [(x, 152), (x + 1, 170), (x, 196)], 2, 1, C("#141820"), edge_c=C("#8ED9CB"))
    G = s["superficie"]
    flagstones(G, r, 206, 232, C("#4A4450"), C("#2A2430"))
    F = s["primer_plano"]
    F.rect(0, 232, 640, 270, C("#14101A"))
    At = s["atmosfera"]
    ink_motes(At, r, 80, [C("#F2C46D"), C("#8ED9CB")], (0, 0, 640, 220))
    s.meta["mugi_x"] = 120
    tz(s, exit_desc="bajo el farol")
    return s


def asa_d(seed=6104):
    """recorrido: Kaminarimon → Nakamise → Hōzōmon → salón principal"""
    s = Scene(1000, 270, seed)
    r = s.rng
    sky(s["cielo"], [C("#6FA2D4"), C("#94BCE0"), C("#C8DAE8"), C("#E6ECF0")], 0, 200)
    Pl = s["paisaje"]
    city(Pl, r, 200, [C("#8A94A8"), C("#9AA2B4")], C("#E8E0C8"), C("#7A8496"), 30, 80, 14, 36, p_lit=0.1, tanks=False)
    skytree(Pl, 160, 200, 180, C("#B8C4D0"))
    haze(Pl, 120, 200, C("#D0D8E4"), 110)
    A = s["arquitectura_principal"]
    kaminarimon(A, 110, 206, 180, 120)
    temple_hall(A, 880, 206, 190, 150, C("#E8DCC8"), VERM, C("#3A3A44"), gold=C("#E2B44A"), roof_scale=0.42)
    pagoda(s["arquitectura_lejana"], 700, 206, 50, 150, 5, VERM, C("#3A3A44"))
    I = s["elementos_intermedios"]
    nakamise(I, r, 210, 640, 206)
    O = s["interactivos"]
    # gran incensario (jōkōro) frente al salón: interactivo
    O.rect(760, 186, 790, 206, C("#4A4440"))
    roof(O, 754, 796, 186, 10, tuple(ramp(C("#3A3A40"), 4, 0.4)[:3]) + (C("#6A6A70"),), up=2, ridge_w=0.4, thick=1, ridge_cap=False)
    steam_pts = [(775, 170 - k * 10) for k in range(5)]
    for k, (x, y) in enumerate(steam_pts):
        O.ell(x + math.sin(k) * 4, y, 4 + k, 3 + k * 0.6, C("#E8E4E0"), 90 - k * 14)
    O.rect(660, 176, 704, 192, C("#F4F1E9"))
    O.text(682, 184, "浅草寺", C("#1B1F27"), size=11, font=FONT_GOTHIC, anchor="mm", thresh=100)
    O.rect(681, 192, 683, 206, C("#5A4232"))
    for x, y in ((220, 196), (330, 196), (450, 196), (560, 196), (650, 196), (730, 196), (820, 196)):
        ink_blot(O, r, x, y, 4, C("#141820"), C("#8ED9CB"))
    G = s["superficie"]
    flagstones(G, r, 206, 232, C("#B4ACA0"), C("#8A8478"))
    F = s["primer_plano"]
    F.rect(0, 232, 1000, 270, C("#5A5650"))
    s.meta["mugi_x"] = 40
    s.zone("suelo", 0, 206, 1000, 232, "calle Nakamise")
    s.zone("inicio", 10, 140, 60, 226, "frente a Kaminarimon")
    s.zone("interactivo:tiendas", 210, 170, 640, 206, "tiendas de Nakamise (se puede comprar ningyō-yaki)")
    s.zone("interactivo:cartel", 660, 176, 704, 206, "cartel 浅草寺")
    s.zone("interactivo:incienso", 754, 150, 796, 206, "incensario: el humo cura a Mugi")
    s.zone("combate", 640, 100, 860, 230, "plaza del templo")
    s.zone("enemigo", 800, 110, 860, 206, "monstruo")
    s.zone("tinta", 210, 186, 840, 200, "gotas")
    s.zone("escritura", 300, 4, 900, 40, "cielo")
    s.zone("salida", 860, 150, 900, 206, "escalinata del salón principal")
    s.meta["exit_rect"] = [862, 156, 898, 206]
    return s


def asa_e(seed=6105):
    """atardecer: pagoda de cinco pisos y torre lejana, faroles que se encienden"""
    s = Scene(640, 270, seed)
    r = s.rng
    asa_base(s, r, [C("#2E3A5E"), C("#5A5A7A"), C("#C07A6A"), C("#F2A870"), C("#FAD49A")], pagoda_on=False)
    Pl = s["paisaje"]
    Pl.recolor(Pl.a[..., 3] > 0, lambda x: x * 0.55 + np.array([60, 40, 50]))
    A = s["arquitectura_principal"]
    pagoda(A, 430, 206, 80, 190, 5, VERM, C("#3A3440"))
    temple_hall(A, 170, 206, 220, 150, C("#E8D4BC"), VERM, C("#3A3440"), gold=C("#E2B44A"), roof_scale=0.42)
    I = s["elementos_intermedios"]
    chochin_row(I, 0, 640, 130, C("#E8402E"), C("#2A1A18"), step=46, w=12, h=16, lit=True)
    G = s["superficie"]
    flagstones(G, r, 206, 232, C("#A8968A"), C("#7A6A60"))
    F = s["primer_plano"]
    F.rect(0, 232, 640, 270, C("#3A2E2A"))
    for x in (20, 620):
        tree_sakura(F, r, x, 270, 90, ramp(C("#F0B8C4"), 4, 0.4), C("#4A3434"))
    At = s["atmosfera"]
    petals(At, r, 60, [C("#F0B8C4"), C("#F8DCE2")], (0, 40, 640, 230))
    frames = []
    for k in range(4):
        f = Layer(40, 40)
        glow(f, 20, 20, 14 + (k % 2) * 3, C("#FF9A5A"), 60 + k * 10, 3)
        frames.append(f)
    s.anims["farol"] = frames
    s.meta.setdefault("anim_pos", {})["farol"] = [26, 118]
    s.meta.setdefault("anim_fps", {})["farol"] = 4
    s.meta["mugi_x"] = 300
    tz(s, exit_desc="hacia el salón principal")
    return s


LOC_ASA = {
    "id": "location-021-asakusa-senso-ji", "chapter": 21, "region": "Tokio", "name": "Asakusa y Sensō-ji", "name_ja": "浅草・浅草寺", "real_place": True,
    "summary": "El templo más antiguo de Tokio: la puerta Kaminarimon con su gran farol rojo, la calle de tiendas Nakamise, la puerta Hōzōmon, la pagoda de cinco pisos y la torre Skytree a lo lejos.",
    "research": ["Kaminarimon con el farol rojo 雷門 y los guardianes del viento y el trueno", "Nakamise: unas 90 tiendas de recuerdos y dulces hasta Hōzōmon", "Incensario frente al salón principal; pagoda de cinco pisos"],
    "references": [
        {"title": "MLIT · calle Nakamise", "url": "https://www.mlit.go.jp/tagengo-db/en/R1-01375.html"},
        {"title": "Japan Travel · Sensō-ji", "url": "https://www.japan.travel/en/spot/1691/"},
        {"title": "Lonely Planet · Sensō-ji", "url": "https://www.lonelyplanet.com/points-of-interest/senso-ji/396343"},
    ],
    "vocab": [["門", "もん", "puerta"], ["寺", "てら", "templo"], ["雷", "かみなり", "trueno"], ["入口", "いりぐち", "entrada"]],
}
INFO_ASA = {
    "a": {"title": "Kaminarimon de día", "style": "autenticidad", "time": "día", "weather": "despejado",
          "description": "La puerta con su farol rojo 雷門, guardianes en los nichos, tiendas de Nakamise, pagoda y torre lejana."},
    "b": {"title": "Nakamise en la lluvia", "style": "cinematográfica", "time": "noche", "weather": "lluvia",
          "description": "Tiendas encendidas, faroles rojos y reflejos en las losas mojadas con la pagoda iluminada."},
    "c": {"title": "El trueno de tinta", "style": "aventura mágica", "time": "noche", "weather": "mágico",
          "description": "Un relámpago de tinta dorada escribe かみなり sobre la puerta desteñida que gotea tinta."},
    "d": {"title": "De la puerta al salón", "style": "exploración RPG", "time": "día", "weather": "despejado",
          "description": "Nivel ancho: Kaminarimon, tiendas interactivas, cartel 浅草寺, incensario que cura y salón principal como salida."},
    "e": {"title": "Atardecer en la pagoda", "style": "premium", "time": "atardecer", "weather": "primavera",
          "description": "Pagoda de cinco pisos y salón al atardecer, faroles animados y pétalos de cerezo."},
}


# ============================================================ 22 · Akihabara
def elevated_track(L, x0, x1, y, c=C("#8A8E94"), train_on=True, rng=None, lit=False):
    L.rect(x0, y, x1, y + 10, c)
    L.rect(x0, y + 10, x1, y + 12, dk(c, 0.3))
    for x in range(int(x0), int(x1), 60):
        L.rect(x, y + 12, x + 8, 206, dk(c, 0.15))
    if train_on:
        m = L.mrect(x0 + 40, y - 22, x1 - 120, y)
        shade_form(L, m, C("#D8DCE0"), light=(0, -1), hi=0.12, lo=0.2)
        L.rect(x0 + 40, y - 8, x1 - 120, y - 5, C("#F2C43A"))  # franja amarilla genérica
        for x in range(int(x0) + 46, int(x1) - 126, 12):
            L.rect(x, y - 19, x + 8, y - 11, C("#FFE6A8") if lit else C("#4A6A88"))


def aki_a(seed=6201):
    s = Scene(640, 270, seed)
    r = s.rng
    sky(s["cielo"], [C("#6FA2D4"), C("#94BCE0"), C("#C8DAE8"), C("#E6ECF0")], 0, 200)
    Pl = s["paisaje"]
    city(Pl, r, 206, [C("#A4ACB8"), C("#B4BAC4")], C("#E8E0C8"), C("#8A94A4"), 60, 140, 20, 44, p_lit=0.05, tanks=True)
    A = s["arquitectura_principal"]
    akiba_buildings(A, r, -10, 660, 206)
    I = s["elementos_intermedios"]
    elevated_track(I, -20, 260, 120, rng=r)
    vending(I, 300, 206, C("#C8402E"))
    vending(I, 320, 206, C("#2E6AC8"))
    I.rect(380, 178, 424, 194, C("#F4F1E9"))
    I.text(402, 186, "秋葉原", C("#1B1F27"), size=11, font=FONT_GOTHIC, anchor="mm", thresh=100)
    I.rect(401, 194, 403, 206, C("#5A5A5A"))
    G = s["superficie"]
    G.rect(0, 206, 640, 230, C("#A8A8A4"))
    for x in range(0, 640, 24):
        G.rect(x, 206, x + 1, 230, C("#94948E"))
    F = s["primer_plano"]
    F.rect(0, 230, 640, 270, C("#4A4C52"))
    for x in range(0, 640, 40):
        F.rect(x, 246, x + 24, 249, C("#F2F2EE"))
    s.meta["mugi_x"] = 120
    tz(s, exit_desc="bajo las vías elevadas")
    s.zone("interactivo:maquinas", 300, 172, 340, 206, "máquinas expendedoras")
    return s


def aki_b(seed=6202):
    s = Scene(640, 270, seed)
    r = s.rng
    sky(s["cielo"], [C("#0A0C18"), C("#12162A"), C("#1E1E34")], 0, 200)
    Pl = s["paisaje"]
    city(Pl, r, 206, [C("#16182A"), C("#1C1E30")], C("#FFD890"), C("#101220"), 60, 150, 20, 44, p_lit=0.4)
    A = s["arquitectura_principal"]
    akiba_buildings(A, r, -10, 660, 206, night=True)
    I = s["elementos_intermedios"]
    elevated_track(I, 380, 700, 116, c=C("#3A3E46"), lit=True)
    G = s["superficie"]
    G.rect(0, 206, 640, 230, C("#2A2A30"))
    comp = s.composite()
    for y in range(207, 230):
        sy = 206 - (y - 206) * 3
        G.a[y, :, :3] = (G.a[y, :, :3].astype(float) * 0.5 + comp.a[max(0, sy), :, :3].astype(float) * 0.5).astype(np.uint8)
    F = s["primer_plano"]
    F.rect(0, 230, 640, 270, C("#141418"))
    At = s["atmosfera"]
    rain(At, r, 340, C("#C8D8F0"), 90, 6, 1)
    s.meta["mugi_x"] = 120
    tz(s, exit_desc="esquina luminosa")
    return s


def aki_c(seed=6203):
    """los letreros perdieron su luz; la tinta de Mugi los reescribe en kana"""
    s = Scene(640, 270, seed)
    r = s.rng
    sky(s["cielo"], [C("#14141E"), C("#1E1E2C"), C("#2E2A3C")], 0, 200)
    A = s["arquitectura_principal"]
    akiba_buildings(A, r, -10, 660, 206, night=True, words=["　　", "　　　"])
    A.recolor(A.a[..., 3] > 0, lambda x: vdesat(x, 0.9) * 0.8)
    O = s["interactivos"]
    for i, (x, w) in enumerate(((120, "でんき"), (300, "あかり"), (480, "でんしゃ"))):
        neon_sign(O, x, 60, 16, 14 * len(w) + 8, C("#8ED9CB"), w, 12, vertical=True, glow_a=90)
    for x in range(40, 640, 70):
        ink_stroke(O, [(x, 40), (x + 2, 70), (x - 1, 100)], 1, 3, C("#141820"), edge_c=C("#8ED9CB"))
    G = s["superficie"]
    G.rect(0, 206, 640, 230, C("#2A2A32"))
    F = s["primer_plano"]
    F.rect(0, 230, 640, 270, C("#121218"))
    At = s["atmosfera"]
    ink_motes(At, r, 90, [C("#8ED9CB"), C("#E86FA0"), C("#F2C46D")], (0, 0, 640, 220))
    s.meta["mugi_x"] = 120
    tz(s, exit_desc="letrero restaurado")
    return s


def aki_d(seed=6204):
    s = Scene(1000, 270, seed)
    r = s.rng
    sky(s["cielo"], [C("#6FA2D4"), C("#94BCE0"), C("#C8DAE8"), C("#E6ECF0")], 0, 200)
    Pl = s["paisaje"]
    city(Pl, r, 206, [C("#A4ACB8"), C("#B4BAC4")], C("#E8E0C8"), C("#8A94A4"), 60, 140, 20, 44, p_lit=0.05)
    A = s["arquitectura_principal"]
    akiba_buildings(A, r, -10, 1010, 206)
    I = s["elementos_intermedios"]
    elevated_track(I, 600, 1020, 110, train_on=True, rng=r)
    O = s["interactivos"]
    # toldos y escaleras exteriores como plataformas
    for x0, x1, y in ((160, 240, 166), (260, 340, 140), (380, 460, 166)):
        O.rect(x0, y, x1, y + 4, C("#C8402E"))
        for xx in range(int(x0), int(x1), 8):
            O.rect(xx, y + 4, xx + 4, y + 7, C("#F2F2EE"))
    for k in range(8):
        O.rect(520 + k * 8, 206 - k * 8, 528 + k * 8, 208 - k * 8, C("#5A5E66"))
    O.rect(584, 142, 640, 146, C("#5A5E66"))
    vending(O, 700, 206, C("#C8402E"))
    vending(O, 720, 206, C("#2E6AC8"))
    vending(O, 740, 206, C("#3AB86A"))
    O.rect(800, 176, 844, 192, C("#F4F1E9"))
    O.text(822, 184, "電気街", C("#1B1F27"), size=11, font=FONT_GOTHIC, anchor="mm", thresh=100)
    O.rect(821, 192, 823, 206, C("#5A5A5A"))
    for x, y in ((120, 196), (200, 156), (300, 130), (420, 156), (560, 166), (610, 134), (880, 196)):
        ink_blot(O, r, x, y, 4, C("#141820"), C("#8ED9CB"))
    G = s["superficie"]
    G.rect(0, 206, 1000, 230, C("#A8A8A4"))
    F = s["primer_plano"]
    F.rect(0, 230, 1000, 270, C("#4A4C52"))
    for x in range(0, 1000, 40):
        F.rect(x, 246, x + 24, 249, C("#F2F2EE"))
    s.meta["mugi_x"] = 40
    s.zone("suelo", 0, 206, 1000, 230, "acera de Chūō-dōri")
    s.zone("inicio", 10, 140, 60, 226, "inicio")
    s.zone("plataforma:toldos", 160, 140, 460, 172, "toldos rojos de tiendas")
    s.zone("plataforma:escalera", 520, 142, 640, 208, "escalera exterior")
    s.zone("interactivo:maquinas", 700, 172, 760, 206, "máquinas expendedoras (agua = vida)")
    s.zone("interactivo:cartel", 800, 176, 844, 206, "cartel 電気街 (barrio eléctrico)")
    s.zone("combate", 640, 100, 900, 230, "cruce bajo las vías")
    s.zone("enemigo", 840, 110, 900, 206, "monstruo")
    s.zone("tinta", 110, 120, 900, 200, "gotas")
    s.zone("escritura", 20, 4, 560, 36, "cielo")
    s.zone("salida", 940, 150, 990, 206, "entrada a la estación")
    s.meta["exit_rect"] = [944, 156, 986, 206]
    return s


def aki_e(seed=6205):
    s = Scene(640, 270, seed)
    r = s.rng
    sky(s["cielo"], [C("#1E2448"), C("#4A3A6A"), C("#C0607A"), C("#F29A70")], 0, 200)
    Pl = s["paisaje"]
    city(Pl, r, 206, [C("#3A3658"), C("#423C5E")], C("#FFD890"), C("#2E2A48"), 60, 150, 20, 44, p_lit=0.35)
    A = s["arquitectura_principal"]
    akiba_buildings(A, r, -10, 660, 206, night=True)
    I = s["elementos_intermedios"]
    elevated_track(I, -20, 420, 112, c=C("#4A4A5A"), lit=True)
    G = s["superficie"]
    G.rect(0, 206, 640, 230, C("#3A3644"))
    F = s["primer_plano"]
    F.rect(0, 230, 640, 270, C("#1A1822"))
    frames = []
    for k in range(4):
        f = Layer(20, 60)
        neon_sign(f, 3, 2, 14, 56, [C("#E86FA0"), C("#8ED9CB"), C("#F2C43A"), C("#2E7AD8")][k], "ゲーム", 10, vertical=True, glow_a=0)
        frames.append(f)
    s.anims["letrero"] = frames
    s.meta.setdefault("anim_pos", {})["letrero"] = [500, 70]
    s.meta.setdefault("anim_fps", {})["letrero"] = 3
    s.meta["mugi_x"] = 120
    tz(s, exit_desc="estación")
    return s


LOC_AKI = {
    "id": "location-022-akihabara", "chapter": 22, "region": "Tokio", "name": "Akihabara", "name_ja": "秋葉原", "real_place": True,
    "summary": "Barrio de electrónica y cultura pop: edificios estrechos cubiertos de letreros verticales, vías elevadas con trenes amarillos y la avenida Chūō-dōri.",
    "research": ["Electric Town: tiendas de electrónica, juegos y anime en edificios altos y angostos", "Letreros verticales de colores en las fachadas", "Vías elevadas de JR cruzando el barrio"],
    "references": [
        {"title": "Go Tokyo · Akihabara", "url": "https://www.gotokyo.org/en/spot/55/index.html"},
        {"title": "Lonely Planet · Akihabara", "url": "https://www.lonelyplanet.com/articles/tokyo-the-allure-of-akihabara"},
        {"title": "Wikivoyage · Akihabara", "url": "https://en.wikivoyage.org/wiki/Tokyo/Akihabara"},
    ],
    "vocab": [["電気", "でんき", "electricidad"], ["電車", "でんしゃ", "tren"], ["駅", "えき", "estación"], ["出口", "でぐち", "salida"]],
}
INFO_AKI = {
    "a": {"title": "Chūō-dōri de día", "style": "autenticidad", "time": "día", "weather": "despejado",
          "description": "Edificios angostos con letreros verticales, vía elevada con tren, máquinas expendedoras y cartel 秋葉原."},
    "b": {"title": "Neón bajo la lluvia", "style": "cinematográfica", "time": "noche", "weather": "lluvia",
          "description": "Letreros encendidos reflejados en el asfalto mojado y un tren iluminado sobre la calle."},
    "c": {"title": "Letreros sin luz", "style": "aventura mágica", "time": "noche", "weather": "mágico",
          "description": "Los letreros perdieron la palabra; tres se reescriben en tinta menta: でんき, あかり, でんしゃ."},
    "d": {"title": "Toldos y escaleras", "style": "exploración RPG", "time": "día", "weather": "despejado",
          "description": "Nivel ancho con toldos como plataformas, escalera exterior, máquinas que curan y cartel 電気街."},
    "e": {"title": "Crepúsculo eléctrico", "style": "premium", "time": "crepúsculo", "weather": "despejado",
          "description": "Cielo violeta y coral, letreros encendidos, tren iluminado y un letrero animado que cambia de color."},
}


# ============================================================ 23 · Shibuya
def shibuya_base(s, r, night=False, rain_on=False):
    Pl = s["paisaje"]
    city(Pl, r, 180, [C("#9AA2B0"), C("#A8AEBA")] if not night else [C("#14162A"), C("#1A1C2E")],
         C("#E8E0C8") if not night else C("#FFD890"), C("#8A92A0") if not night else C("#10121E"), 80, 160, 24, 50,
         p_lit=0.1 if not night else 0.5)
    A = s["arquitectura_principal"]
    # torre curva de esquina con pantalla grande y edificio de la estación
    m = A.mrect(400, 40, 520, 180)
    shade_form(A, m, C("#C8CCD4") if not night else C("#24263A"), light=(-1, 0), hi=0.1, lo=0.22)
    big_screen(A, 410, 60, 100, 56, C("#2E7AD8"), C("#8ED9CB"), "ようこそ", lit=night)
    big_screen(A, 120, 80, 80, 44, C("#E86FA0"), C("#F2C43A"), "しぶや", lit=night)
    m = A.mrect(100, 70, 220, 180)
    A.fill(m & ~A.mrect(120, 80, 200, 124), C("#B8BCC4") if not night else C("#202232"))
    window_grid(A, 104, 130, 216, 176, 4, 4, 2, C("#FFE6A8") if night else C("#BFD8E8"), C("#5A6070"), r, 0.5)
    # puente del tren sobre la calle
    A.rect(0, 150, 640, 160, C("#7A7E86") if not night else C("#2A2C34"))
    m = A.mrect(240, 130, 380, 150)
    shade_form(A, m, C("#D8DCE0") if not night else C("#3A3E48"), light=(0, -1), hi=0.12, lo=0.2)
    A.rect(240, 141, 380, 144, C("#5AB84A"))
    for x in range(246, 374, 12):
        A.rect(x, 133, x + 8, 139, C("#FFE6A8") if night else C("#4A6A88"))
    for x in (40, 620):
        A.rect(x, 160, x + 10, 180, C("#5A5E66"))


def crowd(L, rng, x0, x1, y, n, cols, umbrellas=False):
    """siluetas de peatones (sin rasgos), como masa de fondo"""
    for _ in range(n):
        x = rng.randint(int(x0), int(x1))
        yy = y + rng.randint(-3, 3)
        c = rng.choice(cols)
        L.rect(x - 2, yy - 12, x + 2, yy, c)
        L.ell(x, yy - 14, 2, 2, dk(c, 0.1))
        if umbrellas:
            L.ell(x, yy - 17, 6, 3, rng.choice([C("#E8402E"), C("#2E7AD8"), C("#F2F2EE"), C("#3A3A40")]))


def shi_a(seed=6301):
    s = Scene(640, 270, seed)
    r = s.rng
    sky(s["cielo"], [C("#6FA2D4"), C("#94BCE0"), C("#C8DAE8"), C("#E6ECF0")], 0, 200)
    shibuya_base(s, r)
    I = s["elementos_intermedios"]
    I.rect(0, 180, 640, 206, C("#8A8C90"))
    crowd(I, r, 0, 640, 204, 40, [C("#3A3A44"), C("#5A5E6A"), C("#7A5A4A"), C("#2E4A6A")])
    hachiko(I, 560, 206)
    I.rect(520, 176, 600, 180, C("#5A8A4E"))
    G = s["superficie"]
    scramble(G, 0, 640, 206, 232)
    F = s["primer_plano"]
    F.rect(0, 232, 640, 270, C("#6A6C70"))
    s.meta["mugi_x"] = 120
    tz(s, (206, 232), exit_desc="estatua de Hachikō")
    s.zone("interactivo:hachiko", 540, 160, 580, 206, "estatua del perro Hachikō: punto de encuentro")
    return s


def shi_b(seed=6302):
    s = Scene(640, 270, seed)
    r = s.rng
    sky(s["cielo"], [C("#080A16"), C("#10142A"), C("#1A1E36")], 0, 200)
    shibuya_base(s, r, night=True)
    I = s["elementos_intermedios"]
    I.rect(0, 180, 640, 206, C("#24262E"))
    crowd(I, r, 0, 640, 204, 46, [C("#14141A"), C("#1E1E26")], umbrellas=True)
    G = s["superficie"]
    scramble(G, 0, 640, 206, 232, c=C("#A8AAB0"), road=C("#1E2026"))
    comp = s.composite()
    for y in range(207, 232):
        sy = 206 - (y - 206) * 4
        G.a[y, :, :3] = (G.a[y, :, :3].astype(float) * 0.55 + comp.a[max(0, sy), :, :3].astype(float) * 0.45).astype(np.uint8)
    F = s["primer_plano"]
    F.rect(0, 232, 640, 270, C("#121216"))
    At = s["atmosfera"]
    rain(At, r, 360, C("#C8D8F0"), 90, 7, 1)
    s.meta["mugi_x"] = 120
    tz(s, (206, 232), exit_desc="otra esquina del cruce")
    return s


def shi_c(seed=6303):
    """las franjas del cruce son trazos de pincel que se levantan como puentes"""
    s = Scene(640, 270, seed)
    r = s.rng
    sky(s["cielo"], [C("#E9E2D0"), C("#E0D8C6")], 0, 200)
    shibuya_base(s, r)
    A = s["arquitectura_principal"]
    A.recolor(A.a[..., 3] > 0, lambda x: vdesat(x, 1.0) * 0.6 + 90)
    Pl = s["paisaje"]
    Pl.recolor(Pl.a[..., 3] > 0, lambda x: vdesat(x, 1.0) * 0.5 + 120)
    O = s["interactivos"]
    for k in range(5):
        x = 140 + k * 80
        ink_stroke(O, [(x, 206), (x + 20, 170 - k * 6), (x + 50, 160 - k * 8)], 4, 2, C("#1A1E26"), edge_c=C("#8ED9CB"))
    kana_glow(O, 320, 24, "わたる", C("#2E7AD8"), 16, halo=False)
    G = s["superficie"]
    scramble(G, 0, 640, 206, 232, c=C("#1A1E26"), road=C("#D8D0C0"))
    F = s["primer_plano"]
    F.rect(0, 232, 640, 270, C("#C0B8A6"))
    At = s["atmosfera"]
    ink_motes(At, r, 60, [C("#1A1E26"), C("#8ED9CB")], (0, 0, 640, 230))
    s.meta["mugi_x"] = 100
    tz(s, (206, 232), exit_desc="fin del cruce")
    s.zone("plataforma:trazos", 140, 120, 520, 206, "franjas de tinta que suben como puentes")
    return s


def shi_d(seed=6304):
    s = Scene(1000, 270, seed)
    r = s.rng
    sky(s["cielo"], [C("#6FA2D4"), C("#94BCE0"), C("#C8DAE8"), C("#E6ECF0")], 0, 200)
    Pl = s["paisaje"]
    city(Pl, r, 180, [C("#9AA2B0"), C("#A8AEBA")], C("#E8E0C8"), C("#8A92A0"), 80, 160, 24, 50, p_lit=0.1)
    A = s["arquitectura_principal"]
    m = A.mrect(560, 40, 700, 180)
    shade_form(A, m, C("#C8CCD4"), light=(-1, 0), hi=0.1, lo=0.22)
    big_screen(A, 572, 60, 116, 56, C("#2E7AD8"), C("#8ED9CB"), "しぶや")
    A.rect(0, 150, 1000, 160, C("#7A7E86"))
    I = s["elementos_intermedios"]
    I.rect(0, 180, 1000, 206, C("#8A8C90"))
    hachiko(I, 120, 206)
    O = s["interactivos"]
    # semáforo peatonal: interactivo (cuando está verde, se puede cruzar sin daño)
    O.rect(300, 150, 303, 206, C("#4A4A50"))
    O.rect(294, 150, 310, 172, C("#2A2A30"))
    O.ell(302, 156, 4, 4, C("#C8402E"))
    O.ell(302, 166, 4, 4, C("#3AB86A"))
    # escalera hacia el paso elevado
    for k in range(9):
        O.rect(720 + k * 8, 206 - k * 6, 728 + k * 8, 208 - k * 6, C("#9A9CA0"))
    O.rect(792, 150, 1000, 156, C("#9A9CA0"))
    O.rect(792, 140, 1000, 141, C("#6A6C70"))
    O.rect(860, 120, 900, 136, C("#F4F1E9"))
    O.text(880, 128, "渋谷駅", C("#1B1F27"), size=11, font=FONT_GOTHIC, anchor="mm", thresh=100)
    for x, y in ((200, 196), (360, 196), (440, 196), (520, 196), (640, 196), (760, 180), (900, 146)):
        ink_blot(O, r, x, y, 4, C("#141820"), C("#8ED9CB"))
    G = s["superficie"]
    G.rect(0, 206, 1000, 232, C("#8A8C90"))
    scramble(G, 320, 700, 206, 232)
    F = s["primer_plano"]
    F.rect(0, 232, 1000, 270, C("#6A6C70"))
    s.meta["mugi_x"] = 40
    s.zone("suelo", 0, 206, 1000, 232, "cruce y aceras")
    s.zone("inicio", 10, 140, 60, 226, "plaza de Hachikō")
    s.zone("interactivo:hachiko", 100, 160, 140, 206, "estatua de Hachikō")
    s.zone("interactivo:semaforo", 294, 150, 310, 206, "semáforo: en verde el cruce es seguro")
    s.zone("combate", 320, 100, 700, 232, "cruce diagonal")
    s.zone("enemigo", 620, 110, 700, 206, "monstruo")
    s.zone("plataforma:paso_elevado", 720, 150, 1000, 208, "escalera y paso elevado")
    s.zone("tinta", 190, 140, 920, 200, "gotas")
    s.zone("escritura", 20, 4, 540, 36, "cielo")
    s.zone("salida", 940, 110, 990, 150, "entrada a la estación")
    s.meta["exit_rect"] = [944, 116, 986, 150]
    return s


def shi_e(seed=6305):
    s = Scene(640, 270, seed)
    r = s.rng
    sky(s["cielo"], [C("#1A1E40"), C("#3A2E5E"), C("#A0507A"), C("#E88A6A")], 0, 200)
    shibuya_base(s, r, night=True)
    I = s["elementos_intermedios"]
    I.rect(0, 180, 640, 206, C("#2A2834"))
    crowd(I, r, 0, 640, 204, 36, [C("#1A1820"), C("#24222C")])
    hachiko(I, 560, 206, c=C("#3A3830"))
    G = s["superficie"]
    scramble(G, 0, 640, 206, 232, c=C("#D8D4CC"), road=C("#2A2830"))
    F = s["primer_plano"]
    F.rect(0, 232, 640, 270, C("#16141C"))
    frames = []
    for k in range(6):
        f = Layer(100, 56)
        cols = [(C("#2E7AD8"), C("#8ED9CB")), (C("#E86FA0"), C("#F2C43A")), (C("#3AB86A"), C("#F2F2EE"))]
        c1, c2 = cols[k % 3]
        m = f.mrect(0, 0, 100, 56)
        f.grad(m, [c1, c2], 0, 56)
        f.text(50, 28, ["ようこそ", "しぶや", "とうきょう"][k % 3], C("#FFFFFF"), size=14, font=FONT_GOTHIC, anchor="mm", thresh=100)
        frames.append(f)
    s.anims["pantalla"] = frames
    s.meta.setdefault("anim_pos", {})["pantalla"] = [410, 60]
    s.meta.setdefault("anim_fps", {})["pantalla"] = 1
    s.meta["mugi_x"] = 120
    tz(s, (206, 232), exit_desc="Hachikō")
    return s


LOC_SHI = {
    "id": "location-023-shibuya", "chapter": 23, "region": "Tokio", "name": "Shibuya", "name_ja": "渋谷", "real_place": True,
    "summary": "El cruce peatonal en diagonal más famoso del mundo, rodeado de pantallas gigantes, el puente del tren y la estatua del perro Hachikō junto a la estación.",
    "research": ["Scramble Crossing: los semáforos detienen todo el tráfico y se cruza en todas direcciones", "Estatua de bronce de Hachikō, punto de encuentro", "Pantallas de video gigantes en las fachadas"],
    "references": [
        {"title": "Japan Travel · Shibuya Crossing", "url": "https://www.japan.travel/en/spot/2177/"},
        {"title": "Go Tokyo · Shibuya", "url": "https://www.gotokyo.org/en/spot/86/"},
        {"title": "Time Out · Hachiko Square", "url": "https://www.timeout.com/tokyo/attractions/hachiko-square"},
    ],
    "vocab": [["道", "みち", "camino, calle"], ["渡る", "わたる", "cruzar"], ["犬", "いぬ", "perro"], ["駅", "えき", "estación"]],
}
INFO_SHI = {
    "a": {"title": "El gran cruce", "style": "autenticidad", "time": "día", "weather": "despejado",
          "description": "Franjas del cruce en todas direcciones, pantallas, puente del tren verde y estatua de Hachikō."},
    "b": {"title": "Paraguas bajo la lluvia", "style": "cinematográfica", "time": "noche", "weather": "lluvia",
          "description": "Pantallas reflejadas en el asfalto, multitud de paraguas de colores y lluvia diagonal."},
    "c": {"title": "Puentes de tinta", "style": "aventura mágica", "time": "día", "weather": "mágico",
          "description": "Ciudad en tinta sobre papel: las franjas del cruce se levantan como puentes; わたる arriba."},
    "d": {"title": "Cruce y paso elevado", "style": "exploración RPG", "time": "día", "weather": "despejado",
          "description": "Nivel ancho: Hachikō, semáforo interactivo, cruce como arena, escalera al paso elevado y cartel 渋谷駅."},
    "e": {"title": "Pantallas al anochecer", "style": "premium", "time": "crepúsculo", "weather": "despejado",
          "description": "Cielo violeta, pantalla grande animada que cambia de palabra y el cruce encendido."},
}


# ============================================================ 24 · Parque de Ueno
def bentendo(L, cx, base, w, h, lit=False):
    """salón octogonal de Benten-dō en la isla del estanque Shinobazu"""
    rp = ramp(C("#3A3A44"), 4, 0.4)
    bh = h * 0.42
    m = L.mrect(cx - w * 0.36, base - bh, cx + w * 0.36, base)
    shade_form(L, m, VERM, light=(-1, 0), hi=0.12, lo=0.22)
    for x in range(int(cx - w * 0.36), int(cx + w * 0.36), 8):
        L.rect(x, base - bh, x + 2, base, dk(VERM, 0.3))
    L.rect(cx - w * 0.12, base - bh * 0.8, cx + w * 0.12, base, C("#FFE6A8") if lit else C("#3A2A22"))
    roof(L, cx - w / 2, cx + w / 2, base - bh, h * 0.5, (rp[0], rp[1], rp[2], lt(rp[1], 0.3)), up=6, ridge_w=0.15, thick=2, kind="hip", ridge_cap=False)
    L.rect(cx - 1, base - bh - h * 0.5 - 10, cx + 1, base - bh - h * 0.5, C("#E2B44A"))
    L.ell(cx, base - bh - h * 0.5 - 11, 3, 3, C("#E2B44A"))


def lotus(L, rng, x0, x1, y0, y1, flowers=True):
    for _ in range(int((x1 - x0) * (y1 - y0) / 60)):
        x, y = rng.randint(int(x0), int(x1)), rng.randint(int(y0), int(y1))
        L.ell(x, y, 5, 2, rng.choice([C("#4E8A3E"), C("#5E9A4A"), C("#3E7A36")]))
        if flowers and rng.random() < 0.12:
            L.ell(x, y - 3, 2, 2, C("#F4B8C8"))
            L.px(x, y - 4, C("#FCE0E8"))


def ueno_a(seed=6401):
    """primavera: camino de cerezos del parque con farolillos y museo de fondo"""
    s = Scene(640, 270, seed)
    r = s.rng
    sky(s["cielo"], [C("#6FA2D4"), C("#94BCE0"), C("#C8DAE8"), C("#E6ECF0")], 0, 200)
    Pl = s["paisaje"]
    city(Pl, r, 186, [C("#9AA4B4"), C("#A8B0BE")], C("#E8E0C8"), C("#8A94A4"), 20, 60, 20, 40, p_lit=0.05, tanks=False)
    A = s["arquitectura_principal"]
    temple_hall(A, 480, 196, 200, 90, C("#D8D0C0"), C("#8A7A6A"), C("#4A5A5E"), roof_scale=0.5)  # museo de estilo imperial
    V = s["vegetacion"]
    for x in range(-10, 660, 44):
        tree_sakura(V, r, x, 206, r.randint(90, 120), ramp(C("#F4C0CC"), 4, 0.4), C("#4A3434"))
    I = s["elementos_intermedios"]
    chochin_row(I, 0, 640, 140, C("#F4F1E9"), C("#4A3A30"), step=30, w=10, h=13, lit=False)
    G = s["superficie"]
    m = G.mrect(0, 206, 640, 230)
    G.grad(m, [C("#C8BCA8"), C("#B0A48E")], 206, 230)
    for _ in range(200):
        G.px(r.randrange(640), r.randrange(206, 230), C("#F4C0CC"))
    F = s["primer_plano"]
    F.rect(0, 230, 640, 270, C("#5E7A4A"))
    At = s["atmosfera"]
    petals(At, r, 140, [C("#F4C0CC"), C("#FCE0E8")], (0, 20, 640, 240))
    s.meta["mugi_x"] = 120
    tz(s, exit_desc="camino hacia el estanque")
    return s


def ueno_b(seed=6402):
    """verano: el estanque Shinobazu cubierto de lotos y Benten-dō en la isla"""
    s = Scene(640, 270, seed)
    r = s.rng
    sky(s["cielo"], [C("#5A90C8"), C("#88B0D8"), C("#C0D6E6")], 0, 200)
    Pl = s["paisaje"]
    city(Pl, r, 170, [C("#8A94A8"), C("#9AA2B4")], C("#E8E0C8"), C("#7A8496"), 40, 110, 20, 44, p_lit=0.05)
    haze(Pl, 80, 170, C("#C8D8E4"), 120)
    A = s["arquitectura_principal"]
    V = s["arquitectura_lejana"]
    for x in range(0, 640, 30):
        foliage(V, r, x, 168, 20, 14, ramp(C("#4E7A46"), 4, 0.45))
    bentendo(A, 320, 180, 120, 80)
    comp = s.composite()
    I = s["elementos_intermedios"]
    water(I, 180, 206, (C("#2E5A5A"), C("#4E7A70"), C("#E8F4F0")), r, src=comp, refl_strength=0.4)
    lotus(I, r, 0, 640, 186, 206)
    G = s["superficie"]
    m = G.mrect(0, 206, 640, 230)
    G.grad(m, [C("#A89C88"), C("#8E8270")], 206, 230)
    I.rect(0, 202, 640, 204, C("#6A4E3A"))
    F = s["primer_plano"]
    F.rect(0, 230, 640, 270, C("#3E5A3A"))
    lotus(F, r, 0, 640, 240, 268)
    At = s["atmosfera"]
    Li = s["iluminacion"]
    Li.fill(Li.mrect(0, 0, 640, 230), C("#FFF0C8"), 16)
    s.meta["mugi_x"] = 120
    tz(s, exit_desc="calzada hacia Benten-dō")
    return s


def ueno_c(seed=6403):
    s = Scene(640, 270, seed)
    r = s.rng
    sky(s["cielo"], [C("#14202A"), C("#1E3038"), C("#3A5A58")], 0, 200)
    A = s["arquitectura_principal"]
    V = s["arquitectura_lejana"]
    for x in range(0, 640, 30):
        foliage(V, r, x, 168, 20, 14, ramp(C("#1E3A30"), 4, 0.4))
    bentendo(A, 320, 180, 120, 80, lit=True)
    comp = s.composite()
    I = s["elementos_intermedios"]
    water(I, 180, 206, (C("#0E1A20"), C("#1A3036"), C("#8ED9CB")), r, src=comp, refl_strength=0.4)
    O = s["interactivos"]
    # cada loto se abre como una kana de luz
    for i, ch in enumerate("はすのはな"):
        x = 120 + i * 100
        O.ell(x, 196, 9, 3, C("#2E5A3E"))
        kana_glow(O, x, 178, ch, C("#F4B8C8"), 16)
    G = s["superficie"]
    m = G.mrect(0, 206, 640, 230)
    G.grad(m, [C("#3A3A40"), C("#2A2A30")], 206, 230)
    F = s["primer_plano"]
    F.rect(0, 230, 640, 270, C("#10161A"))
    At = s["atmosfera"]
    fireflies(At, r, 40, C("#F2E89A"), (0, 100, 640, 220))
    ink_motes(At, r, 50, [C("#8ED9CB"), C("#F4B8C8")], (0, 0, 640, 220))
    s.meta["mugi_x"] = 100
    tz(s, exit_desc="isla de Benten-dō")
    return s


def ueno_d(seed=6404):
    s = Scene(1000, 270, seed)
    r = s.rng
    sky(s["cielo"], [C("#6FA2D4"), C("#94BCE0"), C("#C8DAE8"), C("#E6ECF0")], 0, 200)
    Pl = s["paisaje"]
    city(Pl, r, 186, [C("#9AA4B4"), C("#A8B0BE")], C("#E8E0C8"), C("#8A94A4"), 30, 90, 20, 40, p_lit=0.05)
    V = s["vegetacion"]
    for x in range(-10, 420, 44):
        tree_sakura(V, r, x, 206, r.randint(90, 120), ramp(C("#F4C0CC"), 4, 0.4), C("#4A3434"))
    A = s["arquitectura_principal"]
    bentendo(A, 820, 192, 110, 76)
    comp = s.composite()
    I = s["elementos_intermedios"]
    water(I, 192, 232, (C("#2E5A5A"), C("#4E7A70"), C("#E8F4F0")), r, src=comp, refl_strength=0.4)
    I.a[:, :480, 3] = 0
    lotus(I, r, 480, 1000, 200, 232)
    O = s["interactivos"]
    # calzada de piedra y hojas de loto como plataformas
    O.rect(480, 204, 560, 208, C("#9A968C"))
    for x in (590, 640, 690, 740):
        O.ell(x, 204, 14, 4, C("#5E9A4A"))
        O.ell(x, 203, 10, 2, C("#7ABA5A"))
    O.rect(770, 204, 1000, 208, C("#9A968C"))
    O.rect(300, 176, 344, 192, C("#F4F1E9"))
    O.text(322, 184, "上野公園", C("#1B1F27"), size=10, font=FONT_GOTHIC, anchor="mm", thresh=100)
    O.rect(321, 192, 323, 206, C("#5A4232"))
    for x, y in ((120, 196), (220, 196), (400, 196), (520, 194), (640, 190), (740, 190), (900, 194)):
        ink_blot(O, r, x, y, 4, C("#141820"), C("#8ED9CB"))
    G = s["superficie"]
    m = G.mrect(0, 206, 480, 232)
    G.grad(m, [C("#C8BCA8"), C("#B0A48E")], 206, 232)
    F = s["primer_plano"]
    F.rect(0, 232, 1000, 270, C("#4E6A3E"))
    s.meta["mugi_x"] = 40
    s.zone("suelo", 0, 206, 480, 232, "camino de los cerezos")
    s.zone("inicio", 10, 140, 60, 226, "inicio")
    s.zone("interactivo:cartel", 300, 176, 344, 206, "cartel 上野公園")
    s.zone("plataforma:calzada", 480, 198, 560, 208, "calzada de piedra")
    s.zone("plataforma:lotos", 576, 196, 754, 208, "hojas de loto (saltos)")
    s.zone("plataforma:isla", 770, 198, 1000, 208, "isla de Benten-dō")
    s.zone("combate", 160, 100, 460, 230, "camino ancho")
    s.zone("enemigo", 400, 110, 460, 206, "monstruo")
    s.zone("tinta", 110, 180, 920, 200, "gotas")
    s.zone("escritura", 20, 4, 600, 36, "cielo")
    s.zone("salida", 800, 140, 840, 204, "puerta de Benten-dō")
    s.meta["exit_rect"] = [802, 150, 838, 204]
    return s


def ueno_e(seed=6405):
    """hanami de noche: cerezos iluminados por faroles sobre el camino"""
    s = Scene(640, 270, seed)
    r = s.rng
    sky(s["cielo"], [C("#0C1024"), C("#161C34"), C("#2A2A48")], 0, 200)
    S = s["cielo"]
    moon(S, 520, 50, 12, C("#F4EEDC"))
    Pl = s["paisaje"]
    city(Pl, r, 186, [C("#1A1E30"), C("#20243A")], C("#FFD890"), C("#14182A"), 20, 70, 20, 40, p_lit=0.3, tanks=False)
    V = s["vegetacion"]
    for x in range(-10, 660, 48):
        tree_sakura(V, r, x, 206, r.randint(100, 130), ramp(C("#F8D0DA"), 4, 0.4), C("#2A1E22"))
    I = s["elementos_intermedios"]
    chochin_row(I, 0, 640, 120, C("#F8E8C8"), C("#2A1E1A"), step=28, w=10, h=14, lit=True)
    Li = s["iluminacion"]
    for x in range(14, 640, 28):
        glow(Li, x, 130, 30, C("#FFD8A0"), 40, 3)
    G = s["superficie"]
    m = G.mrect(0, 206, 640, 230)
    G.grad(m, [C("#5A4E50"), C("#443A3E")], 206, 230)
    for _ in range(240):
        G.px(r.randrange(640), r.randrange(206, 230), C("#F8D0DA"))
    F = s["primer_plano"]
    F.rect(0, 230, 640, 270, C("#1A1418"))
    At = s["atmosfera"]
    petals(At, r, 160, [C("#F8D0DA"), C("#FCE8EE")], (0, 20, 640, 240))
    frames = []
    for k in range(6):
        f = Layer(48, 48)
        for j in range(10):
            x = (j * 13 + k * 3) % 48
            y = (j * 7 + k * 8) % 48
            f.px(x, y, C("#F8D0DA"))
            f.px(x + 1, y, C("#FCE8EE"))
        frames.append(f)
    s.anims["petalos"] = frames
    s.meta.setdefault("anim_fps", {})["petalos"] = 8
    s.meta["mugi_x"] = 120
    tz(s, exit_desc="fin del camino de cerezos")
    return s


LOC_UENO = {
    "id": "location-024-parque-de-ueno", "chapter": 24, "region": "Tokio", "name": "Parque de Ueno", "name_ja": "上野公園", "real_place": True,
    "summary": "Gran parque de Tokio con museos, un camino de cientos de cerezos y el estanque Shinobazu cubierto de lotos en verano, con el salón octogonal de Benten-dō en su isla.",
    "research": ["Uno de los lugares más populares de Tokio para el hanami", "Estanque Shinobazu con lotos de verano", "Benten-dō: salón octogonal en una isla del estanque"],
    "references": [
        {"title": "Japan Guide · Ueno Park", "url": "https://japan-guide.com/e/e3019.html"},
        {"title": "Japan Travel · Shinobazu Pond", "url": "https://www.japan.travel/en/spot/1673/"},
        {"title": "Lonely Planet · Shinobazu-ike", "url": "https://www.lonelyplanet.com/points-of-interest/shinobazu-ike/1553198"},
    ],
    "vocab": [["花", "はな", "flor"], ["池", "いけ", "estanque"], ["森", "もり", "bosque"], ["公園", "こうえん", "parque"]],
}
INFO_UENO = {
    "a": {"title": "Camino de cerezos", "style": "autenticidad", "time": "día", "weather": "primavera",
          "description": "Túnel de cerezos con farolillos de papel, pétalos en el suelo y un museo de fondo."},
    "b": {"title": "Lotos de verano", "style": "cinematográfica", "time": "día", "weather": "verano",
          "description": "El estanque Shinobazu cubierto de hojas de loto con Benten-dō en la isla y la ciudad detrás."},
    "c": {"title": "Kana de loto", "style": "aventura mágica", "time": "noche", "weather": "mágico",
          "description": "Benten-dō iluminado y cada loto se abre como una kana: はすのはな, con luciérnagas."},
    "d": {"title": "Saltos sobre los lotos", "style": "exploración RPG", "time": "día", "weather": "primavera",
          "description": "Nivel ancho: camino de cerezos, cartel 上野公園, calzada, hojas de loto como plataformas y la isla como salida."},
    "e": {"title": "Hanami de noche", "style": "premium", "time": "noche", "weather": "primavera",
          "description": "Cerezos iluminados por faroles, luna, pétalos animados y el camino cubierto de rosa."},
}


# ============================================================ 25 · Estación de Tokio
def tokyo_skyline(L, r, base, night=False):
    city(L, r, base, [C("#8A94A8"), C("#9AA4B8"), C("#A4AEC0")] if not night else [C("#14182A"), C("#1A1E32")],
         C("#E8E0C8") if not night else C("#FFD890"), C("#7A8496") if not night else C("#10121E"), 90, 180, 30, 60,
         p_lit=0.08 if not night else 0.6)


def tks_a(seed=6501):
    s = Scene(640, 270, seed)
    r = s.rng
    sky(s["cielo"], [C("#6FA2D4"), C("#94BCE0"), C("#C8DAE8"), C("#E6ECF0")], 0, 200)
    cloud_band(s["cielo"], r, 30, 12, (C("#C4D2E0"), C("#EEF2F6"), C("#FFFFFF")), 5)
    tokyo_skyline(s["paisaje"], r, 190)
    haze(s["paisaje"], 60, 190, C("#D0DCE6"), 110)
    A = s["arquitectura_principal"]
    red_brick_station(A, -20, 660, 196, 72, (130, 510))
    G = s["superficie"]
    m = G.mrect(0, 196, 640, 230)
    G.grad(m, [C("#D8D0C0"), C("#C0B8A6")], 196, 230)
    for x in range(0, 640, 20):
        G.rect(x, 196, x + 1, 230, C("#C8C0B0"))
    V = s["vegetacion"]
    F = s["primer_plano"]
    F.rect(0, 230, 640, 270, C("#5E7A4A"))
    for x in range(0, 640, 80):
        tree_broad(F, r, x + 30, 270, 70, ramp(C("#4E7A46"), 4, 0.45), C("#4A3A2E"), w=50)
    s.meta["mugi_x"] = 300
    s.meta["mugi_ground"] = 212
    tz(s, (196, 230), exit_desc="entrada bajo la cúpula sur")
    return s


def tks_b(seed=6502):
    s = Scene(640, 270, seed)
    r = s.rng
    sky(s["cielo"], [C("#0A0E20"), C("#121834"), C("#1E2440")], 0, 200)
    tokyo_skyline(s["paisaje"], r, 190, night=True)
    A = s["arquitectura_principal"]
    red_brick_station(A, -20, 660, 196, 72, (130, 510), lit=True)
    Li = s["iluminacion"]
    Li.fill(Li.mrect(0, 100, 640, 196), C("#FFB070"), 22)
    G = s["superficie"]
    m = G.mrect(0, 196, 640, 230)
    G.grad(m, [C("#4A4440"), C("#3A3430")], 196, 230)
    comp = s.composite()
    for y in range(197, 230):
        sy = 196 - (y - 196) * 2
        G.a[y, :, :3] = (G.a[y, :, :3].astype(float) * 0.6 + comp.a[max(0, sy), :, :3].astype(float) * 0.4).astype(np.uint8)
    F = s["primer_plano"]
    F.rect(0, 230, 640, 270, C("#14121A"))
    At = s["atmosfera"]
    snow(At, r, 200, C("#F4F6FA"))
    s.meta["mugi_x"] = 300
    s.meta["mugi_ground"] = 212
    tz(s, (196, 230), exit_desc="entrada iluminada")
    return s


def tks_c(seed=6503):
    """final del viaje: el último tren de tinta, con todas las kana aprendidas"""
    s = Scene(640, 270, seed)
    r = s.rng
    sky(s["cielo"], [C("#1A1424"), C("#2E2240"), C("#5A3E5E"), C("#B8707A")], 0, 200)
    A = s["arquitectura_principal"]
    red_brick_station(A, -20, 660, 196, 72, (130, 510))
    A.recolor(A.a[..., 3] > 0, lambda x: vdesat(x, 0.6) * 0.55)
    O = s["interactivos"]
    kana_all = "えきでんしゃやまみずもりしかてらじんじゃ"
    for i, ch in enumerate(kana_all):
        t = i / len(kana_all)
        x = 40 + t * 560
        y = 70 - math.sin(t * math.pi) * 40
        kana_glow(O, x, y, ch, C("#F2C46D") if i % 2 else C("#8ED9CB"), 12, halo=False)
    pts = [(40 + k * 14, 96 - math.sin(k / 40 * math.pi) * 40) for k in range(41)]
    ink_stroke(O, pts, 2, 2, C("#F2C46D"))
    G = s["superficie"]
    m = G.mrect(0, 196, 640, 230)
    G.grad(m, [C("#4A3E48"), C("#3A3038")], 196, 230)
    F = s["primer_plano"]
    F.rect(0, 230, 640, 270, C("#16101A"))
    At = s["atmosfera"]
    ink_motes(At, r, 90, [C("#F2C46D"), C("#8ED9CB"), C("#E86FA0")], (0, 0, 640, 230))
    s.meta["mugi_x"] = 300
    s.meta["mugi_ground"] = 212
    tz(s, (196, 230), exit_desc="puerta final")
    return s


def tks_d(seed=6504):
    """plaza Marunouchi → vestíbulo con torniquetes → andén del tren bala"""
    s = Scene(1000, 270, seed)
    r = s.rng
    sky(s["cielo"], [C("#6FA2D4"), C("#94BCE0"), C("#C8DAE8"), C("#E6ECF0")], 0, 200)
    tokyo_skyline(s["paisaje"], r, 190)
    A = s["arquitectura_principal"]
    red_brick_station(A, -20, 420, 196, 72, (200,))
    # interior: vestíbulo y andén
    A.rect(420, 60, 1000, 206, C("#D8D4CC"))
    A.rect(420, 60, 1000, 70, C("#9A9690"))
    for x in range(440, 1000, 60):
        column(A, x, 70, 206, C("#B8B4AC"))
    canopy(A, 700, 1000, 70, 14, C("#B8B4AC"), C("#E8E4DC"), C("#FFF4D8"), lamps=True, lamp_step=50)
    O = s["interactivos"]
    for x in (470, 510, 550):
        ticket_gate(O, x, 206, C("#C8CCD0"), C("#3A3A44"), C("#2E7AD8"), C("#E8402E"))
    exit_sign(O, 600, 90)
    station_sign(O, 760, 100, C("#F4F4F0"), C("#2E7AD8"), C("#1A1A1E"), kana="とうきょう", kanji="東京", romaji="Tokyo", code="JT")
    # tren bala (silueta genérica de nariz larga, blanco con franja azul)
    m = O.mpoly([(820, 206), (1000, 206), (1000, 160), (900, 160), (860, 176), (830, 196)])
    shade_form(O, m, C("#F2F2EE"), light=(-1, -1), hi=0.15, lo=0.2)
    O.rect(860, 190, 1000, 194, C("#2E5AA8"))
    O.poly([(872, 168), (900, 164), (900, 176), (866, 178)], C("#2A3A4A"))
    for x in range(920, 1000, 16):
        O.rect(x, 168, x + 10, 176, C("#3A4A5A"))
    for x, y in ((160, 186), (300, 186), (380, 186), (620, 196), (700, 196), (780, 196)):
        ink_blot(O, r, x, y, 4, C("#141820"), C("#8ED9CB"))
    G = s["superficie"]
    m = G.mrect(0, 196, 420, 230)
    G.grad(m, [C("#D8D0C0"), C("#C0B8A6")], 196, 230)
    floor(G, r, 206, 230, C("#C8C4BC"), C("#F2C43A"), C("#F2F2EE"))
    G.a[206:230, :420, 3] = 0
    G.rect(0, 196, 420, 230, C("#CFC6B4"))
    F = s["primer_plano"]
    F.rect(0, 230, 1000, 270, C("#5A5650"))
    s.meta["mugi_x"] = 40
    s.meta["mugi_ground"] = 212
    s.zone("suelo", 0, 196, 1000, 230, "plaza y andén")
    s.zone("inicio", 10, 140, 60, 226, "plaza Marunouchi")
    s.zone("interactivo:torniquetes", 470, 180, 590, 206, "torniquetes: pasar con el boleto")
    s.zone("interactivo:letrero", 740, 100, 820, 150, "letrero de estación とうきょう / 東京")
    s.zone("combate", 140, 100, 400, 226, "plaza")
    s.zone("enemigo", 340, 110, 400, 206, "monstruo")
    s.zone("tinta", 150, 176, 800, 200, "gotas")
    s.zone("escritura", 20, 4, 420, 40, "cielo")
    s.zone("salida", 900, 160, 960, 206, "puerta del tren bala: fin del viaje")
    s.meta["exit_rect"] = [904, 164, 956, 206]
    return s


def tks_e(seed=6505):
    """atardecer de despedida: la fachada de ladrillo bajo un cielo dorado y rascacielos encendiéndose"""
    s = Scene(640, 270, seed)
    r = s.rng
    sky(s["cielo"], [C("#2E3A5E"), C("#5A5A7A"), C("#C07A6A"), C("#F2A870"), C("#FAD49A")], 0, 190)
    cloud_band(s["cielo"], r, 50, 10, (C("#8A6070"), C("#D08070"), C("#F8C090")), 6)
    Pl = s["paisaje"]
    city(Pl, r, 190, [C("#4A4660"), C("#504A64")], C("#FFD890"), C("#3E3A54"), 90, 180, 30, 60, p_lit=0.4)
    A = s["arquitectura_principal"]
    red_brick_station(A, -20, 660, 196, 72, (130, 510), lit=True)
    Li = s["iluminacion"]
    Li.fill(Li.mrect(0, 0, 640, 230), C("#FFC080"), 22)
    G = s["superficie"]
    m = G.mrect(0, 196, 640, 230)
    G.grad(m, [C("#C0A890"), C("#A08A74")], 196, 230)
    F = s["primer_plano"]
    F.rect(0, 230, 640, 270, C("#3A2E28"))
    for x in (40, 600):
        tree_broad(F, r, x, 270, 90, ramp(C("#3E5A3A"), 4, 0.4), C("#2A2420"), w=70)
    frames = []
    for k in range(4):
        f = Layer(200, 30)
        rr = random.Random(5)
        for j in range(60):
            x, y = rr.randrange(200), rr.randrange(30)
            if (j + k) % 4:
                f.px(x, y, C("#FFD890"))
        frames.append(f)
    s.anims["ventanas"] = frames
    s.meta.setdefault("anim_pos", {})["ventanas"] = [220, 60]
    s.meta.setdefault("anim_fps", {})["ventanas"] = 2
    s.meta["mugi_x"] = 300
    s.meta["mugi_ground"] = 212
    tz(s, (196, 230), exit_desc="entrada bajo la cúpula")
    return s


LOC_TKS = {
    "id": "location-025-estacion-de-tokio", "chapter": 25, "region": "Tokio", "name": "Estación de Tokio", "name_ja": "東京駅", "real_place": True,
    "summary": "Final del viaje: el edificio de ladrillo rojo de Marunouchi (1914), restaurado en 2012 con sus dos cúpulas, frente a los rascacielos, y los andenes del tren bala.",
    "research": ["Edificio Marunouchi de ladrillo rojo con franjas blancas, diseñado por Tatsuno Kingo y abierto en 1914", "Las cúpulas sur y norte reconstruidas en la restauración de 2012", "Terminal del Shinkansen; rascacielos de Marunouchi alrededor"],
    "references": [
        {"title": "GLTJP · Marunouchi Station Building", "url": "https://www.gltjp.com/en/directory/item/12405/"},
        {"title": "Tobunken · restauración del edificio Marunouchi", "url": "https://www.tobunken.go.jp/materials/nenshi-en/1018111.html"},
        {"title": "Lonely Planet · Tokyo Station", "url": "https://www.lonelyplanet.com/pois/1308223"},
    ],
    "vocab": [["駅", "えき", "estación"], ["電車", "でんしゃ", "tren"], ["出口", "でぐち", "salida"], ["東京", "とうきょう", "Tokio"]],
}
INFO_TKS = {
    "a": {"title": "Fachada de ladrillo", "style": "autenticidad", "time": "día", "weather": "despejado",
          "description": "El edificio rojo con franjas blancas y dos cúpulas, la plaza y los rascacielos detrás."},
    "b": {"title": "Noche de invierno", "style": "cinematográfica", "time": "noche", "weather": "nieve",
          "description": "Ventanas encendidas, cúpulas iluminadas, reflejo en la plaza y nieve."},
    "c": {"title": "Todas las kana", "style": "aventura mágica", "time": "crepúsculo", "weather": "mágico",
          "description": "Final del viaje: un arco de kana aprendidas en todo el viaje sobre la estación desteñida."},
    "d": {"title": "Hasta el tren bala", "style": "exploración RPG", "time": "día", "weather": "despejado",
          "description": "Nivel ancho: plaza, cúpula, torniquetes, letrero とうきょう y la puerta del tren bala como salida final."},
    "e": {"title": "Atardecer de despedida", "style": "premium", "time": "atardecer", "weather": "despejado",
          "description": "Fachada encendida bajo cielo dorado con ventanas de rascacielos animadas."},
}

LOCS = [(LOC_ASA, {"a": asa_a, "b": asa_b, "c": asa_c, "d": asa_d, "e": asa_e}, INFO_ASA),
        (LOC_AKI, {"a": aki_a, "b": aki_b, "c": aki_c, "d": aki_d, "e": aki_e}, INFO_AKI),
        (LOC_SHI, {"a": shi_a, "b": shi_b, "c": shi_c, "d": shi_d, "e": shi_e}, INFO_SHI),
        (LOC_UENO, {"a": ueno_a, "b": ueno_b, "c": ueno_c, "d": ueno_d, "e": ueno_e}, INFO_UENO),
        (LOC_TKS, {"a": tks_a, "b": tks_b, "c": tks_c, "d": tks_d, "e": tks_e}, INFO_TKS)]
