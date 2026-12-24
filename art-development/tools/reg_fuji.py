"""Región 4 · Monte Fuji y Hakone. Capítulos 16 a 20."""
import sys, math, random
sys.path.insert(0, "/home/user/ad/tools")
from pxl import *
from elem import *
from kyo_common import *
from reg_kyoto import inari_zones, maple
from loc_asagao import city, low_town
from reg_osaka2 import ferris

GY = GROUND_Y


def fuji_bg(s, r, cx=420, base=176, hw=220, h=140, rock=C("#4E5A7A"), snowc=C("#F2F4F8"), light=-1, haze_c=None, layer="paisaje"):
    L = s[layer]
    fuji(L, cx, base, hw, h, rock, snowc, light=light, rng=random.Random(r.randint(0, 999)))
    if haze_c:
        haze(L, base - h * 0.4, base, haze_c, 140)


def kayabuki(L, x0, x1, base, wall=C("#E6DCC8"), straw=C("#8A6E4A"), h=None):
    """casa de techo de paja (kayabuki): techo alto a dos aguas, muy grueso"""
    w = x1 - x0
    h = h or w * 0.75
    wb = h * 0.35
    L.rect(x0 + 4, base - wb, x1 - 4, base, wall)
    for x in range(int(x0 + 4), int(x1 - 4), 9):
        L.rect(x, base - wb, x + 2, base, C("#5A4232"))
    L.rect(x0 + w * 0.4, base - wb * 0.75, x0 + w * 0.6, base, C("#3A2A1E"))
    m = L.mpoly([(x0 - 6, base - wb + 2), (x1 + 6, base - wb + 2), (x0 + w * 0.62, base - h), (x0 + w * 0.38, base - h)])
    shade_form(L, m, straw, light=(-1, -1), hi=0.15, lo=0.25)
    for y in range(int(base - h), int(base - wb), 3):
        L.fill(m & L.mrect(0, y, L.w, y + 1), dk(straw, 0.1))
    L.rect(x0 + w * 0.36, base - h - 3, x0 + w * 0.64, base - h + 1, dk(straw, 0.35))
    L.fill(edge(m, 0, 1), dk(straw, 0.3))


def pirate_ship(L, x, base, s=1.0, hull=C("#5A3A2A"), sail=C("#F0E6D2")):
    """barco turístico con forma de galeón (silueta original)"""
    L.poly([(x, base - 10 * s), (x + 90 * s, base - 10 * s), (x + 80 * s, base), (x + 8 * s, base)], hull)
    L.rect(x + 8 * s, base - 14 * s, x + 30 * s, base - 10 * s, lt(hull, 0.15))
    L.rect(x + 66 * s, base - 16 * s, x + 88 * s, base - 10 * s, lt(hull, 0.15))
    L.rect(x, base - 8 * s, x + 90 * s, base - 7 * s, C("#E2B44A"))
    for mx, mh in ((30, 46), (52, 52), (72, 40)):
        L.rect(x + mx * s, base - (10 + mh) * s, x + (mx + 1.5) * s, base - 10 * s, C("#3A2A20"))
        L.poly([(x + (mx - 10) * s, base - (14 + mh * 0.8) * s), (x + (mx + 12) * s, base - (14 + mh * 0.8) * s),
                (x + (mx + 10) * s, base - 16 * s), (x + (mx - 8) * s, base - 16 * s)], sail)
    L.rect(x + 52 * s, base - 66 * s, x + 60 * s, base - 62 * s, C("#C8402E"))


def ropeway(L, x0, y0, x1, y1, gondolas, c=C("#2A2A30"), gc=C("#D8402E"), sag=10):
    pts = []
    for i in range(41):
        t = i / 40
        pts.append((x0 + (x1 - x0) * t, y0 + (y1 - y0) * t + sag * math.sin(t * math.pi)))
    L.line(pts, c)
    L.line([(p[0], p[1] + 3) for p in pts], dk(c, 0.2))
    for t in gondolas:
        i = int(t * 40)
        gx, gy = pts[i]
        L.rect(gx, gy, gx + 1, gy + 5, c)
        m = L.mrect(gx - 5, gy + 5, gx + 6, gy + 14)
        shade_form(L, m, gc, light=(-1, -1), hi=0.25, lo=0.25)
        L.rect(gx - 4, gy + 7, gx + 5, gy + 10, C("#BFD8E8"))


def steam(L, rng, x, base, h, c=C("#F2F2EE"), a=120):
    """columna de vapor: nubecillas irregulares con borde tramado que se abren y se desvanecen"""
    rr = random.Random(int(x * 31 + base))
    yy, xx = np.mgrid[0:L.h, 0:L.w]
    th = np.tile(BAYER, (L.h // 4 + 1, L.w // 4 + 1))[:L.h, :L.w]
    drift = rr.choice((-1, 1))
    for k in range(14):
        t = k / 14
        cx = x + drift * (t ** 1.6) * h * 0.35 + rr.uniform(-3, 3)
        cy = base - h * t
        rad = 4 + t * 16 + rr.uniform(-2, 2)
        d = ((xx - cx) / rad) ** 2 + ((yy - cy) / (rad * 0.75)) ** 2
        alpha = int(a * (1 - t) ** 0.8)
        core = d < 0.55
        rim = (d >= 0.55) & (d < 1.0) & (th < 0.5)
        L.fill(core | rim, c, alpha)
        L.fill((d < 0.35) & (yy < cy - rad * 0.2), lt(c, 0.3), min(255, alpha + 20))


def fuji_zones(s, g=(206, 230)):
    inari_zones(s, g)


# ============================================================ 16 · Kawaguchiko
def lake_scene(s, r, sky_stops, fuji_kw, water_pal, shore_y=190, refl=0.6):
    sky(s["cielo"], sky_stops, 0, 200)
    fuji_bg(s, r, **fuji_kw)
    Pl = s["paisaje"]
    ridge(Pl, r, shore_y - 6, 14, 60, dk(fuji_kw.get("rock", C("#4E5A7A")), 0.15))
    comp = s.composite()
    I = s["elementos_intermedios"]
    water(I, shore_y - 6, 206, water_pal, r, src=comp, refl_strength=refl)


def kawa_a(seed=5101):
    s = Scene(640, 270, seed)
    r = s.rng
    lake_scene(s, r, [C("#6FA2D4"), C("#94BCE0"), C("#C4DAEA"), C("#E2ECF0")],
               dict(cx=360, base=186, hw=240, h=150, rock=C("#5A6A92"), snowc=C("#F4F6FA"), haze_c=C("#C8DAEA")),
               (C("#2E5A80"), C("#5A88A8"), C("#F4F8FA")))
    cloud_band(s["cielo"], r, 60, 12, (C("#C4D2E0"), C("#EEF2F6"), C("#FFFFFF")), 5)
    V = s["vegetacion"]
    # Oishi: lavanda y kochia en flor junto a la orilla
    for x in (60, 560):
        tree_broad(V, r, x, 206, 70, ramp(C("#4E7A46"), 4, 0.45), C("#5A4636"), w=60)
    G = s["superficie"]
    m = G.mrect(0, 206, 640, 230)
    G.grad(m, [C("#B8AC94"), C("#9E9078")], 206, 230)
    F = s["primer_plano"]
    F.rect(0, 230, 640, 270, C("#5E8A46"))
    # parque Oishi: hileras de lavanda y kochia en primer plano
    for x in range(0, 640, 5):
        hh = 8 + (x * 7) % 5
        F.rect(x, 236 - hh, x + 3, 240, C("#7A6AB0"))
        F.px(x + 1, 235 - hh, C("#B8A8E0"))
    for x in range(30, 640, 90):
        F.ell(x, 252, 12, 8, C("#6A9A3E"))
        F.ell(x - 3, 249, 6, 4, C("#8ABA5A"))
    hedge(F, r, 0, 640, 262, 10, ramp(C("#4E7A3E"), 4, 0.45))
    s.meta["mugi_x"] = 120
    fuji_zones(s)
    return s


def kawa_b(seed=5102):
    """amanecer: Fuji rosado (beni-fuji) y niebla sobre el lago, barca de pesca"""
    s = Scene(640, 270, seed)
    r = s.rng
    lake_scene(s, r, [C("#3A4A78"), C("#7A7A9E"), C("#E0A8A8"), C("#F8D0B0")],
               dict(cx=400, base=186, hw=220, h=160, rock=C("#6A5A7E"), snowc=C("#F8C8C0"), light=1, haze_c=C("#E8B8B0")),
               (C("#3A3A5E"), C("#7A6A88"), C("#F8D0B0")), refl=0.7)
    I = s["elementos_intermedios"]
    I.poly([(150, 196), (196, 196), (190, 202), (156, 202)], C("#2A2028"))
    I.rect(172, 180, 173, 196, C("#2A2028"))
    At = s["atmosfera"]
    At.fill(At.mrect(0, 176, 640, 200), C("#F4E4E0"), 70)
    G = s["superficie"]
    m = G.mrect(0, 206, 640, 230)
    G.grad(m, [C("#7A6A6A"), C("#5E5258")], 206, 230)
    F = s["primer_plano"]
    F.rect(0, 230, 640, 270, C("#2A2430"))
    for x in (20, 600):
        tree_pine(F, r, x, 270, 90, ramp(C("#1E2A2A"), 4, 0.3), C("#1A1418"))
    s.meta["mugi_x"] = 140
    fuji_zones(s)
    return s


def kawa_c(seed=5103):
    s = Scene(640, 270, seed)
    r = s.rng
    lake_scene(s, r, [C("#E9E2D0"), C("#E0D8C6")],
               dict(cx=360, base=186, hw=230, h=150, rock=C("#3A3E46"), snowc=C("#F4F1E9")),
               (C("#B8B0A0"), C("#D0C8B8"), C("#2A2E36")), refl=0.5)
    O = s["interactivos"]
    # el reflejo del Fuji en el agua está hecho de tinta viva que se separa del lago
    for k in range(7):
        x = 280 + k * 24
        ink_stroke(O, [(x, 206), (x + 4, 220), (x - 2, 236)], 3, 1, C("#1A1E26"), edge_c=C("#8ED9CB"))
    kana_glow(O, 360, 20, "ふじさん", C("#8ED9CB"), 16, halo=False)
    G = s["superficie"]
    m = G.mrect(0, 206, 640, 230)
    G.grad(m, [C("#CFC6B4"), C("#B8AE9C")], 206, 230)
    F = s["primer_plano"]
    F.rect(0, 230, 640, 270, C("#C0B8A6"))
    At = s["atmosfera"]
    ink_motes(At, r, 70, [C("#8ED9CB"), C("#1A1E26")], (0, 0, 640, 230))
    s.meta["mugi_x"] = 120
    fuji_zones(s)
    s.zone("foto", 230, 186, 490, 206, "reflejo del Fuji que se escapa")
    return s


def kawa_d(seed=5104):
    s = Scene(1000, 270, seed)
    r = s.rng
    sky(s["cielo"], [C("#6FA2D4"), C("#94BCE0"), C("#C4DAEA"), C("#E2ECF0")], 0, 200)
    fuji_bg(s, r, cx=560, base=186, hw=260, h=150, rock=C("#5A6A92"), snowc=C("#F4F6FA"), haze_c=C("#C8DAEA"))
    comp = s.composite()
    I = s["elementos_intermedios"]
    water(I, 186, 206, (C("#2E5A80"), C("#5A88A8"), C("#F4F8FA")), r, src=comp, refl_strength=0.5)
    O = s["interactivos"]
    # muelle de madera, botes de pedal en forma de cisne (originales), corredor de arces
    O.rect(300, 196, 500, 200, C("#9A7A5A"))
    for x in range(300, 500, 20):
        O.rect(x, 200, x + 2, 210, C("#6A4E3A"))
    for x in (520, 600):
        O.ell(x, 204, 14, 5, C("#F4F1E9"))
        O.ell(x + 10, 194, 4, 9, C("#F4F1E9"))
        O.px(x + 12, 188, C("#E8A43A"))
    V = s["vegetacion"]
    for x in range(700, 1000, 34):
        maple(V, r, x, 206, 70, r.choice([C("#C8402E"), C("#E87A3A")]))
    O.rect(240, 176, 284, 192, C("#F4F1E9"))
    O.text(262, 184, "河口湖", C("#1B1F27"), size=11, font=FONT_GOTHIC, anchor="mm", thresh=100)
    O.rect(261, 192, 263, 206, C("#5A4232"))
    for x, y in ((120, 196), (340, 186), (440, 186), (520, 192), (600, 192), (760, 196), (900, 196)):
        ink_blot(O, r, x, y, 4, C("#141820"), C("#8ED9CB"))
    G = s["superficie"]
    m = G.mrect(0, 206, 1000, 230)
    G.grad(m, [C("#B8AC94"), C("#9E9078")], 206, 230)
    F = s["primer_plano"]
    F.rect(0, 230, 1000, 270, C("#5E8A46"))
    s.meta["mugi_x"] = 60
    s.zone("suelo", 0, 206, 1000, 230, "orilla")
    s.zone("inicio", 20, 140, 70, 226, "inicio")
    s.zone("interactivo:cartel", 240, 176, 284, 206, "cartel 河口湖 (lago Kawaguchi)")
    s.zone("plataforma:muelle", 300, 190, 500, 200, "muelle")
    s.zone("plataforma:botes", 506, 186, 630, 206, "botes cisne")
    s.zone("combate", 640, 100, 900, 226, "corredor de arces")
    s.zone("enemigo", 840, 110, 900, 206, "monstruo")
    s.zone("tinta", 110, 150, 920, 200, "gotas")
    s.zone("escritura", 20, 10, 300, 60, "cielo")
    s.zone("salida", 950, 160, 990, 206, "parada del autobús del lago")
    s.meta["exit_rect"] = [952, 166, 988, 206]
    return s


def kawa_e(seed=5105):
    """otoño: corredor de arces en la orilla norte con el Fuji nevado reflejado"""
    s = Scene(640, 270, seed)
    r = s.rng
    lake_scene(s, r, [C("#5A86C0"), C("#88AAD0"), C("#E8C8A8"), C("#F6DEC0")],
               dict(cx=330, base=186, hw=230, h=156, rock=C("#56628A"), snowc=C("#F8F6F4"), haze_c=C("#E8D0C0")),
               (C("#2A4A70"), C("#5A7898"), C("#F6DEC0")), refl=0.7)
    V = s["vegetacion"]
    for x in (30, 120, 520, 610):
        maple(V, r, x, 206, 90, r.choice([C("#C8402E"), C("#D8582E"), C("#E89A3A")]), w=80)
    G = s["superficie"]
    m = G.mrect(0, 206, 640, 230)
    G.grad(m, [C("#B8A088"), C("#9A846E")], 206, 230)
    for _ in range(150):
        G.px(r.randrange(640), r.randrange(206, 230), r.choice([C("#C8402E"), C("#E87A3A")]))
    F = s["primer_plano"]
    F.rect(0, 230, 640, 270, C("#4A3A2E"))
    At = s["atmosfera"]
    petals(At, r, 60, [C("#C8402E"), C("#E87A3A")], (0, 60, 640, 220))
    frames = []
    for k in range(4):
        f = Layer(200, 20)
        for y in range(20):
            off = int(round(math.sin(y * 0.7 + k * 1.57) * 2))
            if y % 3 == 0:
                f.rect(10 + off, y, 190 + off, y + 1, C("#F8F6F4"), 70)
        frames.append(f)
    s.anims["reflejo_lago"] = frames
    s.meta.setdefault("anim_pos", {})["reflejo_lago"] = [230, 186]
    s.meta.setdefault("anim_fps", {})["reflejo_lago"] = 5
    s.meta["mugi_x"] = 120
    fuji_zones(s)
    return s


LOC_KAWA = {
    "id": "location-016-lago-kawaguchiko", "chapter": 16, "region": "Monte Fuji y Hakone", "name": "Lago Kawaguchiko", "name_ja": "河口湖", "real_place": True,
    "summary": "Lago al norte del Fuji con la montaña reflejada en el agua, flores en el parque Oishi y un corredor de arces en otoño.",
    "research": ["Uno de los cinco lagos del Fuji; reflejo de la montaña en días calmos", "Parque Oishi con lavanda y kochia en la orilla norte", "Corredor de arces rojos en otoño"],
    "references": [
        {"title": "Turismo de Yamanashi · lavanda en Kawaguchiko", "url": "https://www.yamanashi-kankou.jp/english/explore-by-area/fujisan-fujigoko/lavender-lake-kawaguchiko.html"},
        {"title": "GLTJP · parque Oishi", "url": "https://www.gltjp.com/en/directory/item/14551/"},
        {"title": "Tokyo Weekender · lago Kawaguchi", "url": "https://www.tokyoweekender.com/location/lake-kawaguchi/"},
    ],
    "vocab": [["山", "やま", "montaña"], ["湖", "みずうみ", "lago"], ["水", "みず", "agua"], ["富士山", "ふじさん", "monte Fuji"]],
}
INFO_KAWA = {
    "a": {"title": "Orilla del parque Oishi", "style": "autenticidad", "time": "día", "weather": "despejado",
          "description": "Fuji nevado sobre el lago con su reflejo, lavanda en la orilla, árboles y sendero."},
    "b": {"title": "Fuji rosado al amanecer", "style": "cinematográfica", "time": "amanecer", "weather": "niebla",
          "description": "La nieve teñida de rosa, niebla sobre el agua, barca de pesca y pinos en silueta."},
    "c": {"title": "El reflejo que se escapa", "style": "aventura mágica", "time": "día", "weather": "mágico",
          "description": "Pintura de tinta: el reflejo del Fuji se separa del lago en hilos de tinta; ふじさん arriba."},
    "d": {"title": "Muelle y corredor de arces", "style": "exploración RPG", "time": "día", "weather": "despejado",
          "description": "Nivel ancho: cartel 河口湖, muelle, botes cisne como plataformas y corredor de arces hasta la parada del autobús."},
    "e": {"title": "Otoño en la orilla norte", "style": "premium", "time": "tarde", "weather": "otoño",
          "description": "Arces enmarcando el Fuji y su reflejo con tira animada de agua y hojas en el aire."},
}


# ============================================================ 17 · Pagoda Chūreitō
def chureito_scene(s, r, sky_stops, fuji_kw, town_cols, tree_fn, pagoda_x=200, pagoda_base=150):
    sky(s["cielo"], sky_stops, 0, 200)
    fuji_bg(s, r, **fuji_kw)
    Af = s["arquitectura_lejana"]
    low_town(Af, r, 196, town_cols[0], town_cols[1], C("#F2C46D"))
    A = s["arquitectura_principal"]
    # ladera del monte Arakura
    m = A.mpoly([(-10, 120), (pagoda_x + 90, pagoda_base - 4), (pagoda_x + 200, 206), (-10, 206)])
    A.fill(m, C("#3E5A3A"))
    pagoda(A, pagoda_x, pagoda_base, 70, 120, 5, VERM, C("#4A3E3A"))
    tree_fn(s, r)


def chu_a(seed=5201):
    s = Scene(640, 270, seed)
    r = s.rng

    def trees(s, r):
        V = s["vegetacion"]
        for x in range(0, 320, 24):
            tree_sakura(V, r, x, 160 + x * 0.12, 40, ramp(C("#F0B8C4"), 4, 0.4), C("#5A4040"))
    chureito_scene(s, r, [C("#6FA2D4"), C("#94BCE0"), C("#C4DAEA"), C("#E2ECF0")],
                   dict(cx=470, base=196, hw=200, h=150, rock=C("#5A6A92"), snowc=C("#F4F6FA"), haze_c=C("#C8DAEA")),
                   ([C("#5A5E6E"), C("#6A5A5A")], [C("#C8BCB0"), C("#B8B0A8")]), trees)
    G = s["superficie"]
    m = G.mrect(0, 206, 640, 230)
    G.grad(m, [C("#B8B0A0"), C("#9A9284")], 206, 230)
    I = s["elementos_intermedios"]
    I.rect(0, 200, 640, 202, C("#8A3A2A"))  # barandilla bermellón del mirador
    for x in range(0, 640, 20):
        I.rect(x, 200, x + 2, 206, C("#8A3A2A"))
    F = s["primer_plano"]
    F.rect(0, 230, 640, 270, C("#4E6A3E"))
    At = s["atmosfera"]
    petals(At, r, 80, [C("#F0B8C4"), C("#F8DCE2")], (0, 40, 640, 220))
    s.meta["mugi_x"] = 360
    fuji_zones(s)
    s.zone("inicio", 340, 140, 390, 226, "mirador")
    return s


def chu_b(seed=5202):
    """noche estrellada: pagoda iluminada y Fuji bajo la vía láctea, pueblo encendido"""
    s = Scene(640, 270, seed)
    r = s.rng

    def trees(s, r):
        pass
    chureito_scene(s, r, [C("#060A18"), C("#0E1428"), C("#18203A")],
                   dict(cx=450, base=196, hw=210, h=150, rock=C("#1E2440"), snowc=C("#9AA4C0"), haze_c=None),
                   ([C("#1A1E2A"), C("#201E28")], [C("#3A3A44"), C("#34323C")]), trees)
    S = s["cielo"]
    stars(S, r, 260, 150, [C("#E6ECF8"), C("#B8C4E0"), C("#FFF4DC")])
    for k in range(200):  # vía láctea en diagonal
        t = r.random()
        x = 80 + t * 480 + r.gauss(0, 14)
        y = 10 + t * 80 + r.gauss(0, 8)
        S.px(x, y, C("#C8D0E8"), 120)
    A = s["arquitectura_principal"]
    A.recolor(A.a[..., 3] > 0, lambda x: x * 0.55)
    Af = s["arquitectura_lejana"]
    Li = s["iluminacion"]
    glow(Li, 200, 100, 60, C("#FFC880"), 60, 5)
    G = s["superficie"]
    m = G.mrect(0, 206, 640, 230)
    G.grad(m, [C("#3A3A44"), C("#2A2A34")], 206, 230)
    F = s["primer_plano"]
    F.rect(0, 230, 640, 270, C("#0C0E14"))
    s.meta["mugi_x"] = 360
    fuji_zones(s)
    s.zone("inicio", 340, 140, 390, 226, "mirador")
    return s


def chu_c(seed=5203):
    s = Scene(640, 270, seed)
    r = s.rng

    def trees(s, r):
        V = s["vegetacion"]
        for x in range(0, 320, 26):
            tree_sakura(V, r, x, 160 + x * 0.12, 38, ramp(C("#A8A8A8"), 4, 0.3), C("#4A4A4A"))
    chureito_scene(s, r, [C("#1A1E30"), C("#2A2A48"), C("#4A3E5A")],
                   dict(cx=460, base=196, hw=200, h=150, rock=C("#2A2A3A"), snowc=C("#8A90A8")),
                   ([C("#2A2A36"), C("#302A34")], [C("#4A4852"), C("#44424C")]), trees)
    O = s["interactivos"]
    # los pétalos regresan como gotas de tinta rosa que repintan los cerezos
    for k in range(40):
        x, y = r.randint(0, 320), r.randint(60, 180)
        O.ell(x, y, 1.5, 1.5, C("#F0B8C4"))
        O.line([(x, y), (x + 4, y - 6)], C("#F0B8C4"), 1, 120)
    kana_glow(O, 200, 18, "さくら", C("#F8DCE2"), 16)
    G = s["superficie"]
    m = G.mrect(0, 206, 640, 230)
    G.grad(m, [C("#4A4652"), C("#3A3642")], 206, 230)
    F = s["primer_plano"]
    F.rect(0, 230, 640, 270, C("#14121A"))
    At = s["atmosfera"]
    ink_motes(At, r, 60, [C("#F0B8C4"), C("#8ED9CB")], (0, 0, 640, 230))
    s.meta["mugi_x"] = 360
    fuji_zones(s)
    s.zone("foto", 0, 100, 330, 200, "cerezos sin color")
    return s


def chu_d(seed=5204):
    """los casi 400 escalones del monte Arakura hasta el mirador"""
    s = Scene(1000, 270, seed)
    r = s.rng
    sky(s["cielo"], [C("#6FA2D4"), C("#94BCE0"), C("#C4DAEA"), C("#E2ECF0")], 0, 200)
    fuji_bg(s, r, cx=760, base=176, hw=230, h=140, rock=C("#5A6A92"), snowc=C("#F4F6FA"), haze_c=C("#C8DAEA"))
    Pl = s["paisaje"]
    for x in range(0, 1000, 20):
        foliage(Pl, r, x, 150 + (x % 7) * 3, 18, 20, ramp(C("#4E7A46"), 4, 0.45))
    Pl.rect(0, 160, 1000, 206, C("#3E6A3E"))
    A = s["arquitectura_principal"]
    torii(A, 70, 206, 70, 80, VERM, VERM_D, black_top=False, base_black=False)
    O = s["interactivos"]
    # escaleras en tramos con descansos sobre la ladera del monte Arakura
    prof = []
    y = 206
    x = 140
    treads = []
    for flight in range(4):
        for i in range(6):
            treads.append((x, x + 12, y))
            x += 12
            y -= 4
        treads.append((x, x + 56, y))  # descanso
        x += 56
    top_y = y
    hill = O.mpoly([(140, 206)] + [(t[0], t[2]) for t in treads] + [(1000, top_y), (1000, 206)])
    Pl.grad(hill, [C("#4E7A46"), C("#3E6A3E"), C("#2E5434")], top_y, 206)
    nn = vnoise2(1000, 270, 5, 7, 2)
    Pl.fill(hill & (nn > 0.68), C("#5A8A4E"))
    Pl.fill(hill & (nn < 0.22), C("#2A4A30"))
    for xx in range(560, 1000, 26):  # arboleda sobre la loma
        foliage(Pl, r, xx, top_y + 30 + (xx % 5) * 4, 14, 12, ramp(C("#4E7A46"), 4, 0.45))
    for x0, x1, yy in treads:
        m = O.mrect(x0, yy - 4, x1, yy + 2)
        shade_form(O, m, C("#A49C8E"), light=(0, -1), hi=0.2, lo=0.25)
        O.rect(x0, yy - 4, x1, yy - 3, C("#C8C0B0"))
    O.rect(x, top_y - 4, 1000, top_y + 2, C("#A49C8E"))
    pagoda(A, 920, top_y - 4, 56, 86, 5, VERM, C("#4A3E3A"))
    V = s["vegetacion"]
    for x0, x1, yy in treads[6::7]:
        tree_sakura(V, r, x0 + 30, yy - 4, 40, ramp(C("#F0B8C4"), 4, 0.4), C("#5A4040"))
    O.rect(560, 104, 600, 120, C("#F4F1E9"))
    O.text(580, 112, "忠霊塔", C("#1B1F27"), size=11, font=FONT_GOTHIC, anchor="mm", thresh=100)
    for x0, x1, yy in treads[6::7]:
        ink_blot(O, r, x0 + 20, yy - 12, 4, C("#141820"), C("#8ED9CB"))
    for xx, yy in ((150, 196), (840, top_y - 12)):
        ink_blot(O, r, xx, yy, 4, C("#141820"), C("#8ED9CB"))
    G = s["superficie"]
    m = G.mrect(0, 206, 1000, 230)
    G.grad(m, [C("#B8B0A0"), C("#9A9284")], 206, 230)
    F = s["primer_plano"]
    F.rect(0, 230, 1000, 270, C("#4E6A3E"))
    s.meta["mugi_x"] = 30
    s.zone("suelo", 0, 206, 140, 230, "pie de la escalera")
    s.zone("inicio", 10, 140, 60, 226, "torii del santuario Arakura Sengen")
    s.zone("plataforma:escaleras", 140, top_y - 4, 1000, 206, "cuatro tramos de escalones con descansos")
    s.zone("interactivo:cartel", 560, 104, 600, 120, "cartel 忠霊塔")
    s.zone("combate", 700, top_y - 90, 880, top_y, "mirador superior")
    s.zone("enemigo", 820, top_y - 80, 880, top_y - 4, "monstruo")
    s.zone("tinta", 140, top_y - 20, 860, 200, "gotas en los descansos")
    s.zone("escritura", 160, 4, 600, 40, "cielo")
    s.zone("salida", 890, top_y - 40, 950, top_y - 4, "pie de la pagoda")
    s.meta["exit_rect"] = [892, top_y - 40, 948, top_y - 4]
    return s


def chu_e(seed=5205):
    """la vista icónica: pagoda, cerezos y Fuji, con el pueblo de Fujiyoshida al amanecer"""
    s = Scene(640, 270, seed)
    r = s.rng

    def trees(s, r):
        V = s["vegetacion"]
        for x in range(-10, 330, 22):
            tree_sakura(V, r, x, 156 + x * 0.14, 44, ramp(C("#F4C0CC"), 4, 0.4), C("#5A4040"))
        for x in (380, 470, 600):
            tree_sakura(V, r, x, 206, 70, ramp(C("#F4C0CC"), 4, 0.4), C("#5A4040"))
    chureito_scene(s, r, [C("#4A6AA0"), C("#8A9ABC"), C("#E8C0B8"), C("#F8E0CC")],
                   dict(cx=470, base=196, hw=210, h=160, rock=C("#5E6890"), snowc=C("#FAF0EC"), haze_c=C("#F0D4C8")),
                   ([C("#6A6478"), C("#7A6070")], [C("#D0C0B8"), C("#C8B8B0")]), trees)
    I = s["elementos_intermedios"]
    I.rect(0, 200, 640, 202, C("#8A3A2A"))
    for x in range(0, 640, 20):
        I.rect(x, 200, x + 2, 206, C("#8A3A2A"))
    G = s["superficie"]
    m = G.mrect(0, 206, 640, 230)
    G.grad(m, [C("#C0B0A4"), C("#A49488")], 206, 230)
    F = s["primer_plano"]
    F.rect(0, 230, 640, 270, C("#5A4A48"))
    At = s["atmosfera"]
    petals(At, r, 150, [C("#F4C0CC"), C("#F8DCE2")], (0, 20, 640, 240))
    Li = s["iluminacion"]
    Li.fill(Li.mrect(0, 0, 640, 230), C("#FFE0C8"), 18)
    frames = []
    for k in range(6):
        f = Layer(48, 48)
        for j in range(10):
            x = (j * 13 + k * 3) % 48
            y = (j * 7 + k * 8) % 48
            f.px(x, y, C("#F4C0CC"))
            f.px(x + 1, y, C("#F8DCE2"))
        frames.append(f)
    s.anims["petalos"] = frames
    s.meta.setdefault("anim_fps", {})["petalos"] = 8
    s.meta["mugi_x"] = 360
    fuji_zones(s)
    s.zone("inicio", 340, 140, 390, 226, "mirador")
    return s


LOC_CHU = {
    "id": "location-017-pagoda-chureito", "chapter": 17, "region": "Monte Fuji y Hakone", "name": "Pagoda Chūreitō", "name_ja": "忠霊塔", "real_place": True,
    "summary": "Pagoda de cinco pisos bermellón de 1963 en el monte Arakura, a casi 400 escalones del santuario, con el Fuji detrás y la ciudad de Fujiyoshida abajo.",
    "research": ["Pagoda de cinco pisos, monumento de paz del santuario Arakura Sengen", "Casi 400 escalones desde el santuario", "Cerezos a mediados de abril y arces a inicios de noviembre"],
    "references": [
        {"title": "Japan Guide · Chureito Pagoda", "url": "https://japan-guide.com/e/e6917.html"},
        {"title": "Gobierno de Japón · Highlighting Japan", "url": "https://www.gov-online.go.jp/eng/publicity/book/hlj/html/202301/202301_05_en.html"},
        {"title": "Tokyo Weekender · Arakurayama Sengen Park", "url": "https://www.tokyoweekender.com/location/arakurayama-sengen-park/"},
    ],
    "vocab": [["塔", "とう", "torre, pagoda"], ["桜", "さくら", "cerezo"], ["山", "やま", "montaña"], ["階段", "かいだん", "escalera"]],
}
INFO_CHU = {
    "a": {"title": "Mirador de primavera", "style": "autenticidad", "time": "día", "weather": "primavera",
          "description": "Pagoda bermellón en la ladera, cerezos, el pueblo abajo y el Fuji nevado; barandilla del mirador."},
    "b": {"title": "Noche estrellada", "style": "cinematográfica", "time": "noche", "weather": "despejado",
          "description": "Vía láctea sobre el Fuji, pagoda iluminada en penumbra y el pueblo encendido."},
    "c": {"title": "Pétalos de tinta", "style": "aventura mágica", "time": "crepúsculo", "weather": "mágico",
          "description": "Los cerezos perdieron el color y los pétalos vuelven como gotas de tinta rosa; さくら en el cielo."},
    "d": {"title": "Los casi 400 escalones", "style": "exploración RPG", "time": "día", "weather": "despejado",
          "description": "Nivel ancho de subida: torii del santuario, cinco tramos con descansos, cartel 忠霊塔 y pagoda como meta."},
    "e": {"title": "La vista icónica", "style": "premium", "time": "amanecer", "weather": "primavera",
          "description": "Pagoda, nubes de cerezos y el Fuji rosado al amanecer, con pétalos animados."},
}


# ============================================================ 18 · Oshino Hakkai
def clear_pond(L, rng, x0, x1, y0, y1, deep=C("#1E6E7A"), mid=C("#4EA8A8"), light=C("#BFEDE4")):
    """estanque de agua de manantial transparente: fondo visible con plantas y koi"""
    m = L.mrect(x0, y0, x1, y1)
    L.grad(m, [light, mid, deep], y0, y1)
    for _ in range(int((x1 - x0) / 8)):
        x = rng.randint(int(x0), int(x1))
        h = rng.randint(4, int(y1 - y0))
        pts = [(x + math.sin(t * 0.5) * 2, y1 - t) for t in range(h)]
        L.line(pts, C("#3E8A5A"))
    for _ in range(4):
        x, y = rng.randint(int(x0) + 6, int(x1) - 6), rng.randint(int(y0) + 4, int(y1) - 4)
        L.ell(x, y, 4, 1.5, rng.choice([C("#E8783A"), C("#F4F1E9"), C("#E8B04A")]))
    L.fill(L.mrect(x0, y0, x1, y0 + 1), C("#E8F8F4"))
    L.rect(x0 - 2, y0 - 2, x1 + 2, y0, C("#7A766A"))



def village_back(s, r, base=196, col=C("#3E5A3E"), w=640, dark=1.0):
    """franja de bosque y huertos detrás de la aldea, para asentar el Fuji"""
    Af = s["arquitectura_lejana"]
    ridge(Af, r, base - 10, 10, 50, dk(col, 0.1 * dark))
    for x in range(-10, w + 10, 9):
        tree_cedar(Af, r, x, base, r.randint(16, 30), ramp(col, 4, 0.4), dk(col, 0.4))
    Af.rect(0, base - 4, w, base, dk(col, 0.15))


def oshi_a(seed=5301):
    s = Scene(640, 270, seed)
    r = s.rng
    sky(s["cielo"], [C("#6FA2D4"), C("#94BCE0"), C("#C4DAEA"), C("#E2ECF0")], 0, 200)
    fuji_bg(s, r, cx=320, base=170, hw=210, h=130, rock=C("#5A6A92"), snowc=C("#F4F6FA"), haze_c=C("#C8DAEA"))
    village_back(s, r, 196, C("#3E5A3E"), 640)
    A = s["arquitectura_principal"]
    kayabuki(A, 20, 120, 196)
    kayabuki(A, 470, 600, 196)
    # molino de agua
    A.ell(150, 186, 14, 14, C("#6A5040"))
    A.ell(150, 186, 10, 10, C("#8A6A50"))
    for k in range(8):
        a = k / 8 * math.tau
        A.line([(150, 186), (150 + math.cos(a) * 14, 186 + math.sin(a) * 14)], C("#4A3628"))
    V = s["vegetacion"]
    for x in (230, 420):
        tree_broad(V, r, x, 196, 60, ramp(C("#4E7A46"), 4, 0.45), C("#5A4636"), w=50)
    G = s["superficie"]
    m = G.mrect(0, 196, 640, 214)
    G.grad(m, [C("#B8AC94"), C("#9E9078")], 196, 214)
    F = s["primer_plano"]
    clear_pond(F, r, 0, 640, 216, 270)
    s.meta["mugi_x"] = 260
    s.meta["mugi_ground"] = 212
    fuji_zones(s, (196, 214))
    return s


def oshi_b(seed=5302):
    """invierno con nieve: techos de paja nevados y vapor sobre el agua tibia del manantial"""
    s = Scene(640, 270, seed)
    r = s.rng
    sky(s["cielo"], [C("#A8B8CC"), C("#C4CED8"), C("#DCE2E6")], 0, 200)
    fuji_bg(s, r, cx=380, base=170, hw=230, h=140, rock=C("#7A84A0"), snowc=C("#FAFCFE"), haze_c=C("#DCE2E6"))
    village_back(s, r, 196, C("#8A98A0"), 640)
    A = s["arquitectura_principal"]
    kayabuki(A, 60, 200, 196, straw=C("#7A6A5A"))
    kayabuki(A, 420, 560, 196, straw=C("#7A6A5A"))
    m = A.a[..., 3] > 0
    top = m & ~shift(m, 0, 1)
    A.fill(dilate(top, 1) & m, C("#F4F6F8"))
    G = s["superficie"]
    m = G.mrect(0, 196, 640, 214)
    G.grad(m, [C("#F4F6F8"), C("#DDE2E8")], 196, 214)
    F = s["primer_plano"]
    clear_pond(F, r, 0, 640, 216, 270, deep=C("#1E5A6A"), mid=C("#3E8A98"), light=C("#A8D8DC"))
    At = s["atmosfera"]
    for x in range(20, 640, 60):
        steam(At, r, x, 222, 40, C("#F4F6F8"), 70)
    snow(At, r, 260, C("#FFFFFF"))
    s.meta["mugi_x"] = 300
    s.meta["mugi_ground"] = 212
    fuji_zones(s, (196, 214))
    return s


def oshi_c(seed=5303):
    s = Scene(640, 270, seed)
    r = s.rng
    sky(s["cielo"], [C("#14303A"), C("#1E4A50"), C("#3E7A70")], 0, 200)
    fuji_bg(s, r, cx=320, base=170, hw=210, h=130, rock=C("#1E3A44"), snowc=C("#8ED9CB"))
    village_back(s, r, 196, C("#1E3A34"), 640)
    A = s["arquitectura_principal"]
    kayabuki(A, 30, 150, 196, wall=C("#2A3A3A"), straw=C("#3A4A40"))
    kayabuki(A, 490, 620, 196, wall=C("#2A3A3A"), straw=C("#3A4A40"))
    O = s["interactivos"]
    # los ocho estanques como ocho kana de agua flotando
    for i, ch in enumerate("みずのいずみ"):
        kana_glow(O, 180 + i * 50, 120 + (i % 2) * 14, ch, C("#BFEFE3"), 16)
    G = s["superficie"]
    m = G.mrect(0, 196, 640, 214)
    G.grad(m, [C("#3A4A44"), C("#2A3A36")], 196, 214)
    F = s["primer_plano"]
    clear_pond(F, r, 0, 640, 216, 270, deep=C("#0E2A30"), mid=C("#1E5A5A"), light=C("#8ED9CB"))
    At = s["atmosfera"]
    ink_motes(At, r, 90, [C("#8ED9CB"), C("#BFEFE3")], (0, 0, 640, 260))
    s.meta["mugi_x"] = 260
    s.meta["mugi_ground"] = 212
    fuji_zones(s, (196, 214))
    return s


def oshi_d(seed=5304):
    s = Scene(1000, 270, seed)
    r = s.rng
    sky(s["cielo"], [C("#6FA2D4"), C("#94BCE0"), C("#C4DAEA"), C("#E2ECF0")], 0, 200)
    fuji_bg(s, r, cx=500, base=202, hw=280, h=150, rock=C("#5A6A92"), snowc=C("#F4F6FA"), haze_c=C("#C8DAEA"))
    village_back(s, r, 206, C("#3E5A3E"), 1000)
    A = s["arquitectura_principal"]
    kayabuki(A, 20, 140, 206)
    kayabuki(A, 860, 990, 206)
    O = s["interactivos"]
    G = s["superficie"]
    # tramos de suelo con estanques entre medio; puentes de piedra y piedras de paso
    G.rect(0, 206, 1000, 262, C("#B0A48C"))
    G.grad(G.mrect(0, 222, 1000, 262), [C("#8E8470"), C("#6E6656")], 222, 262)
    ponds = [(220, 300), (420, 520), (640, 720)]
    for x0, x1 in ponds:
        clear_pond(G, r, x0, x1, 208, 262)
    for x0, x1 in ponds:
        O.rect(x0 - 2, 204, x1 + 2, 208, C("#8E8A80"))  # puente de losas
    for x in (470,):
        O.ell(x, 206, 10, 3, C("#9A968C"))
    O.rect(330, 176, 370, 192, C("#F4F1E9"))
    O.text(350, 184, "忍野八海", C("#1B1F27"), size=10, font=FONT_GOTHIC, anchor="mm", thresh=100)
    O.rect(349, 192, 351, 206, C("#5A4232"))
    for x, y in ((160, 196), (260, 196), (380, 196), (470, 196), (600, 196), (680, 196), (800, 196)):
        ink_blot(O, r, x, y, 4, C("#141820"), C("#8ED9CB"))
    F = s["primer_plano"]
    F.rect(0, 262, 1000, 270, C("#5E8A46"))
    s.meta["mugi_x"] = 60
    s.zone("suelo", 0, 206, 1000, 230, "senderos entre estanques")
    s.zone("inicio", 20, 140, 70, 226, "inicio")
    s.zone("plataforma:puentes", 218, 200, 722, 208, "puentes de losas sobre los estanques")
    s.zone("interactivo:cartel", 330, 176, 370, 206, "cartel 忍野八海")
    s.zone("combate", 520, 100, 820, 226, "patio de la aldea")
    s.zone("enemigo", 760, 110, 820, 206, "monstruo")
    s.zone("tinta", 150, 160, 820, 200, "gotas")
    s.zone("escritura", 20, 10, 300, 60, "cielo")
    s.zone("salida", 900, 160, 950, 206, "casa de paja")
    s.meta["exit_rect"] = [906, 170, 944, 206]
    return s


def oshi_e(seed=5305):
    s = Scene(640, 270, seed)
    r = s.rng
    sky(s["cielo"], [C("#3E5A8A"), C("#7A86A8"), C("#E0B4A0"), C("#F6D6B4")], 0, 200)
    fuji_bg(s, r, cx=340, base=172, hw=220, h=140, rock=C("#5A5E86"), snowc=C("#FAEEE6"), light=1, haze_c=C("#F0D0C0"))
    village_back(s, r, 196, C("#4A4A5E"), 640)
    A = s["arquitectura_principal"]
    kayabuki(A, 10, 140, 196)
    kayabuki(A, 500, 630, 196)
    V = s["vegetacion"]
    for x in (200, 450):
        tree_sakura(V, r, x, 196, 60, ramp(C("#F0B8C4"), 4, 0.4), C("#5A4040"))
    G = s["superficie"]
    m = G.mrect(0, 196, 640, 214)
    G.grad(m, [C("#C0B0A0"), C("#A49484")], 196, 214)
    comp = s.composite()
    F = s["primer_plano"]
    clear_pond(F, r, 0, 640, 216, 270)
    # reflejo del Fuji en el estanque cristalino
    for y in range(217, 270):
        sy = 216 - (y - 216) * 1
        row = comp.a[max(0, sy)].astype(float)
        cur = F.a[y].astype(float)
        cur[:, :3] = cur[:, :3] * 0.7 + row[:, :3] * 0.3
        F.a[y, :, :3] = cur[:, :3].astype(np.uint8)
    At = s["atmosfera"]
    petals(At, r, 60, [C("#F0B8C4"), C("#F8DCE2")], (0, 40, 640, 220))
    frames = []
    for k in range(4):
        f = Layer(40, 16)
        x = 4 + k * 8
        f.ell(x, 8, 5, 2, C("#E8783A"))
        f.poly([(x - 5, 8), (x - 9, 5), (x - 9, 11)], C("#E8783A"))
        f.px(x + 3, 7, C("#1A1A1A"))
        frames.append(f)
    s.anims["koi"] = frames
    s.meta.setdefault("anim_pos", {})["koi"] = [280, 240]
    s.meta.setdefault("anim_fps", {})["koi"] = 4
    s.meta["mugi_x"] = 260
    s.meta["mugi_ground"] = 212
    fuji_zones(s, (196, 214))
    return s


LOC_OSHI = {
    "id": "location-018-oshino-hakkai", "chapter": 18, "region": "Monte Fuji y Hakone", "name": "Oshino Hakkai", "name_ja": "忍野八海", "real_place": True,
    "summary": "Ocho estanques de agua de manantial del Fuji, transparentes y turquesa, con plantas y peces visibles, casas de techo de paja, molino de agua y el Fuji al fondo.",
    "research": ["Agua de deshielo del Fuji filtrada durante décadas: estanques muy claros", "Casas tradicionales de techo de paja (kayabuki) y molino", "Vista del Fuji desde la aldea; nieve en invierno"],
    "references": [
        {"title": "Japan Travel · Oshino Hakkai", "url": "https://www.japan.travel/en/spot/1327/"},
        {"title": "Japan Guide · Oshino Hakkai", "url": "https://japan-guide.com/e/e6915.html"},
        {"title": "Gobierno de Japón · Highlighting Japan", "url": "https://gov-online.go.jp/eng/publicity/book/hlj/html/202301/202301_04_en.html"},
    ],
    "vocab": [["水", "みず", "agua"], ["泉", "いずみ", "manantial"], ["池", "いけ", "estanque"], ["魚", "さかな", "pez"]],
}
INFO_OSHI = {
    "a": {"title": "La aldea de los manantiales", "style": "autenticidad", "time": "día", "weather": "despejado",
          "description": "Estanque transparente en primer plano con plantas y koi, casas de paja, molino y el Fuji."},
    "b": {"title": "Vapor de invierno", "style": "cinematográfica", "time": "día", "weather": "nieve",
          "description": "Techos de paja nevados y vapor que sube del agua tibia bajo la nieve."},
    "c": {"title": "Kana de agua", "style": "aventura mágica", "time": "noche", "weather": "mágico",
          "description": "Fuji y casas en penumbra jade; las kana みずのいずみ flotan sobre el estanque luminoso."},
    "d": {"title": "Puentes entre estanques", "style": "exploración RPG", "time": "día", "weather": "despejado",
          "description": "Nivel ancho: estanques que hay que cruzar por puentes de losas, cartel 忍野八海 y casa de paja como salida."},
    "e": {"title": "Reflejo en el manantial", "style": "premium", "time": "atardecer", "weather": "primavera",
          "description": "Fuji rosado reflejado en el estanque cristalino, cerezos y koi animado."},
}


# ============================================================ 19 · Lago Ashi
def ashi_scene(s, r, sky_stops, fuji_kw, water_pal, refl=0.55):
    sky(s["cielo"], sky_stops, 0, 200)
    fuji_bg(s, r, **fuji_kw)
    Pl = s["paisaje"]
    ridge(Pl, r, 186, 40, 70, C("#3E5A46"), C("#5A7A5A"))  # montes de Hakone con bosque
    for x in range(0, 640, 12):
        tree_cedar(s["arquitectura_lejana"], r, x, 192, r.randint(20, 34), ramp(C("#2E4A38"), 4, 0.4), C("#3A2E24"))


def ashi_a(seed=5401):
    s = Scene(640, 270, seed)
    r = s.rng
    ashi_scene(s, r, [C("#6FA2D4"), C("#94BCE0"), C("#C4DAEA"), C("#E2ECF0")],
               dict(cx=200, base=180, hw=130, h=96, rock=C("#7A88A8"), snowc=C("#F4F6FA"), haze_c=C("#C8DAEA")), None)
    comp = s.composite()
    I = s["elementos_intermedios"]
    water(I, 192, 212, (C("#2E5A6A"), C("#4E7E8A"), C("#E8F4F4")), r, src=comp, refl_strength=0.45)
    O = s["interactivos"]
    torii(O, 470, 208, 60, 76, VERM, VERM_D, black_top=False, base_black=False)  # Heiwa no torii en el agua
    pirate_ship(O, 260, 204, 0.9)
    G = s["superficie"]
    m = G.mrect(0, 212, 640, 232)
    G.grad(m, [C("#A89C88"), C("#8E8270")], 212, 232)
    F = s["primer_plano"]
    F.rect(0, 232, 640, 270, C("#3E5A3E"))
    for x in (20, 600):
        tree_cedar(F, r, x, 270, 120, ramp(C("#2A4434"), 4, 0.4), C("#3A2E24"))
    s.meta["mugi_x"] = 120
    s.meta["mugi_ground"] = 216
    fuji_zones(s, (212, 232))
    s.zone("salida", 450, 140, 490, 210, "torii de la paz en el agua")
    s.meta["exit_rect"] = [452, 150, 488, 208]
    return s


def ashi_b(seed=5402):
    """niebla y lluvia fina: el torii emerge entre la bruma"""
    s = Scene(640, 270, seed)
    r = s.rng
    ashi_scene(s, r, [C("#7A8A94"), C("#9AA6AC"), C("#BAC2C2")], dict(cx=200, base=180, hw=130, h=96, rock=C("#9AA2AC"), snowc=C("#C8CED4")), None)
    comp = s.composite()
    I = s["elementos_intermedios"]
    water(I, 192, 212, (C("#4A5A60"), C("#6A7A7E"), C("#C8D0D0")), r, src=comp, refl_strength=0.5)
    O = s["interactivos"]
    torii(O, 360, 210, 90, 110, VERM, VERM_D, black_top=False, base_black=False)
    At = s["atmosfera"]
    haze(At, 40, 200, C("#D0D6D8"), 150)
    rain(At, r, 260, C("#E0E6E8"), 60, 5, 0)
    G = s["superficie"]
    m = G.mrect(0, 212, 640, 232)
    G.grad(m, [C("#6A6A68"), C("#56564E")], 212, 232)
    F = s["primer_plano"]
    F.rect(0, 232, 640, 270, C("#2A3430"))
    s.meta["mugi_x"] = 120
    s.meta["mugi_ground"] = 216
    fuji_zones(s, (212, 232))
    s.zone("salida", 330, 120, 390, 212, "torii")
    s.meta["exit_rect"] = [334, 120, 386, 210]
    return s


def ashi_c(seed=5403):
    s = Scene(640, 270, seed)
    r = s.rng
    ashi_scene(s, r, [C("#1A1E30"), C("#2A2E48"), C("#4A4A66")], dict(cx=200, base=180, hw=130, h=96, rock=C("#2A2E44"), snowc=C("#8A90A8")), None)
    comp = s.composite()
    I = s["elementos_intermedios"]
    water(I, 192, 232, (C("#0E1220"), C("#1A2036"), C("#8ED9CB")), r, src=comp, refl_strength=0.4)
    O = s["interactivos"]
    # el barco pirata es un barco de tinta que navega por un río de kana
    pirate_ship(O, 300, 214, 1.0, hull=C("#14181E"), sail=C("#2A3038"))
    for k in range(3):
        O.line([(300 + k * 26, 150), (310 + k * 26, 196)], C("#8ED9CB"))
    torii(O, 520, 214, 60, 76, C("#2A2E36"), C("#14181E"), black_top=False, base_black=False)
    o = O.a[..., 3] > 0
    O.fill(outline_of(o), C("#8ED9CB"))
    for i, ch in enumerate("みずうみ"):
        kana_glow(O, 120 + i * 30, 100, ch, C("#BFEFE3"), 16)
    G = s["superficie"]
    m = G.mrect(0, 232, 640, 270)
    G.fill(m, C("#14141C"))
    s.meta["mugi_x"] = 120
    s.meta["mugi_ground"] = 216
    fuji_zones(s, (212, 232))
    s.zone("suelo", 0, 212, 640, 232, "cubierta del barco / muelle flotante")
    return s


def ashi_d(seed=5404):
    """Moto-Hakone: avenida de cedros, muelle, barco y torii del santuario de Hakone"""
    s = Scene(1000, 270, seed)
    r = s.rng
    sky(s["cielo"], [C("#6FA2D4"), C("#94BCE0"), C("#C4DAEA")], 0, 200)
    fuji_bg(s, r, cx=700, base=188, hw=150, h=104, rock=C("#7A88A8"), snowc=C("#F4F6FA"), haze_c=C("#C8DAEA"))
    Pl = s["paisaje"]
    ridge(Pl, r, 192, 40, 70, C("#3E5A46"), C("#5A7A5A"))
    A = s["arquitectura_principal"]
    for x in range(0, 360, 24):  # avenida de cedros antiguos (Sugi-namiki)
        tree_cedar(A, r, x, 206, r.randint(150, 190), ramp(C("#2A4434"), 4, 0.4), C("#4A3A2E"))
    comp = s.composite()
    I = s["elementos_intermedios"]
    water(I, 192, 206, (C("#2E5A6A"), C("#4E7E8A"), C("#E8F4F4")), r, src=comp, refl_strength=0.45)
    I.a[:, :400, 3] = 0
    O = s["interactivos"]
    O.rect(420, 198, 640, 202, C("#9A7A5A"))
    for x in range(420, 640, 20):
        O.rect(x, 202, x + 2, 212, C("#6A4E3A"))
    pirate_ship(O, 660, 204, 1.0)
    torii(O, 930, 206, 60, 76, VERM, VERM_D, black_top=False, base_black=False)
    O.rect(370, 176, 410, 192, C("#F4F1E9"))
    O.text(390, 184, "芦ノ湖", C("#1B1F27"), size=11, font=FONT_GOTHIC, anchor="mm", thresh=100)
    O.rect(389, 192, 391, 206, C("#5A4232"))
    for x, y in ((100, 196), (220, 196), (460, 188), (560, 188), (700, 186), (760, 150), (860, 196)):
        ink_blot(O, r, x, y, 4, C("#141820"), C("#8ED9CB"))
    G = s["superficie"]
    m = G.mrect(0, 206, 1000, 230)
    G.grad(m, [C("#A89C88"), C("#8E8270")], 206, 230)
    F = s["primer_plano"]
    F.rect(0, 230, 1000, 270, C("#3E5A3E"))
    s.meta["mugi_x"] = 60
    s.zone("suelo", 0, 206, 1000, 230, "orilla de Moto-Hakone")
    s.zone("inicio", 20, 140, 70, 226, "avenida de cedros")
    s.zone("interactivo:cartel", 370, 176, 410, 206, "cartel 芦ノ湖")
    s.zone("plataforma:muelle", 420, 192, 640, 202, "muelle")
    s.zone("plataforma:barco", 660, 140, 750, 204, "cubierta y mástiles del barco")
    s.zone("combate", 420, 100, 660, 226, "muelle")
    s.zone("enemigo", 600, 110, 660, 200, "monstruo")
    s.zone("tinta", 90, 140, 880, 200, "gotas")
    s.zone("escritura", 400, 10, 980, 60, "cielo")
    s.zone("salida", 910, 140, 950, 206, "torii del santuario de Hakone")
    s.meta["exit_rect"] = [912, 150, 948, 206]
    return s


def ashi_e(seed=5405):
    """atardecer de otoño: Fuji sobre las montañas, torii en el agua encendido, barco que regresa"""
    s = Scene(640, 270, seed)
    r = s.rng
    ashi_scene(s, r, [C("#2E3A5E"), C("#5A5A7A"), C("#C07A6A"), C("#F2A870"), C("#FAD49A")],
               dict(cx=230, base=180, hw=140, h=104, rock=C("#5A5272"), snowc=C("#F8D8C8"), light=1, haze_c=C("#F0B890")), None)
    Pl = s["paisaje"]
    for _ in range(160):
        x = r.randrange(640)
        Pl.ell(x, r.randint(160, 186), 3, 2, r.choice([C("#C8582E"), C("#D88A3A"), C("#8A5A3A")]))
    comp = s.composite()
    I = s["elementos_intermedios"]
    water(I, 192, 212, (C("#2A2E48"), C("#5A4A60"), C("#FAD49A")), r, src=comp, refl_strength=0.65)
    O = s["interactivos"]
    torii(O, 470, 208, 60, 76, VERM, VERM_D, black_top=False, base_black=False)
    pirate_ship(O, 140, 204, 0.8, hull=C("#3A2A24"), sail=C("#F0D8B8"))
    Li = s["iluminacion"]
    glow(Li, 470, 170, 50, C("#FFC880"), 60, 5)
    G = s["superficie"]
    m = G.mrect(0, 212, 640, 232)
    G.grad(m, [C("#9A8070"), C("#7E6658")], 212, 232)
    F = s["primer_plano"]
    F.rect(0, 232, 640, 270, C("#3A2A26"))
    for x in (30, 610):
        maple(F, r, x, 270, 80, C("#B8382A"))
    frames = []
    for k in range(4):
        f = Layer(60, 10)
        for y in range(10):
            off = int(round(math.sin(y + k * 1.57) * 2))
            if y % 2 == 0:
                f.rect(10 + off, y, 50 + off, y + 1, C("#FAD49A"), 90)
        frames.append(f)
    s.anims["reflejo_torii"] = frames
    s.meta.setdefault("anim_pos", {})["reflejo_torii"] = [440, 210]
    s.meta.setdefault("anim_fps", {})["reflejo_torii"] = 5
    s.meta["mugi_x"] = 300
    s.meta["mugi_ground"] = 216
    fuji_zones(s, (212, 232))
    s.zone("salida", 450, 140, 490, 210, "torii")
    s.meta["exit_rect"] = [452, 150, 488, 208]
    return s


LOC_ASHI = {
    "id": "location-019-lago-ashi", "chapter": 19, "region": "Monte Fuji y Hakone", "name": "Lago Ashi", "name_ja": "芦ノ湖", "real_place": True,
    "summary": "Lago de cráter entre montañas boscosas de Hakone, con el torii bermellón del santuario de Hakone en el agua, barcos turísticos con forma de galeón y el Fuji al fondo en días claros.",
    "research": ["Torii de la paz del santuario de Hakone, en la orilla y el agua", "Barcos turísticos con forma de barco pirata", "Avenida de cedros antiguos en Moto-Hakone"],
    "references": [
        {"title": "Time Out · guía de Hakone", "url": "https://www.timeout.com/tokyo/travel/guide-to-hakone"},
        {"title": "Japan Travel · lago Ashi", "url": "https://jal.japantravel.com/places/kanagawa/lake-ashi/11"},
        {"title": "Lonely Planet · qué hacer en Hakone", "url": "https://www.lonelyplanet.com/articles/top-things-to-do-in-hakone"},
    ],
    "vocab": [["湖", "みずうみ", "lago"], ["神社", "じんじゃ", "santuario sintoísta"], ["船", "ふね", "barco"], ["鳥居", "とりい", "torii"]],
}
INFO_ASHI = {
    "a": {"title": "Torii de la paz", "style": "autenticidad", "time": "día", "weather": "despejado",
          "description": "Torii bermellón en el agua, barco galeón, montes boscosos y el Fuji asomando a la izquierda."},
    "b": {"title": "Torii en la niebla", "style": "cinematográfica", "time": "día", "weather": "niebla y lluvia",
          "description": "El torii grande emerge de la bruma sobre el agua gris con lluvia fina."},
    "c": {"title": "Barco de tinta", "style": "aventura mágica", "time": "noche", "weather": "mágico",
          "description": "Barco y torii de tinta con borde menta sobre un lago nocturno; みずうみ flotando."},
    "d": {"title": "Moto-Hakone", "style": "exploración RPG", "time": "día", "weather": "despejado",
          "description": "Nivel ancho: avenida de cedros, cartel 芦ノ湖, muelle, barco como plataforma y torii del santuario como salida."},
    "e": {"title": "Atardecer de otoño", "style": "premium", "time": "atardecer", "weather": "otoño",
          "description": "Fuji teñido de naranja, montes de otoño, torii iluminado con reflejo animado y barco que regresa."},
}


# ============================================================ 20 · Ōwakudani
def volcanic_slope(L, rng, base, top, x0, x1, c=C("#B8A884"), sulfur=C("#E8D86A")):
    xs = np.arange(L.w)
    t = np.clip((xs - x0) / max(1, x1 - x0), 0, 1)
    prof = base - (base - top) * (1 - t) ** 1.3
    n = vnoise1(L.w + 4, 20, rng, 3)[:L.w]
    prof = prof - n * 14
    yy = np.arange(L.h)[:, None]
    m = (yy >= prof[None, :]) & ((xs >= x0) & (xs < x1))[None, :]
    L.grad(m, [lt(c, 0.12), c, dk(c, 0.2)], top, base)
    nn = vnoise2(L.w, L.h, 3, 9, 2)
    L.fill(m & (nn > 0.84), mix(c, sulfur, 0.6))
    L.fill(m & (nn > 0.9), sulfur)
    L.fill(m & (nn < 0.25), dk(c, 0.3))
    for _ in range(int((x1 - x0) / 30)):  # surcos de erosión
        x = rng.randint(int(x0), int(x1))
        L.line([(x, prof[min(L.w - 1, x)] + 2), (x + rng.randint(-6, 6), base)], dk(c, 0.25))
    return m, prof


def kuro_tamago(L, x, y, n=5):
    for k in range(n):
        L.ell(x + k * 5, y, 2.2, 3, C("#1A1A1C"))
        L.px(x + k * 5 - 1, y - 1, C("#5A5A60"))


def owa_a(seed=5501):
    s = Scene(640, 270, seed)
    r = s.rng
    sky(s["cielo"], [C("#7AA6D0"), C("#A0C0DA"), C("#CCDAE2")], 0, 200)
    fuji_bg(s, r, cx=520, base=184, hw=160, h=104, rock=C("#7A88A8"), snowc=C("#F4F6FA"), haze_c=C("#CCDAE2"))
    Pl = s["paisaje"]
    volcanic_slope(Pl, r, 200, 80, -40, 640)
    At = s["atmosfera"]
    for x in (120, 200, 330, 420):
        steam(At, r, x, 170, 70)
    Af = s["arquitectura_lejana"]
    ropeway(Af, -10, 50, 650, 90, [0.2, 0.55, 0.85])
    O = s["interactivos"]
    O.rect(470, 176, 540, 206, C("#5A4A3E"))
    O.rect(468, 170, 542, 176, C("#C2463A"))
    O.text(505, 173, "黒たまご", C("#FFF6DC"), size=9, font=FONT_GOTHIC, anchor="mm", thresh=100)
    kuro_tamago(O, 482, 190)
    O.rect(560, 182, 600, 198, C("#F8CE3C"))
    O.text(580, 190, "立入禁止", C("#1B1F27"), size=9, font=FONT_GOTHIC, anchor="mm", thresh=100)
    O.rect(579, 198, 581, 206, C("#4A4A4A"))
    G = s["superficie"]
    m = G.mrect(0, 206, 640, 230)
    G.grad(m, [C("#8A8274"), C("#6E665A")], 206, 230)
    F = s["primer_plano"]
    F.rect(0, 230, 640, 270, C("#4A4438"))
    s.meta["mugi_x"] = 120
    fuji_zones(s)
    s.zone("interactivo:tienda", 468, 170, 542, 206, "huevos negros 黒たまご")
    s.zone("interactivo:aviso", 560, 182, 600, 206, "aviso 立入禁止 (prohibido el paso)")
    return s


def owa_b(seed=5502):
    """cabina del teleférico sobre el valle humeante: vista desde arriba en diagonal"""
    s = Scene(640, 270, seed)
    r = s.rng
    sky(s["cielo"], [C("#8AA8C4"), C("#B0C4D4"), C("#D6DEE2")], 0, 200)
    fuji_bg(s, r, cx=180, base=172, hw=170, h=110, rock=C("#7A88A8"), snowc=C("#F4F6FA"), haze_c=C("#D6DEE2"))
    Pl = s["paisaje"]
    volcanic_slope(Pl, r, 270, 110, -40, 680, c=C("#A89878"))
    Ii = s["elementos_intermedios"]
    for x in range(40, 640, 80):
        steam(Ii, r, x, 230, 120, C("#F4F4F0"), 120)
    A = s["arquitectura_principal"]
    ropeway(A, -10, 20, 650, 70, [0.4], gc=C("#E04A3A"), sag=14)
    # interior de la cabina en primer plano: marco y asiento (Mugi viaja dentro)
    F = s["primer_plano"]
    F.rect(0, 0, 640, 10, C("#2A2A30"))
    F.rect(0, 0, 12, 270, C("#2A2A30"))
    F.rect(628, 0, 640, 270, C("#2A2A30"))
    F.rect(0, 232, 640, 270, C("#3A3A44"))
    F.rect(0, 232, 640, 234, C("#5A5A66"))
    I = s["elementos_intermedios"]
    I.fill(I.mrect(12, 10, 628, 232), C("#BFD8E8"), 26)
    G = s["superficie"]
    G.rect(12, 206, 628, 232, C("#4A4A56"))
    G.rect(12, 206, 628, 208, C("#6A6A78"))
    s.meta["mugi_x"] = 200
    fuji_zones(s)
    s.zone("suelo", 12, 206, 628, 232, "piso de la cabina del teleférico")
    s.zone("salida", 560, 150, 620, 206, "puerta de la cabina")
    s.meta["exit_rect"] = [566, 150, 616, 206]
    return s


def owa_c(seed=5503):
    s = Scene(640, 270, seed)
    r = s.rng
    sky(s["cielo"], [C("#2A1E24"), C("#4A2E2E"), C("#7A4A3A")], 0, 200)
    Pl = s["paisaje"]
    volcanic_slope(Pl, r, 200, 70, -40, 640, c=C("#4A3A34"), sulfur=C("#E8B04A"))
    At = s["atmosfera"]
    # el vapor forma un dragón de tinta (original, sin rasgos de personajes existentes)
    pts = [(80 + t * 9, 120 + math.sin(t * 0.3) * 26 - t * 0.4) for t in range(56)]
    ink_stroke(At, pts, 4, 16, C("#E8E0D8"), edge_c=C("#8ED9CB"))
    for k in range(0, 56, 6):  # crestas de vapor en el lomo
        px_, py_ = pts[k]
        steam(At, r, px_, py_ - 6, 18, C("#F4EEE8"), 90)
    hx, hy = pts[-1]
    At.ell(hx + 8, hy, 13, 9, C("#E8E0D8"))
    At.poly([(hx + 14, hy - 6), (hx + 30, hy - 2), (hx + 16, hy + 4)], C("#E8E0D8"))
    At.line([(hx + 4, hy - 8), (hx - 2, hy - 20)], C("#8ED9CB"))
    At.line([(hx + 10, hy - 8), (hx + 8, hy - 21)], C("#8ED9CB"))
    At.px(hx + 12, hy - 3, C("#E8734A"))
    At.px(hx + 13, hy - 3, C("#E8734A"))
    for x in (150, 300, 450):
        steam(At, r, x, 190, 60, C("#E8E0D8"), 90)
    O = s["interactivos"]
    kana_glow(O, 320, 30, "ゆげ", C("#FFE6B0"), 16)
    kuro_tamago(O, 300, 200, 6)
    G = s["superficie"]
    m = G.mrect(0, 206, 640, 230)
    G.grad(m, [C("#4A3A34"), C("#3A2C28")], 206, 230)
    F = s["primer_plano"]
    F.rect(0, 230, 640, 270, C("#1E1614"))
    s.meta["mugi_x"] = 120
    fuji_zones(s)
    s.zone("enemigo", 420, 90, 600, 160, "dragón de vapor")
    return s


def owa_d(seed=5504):
    s = Scene(1000, 270, seed)
    r = s.rng
    sky(s["cielo"], [C("#7AA6D0"), C("#A0C0DA"), C("#CCDAE2")], 0, 200)
    fuji_bg(s, r, cx=860, base=186, hw=160, h=104, rock=C("#7A88A8"), snowc=C("#F4F6FA"), haze_c=C("#CCDAE2"))
    Pl = s["paisaje"]
    volcanic_slope(Pl, r, 206, 90, -40, 1040)
    Af = s["arquitectura_lejana"]
    ropeway(Af, -10, 40, 1010, 80, [0.15, 0.45, 0.75])
    O = s["interactivos"]
    # sendero de madera con barandillas, rocas y respiraderos de vapor (peligro)
    for x0, x1, y in ((120, 300, 190), (340, 520, 172), (560, 720, 190)):
        O.rect(x0, y, x1, y + 4, C("#8A6A4A"))
        O.rect(x0, y, x1, y + 1, C("#B08A66"))
        for x in range(x0, x1, 20):
            O.rect(x, y - 10, x + 1, y, C("#6A4E3A"))
        O.rect(x0, y - 10, x1, y - 9, C("#6A4E3A"))
    At = s["atmosfera"]
    for x in (320, 540, 760):
        steam(At, r, x, 206, 60)
        O.ell(x, 206, 8, 3, C("#E8D86A"))
    O.rect(800, 176, 870, 206, C("#5A4A3E"))
    O.rect(798, 170, 872, 176, C("#C2463A"))
    O.text(835, 173, "黒たまご", C("#FFF6DC"), size=9, font=FONT_GOTHIC, anchor="mm", thresh=100)
    kuro_tamago(O, 812, 190)
    O.rect(270, 150, 310, 166, C("#F8CE3C"))
    O.text(290, 158, "危険", C("#1B1F27"), size=10, font=FONT_GOTHIC, anchor="mm", thresh=100)
    for x, y in ((150, 180), (250, 180), (380, 162), (480, 162), (600, 180), (700, 180), (900, 196)):
        ink_blot(O, r, x, y, 4, C("#141820"), C("#8ED9CB"))
    G = s["superficie"]
    m = G.mrect(0, 206, 1000, 230)
    G.grad(m, [C("#8A8274"), C("#6E665A")], 206, 230)
    F = s["primer_plano"]
    F.rect(0, 230, 1000, 270, C("#4A4438"))
    s.meta["mugi_x"] = 60
    s.zone("suelo", 0, 206, 1000, 230, "sendero volcánico")
    s.zone("inicio", 20, 140, 70, 226, "estación del teleférico")
    s.zone("plataforma:pasarelas", 120, 168, 720, 194, "pasarelas de madera")
    s.zone("interactivo:aviso", 270, 150, 310, 166, "aviso 危険 (peligro)")
    s.zone("interactivo:vapor", 300, 140, 780, 210, "respiraderos de vapor: dañan si se tocan")
    s.zone("combate", 560, 100, 800, 226, "llano")
    s.zone("enemigo", 740, 110, 800, 206, "monstruo")
    s.zone("tinta", 140, 150, 920, 200, "gotas")
    s.zone("escritura", 120, 4, 700, 36, "cielo bajo el cable")
    s.zone("salida", 950, 160, 990, 206, "estación siguiente")
    s.meta["exit_rect"] = [952, 166, 988, 206]
    return s


def owa_e(seed=5505):
    s = Scene(640, 270, seed)
    r = s.rng
    sky(s["cielo"], [C("#3A4A70"), C("#7A7090"), C("#D89478"), C("#F6C890")], 0, 200)
    fuji_bg(s, r, cx=470, base=200, hw=210, h=136, rock=C("#5A5878"), snowc=C("#F8DCCC"), light=1, haze_c=C("#F0C0A0"))
    Pl = s["paisaje"]
    volcanic_slope(Pl, r, 206, 90, -40, 600, c=C("#A08870"), sulfur=C("#E8C86A"))
    Af = s["arquitectura_lejana"]
    ropeway(Af, -10, 30, 650, 70, [0.3, 0.7], gc=C("#E04A3A"))
    At = s["atmosfera"]
    for x in (80, 180, 300, 400):
        steam(At, r, x, 190, 80, C("#FFE8D8"), 110)
    Li = s["iluminacion"]
    Li.fill(Li.mrect(0, 0, 640, 230), C("#FFB070"), 20)
    G = s["superficie"]
    m = G.mrect(0, 206, 640, 230)
    G.grad(m, [C("#8A7468"), C("#6E5A50")], 206, 230)
    F = s["primer_plano"]
    F.rect(0, 230, 640, 270, C("#3A2E28"))
    frames = []
    for k in range(6):
        f = Layer(40, 60)
        steam(f, random.Random(1), 14, 58 - k * 2, 50, C("#FFE8D8"), 110)
        frames.append(f)
    s.anims["vapor"] = frames
    s.meta.setdefault("anim_pos", {})["vapor"] = [160, 140]
    s.meta.setdefault("anim_fps", {})["vapor"] = 6
    gfr = []
    for k in range(8):
        f = Layer(30, 20)
        f.rect(14, 0, 15, 5, C("#2A2A30"))
        m = f.mrect(9, 5, 20, 14)
        shade_form(f, m, C("#E04A3A"), light=(-1, -1), hi=0.25, lo=0.25)
        f.rect(10, 7, 19, 10, C("#BFD8E8"))
        gfr.append(f)
    s.anims["gondola"] = gfr
    s.meta.setdefault("anim_fps", {})["gondola"] = 2
    s.meta["mugi_x"] = 120
    fuji_zones(s)
    return s


LOC_OWA = {
    "id": "location-020-owakudani", "chapter": 20, "region": "Monte Fuji y Hakone", "name": "Ōwakudani", "name_ja": "大涌谷", "real_place": True,
    "summary": "Valle volcánico de Hakone con laderas amarillas de azufre, columnas de vapor, el teleférico que lo cruza y los huevos negros cocidos en las aguas termales.",
    "research": ["Respiraderos de vapor y azufre en un cráter activo", "Teleférico de Hakone cruzando el valle", "Kuro-tamago: huevos que se vuelven negros al cocerse en las aguas"],
    "references": [
        {"title": "MLIT · sendero de Ōwakudani", "url": "https://www.mlit.go.jp/tagengo-db/en/R2-00690.html"},
        {"title": "Lonely Planet · atracciones de Hakone", "url": "https://www.lonelyplanet.com/japan/west-of-tokyo/hakone/attractions"},
        {"title": "Time Out · guía de Hakone", "url": "https://www.timeout.com/tokyo/travel/guide-to-hakone"},
    ],
    "vocab": [["湯気", "ゆげ", "vapor"], ["卵", "たまご", "huevo"], ["黒い", "くろい", "negro"], ["危険", "きけん", "peligro"]],
}
INFO_OWA = {
    "a": {"title": "Valle humeante", "style": "autenticidad", "time": "día", "weather": "despejado",
          "description": "Laderas de azufre con vapor, teleférico, puesto de 黒たまご, aviso 立入禁止 y el Fuji a lo lejos."},
    "b": {"title": "Dentro del teleférico", "style": "cinematográfica", "time": "día", "weather": "vapor",
          "description": "Mugi viaja dentro de la cabina: el valle humeante y el Fuji vistos por la ventana."},
    "c": {"title": "Dragón de vapor", "style": "aventura mágica", "time": "atardecer", "weather": "mágico",
          "description": "El vapor se enrosca como un dragón de tinta original sobre las rocas oscuras; ゆげ en el cielo."},
    "d": {"title": "Sendero volcánico", "style": "exploración RPG", "time": "día", "weather": "despejado",
          "description": "Nivel ancho: pasarelas de madera, respiraderos de vapor como peligro, aviso 危険, puesto de huevos y estación."},
    "e": {"title": "Ocaso volcánico", "style": "premium", "time": "atardecer", "weather": "despejado",
          "description": "Fuji anaranjado, vapor cálido animado y góndolas del teleférico como recurso animado."},
}

LOCS = [(LOC_KAWA, {"a": kawa_a, "b": kawa_b, "c": kawa_c, "d": kawa_d, "e": kawa_e}, INFO_KAWA),
        (LOC_CHU, {"a": chu_a, "b": chu_b, "c": chu_c, "d": chu_d, "e": chu_e}, INFO_CHU),
        (LOC_OSHI, {"a": oshi_a, "b": oshi_b, "c": oshi_c, "d": oshi_d, "e": oshi_e}, INFO_OSHI),
        (LOC_ASHI, {"a": ashi_a, "b": ashi_b, "c": ashi_c, "d": ashi_d, "e": ashi_e}, INFO_ASHI),
        (LOC_OWA, {"a": owa_a, "b": owa_b, "c": owa_c, "d": owa_d, "e": owa_e}, INFO_OWA)]
