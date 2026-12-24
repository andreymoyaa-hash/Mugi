"""Localización 001 · Estación Asagao (andén elevado y zona de torniquetes, Tokio).
Estación ficticia del demo, construida con elementos reales de estaciones de JR East / Tokyo Metro:
marquesina de acero, puertas de andén de media altura, línea táctil amarilla, cartel de estación
(駅名標), torniquetes automáticos con lector IC y señal amarilla de salida (出口)."""
import sys, math, random
sys.path.insert(0, "/home/user/ad/tools")
from pxl import *
from elem import *

GY = GROUND_Y


# ------------------------------------------------------------ piezas
def city(L, rng, base, cols, win_lit, win_dark, hmin=30, hmax=110, wmin=18, wmax=44, p_lit=0.35, x0=-10, x1=None,
         tanks=True, red_lights=True):
    x1 = L.w + 10 if x1 is None else x1
    x = x0
    while x < x1:
        w = rng.randint(wmin, wmax)
        h = rng.randint(hmin, hmax)
        c = rng.choice(cols)
        m = L.mrect(x, base - h, x + w, base)
        L.fill(m, c)
        L.fill(edge(m, -1, 0), lt(c, 0.1))
        window_grid(L, x + 3, base - h + 4, x + w - 3, base - 2, 2, 2, 2, win_lit, win_dark, rng, p_lit)
        if tanks and rng.random() < 0.35:
            L.rect(x + 4, base - h - 5, x + 10, base - h, dk(c, 0.15))
        if red_lights and h > hmax * 0.7 and rng.random() < 0.6:
            L.px(x + w // 2, base - h - 1, (230, 60, 50))
        x += w + rng.randint(-4, 3)


def canopy(L, x0, x1, top, depth, steel, roofc, light_c, lamps=True, lamp_step=48):
    """marquesina: borde inferior de la cubierta + vigas + luminarias"""
    L.rect(x0, top, x1, top + depth, roofc)
    L.rect(x0, top + depth - 2, x1, top + depth, dk(roofc, 0.3))
    L.rect(x0, top + depth, x1, top + depth + 3, steel)
    L.rect(x0, top + depth + 3, x1, top + depth + 4, dk(steel, 0.35))
    for x in range(int(x0) + 10, int(x1), 16):
        L.rect(x, top + 2, x + 1, top + depth - 2, dk(roofc, 0.15))
    if lamps:
        for x in range(int(x0) + 20, int(x1), lamp_step):
            L.rect(x, top + depth + 4, x + 14, top + depth + 6, (210, 214, 220))
            L.rect(x + 1, top + depth + 6, x + 13, top + depth + 7, light_c)


def column(L, x, top, bottom, steel, w=5, light=-1):
    m = L.mrect(x - w // 2, top, x - w // 2 + w, bottom)
    shade_form(L, m, steel, light=(light, 0), hi=0.22, lo=0.3)
    # ménsula
    L.poly([(x - w // 2, top + 10), (x - w // 2 - 10, top), (x - w // 2, top)], dk(steel, 0.1))
    L.poly([(x + w - w // 2, top + 10), (x + w - w // 2 + 10, top), (x + w - w // 2, top)], dk(steel, 0.1))
    L.rect(x - w // 2 - 1, bottom - 3, x - w // 2 + w + 1, bottom, dk(steel, 0.3))


def train(L, x0, x1, bottom, body, stripe, stripe2, win, rng, doors_open=None, lit=False, h=92):
    top = bottom - h
    m = L.mrect(x0, top + 4, x1, bottom)
    m |= L.mrect(x0 + 2, top + 2, x1 - 2, top + 4)
    shade_form(L, m, body, light=(0, -1), hi=0.12, lo=0.25)
    # paneles corrugados del inox
    for y in range(top + 66, bottom - 6, 3):
        L.rect(x0 + 1, y, x1 - 1, y + 1, dk(body, 0.08))
    # techo y equipo
    L.rect(x0 + 2, top, x1 - 2, top + 2, dk(body, 0.2))
    L.rect((x0 + x1) // 2 - 18, top - 6, (x0 + x1) // 2 + 18, top, dk(body, 0.15))
    L.rect((x0 + x1) // 2 - 16, top - 6, (x0 + x1) // 2 + 16, top - 5, lt(body, 0.2))
    # franjas
    L.rect(x0, top + 14, x1, top + 18, stripe)
    L.rect(x0, top + 58, x1, top + 63, stripe)
    L.rect(x0, top + 63, x1, top + 64, stripe2)
    # puertas y ventanas
    span = x1 - x0
    ndoor = max(1, span // 70)
    pitch = span / ndoor
    winc = lt(win, 0.35) if lit else win
    for i in range(ndoor):
        dx = x0 + pitch * (i + 0.5)
        dm = L.mrect(dx - 12, top + 20, dx + 12, bottom - 2)
        L.fill(dm, dk(body, 0.06))
        L.rect(dx, top + 20, dx + 1, bottom - 2, dk(body, 0.35))
        for s in (-1, 1):
            L.rect(dx + s * 6 - 3, top + 25, dx + s * 6 + 4, top + 50, winc)
            L.rect(dx + s * 6 - 3, top + 25, dx + s * 6 + 4, top + 27, dk(winc, 0.3))
        if doors_open is not None and i == doors_open:
            L.rect(dx - 10, top + 20, dx + 11, bottom - 2, (40, 44, 52) if not lit else (250, 238, 200))
        # ventanas entre puertas
        if i < ndoor:
            wx0 = dx + 18
            wx1 = min(x1 - 6, dx + pitch - 18)
            if wx1 - wx0 > 10:
                L.rect(wx0, top + 22, wx1, top + 52, winc)
                L.rect(wx0, top + 22, wx1, top + 25, dk(winc, 0.35))
                L.rect(wx0 + (wx1 - wx0) // 2, top + 22, wx0 + (wx1 - wx0) // 2 + 1, top + 52, dk(body, 0.2))
                if lit:
                    for k in range(int(wx0) + 3, int(wx1) - 3, 9):
                        L.rect(k, top + 40, k + 4, top + 52, dk(winc, 0.45))  # siluetas de asientos
    return m


def screen_doors(L, x0, x1, top, bottom, frame, panel, glass, step=40):
    """puertas de andén de media altura (ホームドア)"""
    x = x0
    i = 0
    while x < x1:
        w = step
        if i % 2 == 0:
            m = L.mrect(x, top, x + w - 2, bottom)
            L.fill(m, panel)
            L.rect(x, top, x + w - 2, top + 3, lt(panel, 0.25))
            L.rect(x + 3, top + 6, x + w - 5, bottom - 8, glass, 150)
            L.rect(x + w - 6, top + 6, x + w - 3, top + 9, (240, 200, 70))
            L.rect(x, bottom - 2, x + w - 2, bottom, dk(panel, 0.35))
        else:
            # hueco de puerta con barra superior
            L.rect(x, top + 2, x + w, top + 4, frame)
        x += w
        i += 1


def floor(L, rng, y0, y1, c, tactile, edge_c, joints=True):
    m = L.mrect(0, y0, L.w, y1)
    L.grad(m, [lt(c, 0.06), c, dk(c, 0.12)], y0, y1)
    if joints:
        for y in range(y0 + 4, y1 - 4, 6):
            L.rect(0, y, L.w, y + 1, dk(c, 0.08))
        for x in range(0, L.w, 22):
            L.rect(x, y0, x + 1, y1 - 6, dk(c, 0.06))
    # línea táctil amarilla (bloques de puntos)
    ty = y1 - 6
    L.rect(0, ty, L.w, ty + 4, tactile)
    for x in range(1, L.w, 3):
        L.px(x, ty + 1, lt(tactile, 0.35))
        L.px(x + 1, ty + 3, dk(tactile, 0.2))
    L.rect(0, y1 - 2, L.w, y1, edge_c)


def platform_face(L, y0, y1, c):
    m = L.mrect(0, y0, L.w, y1)
    L.grad(m, [c, dk(c, 0.35)], y0, y1)
    for x in range(0, L.w, 32):
        L.rect(x, y0, x + 1, y1, dk(c, 0.25))
    L.rect(0, y0, L.w, y0 + 1, lt(c, 0.2))


def tracks(L, y0, y1, ballast, tie, rail):
    m = L.mrect(0, y0, L.w, y1)
    L.fill(m, ballast)
    n = vnoise2(L.w, L.h, 1.0, 9, 1)
    L.fill(m & (n > 0.68), lt(ballast, 0.18))
    L.fill(m & (n < 0.28), dk(ballast, 0.25))
    for x in range(0, L.w, 9):
        L.rect(x, y0 + 6, x + 6, y0 + 10, tie)
        L.rect(x, y0 + 6, x + 6, y0 + 7, lt(tie, 0.15))
    for ry in (y0 + 5, y0 + 13):
        L.rect(0, ry, L.w, ry + 2, rail)
        L.rect(0, ry, L.w, ry + 1, lt(rail, 0.45))


def station_sign(L, cx, top, white, line_c, dark, lit=False, kana="あさがお", kanji="朝顔", romaji="Asagao", code="JA"):
    """駅名標: hiragana grande, kanji y rōmaji, banda de color de línea con flechas"""
    w, h = max(78, 16 * len(kana) + 14), 34
    x0 = cx - w // 2
    L.rect(x0 - 1, top - 1, x0 + w + 1, top + h + 1, dark)
    L.rect(x0, top, x0 + w, top + h, white)
    L.text(cx, top + 9, kana, dark, size=16, anchor="mm")
    L.text(cx - 14, top + 20, kanji, dark, size=12, font=FONT_GOTHIC, anchor="mm", thresh=105)
    L.text(cx + 16, top + 20, romaji, dark, size=10, font=FONT_GOTHIC, anchor="mm", thresh=105)
    L.rect(x0, top + h - 8, x0 + w, top + h - 1, line_c)
    for s in (-1, 1):
        ax = cx + s * (w // 2 - 8)
        L.poly([(ax, top + h - 7), (ax + s * 4, top + h - 4.5), (ax, top + h - 2)], white)
    L.rect(cx - 6, top + h - 7, cx + 6, top + h - 2, white)
    L.text(cx, top + h - 5, code, line_c, size=8, font=FONT_GOTHIC, anchor="mm", thresh=100)
    L.rect(x0 + 8, top - 8, x0 + 9, top, dark)
    L.rect(x0 + w - 9, top - 8, x0 + w - 8, top, dark)
    if lit:
        glow(L, cx, top + h // 2, 50, (255, 250, 230), 50, 3, ry=26)


def exit_sign(L, x, y, yellow=(248, 206, 60), dark=(28, 28, 30), w=44):
    L.rect(x, y, x + w, y + 14, dark)
    L.rect(x + 1, y + 1, x + w - 1, y + 13, yellow)
    L.text(x + 14, y + 7, "出口", dark, size=12, font=FONT_GOTHIC, anchor="mm", thresh=100)
    L.text(x + 33, y + 7, "Exit", dark, size=9, font=FONT_GOTHIC, anchor="mm", thresh=100)
    L.rect(x + w // 2, y - 6, x + w // 2 + 1, y, dark)


def ticket_gate(L, x, gy, body, top_c, reader, flap, light=-1, h=26, w=34):
    """torniquete automático (自動改札機): gabinete con lector IC azul y aletas"""
    m = L.mrect(x, gy - h, x + w, gy)
    shade_form(L, m, body, light=(light, -1), hi=0.18, lo=0.28)
    L.rect(x, gy - h, x + w, gy - h + 4, top_c)
    L.rect(x + w - 12, gy - h - 1, x + w - 3, gy - h + 3, reader)
    L.px(x + w - 8, gy - h, lt(reader, 0.6))
    L.rect(x + 3, gy - h + 7, x + 12, gy - h + 12, (40, 52, 70))  # pantalla
    L.rect(x + 4, gy - h + 8, x + 11, gy - h + 9, (120, 200, 255))
    L.rect(x + w, gy - h + 10, x + w + 6, gy - h + 16, flap)  # aleta
    L.rect(x + 2, gy - 3, x + w - 2, gy, dk(body, 0.4))


def morning_glory(L, rng, x, gy, top, vine, leaf, flower, center, n_flowers=6, sway=1.0):
    """asagao: enredadera que sube con hojas acorazonadas y flores en trompeta"""
    pts = []
    y = gy
    while y > top:
        pts.append((x + math.sin(y * 0.25) * 2 * sway, y))
        y -= 1
    L.line(pts, vine, 1)
    for i in range(0, len(pts), 7):
        px_, py = pts[i]
        s = -1 if (i // 7) % 2 else 1
        L.poly([(px_, py), (px_ + s * 5, py - 3), (px_ + s * 6, py + 1), (px_ + s * 3, py + 3)], leaf)
        L.px(px_ + s * 4, py - 1, lt(leaf, 0.3))
    for k in range(n_flowers):
        px_, py = pts[rng.randrange(len(pts) // 4, len(pts))]
        s = rng.choice((-1, 1))
        fx, fy = px_ + s * 4, py
        L.ell(fx, fy, 3, 3, flower)
        L.fill(L.mell(fx - 1, fy - 1, 1.6, 1.6), lt(flower, 0.35))
        L.px(fx, fy, center)



def low_town(L, rng, base, roof_cols, wall_cols, win_c, x0=0, x1=None):
    """casas bajas con techos de teja y muros claros: el barrio bajo las vías"""
    x1 = L.w if x1 is None else x1
    x = x0 - 8
    while x < x1:
        w = rng.randint(22, 40)
        h = rng.randint(10, 18)
        wc = rng.choice(wall_cols)
        L.rect(x, base - h, x + w, base, wc)
        L.rect(x + 3, base - h + 4, x + 8, base - h + 8, win_c if rng.random() < 0.6 else dk(wc, 0.3))
        if w > 30:
            L.rect(x + w - 10, base - h + 4, x + w - 5, base - h + 8, win_c if rng.random() < 0.5 else dk(wc, 0.3))
        rc = rng.choice(roof_cols)
        roof(L, x - 3, x + w + 3, base - h, rng.randint(6, 9), ramp(rc, 4, 0.4), up=1, ridge_w=0.3, thick=1, ridge_cap=False)
        x += w + rng.randint(1, 6)


def back_wall(L, y0, y1, c, post_c):
    """muro trasero del andén con barandilla"""
    L.rect(0, y0, L.w, y1, c)
    L.rect(0, y0, L.w, y0 + 1, lt(c, 0.2))
    for x in range(0, L.w, 24):
        L.rect(x, y0 - 8, x + 1, y0, post_c)
    L.rect(0, y0 - 8, L.w, y0 - 7, post_c)
    L.rect(0, y0 - 4, L.w, y0 - 3, dk(post_c, 0.1))

# ------------------------------------------------------------ paletas
DUSK = dict(sky=[C("#2B3A55"), C("#4A5470"), C("#8A6A78"), C("#D98B6A"), C("#F2B27A")],
            city=[C("#2C3447"), C("#323B50"), C("#283042")], win=C("#F2C46D"), wind=C("#3A4359"),
            steel=C("#5C6B80"), roof=C("#3B4558"), floor=C("#8C8F94"), tactile=C("#E8C34A"),
            face=C("#6B6E75"), ballast=C("#4E4A47"), tie=C("#5E5248"), rail=C("#8E949C"),
            body=C("#C8CED6"), stripe=C("#4FB59A"), stripe2=C("#A897D4"), glass=C("#5C7088"),
            white=C("#F4F1E9"), ink=C("#1B1F27"))


def zones_station(s, x_gate, wide=False):
    s.zone("suelo", 0, 206, s.w, 229, "superficie transitable del andén")
    s.zone("inicio", 40, 150, 90, 222, "Mugi baja del tren")
    s.zone("combate", int(s.w * 0.38), 120, int(s.w * 0.72), 224, "espacio libre de columnas para combatir")
    s.zone("enemigo", int(s.w * 0.6), 130, int(s.w * 0.72), 210, "aparición de Borrón")
    s.zone("tinta", int(s.w * 0.45), 196, int(s.w * 0.6), 214, "gotas de tinta al vencer")
    s.zone("escritura", int(s.w * 0.30), 30, int(s.w * 0.62), 120, "zona despejada para el lienzo de hiragana")
    s.zone("salida", x_gate, 160, x_gate + 40, 222, "hueco del torniquete / puerta que emerge")


# ============================================================ A · autenticidad
def proposal_a(seed=101):
    s = Scene(640, 270, seed)
    r = s.rng
    P = DUSK
    sky(s["cielo"], [C("#3B4A66"), C("#5D6A85"), C("#A9897F"), C("#E3A57A"), C("#F4C58E")], 0, 200)
    cloud_band(s["cielo"], r, 70, 12, (C("#8F7480"), C("#C08C7C"), C("#F0C09A")), 7)
    city(s["paisaje"], r, 176, [C("#4A5168"), C("#525A71")], C("#E9C27E"), C("#5A6178"), 20, 60, p_lit=0.2)
    haze(s["paisaje"], 100, 176, C("#C79A86"), 150)
    city(s["arquitectura_lejana"], r, 178, P["city"], P["win"], P["wind"], 30, 95, p_lit=0.3)
    low_town(s["arquitectura_lejana"], r, 196, [C("#4A4E5E"), C("#5A4A4A"), C("#3E4A5A")], [C("#B8A89A"), C("#A49C98"), C("#C4B4A0")], C("#F2C46D"))
    pole_and_wires(s["arquitectura_lejana"], [30, 200, 370, 540], 120, 196, C("#2B3140"), C("#222833"), 5)
    back_wall(s["arquitectura_lejana"], 196, 206, C("#7A7C84"), C("#5A6070"))
    A = s["arquitectura_principal"]
    canopy(A, 0, 640, 0, 22, P["steel"], P["roof"], (255, 246, 214))
    train(A, -30, 300, 206, P["body"], P["stripe"], P["stripe2"], P["glass"], r, doors_open=2)
    for x in (120, 330, 540):
        column(A, x, 26, 206, P["steel"], 5)
    station_sign(A, 430, 70, P["white"], C("#3E9E74"), P["ink"])
    I = s["elementos_intermedios"]
    screen_doors(I, 300, 520, 168, 206, P["steel"], C("#B9BEC6"), C("#6F86A0"))
    # banco y máquina expendedora
    I.rect(360, 194, 404, 197, C("#9A6B48"))
    I.rect(362, 197, 364, 206, C("#4A4E58"))
    I.rect(400, 197, 402, 206, C("#4A4E58"))
    vending(I, 410, 206, C("#D7DCE2"))
    # concourse / torniquetes a la derecha
    I.rect(540, 120, 640, 206, C("#6F7686"))
    I.rect(540, 120, 640, 124, C("#8A92A2"))
    exit_sign(I, 572, 134)
    ticket_gate(I, 556, 206, C("#C9CDD4"), C("#E6E8EC"), C("#3C7FD1"), C("#F2A65A"))
    ticket_gate(I, 600, 206, C("#C9CDD4"), C("#E6E8EC"), C("#3C7FD1"), C("#F2A65A"))
    G = s["superficie"]
    floor(G, r, 206, 229, P["floor"], P["tactile"], C("#E9E6DE"))
    platform_face(G, 229, 246, P["face"])
    tracks(s["primer_plano"], 246, 270, P["ballast"], P["tie"], P["rail"])
    # iluminación: luz de atardecer cálida desde la derecha y bajo la marquesina
    Li = s["iluminacion"]
    Li.grad(Li.mrect(0, 26, 640, 206), [C("#F2B27A"), C("#F2B27A")], 0, 1)
    Li.a[..., 3] = 0
    for x in range(20, 640, 48):
        glow(Li, x + 7, 34, 18, (255, 240, 200), 70, 3, ry=10)
    Li.fill(Li.mrect(0, 206, 640, 229), (255, 196, 140), 34)
    s.meta["mugi_x"] = 150
    zones_station(s, 576)
    s.meta["exit_rect"] = [578, 170, 600, 206]
    return s


# ============================================================ B · cinematográfica (noche y lluvia)
def proposal_b(seed=202):
    s = Scene(640, 270, seed)
    r = s.rng
    sky(s["cielo"], [C("#0D1320"), C("#141C2C"), C("#1C2638"), C("#27324A")], 0, 190)
    city(s["paisaje"], r, 180, [C("#1A2232"), C("#1E2738")], C("#C6A266"), C("#232C3D"), 30, 120, p_lit=0.18)
    P = s["arquitectura_lejana"]
    city(P, r, 182, [C("#1C2434"), C("#202A3B")], C("#E9B565"), C("#2A3446"), 40, 100, p_lit=0.28)
    # carteles luminosos lejanos (sin texto)
    for x, c in ((60, C("#E86A5A")), (250, C("#5FC9B7")), (470, C("#E8B04A"))):
        P.rect(x, 110, x + 8, 150, dk(c, 0.2))
        P.rect(x + 1, 111, x + 7, 149, c)
        glow(P, x + 4, 130, 16, c, 70, 3, ry=26)
    A = s["arquitectura_principal"]
    canopy(A, 0, 640, 0, 22, C("#3A4658"), C("#202836"), (255, 236, 190), lamp_step=64)
    train(A, 180, 640, 206, C("#8C96A4"), C("#3E9E86"), C("#8C7EB8"), C("#2A3242"), r, lit=True, doors_open=3)
    for x in (90, 300, 510):
        column(A, x, 26, 206, C("#465468"), 5, light=1)
    station_sign(A, 196, 64, C("#E8E6E0"), C("#3E9E74"), C("#1A1E26"), lit=True)
    I = s["elementos_intermedios"]
    vending(I, 40, 206, C("#C2C8D0"), lit=(250, 246, 220))
    screen_doors(I, 220, 640, 168, 206, C("#3E4A5A"), C("#B9BEC6"), C("#4C5E74"))
    G = s["superficie"]
    floor(G, r, 206, 229, C("#4E535C"), C("#C9A63E"), C("#BDBAB2"))
    # suelo mojado: reflejos verticales de luces
    comp = s.composite()
    water_like = G.mrect(0, 207, 640, 225)
    for y in range(207, 225):
        sy = 206 - (y - 206) * 2
        row = comp.a[max(0, sy)].astype(float)
        a = 0.35 * (1 - (y - 207) / 18)
        cur = G.a[y].astype(float)
        bright = (row[:, :3].sum(1) > 420)[:, None]
        cur[:, :3] = np.where(bright, cur[:, :3] * (1 - a) + row[:, :3] * a, cur[:, :3])
        G.a[y, :, :3] = cur[:, :3].astype(np.uint8)
    platform_face(G, 229, 246, C("#3C4049"))
    tracks(s["primer_plano"], 246, 270, C("#2A2A2E"), C("#3A332E"), C("#6E7580"))
    # haz del faro del tren que llega, abajo a la derecha
    F = s["primer_plano"]
    At = s["atmosfera"]
    rain(At, r, 520, C("#9FB3C8"), 90, 7, 1)
    At.poly([(640, 236), (420, 250), (420, 262), (640, 270)], C("#FFF2C8"), 40)
    Li = s["iluminacion"]
    for x in range(20, 640, 64):
        glow(Li, x + 7, 32, 24, (255, 226, 170), 80, 4, ry=14)
        Li.poly([(x, 30), (x + 14, 30), (x + 34, 206), (x - 20, 206)], (255, 232, 180), 16)
    glow(Li, 49, 186, 30, (250, 246, 220), 70, 4)
    Li.fill(Li.mrect(0, 0, 640, 270), (10, 16, 40), 40)
    s.meta["mugi_x"] = 120
    zones_station(s, 600)
    s.zone("salida", 586, 160, 632, 222, "fin del andén: escaleras al torniquete fuera de cuadro")
    s.meta["exit_rect"] = [590, 168, 630, 206]
    return s


# ============================================================ C · aventura mágica
def proposal_c(seed=303):
    s = Scene(640, 270, seed)
    r = s.rng
    sky(s["cielo"], [C("#1E2A3E"), C("#2C3D55"), C("#4C6478"), C("#86A3A2"), C("#D9CBA4")], 0, 205)
    # nubes como pinceladas de tinta
    S = s["cielo"]
    for i in range(6):
        y = r.randint(30, 110)
        x = r.randint(-50, 600)
        pts = [(x + k * 6, y + math.sin(k * 0.6 + i) * 3) for k in range(r.randint(14, 26))]
        ink_stroke(S, pts, 7, 1, C("#33465C"), edge_c=C("#56708A"))
    kana_glow(S, 520, 46, "あ", C("#BFEFE3"), 16)
    stars(S, r, 60, 110, [C("#E9F1EC"), C("#BFD9D2")])
    city(s["paisaje"], r, 178, [C("#2B3A4E"), C("#30405A")], C("#9FE3D3"), C("#3A4B62"), 20, 70, p_lit=0.25)
    haze(s["paisaje"], 90, 178, C("#7FA3A3"), 140)
    A = s["arquitectura_principal"]
    canopy(A, 0, 640, 0, 22, C("#4E6074"), C("#2E3A4C"), (200, 245, 232))
    train(A, -40, 260, 206, C("#C7CFD6"), C("#4FB59A"), C("#A897D4"), C("#4A6278"), r, doors_open=1)
    for x in (100, 300, 500):
        column(A, x, 26, 206, C("#5A6E84"), 5)
    V = s["vegetacion"]
    # enredaderas de asagao de tinta que trepan las columnas
    for x in (100, 300, 500):
        morning_glory(V, r, x + 3, 206, 40, C("#2E5A4E"), C("#3F8A6C"), C("#5D8EE0"), C("#F4F1E9"), 9)
        morning_glory(V, r, x - 3, 206, 70, C("#2E5A4E"), C("#3F8A6C"), C("#8FB4F2"), C("#F4F1E9"), 6, sway=-1)
    station_sign(A, 400, 64, C("#F4F1E9"), C("#3E9E74"), C("#1B1F27"))
    I = s["elementos_intermedios"]
    screen_doors(I, 260, 470, 168, 206, C("#4E6074"), C("#D5DADF"), C("#7F96AE"))
    # torniquete y hueco de tinta goteante
    ticket_gate(I, 560, 206, C("#C9CDD4"), C("#E6E8EC"), C("#3C7FD1"), C("#F2A65A"))
    O = s["interactivos"]
    # marco punteado del hueco
    for y in range(168, 206, 3):
        O.px(520, y, C("#8ED9CB"))
        O.px(552, y, C("#8ED9CB"))
    for x in range(520, 553, 3):
        O.px(x, 168, C("#8ED9CB"))
    for k in range(7):
        x = 522 + k * 4
        ink_stroke(O, [(x, 168), (x + 0.5, 176 + r.randint(0, 12))], 2, 1, C("#141820"))
    ink_blot(O, r, 536, 205, 9, C("#141820"), C("#3A4A5E"))
    # foto del álbum flotando (marco del álbum)
    O.rect(456, 92, 496, 122, C("#F4F1E9"))
    O.rect(459, 95, 493, 116, C("#9E9A8E"))
    O.rect(470, 101, 482, 116, C("#C8C4B8"))
    O.rect(459, 95, 493, 97, C("#B7B2A4"))
    glow(O, 476, 107, 30, C("#8ED9CB"), 70, 4)
    G = s["superficie"]
    floor(G, r, 206, 229, C("#8C9298"), C("#E8C34A"), C("#E9E6DE"))
    platform_face(G, 229, 246, C("#5E6670"))
    # agua de tinta en la vía, reflejando
    comp = s.composite()
    water(s["primer_plano"], 246, 270, (C("#121A26"), C("#22324A"), C("#8ED9CB")), r, src=None)
    At = s["atmosfera"]
    ink_motes(At, r, 90, [C("#8ED9CB"), C("#F2C46D"), C("#BFEFE3")], (0, 30, 640, 240))
    Li = s["iluminacion"]
    glow(Li, 476, 107, 60, C("#8ED9CB"), 50, 5)
    glow(Li, 536, 190, 40, C("#5FC9B7"), 40, 4)
    s.meta["mugi_x"] = 140
    zones_station(s, 520)
    s.zone("foto", 456, 92, 496, 122, "fotografía descolorida del torniquete")
    s.meta["exit_rect"] = [520, 168, 552, 206]
    return s


# ============================================================ D · exploración RPG (nivel ancho)
def proposal_d(seed=404):
    s = Scene(1000, 270, seed)
    r = s.rng
    sky(s["cielo"], [C("#4A5A78"), C("#6F7C98"), C("#B49A92"), C("#E8B48A")], 0, 190)
    cloud_band(s["cielo"], r, 60, 12, (C("#8F7E8C"), C("#BE9A90"), C("#EDC4A4")), 10)
    city(s["paisaje"], r, 176, [C("#56607A"), C("#5C6680")], C("#EACB8C"), C("#646E86"), 20, 60, p_lit=0.2)
    haze(s["paisaje"], 100, 176, C("#C9A495"), 150)
    city(s["arquitectura_lejana"], r, 178, [C("#3A445A"), C("#404A60")], C("#F2C46D"), C("#4A546A"), 30, 90, p_lit=0.3)
    low_town(s["arquitectura_lejana"], r, 196, [C("#4A4E5E"), C("#5A4A4A"), C("#3E4A5A")], [C("#B8A89A"), C("#A49C98"), C("#C4B4A0")], C("#F2C46D"))
    back_wall(s["arquitectura_lejana"], 196, 206, C("#7A7C84"), C("#5A6070"))
    A = s["arquitectura_principal"]
    canopy(A, 0, 1000, 0, 22, C("#5C6B80"), C("#3B4558"), (255, 246, 214))
    train(A, -20, 240, 206, C("#C8CED6"), C("#4FB59A"), C("#A897D4"), C("#5C7088"), r, doors_open=1)
    for x in (110, 330, 560, 780):
        column(A, x, 26, 206, C("#5C6B80"), 5)
    station_sign(A, 440, 66, C("#F4F1E9"), C("#3E9E74"), C("#1B1F27"))
    I = s["elementos_intermedios"]
    O = s["interactivos"]
    # plataformas: banco, máquina, cajas de equipaje, escalera hacia el vestíbulo
    O.rect(270, 192, 330, 196, C("#9A6B48"))
    O.rect(270, 192, 330, 193, C("#C08A60"))
    O.rect(272, 196, 274, 206, C("#4A4E58"))
    O.rect(326, 196, 328, 206, C("#4A4E58"))
    vending(O, 344, 206, C("#D7DCE2"))
    # pila de cajas
    for bx, by in ((620, 192), (634, 192), (627, 178)):
        m = O.mrect(bx, by, bx + 14, by + 14)
        shade_form(O, m, C("#B88A58"), light=(-1, -1), hi=0.2, lo=0.3)
        O.rect(bx, by + 6, bx + 14, by + 7, C("#8E6640"))
    # escalera al vestíbulo elevado (derecha)
    for i in range(8):
        x = 820 + i * 8
        y = 206 - i * 6
        m = O.mrect(x, y - 6, 1000, y)
        shade_form(O, m, C("#9EA3AA"), light=(0, -1), hi=0.2, lo=0.2)
        O.rect(x, y - 6, x + 8, y - 5, C("#E8C34A"))
    O.line([(816, 180), (884, 132)], C("#C9CDD4"), 2)
    # vestíbulo elevado con torniquetes
    I.rect(880, 40, 1000, 158, C("#6F7686"))
    exit_sign(I, 920, 56)
    ticket_gate(I, 890, 158, C("#C9CDD4"), C("#E6E8EC"), C("#3C7FD1"), C("#F2A65A"))
    ticket_gate(I, 960, 158, C("#C9CDD4"), C("#E6E8EC"), C("#3C7FD1"), C("#F2A65A"))
    # gotas de tinta coleccionables
    for x, y in ((300, 180), (420, 196), (470, 196), (520, 196), (634, 166), (860, 176), (900, 140)):
        ink_blot(O, r, x, y, 4, C("#141820"), C("#8ED9CB"))
    G = s["superficie"]
    floor(G, r, 206, 229, C("#8C8F94"), C("#E8C34A"), C("#E9E6DE"))
    platform_face(G, 229, 246, C("#6B6E75"))
    tracks(s["primer_plano"], 246, 270, C("#4E4A47"), C("#5E5248"), C("#8E949C"))
    Li = s["iluminacion"]
    for x in range(20, 1000, 48):
        glow(Li, x + 7, 34, 18, (255, 240, 200), 60, 3, ry=10)
    s.meta["mugi_x"] = 120
    s.zone("suelo", 0, 206, 1000, 229, "andén transitable")
    s.zone("inicio", 60, 150, 110, 222, "puerta del tren")
    s.zone("plataforma:banco", 270, 186, 330, 196, "salto sobre el banco")
    s.zone("plataforma:cajas", 620, 172, 648, 206, "cajas apiladas")
    s.zone("plataforma:escalera", 820, 158, 1000, 206, "escalera al vestíbulo")
    s.zone("tinta", 290, 160, 660, 200, "gotas de tinta coleccionables")
    s.zone("combate", 400, 110, 600, 224, "arena entre columnas")
    s.zone("enemigo", 540, 130, 600, 210, "Borrón aparece")
    s.zone("escritura", 380, 30, 640, 110, "lienzo de hiragana")
    s.zone("salida", 925, 110, 958, 158, "torniquete faltante")
    s.zone("interactivo:cartel", 400, 60, 480, 100, "cartel de estación: aprender あ")
    s.meta["exit_rect"] = [926, 118, 958, 158]
    return s


# ============================================================ E · premium (atardecer de invierno con Fuji)
def proposal_e(seed=505):
    s = Scene(640, 270, seed)
    r = s.rng
    sky(s["cielo"], [C("#26344F"), C("#3F4E6C"), C("#7C7088"), C("#C98B7A"), C("#EDAE7C"), C("#F7D29A")], 0, 190)
    S = s["cielo"]
    cloud_band(S, r, 40, 9, (C("#6E6478"), C("#B57F7A"), C("#F3C08E")), 6)
    stars(S, r, 30, 40, [C("#E6E9F2")])
    moon(S, 90, 30, 6, C("#F2EEDC"), C("#3F4E6C"), 0.45)
    # Fuji lejano, silueta azulada como se ve desde Tokio en invierno
    Pl = s["paisaje"]
    fuji(Pl, 440, 176, 130, 78, C("#6C6E8A"), C("#B8AFC0"), light=1, rng=r)
    ridge(Pl, r, 178, 8, 40, C("#5E6480"))
    haze(Pl, 90, 178, C("#E3A88A"), 120)
    Af = s["arquitectura_lejana"]
    city(Af, r, 186, [C("#36405A"), C("#3B4560"), C("#323B53")], C("#F2C46D"), C("#465070"), 26, 84, p_lit=0.32, x1=360)
    city(Af, r, 186, [C("#36405A"), C("#3B4560")], C("#F2C46D"), C("#465070"), 10, 28, p_lit=0.3, x0=360)
    low_town(Af, r, 198, [C("#3E4256"), C("#4E4048")], [C("#9C8E88"), C("#A89A90")], C("#F2C46D"))
    pole_and_wires(Af, [10, 160, 310, 460, 610], 118, 198, C("#262C3A"), C("#1E2430"), 5)
    back_wall(Af, 198, 206, C("#6E6E78"), C("#4E5468"))
    A = s["arquitectura_principal"]
    canopy(A, 0, 640, 0, 22, C("#55647A"), C("#343E52"), (255, 240, 205))
    for x in (60, 270, 480):
        column(A, x, 26, 206, C("#55647A"), 5, light=1)
    station_sign(A, 360, 66, C("#F4F1E9"), C("#3E9E74"), C("#1B1F27"))
    V = s["vegetacion"]
    # cerca con asagao secas de invierno? -> jardinera con enredadera verde y flores azules
    V.rect(150, 190, 240, 206, C("#6E5A48"))
    V.rect(150, 190, 240, 192, C("#8E765E"))
    for x in range(156, 240, 14):
        morning_glory(V, r, x, 190, 128, C("#3A5E48"), C("#4F8A62"), C("#5B7FD6"), C("#F4F1E9"), 3)
    I = s["elementos_intermedios"]
    screen_doors(I, 0, 140, 168, 206, C("#55647A"), C("#DADDE2"), C("#7F96AE"))
    I.rect(268, 194, 312, 197, C("#9A6B48"))
    I.rect(270, 197, 272, 206, C("#4A4E58"))
    I.rect(308, 197, 310, 206, C("#4A4E58"))
    # tablero de salidas LED colgante
    I.rect(200, 30, 260, 44, C("#151A22"))
    I.text(214, 37, "快速", C("#F2A65A"), size=10, font=FONT_GOTHIC, anchor="mm", thresh=100)
    I.text(240, 37, "17:42", C("#9FE07A"), size=9, font=FONT_GOTHIC, anchor="mm", thresh=100)
    I.rect(229, 26, 230, 30, C("#2A303A"))
    # vestíbulo de torniquetes
    I.rect(500, 112, 640, 206, C("#5E6576"))
    I.rect(500, 112, 640, 116, C("#7A8294"))
    exit_sign(I, 540, 124)
    for gx in (512, 590):
        ticket_gate(I, gx, 206, C("#C9CDD4"), C("#E6E8EC"), C("#3C7FD1"), C("#F2A65A"), light=1)
    G = s["superficie"]
    floor(G, r, 206, 229, C("#8E8C8E"), C("#E8C34A"), C("#EDE8DC"))
    platform_face(G, 229, 246, C("#66676E"))
    tracks(s["primer_plano"], 246, 270, C("#4A4444"), C("#5A4C44"), C("#9298A0"))
    Fp = s["primer_plano"]
    # cables de catenaria en primer plano superior
    Fp.line([(0, 4), (640, 8)], C("#1C2028"), 1)
    Li = s["iluminacion"]
    # luz rasante del sol poniente que entra por la derecha bajo la marquesina
    for k in range(6):
        x = 640 - k * 95
        Li.poly([(x, 26), (x - 30, 26), (x - 140, 206), (x - 100, 206)], C("#FFC98A"), 22)
    for x in range(20, 640, 48):
        glow(Li, x + 7, 34, 16, (255, 240, 200), 60, 3, ry=9)
    Li.fill(Li.mrect(0, 206, 640, 229), C("#FFB880"), 26)
    At = s["atmosfera"]
    petals(At, r, 40, [C("#F7D29A"), C("#FFE8C0")], (0, 30, 640, 200))  # motas de polvo dorado
    s.meta["mugi_x"] = 120
    zones_station(s, 552)
    s.meta["exit_rect"] = [552, 168, 588, 206]
    # animaciones: tablero parpadeando y motas
    frames = []
    for k in range(4):
        f = Layer(64, 18)
        f.rect(0, 0, 60, 14, C("#151A22"))
        f.text(14, 7, "快速", C("#F2A65A") if k % 2 == 0 else dk(C("#F2A65A"), 0.3), size=10, font=FONT_GOTHIC, anchor="mm", thresh=100)
        f.text(40, 7, "17:42", C("#9FE07A"), size=9, font=FONT_GOTHIC, anchor="mm", thresh=100)
        frames.append(f)
    s.anims["tablero_salidas"] = frames
    s.meta.setdefault("anim_pos", {})["tablero_salidas"] = [200, 30]
    s.meta.setdefault("anim_fps", {})["tablero_salidas"] = 2
    return s


PROPOSALS = {"a": proposal_a, "b": proposal_b, "c": proposal_c, "d": proposal_d, "e": proposal_e}

LOCATION = {
    "id": "location-000-estacion-asagao",
    "chapter": 0, "region": "Prólogo (demo)", "name": "Estación Asagao (ficticia)",
    "name_ja": "あさがお駅", "real_place": False,
    "summary": "Estación ficticia del demo. Andén elevado de una línea urbana de Tokio con torniquetes automáticos.",
    "research": [
        "Puertas de andén de media altura y bloques táctiles amarillos: JR East, seguridad en andenes",
        "Torniquetes automáticos con lector IC y señalización amarilla de salida (出口)",
        "Cartel de estación (駅名標) con el nombre en hiragana grande, kanji y rōmaji",
    ],
    "references": [
        {"title": "JR East · medidas de seguridad en andenes", "url": "https://www.jreast.co.jp/en/company/csr/safe-cx/safety-efforts/platform/"},
        {"title": "JR East · accesibilidad (bloques táctiles)", "url": "https://www.jreast.co.jp/multi/en/customer_support/accessibility.html"},
        {"title": "Gobierno de Japón · bloques táctiles", "url": "https://gov-online.go.jp/eng/publicity/book/hlj/html/202006/202006_03_en.html"},
    ],
    "vocab": [["駅", "えき", "estación"], ["電車", "でんしゃ", "tren"], ["出口", "でぐち", "salida"], ["朝顔", "あさがお", "flor asagao (dondiego)"]],
    "palette_hint": ["#161F2B", "#223143", "#F4F1E9", "#8ED9CB", "#EAA078"],
}
INFO = {
    "a": {"title": "Andén al atardecer", "style": "autenticidad",
          "description": "Andén elevado con marquesina de acero, puertas de andén, cartel あさがお, banco, máquina expendedora y torniquetes con señal 出口 a la derecha. Luz cálida de fin de tarde.",
          "time": "atardecer", "weather": "despejado"},
    "b": {"title": "Noche de lluvia", "style": "cinematográfica",
          "description": "Noche lluviosa con suelo mojado que refleja las luces, tren iluminado, conos de luz bajo la marquesina y el haz de un tren que llega.",
          "time": "noche", "weather": "lluvia"},
    "c": {"title": "Enredaderas de tinta", "style": "aventura mágica",
          "description": "Crepúsculo verdoso con nubes de pincel, una あ brillando en el cielo, asagao de tinta trepando las columnas y el hueco goteante del torniquete junto a la foto flotante.",
          "time": "crepúsculo", "weather": "mágico"},
    "d": {"title": "Recorrido del andén", "style": "exploración RPG",
          "description": "Nivel ancho de izquierda a derecha: bajar del tren, saltar banco y cajas, juntar gotas de tinta, arena entre columnas y escalera al vestíbulo con el torniquete faltante.",
          "time": "tarde", "weather": "despejado"},
    "e": {"title": "Invierno con Fuji a lo lejos", "style": "premium",
          "description": "Atardecer de invierno con la silueta del Fuji y la luna, luz rasante bajo la marquesina, jardinera de asagao, tablero de salidas animado y vestíbulo de torniquetes.",
          "time": "atardecer", "weather": "invierno despejado"},
}
