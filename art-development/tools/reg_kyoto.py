"""Región 2 · Kioto. Capítulos 06 a 08: Fushimi Inari, Arashiyama, Kinkaku-ji."""
import sys, math, random
sys.path.insert(0, "/home/user/ad/tools")
from pxl import *
from elem import *
from kyo_common import *
from loc_asagao import city, low_town

GY = GROUND_Y


# ============================================================ 06 · Fushimi Inari
def torii_colonnade(L, x0, x1, top, bottom, red, dark, step=9, pil=5, beam_rows=True, light=-1, far=False):
    """senbon torii vistos de costado: columnata densa de pilares bermellón con base negra y vigas arriba"""
    rc = dk(red, 0.25) if far else red
    for x in range(int(x0), int(x1), step):
        m = L.mrect(x, top, x + pil, bottom)
        shade_form(L, m, rc, light=(light, 0), hi=0.18, lo=0.3)
        L.rect(x, bottom - (bottom - top) * 0.12, x + pil, bottom, dark)
        L.rect(x, bottom - (bottom - top) * 0.12, x + pil, bottom - (bottom - top) * 0.12 + 1, lt(dark, 0.25))
        # inscripción del donante (bloque de trazos negros, de lado no se lee)
        if not far and (x // step) % 2 == 0:
            for k in range(5):
                L.rect(x + 2, top + 20 + k * 4, x + 3, top + 22 + k * 4, dk(rc, 0.55))
    if beam_rows:
        # nuki y kasagi: bandas horizontales con las puntas levantadas en cada pilar
        L.rect(x0, top + 6, x1, top + 9, dk(rc, 0.1))
        L.rect(x0, top - 2, x1, top + 2, dark)
        L.rect(x0, top - 3, x1, top - 2, lt(dark, 0.3))
        for x in range(int(x0), int(x1), step):
            L.rect(x - 1, top - 5, x + 2, top - 2, dark)


def senbon_tunnel(s, r, red, dark, light_c=None, sun=None):
    A = s["arquitectura_principal"]
    Pl = s["paisaje"]
    for x in range(0, s.w, 18):
        foliage(Pl, r, x, 90 + (x * 13) % 40, 18, 40, ramp(C("#2E4A36"), 4, 0.45), rmin=2, rmax=4)
    Pl.rect(0, 120, s.w, 206, C("#223828"))
    torii_colonnade(s["arquitectura_lejana"], -5, s.w + 5, 60, 206, red, dark, step=15, pil=4, far=True)
    # luz que se filtra entre los pilares lejanos
    if sun:
        for x in range(0, s.w, 8):
            pass
        for x in range(0, s.w, 15):
            s["paisaje"].rect(x + 5, 60, x + 9, 206, sun, 70)
    torii_colonnade(A, -5, s.w + 5, 40, 210, red, dark, step=11, pil=6)


def inari_zones(s, g=(206, 228)):
    s.zone("suelo", 0, g[0], s.w, g[1], "sendero de piedra")
    s.zone("inicio", 30, 140, 80, g[1] - 4, "inicio")
    s.zone("combate", int(s.w * 0.38), 100, int(s.w * 0.72), g[1] - 4, "tramo amplio del sendero")
    s.zone("enemigo", int(s.w * 0.6), 120, int(s.w * 0.72), g[0] + 2, "monstruo")
    s.zone("tinta", int(s.w * 0.42), g[0] - 8, int(s.w * 0.6), g[0] + 10, "gotas")
    s.zone("escritura", int(s.w * 0.25), 4, int(s.w * 0.65), 36, "franja superior")
    s.zone("salida", int(s.w * 0.86), 130, int(s.w * 0.95), g[0] + 4, "torii de salida")
    s.meta["exit_rect"] = [int(s.w * 0.87), 140, int(s.w * 0.94), g[0]]


def inari_a(seed=2101):
    """entrada: gran torii frente al Rōmon, zorros de piedra a los lados"""
    s = Scene(640, 270, seed)
    r = s.rng
    sky(s["cielo"], [C("#7EA8CC"), C("#A2C2DA"), C("#CFDCE0"), C("#E8E4D8")], 0, 200)
    cloud_band(s["cielo"], r, 40, 12, (C("#B8C6D0"), C("#E6ECF0"), C("#FFFFFF")), 5)
    Pl = s["paisaje"]
    for x in range(0, 640, 22):
        foliage(Pl, r, x, 120 + (x * 7) % 18, 20, 22, ramp(C("#3E6A4A"), 4, 0.45))  # monte Inari boscoso
    Pl.rect(0, 130, 640, 206, C("#3A6246"))
    haze(Pl, 60, 200, C("#C8DCD8"), 110)
    A = s["arquitectura_principal"]
    # Rōmon: puerta de dos pisos bermellón
    rx = 380
    m = A.mrect(rx - 70, 120, rx + 70, 206)
    shade_form(A, m, VERM, light=(-1, 0), hi=0.12, lo=0.25)
    A.rect(rx - 22, 150, rx + 22, 206, C("#3A2A24"))
    for x in (rx - 64, rx - 40, rx + 36, rx + 60):
        A.rect(x, 120, x + 5, 206, lt(VERM, 0.12))
    A.rect(rx - 70, 150, rx + 70, 154, C("#F2E8D8"))
    roof(A, rx - 84, rx + 84, 124, 14, ramp(C("#5A606A"), 4, 0.4), up=4, ridge_w=0.6, thick=2, ridge_cap=False)
    A.rect(rx - 60, 98, rx + 60, 112, VERM)
    A.rect(rx - 60, 104, rx + 60, 106, C("#F2E8D8"))
    roof(A, rx - 78, rx + 78, 100, 22, ramp(C("#5A606A"), 4, 0.4), up=5, ridge_w=0.45, thick=3)
    I = s["elementos_intermedios"]
    torii(I, 200, 206, 120, 120, VERM, VERM_D)
    O = s["interactivos"]
    kitsune(O, 300, 206, 1.2, C("#B8B4AA"))
    kitsune(O, 460, 206, 1.2, C("#B8B4AA"), flip=True)
    G = s["superficie"]
    flagstones(G, r, 206, 230, C("#A8A294"), C("#6E6A60"))
    F = s["primer_plano"]
    gravel(F, 230, 270, C("#C8C0B0"), r)
    s.meta["mugi_x"] = 110
    inari_zones(s, (206, 230))
    s.zone("salida", 360, 150, 400, 206, "paso por el Rōmon")
    s.meta["exit_rect"] = [358, 150, 402, 206]
    s.zone("interactivo:zorros", 290, 170, 470, 206, "zorros: vocabulario 神社, きつね")
    return s


def inari_b(seed=2102):
    """túnel de torii al anochecer con faroles de piedra encendidos"""
    s = Scene(640, 270, seed)
    r = s.rng
    sky(s["cielo"], [C("#22283C"), C("#3A3A52"), C("#6A4A5A")], 0, 200)
    senbon_tunnel(s, r, C("#C8482A"), VERM_D, sun=C("#F2A65A"))
    O = s["interactivos"]
    for x in (120, 360, 560):
        toro(O, x, 210, 30, C("#8A8478"), lit=True, glowc=C("#FFD890"))
    G = s["superficie"]
    flagstones(G, r, 210, 230, C("#6A645C"), C("#3E3A36"))
    F = s["primer_plano"]
    F.rect(0, 230, 640, 270, C("#2A2624"))
    for x in range(0, 640, 70):
        foliage(F, r, x + 30, 236, 28, 10, ramp(C("#2A3A2A"), 4, 0.4))
    Li = s["iluminacion"]
    Li.fill(Li.mrect(0, 0, 640, 270), C("#10141E"), 60)
    for x in (120, 360, 560):
        glow(Li, x, 190, 50, C("#FFC070"), 70, 5, ry=40)
    s.meta["mugi_x"] = 230
    inari_zones(s, (210, 230))
    return s


def inari_c(seed=2103):
    """túnel mágico: la tinta corre por los torii y zorros de tinta guían el camino"""
    s = Scene(640, 270, seed)
    r = s.rng
    sky(s["cielo"], [C("#14202A"), C("#1E3038"), C("#2E4A4A")], 0, 200)
    senbon_tunnel(s, r, C("#D9502E"), C("#141418"))
    # mitad derecha del túnel sin color (tinta perdida)
    for k in ("03_arquitectura_lejana", "04_arquitectura_principal"):
        L = s.layers[k]
        m = L.mrect(380, 0, 640, 270) & (L.a[..., 3] > 0)
        L.recolor(m, lambda x: x.mean(1, keepdims=True) * np.ones((1, 3)) * 0.6 + 80)
    V = s["vegetacion"]
    for k in range(3):
        pts = [(380 + t * 2, 40 + math.sin(t * 0.2 + k) * 10 + k * 50) for t in range(60)]
        ink_stroke(V, pts, 4, 1, C("#0C1014"), edge_c=C("#8ED9CB"))
    O = s["interactivos"]
    for x, fl in ((250, False), (520, True)):
        m = kitsune(O, x, 210, 1.3, C("#1A1E24"), bib=C("#8ED9CB"), flip=fl)
        O.fill(outline_of(m), C("#8ED9CB"))
    kana_glow(O, 320, 24, "きつね", C("#CFF3E4"), 16)
    G = s["superficie"]
    flagstones(G, r, 210, 230, C("#4E5250"), C("#2A2E2E"))
    F = s["primer_plano"]
    water(F, 230, 270, (C("#0A1216"), C("#16242A"), C("#8ED9CB")), r)
    At = s["atmosfera"]
    ink_motes(At, r, 110, [C("#8ED9CB"), C("#F2C46D"), C("#E8734A")], (0, 20, 640, 240))
    s.meta["mugi_x"] = 120
    inari_zones(s, (210, 230))
    s.zone("foto", 380, 40, 640, 210, "túnel descolorido")
    return s


def inari_d(seed=2104):
    """ladera del monte Inari: escalones, minitorii apilados, santuario pequeño y túnel"""
    s = Scene(1000, 270, seed)
    r = s.rng
    sky(s["cielo"], [C("#8AB0CC"), C("#AEC8D8"), C("#D6E0DE")], 0, 200)
    Pl = s["paisaje"]
    for x in range(0, 1000, 20):
        tree_cedar(Pl, r, x, 206, r.randint(110, 160), ramp(C("#2E4A38"), 4, 0.45), C("#4A3A2E"))
    A = s["arquitectura_principal"]
    torii_colonnade(A, 0, 300, 50, 206, VERM, VERM_D, step=11)
    torii_colonnade(A, 720, 1000, 30, 160, VERM, VERM_D, step=11)
    O = s["interactivos"]
    stone_steps(O, 380, 720, 206, 8, 6, 40, C("#9E9A90"))
    # santuario pequeño con minitorii apilados
    temple_hall(O, 540, 158, 70, 50, C("#E9E0CE"), VERM, C("#5A606A"))
    for k in range(12):
        torii(O, 500 + (k % 6) * 7, 158 - (k // 6) * 9, 10, 12, VERM, VERM_D)
    kitsune(O, 600, 158, 1.0, C("#B8B4AA"), flip=True)
    O.rect(430, 170, 470, 186, C("#F4F1E9"))
    O.text(450, 178, "神社", C("#1B1F27"), size=12, font=FONT_GOTHIC, anchor="mm", thresh=100)
    O.rect(449, 186, 451, 200, C("#5A4232"))
    for x, y in ((150, 196), (250, 196), (420, 194), (500, 146), (640, 150), (780, 150), (880, 150)):
        ink_blot(O, r, x, y, 4, C("#141820"), C("#8ED9CB"))
    G = s["superficie"]
    flagstones(G, r, 206, 230, C("#A8A294"), C("#6E6A60"))
    F = s["primer_plano"]
    F.rect(0, 230, 1000, 270, C("#4A5A3E"))
    for x in range(0, 1000, 40):
        foliage(F, r, x + 20, 234, 22, 8, ramp(C("#3E5A36"), 4, 0.45))
    s.meta["mugi_x"] = 60
    s.zone("suelo", 0, 206, 1000, 230, "sendero")
    s.zone("inicio", 20, 140, 70, 226, "inicio en el túnel")
    s.zone("plataforma:escalones", 380, 150, 720, 206, "escalones de piedra")
    s.zone("plataforma:santuario", 500, 110, 620, 158, "santuario con minitorii")
    s.zone("interactivo:cartel", 430, 170, 470, 200, "cartel 神社")
    s.zone("combate", 720, 90, 960, 158, "túnel alto")
    s.zone("enemigo", 900, 100, 960, 158, "monstruo")
    s.zone("tinta", 140, 130, 900, 200, "gotas")
    s.zone("escritura", 300, 10, 700, 60, "cielo entre cedros")
    s.zone("salida", 950, 110, 990, 158, "salida hacia Yotsutsuji")
    s.meta["exit_rect"] = [952, 116, 988, 158]
    s.meta["mugi_ground"] = 206
    return s


def inari_e(seed=2105):
    """Yotsutsuji al atardecer de otoño: vista sobre Kioto con torii y arces"""
    s = Scene(640, 270, seed)
    r = s.rng
    sky(s["cielo"], [C("#3A4868"), C("#6E6A86"), C("#C08878"), C("#EAAA7A"), C("#F6D29E")], 0, 200)
    cloud_band(s["cielo"], r, 60, 10, (C("#9A7080"), C("#D89080"), C("#F8C8A0")), 6)
    Pl = s["paisaje"]
    mountains_kyoto(Pl, r, 150, [C("#7A7088"), C("#6A6680")], 30)
    city(Pl, r, 186, [C("#8A7C88"), C("#94848C")], C("#FFE0A8"), C("#8A7A84"), 4, 16, 10, 22, p_lit=0.4, tanks=False, red_lights=False)
    haze(Pl, 100, 186, C("#F0B890"), 150)
    A = s["arquitectura_principal"]
    torii_colonnade(A, 400, 640, 40, 206, VERM, VERM_D, step=11)
    I = s["elementos_intermedios"]
    I.rect(0, 186, 400, 190, C("#5A4A3E"))  # barandilla del mirador
    for x in range(0, 400, 20):
        I.rect(x, 190, x + 2, 206, C("#4A3A30"))
    V = s["vegetacion"]
    for x in (40, 160, 300):
        maple(V, r, x, 206, 70, C("#D04A2E"))
    O = s["interactivos"]
    kitsune(O, 380, 206, 1.1, C("#B8B4AA"), flip=True)
    G = s["superficie"]
    flagstones(G, r, 206, 230, C("#A8988A"), C("#6E625A"))
    F = s["primer_plano"]
    F.rect(0, 230, 640, 270, C("#4A3A30"))
    for _ in range(160):
        F.px(r.randrange(640), r.randrange(232, 270), r.choice([C("#D04A2E"), C("#E87A3A"), C("#B8402A")]))
    At = s["atmosfera"]
    petals(At, r, 60, [C("#D04A2E"), C("#E87A3A")], (0, 40, 640, 220))
    Li = s["iluminacion"]
    Li.fill(Li.mrect(0, 0, 640, 230), C("#FFB070"), 18)
    frames = []
    for k in range(6):
        f = Layer(40, 40)
        rr = random.Random(k)
        for j in range(6):
            x = (j * 11 + k * 4) % 40
            y = (j * 9 + k * 6) % 40
            f.px(x, y, C("#D04A2E"))
            f.px(x + 1, y + (k % 2), C("#E87A3A"))
        frames.append(f)
    s.anims["hojas_arce"] = frames
    s.meta.setdefault("anim_fps", {})["hojas_arce"] = 6
    s.meta["mugi_x"] = 120
    inari_zones(s, (206, 230))
    return s


LOC_INARI = {
    "id": "location-006-fushimi-inari", "chapter": 6, "region": "Kioto", "name": "Fushimi Inari Taisha", "name_ja": "伏見稲荷大社", "real_place": True,
    "summary": "Miles de torii bermellón con base y kasagi negros forman túneles por el monte Inari; zorros de piedra con babero rojo, Rōmon y el cruce Yotsutsuji.",
    "research": ["Senbon torii: dos filas paralelas y densas al empezar el sendero; la densidad baja al subir", "Cada torii lleva el nombre del donante y la fecha atrás", "Zorros (mensajeros de Inari) en todo el recinto; minitorii apilados en santuarios pequeños; Rōmon de 1589"],
    "references": [
        {"title": "Japan Guide · Fushimi Inari", "url": "https://www.japan-guide.com/e//e3915.html"},
        {"title": "Biblioteca Nacional de la Dieta · Fushimi Inari", "url": "https://www.ndl.go.jp/en/landmarks/column/fushimiinari"},
        {"title": "Gobierno de Japón · Highlighting Japan", "url": "https://www.gov-online.go.jp/eng/publicity/book/hlj/html/202010/202010_07_en.html"},
    ],
    "vocab": [["神社", "じんじゃ", "santuario sintoísta"], ["鳥居", "とりい", "torii"], ["きつね", "きつね", "zorro"], ["山", "やま", "montaña"]],
}
INFO_INARI = {
    "a": {"title": "Entrada del Rōmon", "style": "autenticidad", "time": "día", "weather": "despejado",
          "description": "Gran torii bermellón con kasagi negro frente al Rōmon de dos pisos, zorros de piedra a cada lado y el monte boscoso detrás."},
    "b": {"title": "Túnel al anochecer", "style": "cinematográfica", "time": "anochecer", "weather": "despejado",
          "description": "Columnata de torii en dos planos con luz cálida entre pilares y tōrō encendidos en la penumbra."},
    "c": {"title": "Zorros de tinta", "style": "aventura mágica", "time": "noche", "weather": "mágico",
          "description": "La mitad del túnel perdió el color; corrientes de tinta, zorros de tinta con bordes menta y la palabra きつね."},
    "d": {"title": "Ladera del monte Inari", "style": "exploración RPG", "time": "día", "weather": "despejado",
          "description": "Nivel ancho: túnel, escalones de piedra, santuario con minitorii apilados como plataforma, cartel 神社 y túnel alto hacia Yotsutsuji."},
    "e": {"title": "Yotsutsuji en otoño", "style": "premium", "time": "atardecer", "weather": "otoño",
          "description": "Mirador sobre Kioto al atardecer con arces rojos, torii a la derecha, zorro y hojas animadas."},
}


# ============================================================ 07 · Arashiyama
BAMBOO = (C("#2E5A36"), C("#5E9A52"), C("#A8D07A"), C("#3E6A3A"))


def bamboo_grove(L, rng, x0, x1, gy, top, pal, density=7, wmin=3, wmax=6, far=False):
    x = x0
    while x < x1:
        w = rng.randint(wmin, wmax)
        p = pal if not far else tuple(dk(c, 0.25) for c in pal)
        bamboo(L, x, gy, top, w, p, rng, lean=rng.uniform(-0.03, 0.03))
        x += rng.randint(density - 3, density + 3)


def shibagaki(L, x0, x1, gy, h, c):
    """cerca de ramas secas (shibagaki) típica del sendero de Sagano"""
    m = L.mrect(x0, gy - h, x1, gy)
    L.fill(m, c)
    for x in range(int(x0), int(x1)):
        if x % 2 == 0:
            L.rect(x, gy - h, x + 1, gy, dk(c, 0.18))
        if x % 5 == 0:
            L.rect(x, gy - h, x + 1, gy, lt(c, 0.18))
    for y in (gy - h + 3, gy - h * 0.55):
        L.rect(x0, y, x1, y + 2, dk(c, 0.35))
    L.rect(x0, gy - h - 2, x1, gy - h, dk(c, 0.25))


def bamboo_canopy(L, rng, pal):
    for _ in range(70):
        x = rng.randint(0, L.w)
        y = rng.randint(0, 40)
        foliage(L, rng, x, y, rng.randint(10, 22), rng.randint(4, 9), ramp(pal[1], 4, 0.5), rmin=1.5, rmax=3)


def arashi_zones(s, g=(206, 228)):
    inari_zones(s, g)


def arashi_a(seed=2201):
    s = Scene(640, 270, seed)
    r = s.rng
    sky(s["cielo"], [C("#C8E0B8"), C("#DCEAC8"), C("#EEF2DC")], 0, 200)
    P = s["paisaje"]
    bamboo_grove(P, r, -4, 644, 206, 0, BAMBOO, 5, 2, 3, far=True)
    haze(P, 0, 206, C("#D8EAC8"), 120)
    A = s["arquitectura_lejana"]
    bamboo_grove(A, r, -4, 644, 206, 0, BAMBOO, 8, 3, 5)
    V = s["vegetacion"]
    bamboo_canopy(V, r, BAMBOO)
    I = s["elementos_intermedios"]
    shibagaki(I, 0, 640, 206, 22, C("#8A6E46"))
    G = s["superficie"]
    gravel(G, 206, 230, C("#B8A888"), r)
    G.rect(0, 206, 640, 207, C("#7A6A50"))
    F = s["primer_plano"]
    F.rect(0, 230, 640, 270, C("#3E5A32"))
    grass_tufts(F, r, 0, 640, 232, [C("#5E8A4A"), C("#4E7A3E")], 120)
    bamboo_grove(F, r, -4, 644, 270, 232, BAMBOO, 60, 7, 9)
    Li = s["iluminacion"]
    for x in range(20, 640, 80):
        Li.poly([(x, 0), (x + 8, 0), (x + 40, 206), (x + 26, 206)], C("#FFFCE0"), 30)
    frames = []
    for k in range(4):
        f = Layer(32, 60)
        off = int(round(math.sin(k * 1.57) * 2))
        bamboo(f, 14 + off, 60, 0, 4, BAMBOO, random.Random(1), lean=0.02 * math.sin(k * 1.57))
        frames.append(f)
    s.anims["bambu_meciendose"] = frames
    s.meta.setdefault("anim_fps", {})["bambu_meciendose"] = 3
    s.meta["mugi_x"] = 120
    arashi_zones(s, (206, 230))
    return s


def arashi_b(seed=2202):
    """puente Togetsukyō sobre el río Katsura con los montes de Arashiyama en otoño"""
    s = Scene(640, 270, seed)
    r = s.rng
    sky(s["cielo"], [C("#8AB4D6"), C("#AECADC"), C("#DCE4E0")], 0, 200)
    cloud_band(s["cielo"], r, 40, 12, (C("#B8C6D0"), C("#E6ECF0"), C("#FFFFFF")), 5)
    Pl = s["paisaje"]
    m, ys = ridge(Pl, r, 160, 80, 120, C("#6A7A5A"), None, octaves=3)
    rng2 = random.Random(9)
    for _ in range(260):  # montaña con arces y pinos mezclados
        x = rng2.randrange(640)
        top = int(ys[x])
        if top < 158:
            y = rng2.randint(top + 4, 160)
            c = rng2.choice([C("#C8582E"), C("#D88A3A"), C("#5E7A4A"), C("#A8402A"), C("#E8B04A"), C("#4E6A40")])
            Pl.ell(x, y, rng2.randint(3, 6), rng2.randint(2, 4), c)
    haze(Pl, 60, 160, C("#D0DCE0"), 90)
    A = s["arquitectura_principal"]
    # Togetsukyō: largo puente de madera sobre pilotes
    A.rect(0, 150, 640, 156, C("#7A5A40"))
    A.rect(0, 150, 640, 151, C("#A8805C"))
    A.rect(0, 144, 640, 145, C("#5A4232"))
    for x in range(0, 640, 10):
        A.rect(x, 144, x + 1, 150, C("#5A4232"))
    for x in range(10, 640, 40):
        A.rect(x, 156, x + 3, 182, C("#5A4636"))
        A.rect(x + 20, 156, x + 23, 182, C("#5A4636"))
        A.line([(x + 1, 158), (x + 21, 178)], C("#4A3A2E"))
    comp = s.composite()
    I = s["elementos_intermedios"]
    water(I, 170, 206, (C("#2E5A6A"), C("#4E7E8A"), C("#E8F0F0")), r, src=comp, refl_strength=0.45)
    # barcas
    for x in (120, 420):
        I.rect(x, 190, x + 40, 194, C("#5A4232"))
        I.rect(x + 10, 184, x + 30, 190, C("#C8A878"))
    G = s["superficie"]
    m = G.mrect(0, 206, 640, 230)
    G.grad(m, [C("#A89A80"), C("#8E8068")], 206, 230)
    for x in range(0, 640, 16):
        G.rect(x, 206, x + 1, 230, C("#7E705A"))
    F = s["primer_plano"]
    F.rect(0, 230, 640, 270, C("#5A5040"))
    for x in (40, 600):
        maple(F, r, x, 270, 80, C("#C8402E"))
    s.meta["mugi_x"] = 160
    arashi_zones(s, (206, 230))
    return s


def arashi_c(seed=2203):
    s = Scene(640, 270, seed)
    r = s.rng
    sky(s["cielo"], [C("#E9E2D0"), C("#E0DACA")], 0, 200)
    P = s["paisaje"]
    ink = (C("#1A1E1A"), C("#3A443A"), C("#6A786A"), C("#2A322A"))
    bamboo_grove(P, r, -4, 644, 206, 0, (C("#B8B4A8"), C("#CFCBBE"), C("#E0DCD0"), C("#A8A498")), 6, 2, 4)
    A = s["arquitectura_lejana"]
    bamboo_grove(A, r, -4, 644, 206, 0, ink, 11, 4, 6)  # bambú pintado a tinta sumi-e
    V = s["vegetacion"]
    for _ in range(40):
        x, y = r.randint(0, 640), r.randint(0, 120)
        for k in range(3):
            a = r.uniform(-0.6, 0.6) + math.pi * (0.15 + 0.35 * k)
            ink_stroke(V, [(x, y), (x + math.cos(a) * 10, y + math.sin(a) * 6)], 3, 1, C("#1A1E1A"))
    O = s["interactivos"]
    for i, ch in enumerate("たけ"):
        kana_glow(O, 280 + i * 60, 60, ch, C("#8ED9CB"), 16)
    I = s["elementos_intermedios"]
    shibagaki(I, 0, 640, 206, 22, C("#8A7E66"))
    G = s["superficie"]
    gravel(G, 206, 230, C("#D0C8B4"), r)
    F = s["primer_plano"]
    F.rect(0, 230, 640, 270, C("#C8C0AC"))
    At = s["atmosfera"]
    ink_motes(At, r, 60, [C("#8ED9CB"), C("#1A1E1A")], (0, 0, 640, 220))
    s.meta["mugi_x"] = 120
    arashi_zones(s, (206, 230))
    return s


def arashi_d(seed=2204):
    s = Scene(1000, 270, seed)
    r = s.rng
    sky(s["cielo"], [C("#C8E0B8"), C("#DCEAC8"), C("#EEF2DC")], 0, 200)
    P = s["paisaje"]
    bamboo_grove(P, r, -4, 1004, 206, 0, BAMBOO, 5, 2, 3, far=True)
    A = s["arquitectura_lejana"]
    bamboo_grove(A, r, -4, 620, 206, 0, BAMBOO, 8, 3, 5)
    O = s["interactivos"]
    # Nonomiya: torii de madera sin corteza (kuroki) y cerca de ramas
    torii(O, 300, 206, 60, 70, C("#5A4636"), C("#3A2E24"), base_black=False, black_top=False)
    shibagaki(O, 0, 270, 206, 22, C("#8A6E46"))
    shibagaki(O, 330, 620, 206, 22, C("#8A6E46"))
    # bambú caído como plataformas, tocones
    for x0, y in ((420, 186), (520, 170)):
        O.rect(x0, y, x0 + 70, y + 4, BAMBOO[1])
        O.rect(x0, y, x0 + 70, y + 1, BAMBOO[2])
    # orilla del río con barcas al final
    comp = s.composite()
    F = s["elementos_intermedios"]
    water(F, 180, 206, (C("#2E5A6A"), C("#4E7E8A"), C("#E8F0F0")), r, src=None)
    F.a[:, :640, 3] = 0
    for x in (700, 820):
        O.rect(x, 196, x + 60, 202, C("#6A4E38"))
        O.rect(x + 10, 188, x + 50, 196, C("#C8A878"))
    O.rect(350, 178, 390, 194, C("#F4F1E9"))
    O.text(370, 186, "竹林", C("#1B1F27"), size=12, font=FONT_GOTHIC, anchor="mm", thresh=100)
    O.rect(369, 194, 371, 206, C("#5A4232"))
    for x, y in ((150, 196), (240, 196), (440, 180), (560, 164), (730, 190), (850, 190)):
        ink_blot(O, r, x, y, 4, C("#141820"), C("#8ED9CB"))
    G = s["superficie"]
    gravel(G, 206, 230, C("#B8A888"), r)
    Fp = s["primer_plano"]
    Fp.rect(0, 230, 1000, 270, C("#4A5A3A"))
    s.meta["mugi_x"] = 60
    s.zone("suelo", 0, 206, 1000, 230, "sendero de Sagano")
    s.zone("inicio", 20, 140, 70, 226, "inicio")
    s.zone("interactivo:torii", 270, 136, 330, 206, "torii de Nonomiya")
    s.zone("interactivo:cartel", 350, 178, 390, 206, "cartel 竹林 (bosque de bambú)")
    s.zone("plataforma:bambu", 420, 166, 590, 190, "tallos caídos")
    s.zone("plataforma:barcas", 700, 186, 880, 202, "barcas del río Katsura")
    s.zone("combate", 600, 100, 900, 226, "orilla")
    s.zone("enemigo", 840, 110, 900, 206, "monstruo")
    s.zone("tinta", 140, 150, 900, 200, "gotas")
    s.zone("escritura", 620, 10, 980, 60, "cielo sobre el río")
    s.zone("salida", 940, 140, 990, 206, "embarcadero")
    s.meta["exit_rect"] = [944, 150, 986, 206]
    return s


def arashi_e(seed=2205):
    """Hanatōro: bambú iluminado por faroles bajos en una noche de diciembre"""
    s = Scene(640, 270, seed)
    r = s.rng
    sky(s["cielo"], [C("#0A101A"), C("#121C26"), C("#1A2830")], 0, 200)
    P = s["paisaje"]
    bamboo_grove(P, r, -4, 644, 206, 0, (C("#16281E"), C("#24402C"), C("#3A5E40"), C("#1E3424")), 5, 2, 3)
    A = s["arquitectura_lejana"]
    bamboo_grove(A, r, -4, 644, 206, 0, (C("#2A4A30"), C("#5A8A4A"), C("#C8E08A"), C("#3A5A34")), 8, 3, 5)
    # faroles de suelo (andon) que iluminan los tallos desde abajo
    O = s["interactivos"]
    Li = s["iluminacion"]
    for x in range(30, 640, 70):
        O.rect(x - 4, 194, x + 4, 206, C("#F4E6C0"))
        O.rect(x - 5, 192, x + 5, 194, C("#3A2A20"))
        O.rect(x - 5, 205, x + 5, 206, C("#3A2A20"))
        glow(Li, x, 200, 34, C("#FFD890"), 80, 5, ry=60)
        Li.poly([(x - 6, 194), (x + 6, 194), (x + 20, 0), (x - 20, 0)], C("#FFE6B0"), 12)
    I = s["elementos_intermedios"]
    shibagaki(I, 0, 640, 206, 22, C("#5A4630"))
    G = s["superficie"]
    gravel(G, 206, 230, C("#6A604E"), r)
    F = s["primer_plano"]
    F.rect(0, 230, 640, 270, C("#141A14"))
    bamboo_grove(F, r, -4, 644, 270, 232, (C("#0E1A12"), C("#1A2E1E"), C("#2E4A30"), C("#14241A")), 70, 7, 9)
    At = s["atmosfera"]
    fireflies(At, r, 14, C("#FFE6A8"), (0, 60, 640, 200))
    s.meta["mugi_x"] = 120
    arashi_zones(s, (206, 230))
    frames = []
    for k in range(4):
        f = Layer(12, 16)
        f.rect(2, 2, 10, 14, C("#F4E6C0") if k % 2 else lt(C("#F4E6C0"), 0.2))
        f.rect(1, 0, 11, 2, C("#3A2A20"))
        frames.append(f)
    s.anims["andon_titila"] = frames
    s.meta.setdefault("anim_fps", {})["andon_titila"] = 3
    return s


LOC_ARASHI = {
    "id": "location-007-arashiyama", "chapter": 7, "region": "Kioto", "name": "Arashiyama", "name_ja": "嵐山", "real_place": True,
    "summary": "Sendero del bosque de bambú de Sagano con cercas de ramas secas, el santuario Nonomiya con su torii de madera, y el puente Togetsukyō sobre el río Katsura.",
    "research": ["Sendero entre tallos altos de bambú con cercas shibagaki", "Togetsukyō: largo puente de madera frente a los montes de Arashiyama", "Hanatōro: iluminación con faroles bajos en diciembre"],
    "references": [
        {"title": "Japan Travel · bosque de bambú de Arashiyama", "url": "https://www.japan.travel/en/spot/1141/"},
        {"title": "Kyoto Travel · puente Togetsukyō", "url": "https://kyoto.travel/en/destinations/togetsukyo-bridge/"},
        {"title": "Gobierno de Japón · Sagano", "url": "https://gov-online.go.jp/eng/publicity/book/hlj/html/202208/202208_02_en.html"},
    ],
    "vocab": [["竹", "たけ", "bambú"], ["竹林", "ちくりん", "bosque de bambú"], ["川", "かわ", "río"], ["橋", "はし", "puente"], ["森", "もり", "bosque"]],
}
INFO_ARASHI = {
    "a": {"title": "Sendero de bambú", "style": "autenticidad", "time": "mañana", "weather": "despejado",
          "description": "Tres planos de bambú, cerca de ramas secas, rayos de luz y un tallo animado que se mece."},
    "b": {"title": "Togetsukyō en otoño", "style": "cinematográfica", "time": "día", "weather": "otoño",
          "description": "El largo puente de madera sobre pilotes, el río con barcas y la montaña salpicada de arces y pinos."},
    "c": {"title": "Bambú sumi-e", "style": "aventura mágica", "time": "día", "weather": "mágico",
          "description": "El bosque como pintura de tinta sobre papel, hojas de pincel y la palabra たけ brillando."},
    "d": {"title": "De Nonomiya al río", "style": "exploración RPG", "time": "día", "weather": "despejado",
          "description": "Nivel ancho: torii de madera de Nonomiya, cartel 竹林, tallos caídos como plataformas y barcas del Katsura hasta el embarcadero."},
    "e": {"title": "Hanatōro de diciembre", "style": "premium", "time": "noche", "weather": "invierno",
          "description": "Bambú iluminado desde abajo por faroles de suelo, luciérnagas de luz y faroles animados."},
}


# ============================================================ 08 · Kinkaku-ji
def kinkaku(L, cx, base, w, h, gold=C("#D8A83A"), roofc=C("#3E3428"), wood=C("#6A5040"), plaster=C("#E8E0CC"), light=-1, snow=False):
    """pabellón dorado: piso 1 de madera natural, pisos 2 y 3 dorados, techo de corteza oscuro, fénix arriba"""
    rp = ramp(roofc, 4, 0.35)
    gp = ramp(gold, 4, 0.5)
    # piso 1 (Hōsui-in): madera y yeso, barandilla
    h1 = h * 0.28
    m = L.mrect(cx - w * 0.45, base - h1, cx + w * 0.45, base)
    L.fill(m, plaster)
    for x in range(int(cx - w * 0.45), int(cx + w * 0.45) + 1, 7):
        L.rect(x, base - h1, x + 2, base, wood)
    L.rect(cx - w * 0.47, base - 4, cx + w * 0.47, base - 2, wood)
    # alero 1
    roof(L, cx - w * 0.55, cx + w * 0.55, base - h1, h * 0.08, (rp[0], rp[1], rp[2], C("#E8D8B0") if snow else lt(roofc, 0.3)), up=3, ridge_w=0.9, thick=2, ridge_cap=False)
    # piso 2 dorado
    y2 = base - h1 - h * 0.06
    h2 = h * 0.24
    m = L.mrect(cx - w * 0.43, y2 - h2, cx + w * 0.43, y2)
    shade_form(L, m, gold, light=(light, 0), hi=0.3, lo=0.25)
    for x in range(int(cx - w * 0.43) + 3, int(cx + w * 0.43), 8):
        L.rect(x, y2 - h2 + 3, x + 4, y2 - 3, gp[1])
    L.rect(cx - w * 0.46, y2 - 3, cx + w * 0.46, y2, gp[0])
    roof(L, cx - w * 0.55, cx + w * 0.55, y2 - h2, h * 0.08, (rp[0], rp[1], rp[2], C("#F2ECE0") if snow else lt(roofc, 0.3)), up=3, ridge_w=0.85, thick=2, ridge_cap=False)
    # piso 3 dorado más pequeño con ventanas katōmado
    y3 = y2 - h2 - h * 0.06
    h3 = h * 0.18
    m = L.mrect(cx - w * 0.26, y3 - h3, cx + w * 0.26, y3)
    shade_form(L, m, gold, light=(light, 0), hi=0.35, lo=0.25)
    for x in (cx - w * 0.15, cx + w * 0.08):
        # ventana katōmado (en forma de campana)
        L.rect(x, y3 - h3 * 0.5, x + 6, y3 - 3, gp[0])
        L.ell(x + 3, y3 - h3 * 0.5, 3, 3, gp[0])
    roof(L, cx - w * 0.38, cx + w * 0.38, y3 - h3, h * 0.17, (rp[0], rp[1], rp[2], C("#F8F4EC") if snow else lt(roofc, 0.3)), up=4, ridge_w=0.15, thick=2, ridge_cap=False, kind="hip")
    # fénix dorado
    ty = y3 - h3 - h * 0.17
    # fénix (hōō): pedestal bajo, cuerpo horizontal, alas abiertas hacia atrás y cola larga
    L.rect(cx - 1, ty - 2, cx + 2, ty, gold)
    L.ell(cx, ty - 4, 3, 1.5, gold)
    L.poly([(cx - 1, ty - 4), (cx - 6, ty - 9), (cx - 3, ty - 4)], lt(gold, 0.3))
    L.poly([(cx + 1, ty - 4), (cx + 5, ty - 9), (cx + 3, ty - 4)], lt(gold, 0.3))
    L.line([(cx - 3, ty - 4), (cx - 8, ty - 2)], gold)
    L.px(cx + 3, ty - 5, lt(gold, 0.5))
    if snow:
        for yy in (base - h1 - h * 0.08, y2 - h2 - h * 0.08, y3 - h3 - h * 0.17):
            pass
    return ty


def pond_islands(L, rng, y0, y1, pal):
    for x, w in ((60, 40), (520, 50), (300, 24)):
        L.ell(x, y0 + 6, w / 2, 4, C("#6A6458"))
        tree_pine(L, rng, x, y0 + 5, 26, ramp(C("#2E4E3A"), 4, 0.45), C("#4A3A2E"))


def kinkaku_scene(s, r, sky_stops, gold, roofc, mount_cols, refl=0.55, snow=False, tree_pal=None, maple_red=None, water_pal=None):
    sky(s["cielo"], sky_stops, 0, 200)
    Pl = s["paisaje"]
    m, ys = ridge(Pl, r, 150, 40, 90, mount_cols[0], None, octaves=2)  # monte Kinugasa
    for _ in range(180):
        x = r.randrange(s.w)
        y = r.randint(int(ys[x]) + 2, 152) if ys[x] < 150 else 151
        Pl.ell(x, y, r.randint(3, 6), r.randint(2, 4), r.choice(mount_cols[1:]))
    A = s["arquitectura_principal"]
    kinkaku(A, 360, 168, 120, 120, gold=gold, roofc=roofc, snow=snow)
    V = s["vegetacion"]
    tp = tree_pal or ramp(C("#2E5A3E"), 4, 0.45)
    for x in range(0, s.w, 30):
        if 280 < x < 440:
            continue
        foliage(V, r, x, 158, 24, 14, tp)
    if maple_red:
        for x in (80, 250, 520, 600):
            maple(V, r, x, 170, 50, maple_red)
    comp = s.composite()
    I = s["elementos_intermedios"]
    wp = water_pal or (C("#2A4A4A"), C("#4A6A60"), C("#F2E8C8"))
    water(I, 168, 206, wp, r, src=comp, refl_strength=refl)
    pond_islands(I, r, 180, 206, None)


def kinka_zones(s, g=(206, 230)):
    inari_zones(s, g)
    s.zone("escritura", int(s.w * 0.05), 6, int(s.w * 0.4), 60, "cielo sobre el estanque")


def kinka_a(seed=2301):
    s = Scene(640, 270, seed)
    r = s.rng
    kinkaku_scene(s, r, [C("#6FA0CC"), C("#94BCDA"), C("#C4D8E2"), C("#E6ECE8")], C("#D8A83A"), C("#3E3428"),
                  [C("#4E6A48"), C("#3E5A3A"), C("#5E7A4E"), C("#6E8A56")])
    cloud_band(s["cielo"], r, 40, 12, (C("#B8C6D0"), C("#E6ECF0"), C("#FFFFFF")), 5)
    G = s["superficie"]
    gravel(G, 206, 230, C("#C8BCA4"), r)
    G.rect(0, 206, 640, 208, C("#8A8070"))
    F = s["primer_plano"]
    F.rect(0, 230, 640, 270, C("#4E6A3E"))
    hedge(F, r, 0, 640, 248, 14, ramp(C("#3E5A36"), 4, 0.45))
    s.meta["mugi_x"] = 120
    kinka_zones(s)
    return s


def kinka_b(seed=2302):
    """Kinkaku con nieve: famosa vista invernal"""
    s = Scene(640, 270, seed)
    r = s.rng
    kinkaku_scene(s, r, [C("#A8B4C4"), C("#C0C8D2"), C("#D8DCE0")], C("#D0A034"), C("#3E3428"),
                  [C("#C8CCD0"), C("#E8ECF0"), C("#AEB6B8"), C("#F4F6F8")], refl=0.5, snow=True,
                  tree_pal=[C("#3A4A44"), C("#E8ECF0"), C("#F4F6F8"), C("#FFFFFF")])
    G = s["superficie"]
    m = G.mrect(0, 206, 640, 230)
    G.grad(m, [C("#F4F6F8"), C("#DDE2E8")], 206, 230)
    F = s["primer_plano"]
    F.rect(0, 230, 640, 270, C("#E4E8EE"))
    for x in range(0, 640, 50):
        foliage(F, r, x + 25, 236, 26, 10, [C("#4A5A54"), C("#DCE2E6"), C("#F2F4F6"), C("#FFFFFF")])
    At = s["atmosfera"]
    snow(At, r, 420, C("#FFFFFF"))
    Li = s["iluminacion"]
    Li.fill(Li.mrect(0, 0, 640, 270), C("#C8D4E4"), 24)
    frames = []
    for k in range(4):
        f = Layer(48, 48)
        rr = random.Random(7)
        for j in range(14):
            x = rr.randrange(48)
            y = (rr.randrange(48) + k * 6) % 48
            f.px(x, y, C("#FFFFFF"))
        frames.append(f)
    s.anims["nieve"] = frames
    s.meta.setdefault("anim_fps", {})["nieve"] = 6
    s.meta["mugi_x"] = 120
    kinka_zones(s)
    return s


def kinka_c(seed=2303):
    s = Scene(640, 270, seed)
    r = s.rng
    kinkaku_scene(s, r, [C("#1A2A2E"), C("#24403E"), C("#3A5A50")], C("#D8A83A"), C("#2A2420"),
                  [C("#1E3430"), C("#2A443C"), C("#365246")], refl=0.6, water_pal=(C("#0E1A1A"), C("#1A2E2A"), C("#F2C46D")))
    A = s["arquitectura_principal"]
    # el oro se escurre como tinta dorada: el piso 3 aún sin oro
    m = A.mrect(300, 40, 420, 96) & (A.a[..., 3] > 0)
    A.recolor(m, lambda x: x.mean(1, keepdims=True) * np.ones((1, 3)) * 0.5 + 70)
    O = s["interactivos"]
    for k in range(6):
        x = 312 + k * 18
        ink_stroke(O, [(x, 98), (x + 1, 112 + (k % 3) * 8)], 3, 1, C("#E8B84A"))
    kana_glow(O, 360, 24, "きん", C("#FFE6A8"), 16)
    G = s["superficie"]
    gravel(G, 206, 230, C("#5A5446"), r)
    F = s["primer_plano"]
    F.rect(0, 230, 640, 270, C("#1E2A22"))
    At = s["atmosfera"]
    ink_motes(At, r, 110, [C("#F2C46D"), C("#FFE6A8"), C("#8ED9CB")], (0, 20, 640, 240))
    s.meta["mugi_x"] = 120
    kinka_zones(s)
    s.zone("foto", 300, 40, 420, 96, "piso alto sin oro")
    return s


def kinka_d(seed=2304):
    s = Scene(1000, 270, seed)
    r = s.rng
    sky(s["cielo"], [C("#7AA8D0"), C("#A0C2DA"), C("#D2E0E4")], 0, 200)
    Pl = s["paisaje"]
    for x in range(0, 1000, 22):
        foliage(Pl, r, x, 140 + (x * 7) % 20, 20, 24, ramp(C("#3E6A48"), 4, 0.45))
    Pl.rect(0, 150, 1000, 206, C("#3A6246"))
    A = s["arquitectura_lejana"]
    kinkaku(A, 200, 176, 90, 90)
    comp = s.composite()
    I = s["elementos_intermedios"]
    water(I, 176, 206, (C("#2A4A4A"), C("#4A6A60"), C("#F2E8C8")), r, src=comp, refl_strength=0.5)
    I.a[:, 420:, 3] = 0
    O = s["interactivos"]
    # piedras de paso, cascada Ryūmon-baki, casa de té Sekka-tei
    for x in range(420, 560, 22):
        m = O.mell(x, 204, 9, 3)
        shade_form(O, m, C("#9A968C"), light=(-1, -1), hi=0.2, lo=0.25)
    for i in range(4):
        x = 600 + i * 30
        stone_steps(O, x, x + 30, 206 - i * 10, 1, 10, 30, C("#8E8A80"))
    O.rect(612, 120, 622, 166, C("#C8DCE4"), 180)  # cascada pequeña
    O.rect(614, 120, 616, 166, C("#F4F8F8"))
    temple_hall(O, 840, 176, 100, 50, C("#D8CCB0"), C("#5A4232"), C("#6A5A42"))
    O.rect(780, 186, 820, 202, C("#F4F1E9"))
    O.text(800, 194, "金閣寺", C("#1B1F27"), size=11, font=FONT_GOTHIC, anchor="mm", thresh=100)
    O.rect(799, 202, 801, 206, C("#5A4232"))
    for x, y in ((120, 196), (300, 196), (440, 196), (520, 196), (640, 186), (700, 166), (900, 166)):
        ink_blot(O, r, x, y, 4, C("#141820"), C("#8ED9CB"))
    G = s["superficie"]
    gravel(G, 206, 230, C("#C8BCA4"), r)
    F = s["primer_plano"]
    F.rect(0, 230, 1000, 270, C("#4E6A3E"))
    hedge(F, r, 0, 1000, 248, 14, ramp(C("#3E5A36"), 4, 0.45))
    s.meta["mugi_x"] = 60
    s.zone("suelo", 0, 206, 1000, 230, "sendero del jardín")
    s.zone("inicio", 20, 140, 70, 226, "inicio")
    s.zone("plataforma:piedras", 410, 198, 570, 208, "piedras de paso")
    s.zone("plataforma:escalones", 600, 166, 720, 206, "escalones junto a la cascada")
    s.zone("interactivo:cartel", 780, 186, 820, 206, "cartel 金閣寺")
    s.zone("combate", 300, 100, 600, 226, "orilla del estanque")
    s.zone("enemigo", 540, 110, 600, 206, "monstruo")
    s.zone("tinta", 100, 150, 920, 200, "gotas")
    s.zone("escritura", 420, 10, 900, 60, "cielo")
    s.zone("salida", 826, 140, 856, 176, "casa de té Sekka-tei")
    s.meta["exit_rect"] = [828, 146, 854, 176]
    s.meta["mugi_ground"] = 206
    return s


def kinka_e(seed=2305):
    """atardecer de otoño, reflejo perfecto entre arces rojos"""
    s = Scene(640, 270, seed)
    r = s.rng
    kinkaku_scene(s, r, [C("#3E4E70"), C("#7A7088"), C("#D09078"), C("#F2C08A"), C("#FBE0B0")], C("#E8B440"), C("#3A2E26"),
                  [C("#6A5A60"), C("#C8582E"), C("#D88A3A"), C("#8A6A50")], refl=0.7, maple_red=C("#C8402E"),
                  water_pal=(C("#2A2E40"), C("#5A5060"), C("#FBE0B0")))
    cloud_band(s["cielo"], r, 50, 10, (C("#9A7080"), C("#D89080"), C("#F8C8A0")), 5)
    G = s["superficie"]
    gravel(G, 206, 230, C("#C8AE90"), r)
    for _ in range(100):
        G.px(r.randrange(640), r.randrange(206, 230), r.choice([C("#C8402E"), C("#E87A3A")]))
    F = s["primer_plano"]
    F.rect(0, 230, 640, 270, C("#4A3A30"))
    for x in (20, 620):
        maple(F, r, x, 270, 90, C("#B8382A"))
    At = s["atmosfera"]
    petals(At, r, 50, [C("#C8402E"), C("#E87A3A")], (0, 40, 640, 220))
    Li = s["iluminacion"]
    Li.fill(Li.mrect(0, 0, 640, 230), C("#FFB070"), 18)
    glow(Li, 360, 110, 80, C("#FFE0A0"), 50, 5)
    frames = []
    for k in range(4):
        f = Layer(120, 30)
        for y in range(30):
            off = int(round(math.sin(y * 0.8 + k * 1.57) * 2))
            if y % 3 == 0:
                f.rect(20 + off, y, 100 + off, y + 1, C("#FFE0A0"), 90)
        frames.append(f)
    s.anims["reflejo_dorado"] = frames
    s.meta.setdefault("anim_pos", {})["reflejo_dorado"] = [300, 172]
    s.meta.setdefault("anim_fps", {})["reflejo_dorado"] = 5
    s.meta["mugi_x"] = 120
    kinka_zones(s)
    return s


LOC_KINKA = {
    "id": "location-008-kinkaku-ji", "chapter": 8, "region": "Kioto", "name": "Kinkaku-ji (Pabellón Dorado)", "name_ja": "金閣寺", "real_place": True,
    "summary": "Pabellón de tres pisos junto al estanque Kyōko-chi: el primero de madera natural y los dos superiores cubiertos de pan de oro, con un fénix dorado en la cima.",
    "research": ["Primer piso estilo shinden (madera y yeso), segundo estilo samurái y tercero estilo templo zen, estos dos dorados", "Estanque espejo con islas de pinos", "Vista famosa con nieve en invierno"],
    "references": [
        {"title": "Japan Guide · Kinkakuji", "url": "https://www.japan-guide.com/e/e3908.html"},
        {"title": "Japan Travel · Kinkaku-ji", "url": "https://www.japan.travel/en/spot/1152/"},
        {"title": "Agencia de Asuntos Culturales · Rokuon-ji", "url": "https://online.bunka.go.jp/suisensyo/kyoto/MAINTEXT/3b-M.html"},
    ],
    "vocab": [["金", "きん", "oro"], ["寺", "てら", "templo budista"], ["池", "いけ", "estanque"], ["雪", "ゆき", "nieve"]],
}
INFO_KINKA = {
    "a": {"title": "Vista clásica del estanque", "style": "autenticidad", "time": "día", "weather": "despejado",
          "description": "Pabellón dorado sobre el estanque con islas de pinos, el monte Kinugasa detrás y el sendero de gravilla."},
    "b": {"title": "Pabellón con nieve", "style": "cinematográfica", "time": "día", "weather": "nieve",
          "description": "La famosa vista invernal: techos y pinos nevados, luz fría y nieve animada."},
    "c": {"title": "Oro que se escurre", "style": "aventura mágica", "time": "noche", "weather": "mágico",
          "description": "El piso alto perdió el oro; la tinta dorada gotea hacia el agua y la palabra きん flota."},
    "d": {"title": "Jardín del templo", "style": "exploración RPG", "time": "día", "weather": "despejado",
          "description": "Nivel ancho: estanque, piedras de paso, escalones junto a la cascada, cartel 金閣寺 y la casa de té como salida."},
    "e": {"title": "Reflejo de otoño", "style": "premium", "time": "atardecer", "weather": "otoño",
          "description": "Atardecer con arces rojos, el pabellón encendido y su reflejo dorado animado en el agua."},
}

LOCS = [(LOC_INARI, {"a": inari_a, "b": inari_b, "c": inari_c, "d": inari_d, "e": inari_e}, INFO_INARI),
        (LOC_ARASHI, {"a": arashi_a, "b": arashi_b, "c": arashi_c, "d": arashi_d, "e": arashi_e}, INFO_ARASHI),
        (LOC_KINKA, {"a": kinka_a, "b": kinka_b, "c": kinka_c, "d": kinka_d, "e": kinka_e}, INFO_KINKA)]
