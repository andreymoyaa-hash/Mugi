"""Región 1 · Osaka (cont.). Capítulos 03 a 05: castillo de Osaka, Shinsekai y Kaiyukan."""
import sys, math, random
sys.path.insert(0, "/home/user/ad/tools")
from pxl import *
from elem import *
from loc_asagao import city, low_town
from reg_osaka import neon_sign, chochin_row, NEON

GY = GROUND_Y
COPPER = C("#6FA592")   # tejas de cobre con pátina
GOLD = C("#E2B44A")


# ============================================================ castillo
def ishigaki(L, x0, x1, top, base, stone, rng, curve=10):
    """muro de piedra con perfil cóncavo (ōgi-kōbai) y sillares escalonados"""
    h = base - top
    pts = []
    N = 24
    for i in range(N + 1):
        t = i / N
        pts.append((x0 + curve * (1 - t) ** 2 + 0, top + h * t))
    pts = [(x0 + curve, top)] + [(x0 + curve * ((1 - i / N) ** 2), top + h * i / N) for i in range(N + 1)]
    pts += [(x1 - curve * ((i / N) ** 2), base - h * i / N) for i in range(N + 1)]
    m = L.mpoly(pts)
    L.fill(m, stone)
    # sillares
    y = top
    row = 0
    while y < base:
        bh = rng.randint(4, 6)
        x = x0 - (row % 2) * 5
        while x < x1:
            bw = rng.randint(7, 13)
            bm = m & L.mrect(x + 1, y + 1, x + bw, y + bh)
            cc = rng.choice([stone, lt(stone, 0.08), dk(stone, 0.08)])
            L.fill(bm, cc)
            L.fill(bm & ~shift(bm, 0, 1), lt(cc, 0.15))
            x += bw
        y += bh
        row += 1
    L.fill(m & ~shift(m, -1, 0), dk(stone, 0.3))
    L.fill(edge(m, 1, 0), dk(stone, 0.35))
    return m


def tenshu(L, cx, base, w, h, wall=C("#EDEAE2"), roofc=COPPER, gold=GOLD, dark=C("#2F3A36"), light=-1, rng=None):
    """torre principal del castillo de Osaka: 5 niveles de techos de cobre, muros blancos, piso alto oscuro con oro"""
    rng = rng or random.Random(1)
    tiers = 5
    y = base
    rp = ramp(roofc, 4, 0.5)
    for i in range(tiers):
        tw = w * (1 - i * 0.15)
        th = h / tiers * (1.05 if i == 0 else 0.92)
        wall_h = th * 0.55
        wy0 = y - wall_h
        wm = L.mrect(cx - tw / 2 + 4, wy0, cx + tw / 2 - 4, y)
        wc = dark if i == tiers - 1 else wall
        shade_form(L, wm, wc, light=(light, 0), hi=0.08, lo=0.18)
        # ventanas
        for wx in range(int(cx - tw / 2 + 10), int(cx + tw / 2 - 10), 9):
            L.rect(wx, wy0 + wall_h * 0.35, wx + 4, wy0 + wall_h * 0.7, dk(wall, 0.55) if i < tiers - 1 else gold)
        if i == tiers - 1:
            # relieves dorados (tigre/grulla, sugeridos)
            for wx in range(int(cx - tw / 2 + 8), int(cx + tw / 2 - 8), 12):
                L.rect(wx, wy0 + 2, wx + 6, wy0 + 4, gold)
        ry = wy0
        rh = th * 0.45
        roof(L, cx - tw / 2 - 6, cx + tw / 2 + 6, ry, rh, (rp[0], rp[1], rp[2], lt(roofc, 0.35)), up=5, ridge_w=0.55, thick=2,
             ridge_cap=(i == tiers - 1), light=light)
        # gablete chidori-hafu en niveles alternos
        if i in (1, 3):
            gm = L.mpoly([(cx - tw * 0.18, ry), (cx, ry - rh * 1.15), (cx + tw * 0.18, ry)])
            L.fill(gm, rp[1])
            L.fill(L.mpoly([(cx - tw * 0.12, ry - 1), (cx, ry - rh * 0.9), (cx + tw * 0.12, ry - 1)]), wall)
            L.line([(cx - tw * 0.18, ry), (cx, ry - rh * 1.15), (cx + tw * 0.18, ry)], gold)
        if i == 2:
            # kara-hafu curvo
            for k in range(-12, 13):
                yy_ = ry - rh * 0.55 - math.cos(k / 12 * math.pi / 2) * 4
                L.rect(cx + k, yy_, cx + k + 1, ry, rp[1])
            L.line([(cx - 12, ry - rh * 0.55), (cx + 12, ry - rh * 0.55)], gold)
        y = ry - rh * 0.55
    # shachihoko dorados
    top = y - 2
    for s in (-1, 1):
        sx = cx + s * w * 0.16
        L.rect(sx - 1, top - 6, sx + 2, top, gold)
        L.px(sx + s * 1, top - 7, lt(gold, 0.4))
    return top


def moat(L, y0, y1, pal, rng, src=None):
    water(L, y0, y1, pal, rng, src=src, refl_strength=0.5, wave=1)


def castle_a(seed=1301):
    s = Scene(640, 270, seed)
    r = s.rng
    sky(s["cielo"], [C("#6E9CC8"), C("#94B8D8"), C("#C2D6E4"), C("#E6ECEC")], 0, 200)
    cloud_band(s["cielo"], r, 50, 14, (C("#B8C6D4"), C("#E6ECF2"), C("#FFFFFF")), 6)
    Pl = s["paisaje"]
    city(Pl, r, 160, [C("#8EA4B8"), C("#98AEC0")], C("#C8D8E4"), C("#8AA0B4"), 20, 50, p_lit=0.2, tanks=False, red_lights=False)
    haze(Pl, 100, 160, C("#D0DEE8"), 160)
    A = s["arquitectura_principal"]
    ish = ishigaki(A, 330, 560, 128, 176, C("#9A968C"), r, 12)
    tenshu(A, 445, 128, 130, 112, rng=r)
    V = s["vegetacion"]
    for x in (300, 600):
        tree_pine(V, r, x, 176, 52, ramp(C("#3E6A48"), 4, 0.5), C("#5A4638"))
    for x in range(20, 300, 34):
        foliage(V, r, x, 168, 22, 10, ramp(C("#5A8A54"), 4, 0.5))
    # foso
    comp = s.composite()
    F = s["elementos_intermedios"]
    moat(F, 176, 198, (C("#2E4E5A"), C("#4E7A80"), C("#C8E0E4")), r, src=comp)
    # sendero de gravilla y muro bajo del parque
    G = s["superficie"]
    gravel(G, 198, 230, C("#C8B898"), r)
    G.rect(0, 198, 640, 200, C("#8E8676"))
    F2 = s["primer_plano"]
    F2.rect(0, 230, 640, 270, C("#6A8A5A"))
    hedge(F2, r, 0, 640, 246, 16, ramp(C("#4E7A4A"), 4, 0.5))
    Li = s["iluminacion"]
    Li.fill(Li.mrect(0, 0, 640, 270), C("#FFF4DC"), 12)
    s.meta["mugi_x"] = 120
    _castle_zones(s)
    return s


def _castle_zones(s, ground=(198, 230)):
    s.zone("suelo", 0, ground[0], s.w, ground[1], "sendero del parque")
    s.zone("inicio", 40, 140, 90, ground[1] - 6, "entrada del parque")
    s.zone("combate", int(s.w * 0.4), 120, int(s.w * 0.75), ground[1] - 4, "explanada")
    s.zone("enemigo", int(s.w * 0.62), 130, int(s.w * 0.75), ground[0] + 4, "monstruo")
    s.zone("tinta", int(s.w * 0.45), ground[0] - 8, int(s.w * 0.62), ground[0] + 10, "gotas")
    s.zone("escritura", int(s.w * 0.05), 10, int(s.w * 0.4), 70, "cielo despejado")
    s.zone("salida", int(s.w * 0.86), 140, int(s.w * 0.95), ground[0] + 6, "puerta Ōte-mon")
    s.meta["exit_rect"] = [int(s.w * 0.87), 150, int(s.w * 0.94), ground[0]]


def otemon(L, x, gy, wall, roofc, wood):
    """puerta yaguramon simplificada: muro blanco, techo de teja y portón de madera con herrajes"""
    L.rect(x, gy - 40, x + 60, gy, wall)
    L.rect(x + 18, gy - 30, x + 42, gy, wood)
    for yy in range(int(gy - 28), int(gy), 6):
        for xx in (x + 21, x + 38):
            L.px(xx, yy, C("#2A2A2A"))
    L.rect(x + 29, gy - 30, x + 30, gy, dk(wood, 0.4))
    roof(L, x - 6, x + 66, gy - 40, 12, ramp(roofc, 4, 0.45) + [lt(roofc, 0.3)], up=3, ridge_w=0.5, thick=2)


def castle_b(seed=1302):
    """noche, castillo iluminado reflejado en el foso, contrapicado"""
    s = Scene(640, 270, seed)
    r = s.rng
    sky(s["cielo"], [C("#0C1426"), C("#16223A"), C("#22304C")], 0, 200)
    stars(s["cielo"], r, 80, 120, [C("#DDE4F0"), C("#AFC0DA")])
    moon(s["cielo"], 540, 40, 9, C("#F2EEDC"), C("#16223A"), 0.3)
    A = s["arquitectura_principal"]
    ishigaki(A, 200, 470, 110, 170, C("#4A4E56"), r, 14)
    tenshu(A, 335, 110, 150, 100, wall=C("#D9DDE6"), roofc=C("#4E8A7A"), dark=C("#1E2A28"), rng=r)
    V = s["vegetacion"]
    for x in (120, 520):
        tree_pine(V, r, x, 170, 60, ramp(C("#1E3A30"), 4, 0.4), C("#2A2220"))
    Li = s["iluminacion"]
    # reflectores desde abajo
    for x in (260, 410):
        Li.poly([(x - 4, 170), (x + 4, 170), (x + 40, 20), (x - 40, 20)], C("#FFF2D0"), 22)
    glow(Li, 335, 80, 90, C("#FFE6B0"), 50, 5, ry=60)
    comp = s.composite()
    I = s["elementos_intermedios"]
    moat(I, 170, 206, (C("#0A1220"), C("#1A2638"), C("#F2C46D")), r, src=comp)
    G = s["superficie"]
    m = G.mrect(0, 206, 640, 230)
    G.grad(m, [C("#5A5650"), C("#46423E")], 206, 230)
    for x in range(0, 640, 30):
        toro(G, x + 15, 212, 16, C("#6A665E"), lit=True, glowc=C("#FFD890"))
    F = s["primer_plano"]
    F.rect(0, 230, 640, 270, C("#141A16"))
    for x in range(0, 640, 60):
        foliage(F, r, x + 30, 232, 34, 12, ramp(C("#1E3426"), 4, 0.4))
    s.meta["mugi_x"] = 120
    _castle_zones(s, (206, 230))
    return s


def castle_c(seed=1303):
    """primavera mágica: sakura de tinta, la torre a medio pintar"""
    s = Scene(640, 270, seed)
    r = s.rng
    sky(s["cielo"], [C("#E9E2D0"), C("#E4D6C8"), C("#D8C8C0")], 0, 200)  # papel
    S = s["cielo"]
    for i in range(7):
        y = r.randint(20, 110)
        x = r.randint(-30, 600)
        pts = [(x + k * 7, y + math.sin(k * 0.5 + i) * 2) for k in range(r.randint(10, 22))]
        ink_stroke(S, pts, 5, 1, C("#B8AA9C"))
    A = s["arquitectura_principal"]
    ishigaki(A, 300, 540, 120, 176, C("#8E8A80"), r, 12)
    top = tenshu(A, 420, 120, 130, 106, rng=r)
    # mitad derecha de la torre aún sin color (boceto a tinta)
    m = A.mrect(420, 0, 640, 176) & (A.a[..., 3] > 0)
    A.recolor(m, lambda x: (x.mean(1, keepdims=True) * 0.25 + np.array([226, 218, 200]) * 0.75) * np.ones((1, 3)))
    o = outline_of(m)
    A.fill(o, C("#2A2620"))
    V = s["vegetacion"]
    pink = ramp(C("#E8A6B4"), 4, 0.45)
    for x in (80, 200, 590):
        tree_sakura(V, r, x, 196, 70, pink, C("#5A4040"))
    O = s["interactivos"]
    # pincel gigante pintando la torre
    ink_stroke(O, [(470, 60), (500, 80), (520, 110)], 2, 6, C("#2A2620"))
    ink_blot(O, r, 524, 116, 6, C("#2A2620"), C("#8ED9CB"))
    G = s["superficie"]
    gravel(G, 196, 230, C("#D6C8AE"), r)
    G.rect(0, 196, 640, 198, C("#9A8E78"))
    F = s["primer_plano"]
    F.rect(0, 230, 640, 270, C("#C8B8A0"))
    At = s["atmosfera"]
    petals(At, r, 160, [C("#F2C2CC"), C("#F8DCE2"), C("#E8A6B4")], (0, 0, 640, 260))
    ink_motes(At, r, 40, [C("#8ED9CB"), C("#2A2620")], (300, 40, 640, 200))
    s.meta["mugi_x"] = 120
    _castle_zones(s, (196, 230))
    s.zone("foto", 420, 30, 560, 176, "mitad sin color de la torre")
    # animación de pétalos
    frames = []
    for k in range(6):
        f = Layer(48, 48)
        rr = random.Random(k)
        for j in range(10):
            x = (j * 13 + k * 3) % 48
            y = (j * 7 + k * 8) % 48
            f.px(x, y, C("#F2C2CC"))
            f.px(x + 1, y, C("#F8DCE2"))
        frames.append(f)
    s.anims["petalos"] = frames
    s.meta.setdefault("anim_fps", {})["petalos"] = 8
    s.meta.setdefault("anim_pos", {})["petalos"] = [0, 0]
    return s


def castle_d(seed=1304):
    s = Scene(1000, 270, seed)
    r = s.rng
    sky(s["cielo"], [C("#7AA8CE"), C("#A0C0DA"), C("#D2E0E8")], 0, 200)
    cloud_band(s["cielo"], r, 50, 14, (C("#B8C6D4"), C("#E6ECF2"), C("#FFFFFF")), 9)
    Pl = s["paisaje"]
    for x in range(0, 1000, 26):
        foliage(Pl, r, x, 160 + (x % 3) * 4, 22, 16, ramp(C("#6A9A6A"), 4, 0.4))
    Pl.rect(0, 166, 1000, 206, C("#5E8A5E"))
    haze(Pl, 120, 206, C("#C8DCE4"), 120)
    A = s["arquitectura_lejana"]
    ishigaki(A, 600, 820, 100, 160, C("#A49E92"), r, 10)
    tenshu(A, 710, 100, 110, 90, rng=r)
    Am = s["arquitectura_principal"]
    O = s["interactivos"]
    # muros de piedra escalonados como plataformas
    for x0, x1, top in ((180, 300, 176), (330, 470, 152), (500, 560, 128)):
        ishigaki(O, x0, x1, top, 206, C("#9A968C"), r, 6)
    otemon(Am, 880, 206, C("#EDEAE2"), COPPER, C("#6A4A32"))
    V = s["vegetacion"]
    for x in (100, 520, 960):
        tree_pine(V, r, x, 206, 56, ramp(C("#3E6A48"), 4, 0.5), C("#5A4638"))
    for x in (40, 160):
        tree_sakura(V, r, x, 206, 50, ramp(C("#E8A6B4"), 4, 0.45), C("#5A4040"))
    for x, y in ((220, 168), (260, 168), (380, 144), (420, 144), (530, 120), (650, 196), (760, 196)):
        ink_blot(O, r, x, y, 4, C("#141820"), C("#8ED9CB"))
    G = s["superficie"]
    gravel(G, 206, 230, C("#C8B898"), r)
    F = s["primer_plano"]
    moat(F, 230, 270, (C("#2E4E5A"), C("#4E7A80"), C("#C8E0E4")), r)
    s.meta["mugi_x"] = 60
    s.zone("suelo", 0, 206, 1000, 230, "sendero")
    s.zone("inicio", 20, 150, 70, 226, "inicio")
    s.zone("plataforma:muros", 180, 120, 560, 206, "muros de piedra escalonados")
    s.zone("combate", 580, 110, 840, 226, "explanada bajo la torre")
    s.zone("enemigo", 780, 130, 840, 206, "monstruo")
    s.zone("tinta", 200, 110, 780, 200, "gotas")
    s.zone("escritura", 200, 10, 560, 70, "cielo")
    s.zone("salida", 898, 176, 922, 206, "portón Ōte-mon")
    s.zone("interactivo:cartel", 560, 170, 600, 206, "cartel 城 (castillo)")
    O.rect(570, 180, 590, 196, C("#6A4A32"))
    O.rect(572, 182, 588, 194, C("#E9E2D0"))
    O.text(580, 188, "城", C("#1B1F27"), size=12, font=FONT_GOTHIC, anchor="mm", thresh=100)
    O.rect(579, 196, 581, 206, C("#4A3424"))
    s.meta["exit_rect"] = [898, 176, 922, 206]
    return s


def castle_e(seed=1305):
    """otoño al atardecer: ginkgos dorados, la torre recortada contra el cielo naranja"""
    s = Scene(640, 270, seed)
    r = s.rng
    sky(s["cielo"], [C("#3A4A6A"), C("#6A6A88"), C("#C08478"), C("#EAA878"), C("#F6D0A0")], 0, 200)
    cloud_band(s["cielo"], r, 60, 12, (C("#9A6E78"), C("#D89080"), C("#F8C8A0")), 7)
    Pl = s["paisaje"]
    city(Pl, r, 168, [C("#5A5A74"), C("#62607A")], C("#F2C46D"), C("#5E5C76"), 20, 70, p_lit=0.25, tanks=False)
    haze(Pl, 90, 168, C("#E8A888"), 160)
    A = s["arquitectura_principal"]
    ishigaki(A, 360, 580, 122, 178, C("#8A7E74"), r, 12)
    tenshu(A, 470, 122, 126, 112, wall=C("#F0E2D2"), roofc=C("#6A9A86"), light=1, rng=r)
    V = s["vegetacion"]
    gold = ramp(C("#E8B44A"), 4, 0.45)
    for x in (60, 170, 270, 620):
        tree_broad(V, r, x, 206, 74, gold, C("#5A4232"), w=60)
    comp = s.composite()
    I = s["elementos_intermedios"]
    moat(I, 178, 198, (C("#3A3E54"), C("#6A6070"), C("#F6D0A0")), r, src=comp)
    G = s["superficie"]
    gravel(G, 198, 230, C("#C8A884"), r)
    G.rect(0, 198, 640, 200, C("#8E7A66"))
    for _ in range(140):  # hojas caídas
        x, y = r.randrange(640), r.randrange(200, 230)
        G.px(x, y, r.choice(gold))
    F = s["primer_plano"]
    F.rect(0, 230, 640, 270, C("#5A4A3A"))
    for x in range(0, 640, 6):
        F.rect(x, 230, x + 1, 270, C("#4A3C30"))
    F.rect(0, 230, 640, 232, C("#8A7258"))
    At = s["atmosfera"]
    petals(At, r, 70, gold, (0, 40, 640, 220))
    Li = s["iluminacion"]
    Li.fill(Li.mrect(0, 0, 640, 230), C("#FFB070"), 22)
    s.meta["mugi_x"] = 120
    _castle_zones(s)
    return s


LOC_CASTLE = {
    "id": "location-003-castillo-de-osaka", "chapter": 3, "region": "Osaka", "name": "Castillo de Osaka", "name_ja": "大阪城", "real_place": True,
    "summary": "Torre principal (tenshu) con muros blancos, techos de cobre verde, adornos dorados y el piso alto oscuro con relieves de oro, sobre muros de piedra y foso.",
    "research": ["Tenshu reconstruido: muros blancos, tejas de cobre verde, shachihoko y relieves dorados", "Muros de piedra (ishigaki) de perfil cóncavo y foso con agua", "Parque con pinos, cerezos y ginkgos"],
    "references": [
        {"title": "MLIT · torre principal del castillo de Osaka", "url": "https://www.mlit.go.jp/tagengo-db/en/R1-01758.html"},
        {"title": "Osaka Info · castillo de Osaka", "url": "https://osaka-info.jp/en/discover-kansai/osaka-castle/"},
        {"title": "Wikipedia · Osaka Castle", "url": "https://en.wikipedia.org/wiki/Osaka_Castle"},
    ],
    "vocab": [["城", "しろ", "castillo"], ["石", "いし", "piedra"], ["門", "もん", "puerta"], ["松", "まつ", "pino"]],
}
INFO_CASTLE = {
    "a": {"title": "Mediodía desde el foso", "style": "autenticidad", "time": "día", "weather": "despejado",
          "description": "Torre de cinco techos de cobre sobre el muro de piedra, foso que la refleja, pinos y sendero de gravilla."},
    "b": {"title": "Torre iluminada", "style": "cinematográfica", "time": "noche", "weather": "despejado",
          "description": "Contrapicado nocturno con reflectores, luna y reflejo dorado en el foso; tōrō encendidos en el sendero."},
    "c": {"title": "Castillo a medio pintar", "style": "aventura mágica", "time": "día", "weather": "primavera",
          "description": "El cielo es papel; la mitad de la torre es todavía un boceto a tinta y un pincel la está coloreando entre pétalos de sakura."},
    "d": {"title": "Subida por los muros", "style": "exploración RPG", "time": "día", "weather": "despejado",
          "description": "Nivel ancho: muros de piedra escalonados como plataformas, cartel 城, explanada bajo la torre y portón Ōte-mon como salida."},
    "e": {"title": "Otoño de ginkgos", "style": "premium", "time": "atardecer", "weather": "otoño",
          "description": "Ginkgos dorados, hojas en el suelo y en el aire, torre recortada contra un cielo naranja y reflejo cálido en el foso."},
}


# ============================================================ Shinsekai / Tsūtenkaku
def tsutenkaku(L, cx, base, h, steel, deck, light_cols=None, lit=False):
    """torre de celosía sobre cuatro patas con arco, cuerpo cuadrado y mirador octogonal"""
    hw = h * 0.16
    # patas con arco
    leg = L.mpoly([(cx - hw, base), (cx - hw * 0.55, base), (cx - hw * 0.25, base - h * 0.22), (cx - hw * 0.45, base - h * 0.25)])
    leg |= L.mpoly([(cx + hw, base), (cx + hw * 0.55, base), (cx + hw * 0.25, base - h * 0.22), (cx + hw * 0.45, base - h * 0.25)])
    L.fill(leg, steel)
    L.rect(cx - hw * 0.5, base - h * 0.27, cx + hw * 0.5, base - h * 0.22, steel)
    # fuste
    sm = L.mpoly([(cx - hw * 0.42, base - h * 0.24), (cx + hw * 0.42, base - h * 0.24), (cx + hw * 0.22, base - h * 0.78), (cx - hw * 0.22, base - h * 0.78)])
    L.fill(sm, steel)
    for k in range(18):
        y = base - h * 0.24 - k * h * 0.03
        L.fill(sm & L.mrect(0, y, L.w, y + 1), dk(steel, 0.35))
    # diagonales
    for k in range(9):
        y0 = base - h * 0.24 - k * h * 0.06
        L.line([(cx - hw * 0.4 + k * 0.5, y0), (cx + hw * 0.3 - k * 0.5, y0 - h * 0.06)], dk(steel, 0.3))
    # mirador
    dy = base - h * 0.86
    L.rect(cx - hw * 0.55, dy, cx + hw * 0.55, dy + h * 0.08, deck)
    L.rect(cx - hw * 0.55, dy + 2, cx + hw * 0.55, dy + 4, C("#9FD6E6") if not lit else C("#FFF2C8"))
    L.rect(cx - hw * 0.3, dy - h * 0.05, cx + hw * 0.3, dy, deck)
    L.rect(cx - 1, dy - h * 0.14, cx + 1, dy - h * 0.05, steel)
    if lit and light_cols:
        for k, c in enumerate(light_cols):
            y = base - h * (0.3 + 0.1 * k)
            L.fill(sm & L.mrect(0, y, L.w, y + h * 0.1), c, 140)
        glow(L, cx, dy, hw * 1.4, light_cols[0], 60, 4)


def kushikatsu_street(L, rng, x0, x1, base, lit=True):
    x = x0
    i = 0
    signs = ["串カツ", "どて焼", "将棋", "射的", "ホルモン", "おでん", "通天閣"]
    cols = [C("#C2463A"), C("#E8A43A"), C("#2E6A8A"), C("#3A8A5A"), C("#8A3A6A")]
    while x < x1:
        w = rng.randint(50, 80)
        h = rng.randint(50, 80)
        c = rng.choice([C("#5A4A42"), C("#4A4448"), C("#5E5246"), C("#3E4450")])
        m = L.mrect(x, base - h, x + w, base)
        shade_form(L, m, c, light=(-1, 0), hi=0.1, lo=0.2)
        window_grid(L, x + 4, base - h + 4, x + w - 4, base - h + 14, 4, 3, 4, C("#F2C46D"), dk(c, 0.3), rng, 0.5)
        sc = cols[i % len(cols)]
        t = signs[i % len(signs)]
        # cartel enorme sobre la fachada (estilo 3D de Shinsekai)
        bm = L.mrect(x + 2, base - h + 18, x + w - 2, base - h + 38)
        L.fill(bm, sc)
        L.fill(outline_of(bm), lt(sc, 0.4))
        L.fill(edge(bm, 1, 1), dk(sc, 0.4))
        L.text(x + w / 2, base - h + 28, t, C("#FFF6DC"), size=12, font=FONT_GOTHIC, anchor="mm", thresh=105)
        if lit:
            glow(L, x + w / 2, base - h + 28, w * 0.6, sc, 50, 4, ry=16)
        # planta baja
        L.rect(x + 3, base - 24, x + w - 3, base, C("#F2DCA8") if lit else C("#D8C8A8"))
        noren(L, x + 5, x + w - 5, base - 24, 9, rng.choice([C("#2E3A5A"), C("#7A2E2A")]), 3)
        chochin_row(L, x + 2, x + w - 2, base - 30, C("#E8594A"), C("#2A1E1A"), step=14, w=7, h=9)
        x += w + 1
        i += 1


def shin_a(seed=1401):
    s = Scene(640, 270, seed)
    r = s.rng
    sky(s["cielo"], [C("#7FA6CC"), C("#A2BED6"), C("#CCDAE2"), C("#E8E8E0")], 0, 200)
    cloud_band(s["cielo"], r, 50, 12, (C("#B8C6D4"), C("#E6ECF2"), C("#FFFFFF")), 6)
    Af = s["arquitectura_lejana"]
    low_town(Af, r, 150, [C("#5A5E6E"), C("#6A5A5A")], [C("#B8A89A"), C("#A49C98")], C("#E9D8B0"))
    tsutenkaku(s["arquitectura_lejana"], 330, 150, 140, C("#8A9098"), C("#E8E4DA"))
    A = s["arquitectura_principal"]
    kushikatsu_street(A, r, -6, 650, 206, lit=False)
    G = s["superficie"]
    m = G.mrect(0, 206, 640, 232)
    G.grad(m, [C("#8E8A84"), C("#7A766E")], 206, 232)
    for x in range(0, 640, 20):
        G.rect(x, 206, x + 1, 232, C("#6E6A64"))
    G.rect(0, 206, 640, 207, C("#A8A49C"))
    F = s["primer_plano"]
    F.rect(0, 232, 640, 270, C("#5A5650"))
    F.rect(0, 232, 640, 234, C("#C8C4BC"))
    pole_and_wires(s["elementos_intermedios"], [60, 320, 580], 100, 206, C("#4A4E58"), C("#2A2E36"), 6)
    s.meta["mugi_x"] = 120
    _street_zones(s)
    return s


def _street_zones(s, g=(206, 232)):
    s.zone("suelo", 0, g[0], s.w, g[1], "calle peatonal")
    s.zone("inicio", 30, 140, 80, g[1] - 4, "entrada de la calle")
    s.zone("combate", int(s.w * 0.35), 110, int(s.w * 0.75), g[1] - 4, "calle")
    s.zone("enemigo", int(s.w * 0.62), 130, int(s.w * 0.75), g[0] + 2, "monstruo")
    s.zone("tinta", int(s.w * 0.42), g[0] - 8, int(s.w * 0.6), g[0] + 10, "gotas")
    s.zone("escritura", int(s.w * 0.05), 10, int(s.w * 0.4), 60, "cielo")
    s.zone("salida", int(s.w * 0.86), 140, int(s.w * 0.95), g[0] + 4, "salida")
    s.meta["exit_rect"] = [int(s.w * 0.87), 150, int(s.w * 0.94), g[0]]


def shin_b(seed=1402):
    s = Scene(640, 270, seed)
    r = s.rng
    sky(s["cielo"], [C("#0C1222"), C("#141C30"), C("#221E36")], 0, 200)
    stars(s["cielo"], r, 40, 80, [C("#DDE4F0")])
    tsutenkaku(s["arquitectura_lejana"], 320, 190, 190, C("#4A5060"), C("#3A3E4A"),
               light_cols=[C("#E8594A"), C("#F2B23A"), C("#4FC9B6"), C("#6FA8E8")], lit=True)
    A = s["arquitectura_principal"]
    kushikatsu_street(A, r, -20, 210, 206)
    kushikatsu_street(A, r, 440, 660, 206)
    I = s["elementos_intermedios"]
    chochin_row(I, 200, 450, 120, C("#E8594A"), C("#2A1E1A"), step=20, w=10, h=13)
    I.line([(200, 120), (320, 132), (450, 120)], C("#2A1E1A"))
    G = s["superficie"]
    m = G.mrect(0, 206, 640, 232)
    G.grad(m, [C("#4A4448"), C("#3A3438")], 206, 232)
    comp = s.composite()
    for y in range(207, 232):  # adoquines brillantes con reflejo
        sy = 206 - (y - 206) * 3
        row = comp.a[max(0, sy)].astype(float)
        a = 0.25
        cur = G.a[y].astype(float)
        bright = (row[:, :3].sum(1) > 380)[:, None]
        cur[:, :3] = np.where(bright, cur[:, :3] * (1 - a) + row[:, :3] * a, cur[:, :3])
        G.a[y, :, :3] = cur[:, :3].astype(np.uint8)
    F = s["primer_plano"]
    F.rect(0, 232, 640, 270, C("#1E1A1E"))
    Li = s["iluminacion"]
    glow(Li, 320, 60, 120, C("#F2B23A"), 40, 5, ry=80)
    s.meta["mugi_x"] = 120
    _street_zones(s)
    return s


def shin_c(seed=1403):
    s = Scene(640, 270, seed)
    r = s.rng
    sky(s["cielo"], [C("#1A2030"), C("#2A2A40"), C("#4A3A4A"), C("#8A5A4A")], 0, 200)
    Af = s["arquitectura_lejana"]
    tsutenkaku(Af, 330, 196, 180, C("#2A2A30"), C("#1E1E24"))
    # la torre envuelta en un torbellino de tinta con kana
    for k in range(5):
        pts = [(330 + math.cos(t * 0.35 + k) * (40 + t * 1.2), 160 - t * 4) for t in range(30)]
        ink_stroke(Af, pts, 4, 1, C("#121216"), edge_c=C("#E8A43A"))
    for i, ch in enumerate("つうてんかく"):
        kana_glow(Af, 260 + i * 28, 40 + (i % 2) * 14, ch, C("#FFE6B0"), 16)
    A = s["arquitectura_principal"]
    kushikatsu_street(A, r, -20, 660, 206)
    m = A.mrect(0, 0, 640, 270) & (A.a[..., 3] > 0)
    A.recolor(m, lambda x: x * 0.7 + np.array([60, 40, 30]) * 0.3)
    G = s["superficie"]
    m = G.mrect(0, 206, 640, 232)
    G.grad(m, [C("#4A3E3A"), C("#3A302E")], 206, 232)
    O = s["interactivos"]
    ink_blot(O, r, 400, 200, 16, C("#121216"), C("#E8A43A"))
    F = s["primer_plano"]
    F.rect(0, 232, 640, 270, C("#1E1818"))
    At = s["atmosfera"]
    ink_motes(At, r, 100, [C("#E8A43A"), C("#4FC9B6"), C("#FFE6B0")], (0, 20, 640, 240))
    s.meta["mugi_x"] = 120
    _street_zones(s)
    s.zone("enemigo", 280, 20, 380, 180, "torbellino de tinta en la torre")
    return s


def shin_d(seed=1404):
    s = Scene(1000, 270, seed)
    r = s.rng
    sky(s["cielo"], [C("#141C30"), C("#1E2438"), C("#2E2A44")], 0, 200)
    tsutenkaku(s["arquitectura_lejana"], 820, 196, 180, C("#4A5060"), C("#3A3E4A"),
               light_cols=[C("#E8594A"), C("#F2B23A"), C("#4FC9B6")], lit=True)
    A = s["arquitectura_principal"]
    kushikatsu_street(A, r, -10, 700, 206)
    O = s["interactivos"]
    # mesas y bancos de kushikatsu, barril, galería de tiro (射的) como minijuego
    for x in (120, 260, 420):
        O.rect(x, 186, x + 40, 190, C("#B08A66"))
        O.rect(x + 2, 190, x + 4, 206, C("#5A4232"))
        O.rect(x + 36, 190, x + 38, 206, C("#5A4232"))
    for x in (180, 330):
        m = O.mell(x, 194, 9, 12)
        shade_form(O, m, C("#8A5A3A"), light=(-1, -1), hi=0.2, lo=0.3)
        O.rect(x - 9, 188, x + 9, 189, C("#4A3424"))
    # galería 射的
    O.rect(540, 140, 640, 206, C("#3A2A2A"))
    O.rect(544, 150, 636, 190, C("#E8D2A8"))
    for k in range(5):
        O.ell(556 + k * 18, 168, 5, 6, r.choice(NEON))
    O.rect(540, 140, 640, 150, C("#C2463A"))
    O.text(590, 145, "射的", C("#FFF6DC"), size=10, font=FONT_GOTHIC, anchor="mm", thresh=100)
    # escalera a la base de la torre
    for i in range(6):
        x = 700 + i * 12
        y = 206 - (i + 1) * 6
        m = O.mrect(x, y, x + 12, 206)
        shade_form(O, m, C("#7A7470"), light=(0, -1), hi=0.2, lo=0.2)
    O.rect(772, 170, 1000, 206, C("#6A6460"))
    for x, y in ((140, 180), (280, 180), (440, 180), (590, 134), (720, 190), (760, 166), (880, 160)):
        ink_blot(O, r, x, y, 4, C("#141820"), C("#8ED9CB"))
    G = s["superficie"]
    m = G.mrect(0, 206, 1000, 232)
    G.grad(m, [C("#5A5450"), C("#4A4440")], 206, 232)
    for x in range(0, 1000, 16):
        G.rect(x, 206, x + 1, 232, C("#3E3A36"))
    F = s["primer_plano"]
    F.rect(0, 232, 1000, 270, C("#2A2624"))
    s.meta["mugi_x"] = 60
    s.zone("suelo", 0, 206, 1000, 232, "calle")
    s.zone("inicio", 20, 150, 70, 228, "inicio")
    s.zone("plataforma:mesas", 120, 180, 460, 206, "mesas de kushikatsu y barriles")
    s.zone("interactivo:射的", 540, 140, 640, 206, "galería de tiro: minijuego de lectura")
    s.zone("plataforma:escalera", 700, 164, 1000, 206, "subida a la base de la torre")
    s.zone("combate", 460, 110, 700, 228, "calle")
    s.zone("enemigo", 640, 120, 700, 206, "monstruo")
    s.zone("tinta", 120, 130, 900, 200, "gotas")
    s.zone("escritura", 300, 10, 640, 60, "cielo")
    s.zone("salida", 800, 120, 840, 170, "ascensor de la torre")
    s.meta["exit_rect"] = [804, 130, 836, 170]
    return s


def shin_e(seed=1405):
    s = Scene(640, 270, seed)
    r = s.rng
    sky(s["cielo"], [C("#22304E"), C("#3A4466"), C("#7A6A84"), C("#C88A7A"), C("#F0B888")], 0, 200)
    cloud_band(s["cielo"], r, 50, 10, (C("#8A6E80"), C("#C88A84"), C("#F4C49C")), 6)
    tsutenkaku(s["arquitectura_lejana"], 400, 200, 196, C("#5A5A6A"), C("#4A4A58"),
               light_cols=[C("#F2B23A"), C("#E8594A")], lit=True)
    A = s["arquitectura_principal"]
    kushikatsu_street(A, r, -30, 300, 206)
    kushikatsu_street(A, r, 500, 670, 206)
    I = s["elementos_intermedios"]
    I.line([(300, 110), (400, 124), (500, 110)], C("#2A1E1A"))
    for k, x in enumerate(range(310, 500, 22)):
        chochin(I, x, 112 + int(math.sin((x - 300) / 200 * math.pi) * 12), 10, 13, C("#E8594A"), C("#2A1E1A"), lit=True)
    pole_and_wires(I, [20, 280, 620], 96, 206, C("#3A3E48"), C("#22262E"), 6)
    G = s["superficie"]
    m = G.mrect(0, 206, 640, 232)
    G.grad(m, [C("#8A7A70"), C("#6E6058")], 206, 232)
    for x in range(0, 640, 20):
        G.rect(x, 206, x + 1, 232, C("#5E5048"))
    F = s["primer_plano"]
    F.rect(0, 232, 640, 270, C("#3A302C"))
    F.rect(0, 232, 640, 234, C("#B8A898"))
    Li = s["iluminacion"]
    Li.fill(Li.mrect(0, 0, 640, 232), C("#FFB070"), 16)
    # animación: luces de la torre que cambian
    frames = []
    for k in range(4):
        f = Layer(40, 30)
        cols = [C("#F2B23A"), C("#E8594A"), C("#4FC9B6"), C("#6FA8E8")]
        for j in range(3):
            f.rect(14, j * 10, 26, j * 10 + 9, cols[(k + j) % 4], 150)
        frames.append(f)
    s.anims["luces_torre"] = frames
    s.meta.setdefault("anim_pos", {})["luces_torre"] = [380, 80]
    s.meta.setdefault("anim_fps", {})["luces_torre"] = 2
    s.meta["mugi_x"] = 120
    _street_zones(s)
    return s


LOC_SHIN = {
    "id": "location-004-shinsekai", "chapter": 4, "region": "Osaka", "name": "Shinsekai y torre Tsūtenkaku", "name_ja": "新世界・通天閣", "real_place": True,
    "summary": "Barrio retro con la torre de celosía Tsūtenkaku iluminada, restaurantes de kushikatsu con carteles enormes, faroles y galerías de tiro.",
    "research": ["Tsūtenkaku: torre de acero de unos 103 m con mirador, iluminada de noche con colores", "Calles de kushikatsu y Jan Jan Yokochō con carteles grandes", "Se evitan marcas y la figura registrada Billiken"],
    "references": [
        {"title": "Japan Travel · Shinsekai", "url": "https://www.japan.travel/de/spot/36/"},
        {"title": "JRailPass · Shinsekai", "url": "https://www.jrailpass.com/blog/shinsekai-osaka"},
        {"title": "MLIT · Shinsekai (PDF)", "url": "https://www.mlit.go.jp/tagengo-db/common/001654496.pdf"},
    ],
    "vocab": [["通天閣", "つうてんかく", "torre Tsūtenkaku"], ["串カツ", "くしかつ", "brochetas fritas"], ["新世界", "しんせかい", "nuevo mundo"]],
}
INFO_SHIN = {
    "a": {"title": "Mañana en la calle de kushikatsu", "style": "autenticidad", "time": "mañana", "weather": "despejado",
          "description": "Calle peatonal con carteles 串カツ, どて焼, 将棋, 射的, faroles rojos, cables eléctricos y la torre de celosía al fondo."},
    "b": {"title": "La torre en colores", "style": "cinematográfica", "time": "noche", "weather": "despejado",
          "description": "Torre iluminada en franjas de color enmarcada por dos bloques de restaurantes y una guirnalda de faroles; adoquines con reflejos."},
    "c": {"title": "Torbellino de tinta", "style": "aventura mágica", "time": "crepúsculo", "weather": "mágico",
          "description": "La torre en sombra con un torbellino de tinta ámbar y las kana つうてんかく flotando; el monstruo nace en la cima."},
    "d": {"title": "Mesas, barriles y galería", "style": "exploración RPG", "time": "noche", "weather": "despejado",
          "description": "Nivel ancho: mesas y barriles como plataformas, galería 射的 como minijuego de lectura y subida a la base de la torre."},
    "e": {"title": "Atardecer retro", "style": "premium", "time": "atardecer", "weather": "despejado",
          "description": "La torre centrada entre dos bloques con guirnalda curva de faroles, cables y luces de la torre animadas."},
}


# ============================================================ Kaiyukan
def ferris(L, cx, cy, r, c, gond, lit=False, spokes=24):
    L.ell(cx, cy, r, r, c)
    L.fill(L.mell(cx, cy, r - 2, r - 2), (0, 0, 0), 0)
    inner = L.mell(cx, cy, r - 2, r - 2)
    L.a[inner, 3] = 0
    for k in range(spokes):
        a = k / spokes * math.tau
        L.line([(cx, cy), (cx + math.cos(a) * r, cy + math.sin(a) * r)], dk(c, 0.2))
        gx, gy = cx + math.cos(a) * (r + 2), cy + math.sin(a) * (r + 2)
        L.rect(gx - 1, gy - 1, gx + 2, gy + 2, gond if not lit else lt(gond, 0.4))
    L.ell(cx, cy, 4, 4, dk(c, 0.3))
    for s_ in (-1, 1):
        L.line([(cx, cy), (cx + s_ * r * 0.45, cy + r * 1.15)], dk(c, 0.25), 3)
        L.line([(cx, cy), (cx + s_ * r * 0.3, cy + r * 1.15)], dk(c, 0.15), 1)
    L.line([(cx - r * 0.38, cy + r * 0.8), (cx + r * 0.38, cy + r * 0.8)], dk(c, 0.25), 1)
    L.rect(cx - r * 0.55, cy + r * 1.12, cx + r * 0.55, cy + r * 1.2, dk(c, 0.35))


def kaiyukan_building(L, x0, x1, top, base, lit=False):
    """volumen escalonado: zócalo negro, cuerpo de vidrio azul en dos bloques desplazados, coronación roja-naranja"""
    w = x1 - x0
    L.rect(x0 - 6, base - 30, x1 + 6, base, C("#1E1E24"))
    L.rect(x0 - 6, base - 30, x1 + 6, base - 28, C("#3A3A44"))
    blocks = [(x0, x0 + w * 0.62, top + 34), (x0 + w * 0.5, x1, top + 54)]
    for bx0, bx1, bt in blocks:
        m = L.mrect(bx0, bt, bx1, base - 30)
        L.fill(m, C("#2E6AA8"))
        for y in range(int(bt), int(base - 30), 4):
            L.fill(m & L.mrect(0, y, L.w, y + 1), C("#3A7CC0"))
        for x in range(int(bx0), int(bx1), 6):
            L.fill(m & L.mrect(x, 0, x + 1, L.h), C("#245A90"))
        L.fill(edge(m, 1, 0), C("#1E4A78"))
        L.fill(edge(m, -1, 0), C("#5A9AD0"))
    # coronación naranja inclinada
    L.poly([(x0 - 4, top + 34), (x0 + w * 0.66, top + 34), (x0 + w * 0.62, top + 4), (x0 + 4, top)], C("#D8562E"))
    L.poly([(x0 + w * 0.5, top + 54), (x1 + 4, top + 54), (x1, top + 28), (x0 + w * 0.54, top + 30)], C("#C84A2A"))
    L.line([(x0 + 4, top), (x0 + w * 0.62, top + 4)], C("#F07A4A"))
    for k in range(5):
        fx = x0 + 18 + k * (w - 36) / 4
        fy = top + 80 + (k % 2) * 26
        L.ell(fx, fy, 7, 3.5, C("#F4F1E9"))
        L.poly([(fx + 6, fy), (fx + 11, fy - 3.5), (fx + 11, fy + 3.5)], C("#F4F1E9"))
        L.px(fx - 4, fy - 1, C("#1E1E24"))
    L.rect(x0 + w / 2 - 14, base - 26, x0 + w / 2 + 14, base, C("#9FD6E6") if not lit else C("#FFF2C8"))
    L.rect(x0 + w / 2 - 1, base - 26, x0 + w / 2 + 1, base, C("#2A3A4A"))
    L.text(x0 + w * 0.32, top + 18, "海遊館", C("#FFF6E8"), size=16, anchor="mm")


def whale_shark(L, x, y, s, body, spots):
    m = L.mpoly([(x, y), (x + 40 * s, y - 8 * s), (x + 90 * s, y - 4 * s), (x + 120 * s, y - 10 * s), (x + 130 * s, y - 22 * s),
                 (x + 128 * s, y + 2 * s), (x + 132 * s, y + 18 * s), (x + 116 * s, y + 6 * s), (x + 80 * s, y + 10 * s), (x + 30 * s, y + 12 * s)])
    L.fill(m, body)
    L.fill(m & L.mrect(0, y + 4 * s, L.w, L.h), lt(body, 0.25))
    L.poly([(x + 56 * s, y - 6 * s), (x + 64 * s, y - 14 * s), (x + 70 * s, y - 5 * s)], body)
    L.rect(x - 1, y - 1 * s, x + 3, y + 10 * s, body)  # cabeza ancha y plana
    L.poly([(x + 40 * s, y + 8 * s), (x + 30 * s, y + 22 * s), (x + 52 * s, y + 10 * s)], dk(body, 0.1))
    rr = random.Random(5)
    for _ in range(int(40 * s)):
        px_, py = x + rr.uniform(10, 110) * s, y + rr.uniform(-6, 4) * s
        if m[int(min(L.h - 1, max(0, py))), int(min(L.w - 1, max(0, px_)))]:
            L.px(px_, py, spots)
    L.line([(x + 4, y + 4 * s), (x + 14 * s, y + 6 * s)], dk(body, 0.4))
    return m


def fish_school(L, rng, cx, cy, n, c, spread=30):
    for _ in range(n):
        x = cx + rng.gauss(0, spread)
        y = cy + rng.gauss(0, spread * 0.4)
        L.rect(x, y, x + 3, y + 1, c)
        L.px(x - 1, y, lt(c, 0.4))


def light_rays(L, x_list, top, bottom, c, a=26):
    for x in x_list:
        L.poly([(x, top), (x + 10, top), (x + 50, bottom), (x + 22, bottom)], c, a)


def kai_a(seed=1501):
    s = Scene(640, 270, seed)
    r = s.rng
    sky(s["cielo"], [C("#6EA8D6"), C("#94C0E0"), C("#C4DCEA"), C("#E8EEEE")], 0, 200)
    cloud_band(s["cielo"], r, 40, 14, (C("#B8C6D4"), C("#E6ECF2"), C("#FFFFFF")), 6)
    Af = s["arquitectura_lejana"]
    ferris(Af, 520, 96, 64, C("#E8EEF2"), C("#D8562E"))
    A = s["arquitectura_principal"]
    kaiyukan_building(A, 140, 400, 60, 206)
    I = s["elementos_intermedios"]
    # muelle de Tempozan con bolardos y barandilla
    for x in range(0, 640, 40):
        I.rect(x, 196, x + 6, 206, C("#3A3E48"))
        I.rect(x, 196, x + 6, 198, C("#6A707A"))
    G = s["superficie"]
    m = G.mrect(0, 206, 640, 228)
    G.grad(m, [C("#B8A890"), C("#A08E76")], 206, 228)
    for x in range(0, 640, 12):
        G.rect(x, 206, x + 1, 228, C("#8E7C66"))
    comp = s.composite()
    F = s["primer_plano"]
    water(F, 228, 270, (C("#1E4A6A"), C("#3A78A0"), C("#E8F4F8")), r, src=comp, refl_strength=0.35)
    Li = s["iluminacion"]
    Li.fill(Li.mrect(0, 0, 640, 228), C("#FFF8E0"), 10)
    At = s["atmosfera"]
    # gaviotas
    for _ in range(6):
        x, y = r.randint(20, 620), r.randint(20, 80)
        At.line([(x - 3, y), (x, y + 2), (x + 3, y)], C("#F4F1E9"))
    s.meta["mugi_x"] = 90
    s.zone("suelo", 0, 206, 640, 228, "muelle de Tempozan")
    s.zone("inicio", 30, 150, 80, 224, "inicio")
    s.zone("combate", 420, 110, 620, 224, "muelle abierto")
    s.zone("enemigo", 560, 130, 620, 206, "monstruo")
    s.zone("tinta", 430, 196, 560, 214, "gotas")
    s.zone("escritura", 40, 10, 380, 50, "cielo")
    s.zone("salida", 256, 180, 284, 206, "entrada del acuario")
    s.meta["exit_rect"] = [256, 180, 284, 206]
    return s


def _tank_zones(s):
    s.zone("suelo", 0, 206, s.w, 230, "pasarela del acuario")
    s.zone("inicio", 30, 150, 80, 226, "inicio")
    s.zone("combate", int(s.w * 0.35), 100, int(s.w * 0.75), 226, "frente al gran tanque")
    s.zone("enemigo", int(s.w * 0.6), 110, int(s.w * 0.75), 206, "monstruo")
    s.zone("tinta", int(s.w * 0.4), 196, int(s.w * 0.6), 214, "gotas")
    s.zone("escritura", int(s.w * 0.1), 10, int(s.w * 0.45), 60, "agua abierta")
    s.zone("salida", int(s.w * 0.88), 140, int(s.w * 0.96), 206, "rampa espiral")
    s.meta["exit_rect"] = [int(s.w * 0.88), 150, int(s.w * 0.96), 206]


def tank_bg(s, r, deep, mid, top, rays=True, shark=True):
    sky(s["cielo"], [top, mid, deep], 0, 206)
    if rays:
        light_rays(s["cielo"], list(range(30, 640, 90)), 0, 206, C("#DFF4F8"), 22)
    P = s["paisaje"]
    # arrecife de rocas al fondo
    ridge(P, r, 206, 40, 30, dk(deep, 0.2), lt(deep, 0.1))
    for _ in range(14):
        x = r.randint(0, s.w)
        foliage(P, r, x, 186, 10, 12, ramp(C("#3A6A5A"), 4, 0.4), rmin=1.5, rmax=3)
    A = s["arquitectura_lejana"]
    fish_school(A, r, 160, 70, 60, C("#C8DCE4"))
    fish_school(A, r, 480, 140, 40, C("#E8C86A"))
    if shark:
        whale_shark(s["arquitectura_principal"], 200, 100, 1.6, C("#4A6A88"), C("#D8E6EE"))


def kai_b(seed=1502):
    s = Scene(640, 270, seed)
    r = s.rng
    tank_bg(s, r, C("#06223A"), C("#0E4466"), C("#2A7AA0"))
    # marco del gran ventanal y silueta de la pasarela
    I = s["elementos_intermedios"]
    I.rect(0, 0, 640, 10, C("#0A1420"))
    I.rect(0, 196, 640, 206, C("#0A1420"))
    for x in (0, 210, 420, 630):
        I.rect(x, 0, x + 10, 206, C("#0A1420"))
    G = s["superficie"]
    m = G.mrect(0, 206, 640, 232)
    G.grad(m, [C("#1A2838"), C("#101A26")], 206, 232)
    G.rect(0, 206, 640, 207, C("#4A7A9A"))
    F = s["primer_plano"]
    F.rect(0, 232, 640, 270, C("#060C14"))
    for x in range(40, 640, 70):  # siluetas de visitantes
        F.ell(x, 244, 6, 7, C("#0C1620"))
        F.rect(x - 7, 250, x + 7, 270, C("#0C1620"))
    Li = s["iluminacion"]
    Li.fill(Li.mrect(0, 206, 640, 270), C("#2A7AA0"), 50)
    s.meta["mugi_x"] = 120
    _tank_zones(s)
    return s


def kai_c(seed=1503):
    s = Scene(640, 270, seed)
    r = s.rng
    tank_bg(s, r, C("#0A2A30"), C("#145A5A"), C("#3A9A8A"), shark=False)
    A = s["arquitectura_principal"]
    # tiburón ballena de tinta con kana en las manchas
    m = whale_shark(A, 160, 110, 1.8, C("#10181C"), C("#8ED9CB"))
    for i, ch in enumerate("さかな"):
        kana_glow(A, 260 + i * 40, 106, ch, C("#BFEFE3"), 16)
    At = s["atmosfera"]
    for _ in range(40):
        x, y = r.randint(0, 640), r.randint(0, 200)
        At.ell(x, y, 1.5, 1.5, C("#BFEFE3"), 120)
        At.px(x - 1, y - 1, C("#FFFFFF"))
    ink_motes(At, r, 60, [C("#8ED9CB"), C("#F2C46D")], (0, 0, 640, 230))
    G = s["superficie"]
    m = G.mrect(0, 206, 640, 232)
    G.grad(m, [C("#C8B890"), C("#A89870")], 206, 232)  # fondo de arena: Mugi camina en el fondo marino
    for _ in range(80):
        G.px(r.randrange(640), r.randrange(208, 232), C("#E8D8B0"))
    V = s["vegetacion"]
    for x in range(10, 640, 50):
        for k in range(3):
            pts = [(x + k * 4 + math.sin(t * 0.3 + k) * 3, 206 - t * 3) for t in range(r.randint(8, 16))]
            V.line(pts, C("#3A8A6A"), 2)
    F = s["primer_plano"]
    F.rect(0, 232, 640, 270, C("#8A7A5A"))
    s.meta["mugi_x"] = 120
    _tank_zones(s)
    s.zone("enemigo", 160, 70, 400, 140, "tiburón ballena de tinta (jefe amistoso)")
    return s


def kai_d(seed=1504):
    """rampa en espiral del acuario: niveles que bajan alrededor del tanque"""
    s = Scene(1000, 270, seed)
    r = s.rng
    tank_bg(s, r, C("#06223A"), C("#0E4466"), C("#2A7AA0"))
    O = s["interactivos"]
    for k, (x0, x1, y) in enumerate(((0, 300, 130), (260, 620, 168), (560, 1000, 206))):
        O.rect(x0, y, x1, y + 6, C("#2A3A4A"))
        O.rect(x0, y, x1, y + 1, C("#6A9ABA"))
        for x in range(x0, x1, 20):
            O.rect(x, y - 10, x + 1, y, C("#4A6A8A"))
        O.rect(x0, y - 10, x1, y - 9, C("#6A9ABA"))
    # carteles de especies con kanji/kana reales
    for x, y, t in ((80, 100, "さめ"), (380, 138, "えい"), (700, 176, "かに")):
        O.rect(x, y, x + 40, y + 16, C("#F4F1E9"))
        O.text(x + 20, y + 8, t, C("#1B1F27"), size=12, font=FONT_GOTHIC, anchor="mm", thresh=100)
    for x, y in ((150, 124), (200, 124), (400, 162), (480, 162), (720, 200), (820, 200), (900, 200)):
        ink_blot(O, r, x, y, 4, C("#141820"), C("#8ED9CB"))
    G = s["superficie"]
    G.rect(0, 212, 1000, 270, C("#0C1620"))
    s.meta["mugi_x"] = 40
    s.meta["mugi_ground"] = 130
    s.zone("plataforma:nivel1", 0, 120, 300, 136, "rampa alta")
    s.zone("plataforma:nivel2", 260, 158, 620, 174, "rampa media")
    s.zone("suelo", 560, 196, 1000, 212, "fondo de la espiral")
    s.zone("inicio", 10, 70, 60, 130, "entrada (nivel alto)")
    s.zone("interactivo:carteles", 80, 100, 740, 192, "carteles さめ, えい, かに")
    s.zone("combate", 600, 100, 900, 206, "nivel inferior")
    s.zone("enemigo", 840, 120, 900, 206, "monstruo")
    s.zone("tinta", 140, 110, 920, 206, "gotas")
    s.zone("escritura", 320, 10, 700, 60, "agua abierta")
    s.zone("salida", 940, 150, 990, 206, "salida del recorrido")
    s.meta["exit_rect"] = [944, 160, 986, 206]
    return s


def kai_e(seed=1505):
    """atardecer en la bahía: noria iluminada, acuario y el reflejo en el puerto"""
    s = Scene(640, 270, seed)
    r = s.rng
    sky(s["cielo"], [C("#22304E"), C("#3E4E72"), C("#8A7088"), C("#E0947A"), C("#F6C890")], 0, 200)
    cloud_band(s["cielo"], r, 50, 10, (C("#8A6E80"), C("#D0907E"), C("#F8C89C")), 6)
    Pl = s["paisaje"]
    ridge(Pl, r, 186, 14, 60, C("#4A4E6A"))  # montes Rokkō al fondo
    haze(Pl, 150, 186, C("#E8A888"), 160)
    Af = s["arquitectura_lejana"]
    ferris(Af, 470, 100, 76, C("#D8D6DE"), C("#F2C46D"), lit=True)
    for k in range(12):
        a = k / 12 * math.tau
        glow(Af, 470 + math.cos(a) * 78, 100 + math.sin(a) * 78, 4, C("#FFE6A8"), 90, 2)
    A = s["arquitectura_principal"]
    kaiyukan_building(A, 60, 300, 70, 206, lit=True)
    I = s["elementos_intermedios"]
    for x in range(0, 640, 40):
        I.rect(x, 196, x + 6, 206, C("#2A2E38"))
    G = s["superficie"]
    m = G.mrect(0, 206, 640, 228)
    G.grad(m, [C("#9A8478"), C("#7E6A60")], 206, 228)
    comp = s.composite()
    F = s["primer_plano"]
    water(F, 228, 270, (C("#1E2440"), C("#3A3A5A"), C("#F6C890")), r, src=comp, refl_strength=0.5)
    # barco Santa María (galeón turístico) sugerido como silueta original
    F.poly([(520, 236), (600, 236), (590, 246), (530, 246)], C("#3A2A24"))
    F.rect(556, 214, 558, 236, C("#3A2A24"))
    F.poly([(558, 216), (576, 222), (558, 230)], C("#E8D8C0"))
    Li = s["iluminacion"]
    Li.fill(Li.mrect(0, 0, 640, 228), C("#FFB070"), 14)
    frames = []
    for k in range(4):
        f = Layer(24, 24)
        f.ell(12, 12, 3 + (k % 2), 3 + (k % 2), C("#FFE6A8"), 200)
        frames.append(f)
    s.anims["luces_noria"] = frames
    s.meta.setdefault("anim_pos", {})["luces_noria"] = [458, 88]
    s.meta.setdefault("anim_fps", {})["luces_noria"] = 4
    s.meta["mugi_x"] = 360
    s.zone("suelo", 0, 206, 640, 228, "muelle")
    s.zone("inicio", 330, 150, 380, 224, "inicio")
    s.zone("combate", 380, 110, 620, 224, "muelle")
    s.zone("enemigo", 560, 130, 620, 206, "monstruo")
    s.zone("tinta", 400, 196, 540, 214, "gotas")
    s.zone("escritura", 60, 10, 380, 60, "cielo")
    s.zone("salida", 166, 180, 194, 206, "puerta del acuario")
    s.meta["exit_rect"] = [166, 180, 194, 206]
    return s


LOC_KAI = {
    "id": "location-005-acuario-kaiyukan", "chapter": 5, "region": "Osaka", "name": "Acuario Kaiyukan y puerto de Tempozan", "name_ja": "海遊館", "real_place": True,
    "summary": "Edificio con bloques rojo-naranja, azul y negro junto al puerto, la gran noria de Tempozan y el tanque central del Pacífico con tiburón ballena.",
    "research": ["Fachada con bandas de color y mosaico de peces", "Gran noria de Tempozan junto al acuario", "Recorrido en espiral alrededor del gran tanque del Pacífico, con tiburones ballena"],
    "references": [
        {"title": "Nippon.com · Osaka Aquarium Kaiyukan", "url": "https://www.nippon.com/en/guide-to-japan/gu900193"},
        {"title": "Japan Travel · Kaiyukan y noria de Tempozan", "url": "https://en.japantravel.com/osaka/kaiyukan-osaka-aquarium-and-tempozan-giant-ferris-wheel/782"},
        {"title": "Wikipedia · Kaiyukan", "url": "https://en.wikipedia.org/wiki/Kaiyukan"},
    ],
    "vocab": [["海", "うみ", "mar"], ["魚", "さかな", "pez"], ["水", "みず", "agua"], ["さめ", "さめ", "tiburón"]],
}
INFO_KAI = {
    "a": {"title": "Muelle de Tempozan", "style": "autenticidad", "time": "día", "weather": "despejado",
          "description": "Edificio de bandas roja, azul y negra con el nombre 海遊館, la gran noria y el muelle de madera con gaviotas."},
    "b": {"title": "Frente al gran tanque", "style": "cinematográfica", "time": "interior", "weather": "agua",
          "description": "Ventanal enorme con rayos de luz, cardúmenes y el tiburón ballena pasando; visitantes en silueta."},
    "c": {"title": "Tiburón de tinta", "style": "aventura mágica", "time": "interior", "weather": "mágico",
          "description": "Mugi camina por el fondo de arena; un tiburón ballena de tinta con manchas brillantes y la palabra さかな."},
    "d": {"title": "Espiral descendente", "style": "exploración RPG", "time": "interior", "weather": "agua",
          "description": "Tres niveles de rampa que bajan alrededor del tanque, con carteles さめ, えい, かに para leer y gotas en cada nivel."},
    "e": {"title": "Bahía al atardecer", "style": "premium", "time": "atardecer", "weather": "despejado",
          "description": "Noria iluminada con luces animadas, acuario encendido, montes al fondo y galeón turístico en el reflejo del puerto."},
}

LOCS = [(LOC_CASTLE, {"a": castle_a, "b": castle_b, "c": castle_c, "d": castle_d, "e": castle_e}, INFO_CASTLE),
        (LOC_SHIN, {"a": shin_a, "b": shin_b, "c": shin_c, "d": shin_d, "e": shin_e}, INFO_SHIN),
        (LOC_KAI, {"a": kai_a, "b": kai_b, "c": kai_c, "d": kai_d, "e": kai_e}, INFO_KAI)]
