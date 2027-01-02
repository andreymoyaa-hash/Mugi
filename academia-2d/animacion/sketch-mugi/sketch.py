#!/usr/bin/env python3
"""Sketch en pixel art de Mugi caminando (8 cuadros) y en reposo (16 cuadros).

Usa la lógica de ../esqueleto-caminata/esqueleto.py (trayectoria de los pies, rodillas por
cinemática inversa, sube y baja) y la paleta del arte actual de Mugi (mugi_idle_v14).
Genera cuadros/, hojas, GIF y datos.json en esta carpeta. Uso: python3 sketch.py
"""
import json, math, os, sys
from PIL import Image, ImageDraw

AQUI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(AQUI, "..", "esqueleto-caminata"))
import esqueleto as E  # noqa: E402

CELDA, SUELO, CX = 80, 74, 38

# Paleta tomada del arte de Mugi (cuantizada de mugi_idle_v14)
LINEA = (32, 30, 41)
CREMA = (251, 240, 230)
GRIS = (191, 170, 180)
GRIS_M = (141, 120, 140)
GRIS_O = (82, 72, 82)
ANTIFAZ = (60, 50, 62)
OJO = (110, 62, 40)
LILA = (190, 145, 208)
LILA_O = (150, 110, 172)
LILA_C = (214, 184, 228)
MOCHILA = (48, 52, 92)
MOCHILA_O = (34, 36, 66)
PANT = (77, 68, 80)
PANT_L = tuple(int(c * 0.8) for c in PANT)      # pierna lejana 20 % más oscura
PIE = (52, 46, 58)
PIE_L = tuple(int(c * 0.8) for c in PIE)

V = dict(muslo=7, canilla=6, cadera=12, zancada=6, alzada=(2, 3, 2), bob=1,
         torso=0, radio=0, brazo=(5, 4), giro=42, grosor=4, pie=3)


def r(p):
    return (round(p[0]), round(p[1]))


def elipse(d, c, rx, ry, fill, outline=LINEA):
    x, y = c
    d.ellipse([round(x - rx), round(y - ry), round(x + rx), round(y + ry)], fill=fill, outline=outline)


def cola(d, base, ang):
    """Cola de anillos, de la base hacia atrás y arriba; ang en grados (balanceo)."""
    segs = [(5, 4, GRIS_O), (6, 5, GRIS), (6, 5, GRIS_O), (6, 5, GRIS), (5, 4, GRIS_O)]
    x, y = base
    a0 = math.radians(165 + ang)        # apunta atrás (izquierda) y un poco arriba
    puntos = []
    for i, (rx, ry, col) in enumerate(segs):
        a = a0 - math.radians(16) * i    # se curva hacia arriba
        x, y = x + 3.4 * math.cos(a), y - 3.4 * math.sin(a)
        puntos.append((x, y, rx, ry, col))
    for x, y, rx, ry, col in reversed(puntos):
        elipse(d, (x, y), rx, ry, col)


def cabeza(d, c, ojos="abiertos", oreja=0):
    x, y = c
    # orejas (detrás de la cabeza)
    for ox, oy in ((-8, -11 - (1 if oreja else 0)), (5, -12)):
        elipse(d, (x + ox, y + oy), 4, 4, GRIS_M)
        elipse(d, (x + ox, y + oy + 1), 2, 2, GRIS_O, outline=GRIS_O)
    elipse(d, (x, y), 14, 11, GRIS)
    # sombra del lado de atrás
    d.chord([x - 14, y - 11, x + 14, y + 11], 100, 190, fill=GRIS_M)
    # cara crema abajo y adelante
    d.ellipse([x - 6, y - 2, x + 14, y + 11], fill=CREMA)
    d.ellipse([x - 13, y - 3, x - 4, y + 6], fill=CREMA)
    # antifaz: dos manchas chicas unidas por un puente fino
    d.ellipse([x + 2, y - 4, x + 10, y + 3], fill=ANTIFAZ)
    d.ellipse([x - 9, y - 3, x - 2, y + 3], fill=ANTIFAZ)
    d.line([x - 2, y - 1, x + 2, y - 1], fill=ANTIFAZ, width=2)
    # ojos
    if ojos == "abiertos":
        d.ellipse([x + 4, y - 2, x + 7, y + 2], fill=OJO)
        d.point((x + 5, y - 1), fill=CREMA)
        d.ellipse([x - 7, y - 1, x - 5, y + 2], fill=OJO)
        d.point((x - 6, y), fill=CREMA)
    elif ojos == "medio":
        d.rectangle([x + 4, y, x + 7, y + 1], fill=OJO)
        d.rectangle([x - 7, y + 1, x - 5, y + 1], fill=OJO)
    else:  # cerrados
        d.line([x + 4, y + 1, x + 7, y + 1], fill=LINEA)
        d.line([x - 7, y + 1, x - 5, y + 1], fill=LINEA)
    # hocico integrado a la cara, nariz en la punta y sonrisa
    d.ellipse([x + 7, y + 2, x + 15, y + 9], fill=CREMA)
    d.rectangle([x + 12, y + 3, x + 14, y + 4], fill=LINEA)
    d.line([x + 8, y + 7, x + 10, y + 8, x + 12, y + 7], fill=LINEA)
    # contorno de la cabeza otra vez, encima
    d.ellipse([x - 14, y - 11, x + 14, y + 11], outline=LINEA)
    d.arc([x + 7, y + 2, x + 15, y + 9], -70, 70, fill=LINEA)


def torso(d, cad, alto=14, estira=0):
    x, y = cad
    top = y - alto - estira
    d.rounded_rectangle([x - 7, top, x + 8, y + 2], radius=5, fill=LILA, outline=LINEA)
    d.rectangle([x - 7, y - 2, x + 7, y + 1], fill=LILA_O)
    d.line([x - 7, y - 3, x + 7, y - 3], fill=LILA_O)
    # bolsillo
    d.rounded_rectangle([x - 2, y - 6, x + 6, y - 2], radius=1, outline=LILA_O)
    # capucha y cordones
    d.line([x - 6, top + 1, x + 6, top + 1], fill=LILA_C)
    d.line([x + 1, top + 2, x + 1, top + 6], fill=CREMA)
    d.line([x + 4, top + 2, x + 4, top + 6], fill=CREMA)
    return top


def mochila(d, cad, alto=14, estira=0):
    x, y = cad
    top = y - alto - estira
    d.rounded_rectangle([x - 12, top + 2, x - 5, y - 2], radius=2, fill=MOCHILA, outline=LINEA)
    d.line([x - 11, top + 7, x - 6, top + 7], fill=MOCHILA_O)


def pierna(d, cad, rod, tob, estado, col, col_pie):
    d.line([r(cad), r(rod), r(tob)], fill=LINEA, width=6)
    d.line([r(cad), r(rod), r(tob)], fill=col, width=4)
    tx, ty = r(tob)
    if estado == "punta":
        d.ellipse([tx - 1, ty - 1, tx + 4, ty + 2], fill=col_pie, outline=LINEA)
    elif estado == "talon":
        d.ellipse([tx - 2, ty - 2, tx + 4, ty + 1], fill=col_pie, outline=LINEA)
    else:
        d.ellipse([tx - 2, ty - 1, tx + 4, ty + 2], fill=col_pie, outline=LINEA)


def brazo(d, hombro, ang_deg, col, col_pata):
    a = math.radians(ang_deg)
    L1, L2 = V["brazo"]
    codo = (hombro[0] + L1 * math.sin(a), hombro[1] + L1 * math.cos(a))
    a2 = a + math.radians(20)
    pata = (codo[0] + L2 * math.sin(a2), codo[1] + L2 * math.cos(a2))
    d.line([r(hombro), r(codo), r(pata)], fill=LINEA, width=6)
    d.line([r(hombro), r(codo), r(pata)], fill=col, width=4)
    elipse(d, pata, 2, 2, col_pata)


def a_celda(p):
    return (CX + p[0], SUELO - p[1])


def mugi_camina(f):
    im = Image.new("RGBA", (CELDA, CELDA), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    P = E.postura(f, V)
    bob = P["bob"]
    bob_atras = E.postura((f + 7) % 8, V)["bob"]      # cola y orejas, un cuadro tarde
    cad = a_celda(P["cad"])
    cola(d, (cad[0] - 6, cad[1] - 3), ang=8 * bob_atras + (4 if f % 4 in (1, 2) else -2))
    mochila(d, cad)
    # brazo lejano (detrás)
    px_l = P["piernas"]["lejos"][3]
    brazo(d, (cad[0] - 1, cad[1] - 11), -px_l / V["zancada"] * V["giro"] * -1 * -1, LILA_O, GRIS_O)
    for lado, col, cp in (("lejos", PANT_L, PIE_L), ("cerca", PANT, PIE)):
        rod, tob, estado, _ = P["piernas"][lado]
        pierna(d, cad, a_celda(rod), a_celda(tob), estado, col, cp)
    torso(d, cad)
    cabeza(d, (cad[0] + 3, cad[1] - 14 - 10), oreja=bob_atras > 0)
    px_c = P["piernas"]["cerca"][3]
    brazo(d, (cad[0] + 3, cad[1] - 11), -px_c / V["zancada"] * V["giro"] * -1 * -1, LILA, GRIS_O)
    return im


def mugi_reposo(f):
    """16 cuadros: respira (1 px), parpadea en 13–14, la cola se balancea lento."""
    im = Image.new("RGBA", (CELDA, CELDA), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    resp = 1 if 4 <= f <= 11 else 0                  # inhala: pecho y cabeza 1 px arriba
    ang_cola = 10 * math.sin(2 * math.pi * f / 16)
    cad = (CX, SUELO - V["cadera"] + 1)
    cola(d, (cad[0] - 6, cad[1] - 3), ang=ang_cola)
    mochila(d, cad, estira=resp)
    brazo(d, (cad[0] - 1, cad[1] - 11 - resp), 8, LILA_O, GRIS_O)
    # piernas quietas, un poco abiertas
    for lado, dx, col, cp in (("lejos", -3, PANT_L, PIE_L), ("cerca", 3, PANT, PIE)):
        rod = (cad[0] + dx * 0.6, cad[1] + 5)
        tob = (cad[0] + dx, SUELO - 1)
        pierna(d, cad, rod, tob, "plano", col, cp)
    torso(d, cad, estira=resp)
    ojos = "medio" if f == 13 else ("cerrados" if f == 14 else "abiertos")
    cabeza(d, (cad[0] + 3, cad[1] - 14 - 10 - resp), ojos=ojos, oreja=(f in (6, 7)))
    brazo(d, (cad[0] + 3, cad[1] - 11 - resp), -6, LILA, GRIS_O)
    return im


def guardar():
    os.makedirs(os.path.join(AQUI, "cuadros"), exist_ok=True)
    walk = [mugi_camina(f) for f in range(8)]
    idle = [mugi_reposo(f) for f in range(16)]
    for i, im in enumerate(walk):
        im.save(os.path.join(AQUI, "cuadros", f"camina_{i + 1:02d}.png"))
    for i, im in enumerate(idle):
        im.save(os.path.join(AQUI, "cuadros", f"reposo_{i + 1:02d}.png"))
    esc = 5
    # hoja de caminata 4 × 2
    hoja = Image.new("RGBA", (CELDA * 4 * esc, CELDA * 2 * esc), (40, 40, 54, 255))
    dd = ImageDraw.Draw(hoja)
    for i, im in enumerate(walk):
        x0, y0 = (i % 4) * CELDA * esc, (i // 4) * CELDA * esc
        dd.line([x0, y0 + SUELO * esc, x0 + CELDA * esc, y0 + SUELO * esc], fill=(110, 200, 120), width=3)
        g = im.resize((CELDA * esc, CELDA * esc), Image.NEAREST)
        hoja.alpha_composite(g, (x0, y0))
    hoja.save(os.path.join(AQUI, "hoja-camina.png"))
    hoja = Image.new("RGBA", (CELDA * 8 * 3, CELDA * 2 * 3), (40, 40, 54, 255))
    for i, im in enumerate(idle):
        g = im.resize((CELDA * 3, CELDA * 3), Image.NEAREST)
        hoja.alpha_composite(g, ((i % 8) * CELDA * 3, (i // 8) * CELDA * 3))
    hoja.save(os.path.join(AQUI, "hoja-reposo.png"))
    for nombre, marcos, ms in (("camina", walk, 120), ("reposo", idle, 150)):
        gs = []
        for im in marcos:
            b = Image.new("RGBA", im.size, (40, 40, 54, 255))
            ImageDraw.Draw(b).line([0, SUELO, CELDA, SUELO], fill=(110, 200, 120, 255))
            b.alpha_composite(im)
            gs.append(b.resize((CELDA * 4, CELDA * 4), Image.NEAREST).convert("P", palette=Image.ADAPTIVE))
        gs[0].save(os.path.join(AQUI, f"{nombre}.gif"), save_all=True, append_images=gs[1:], duration=ms, loop=0, disposal=2)
    json.dump(dict(celda=CELDA, suelo=SUELO, zancada=V["zancada"]), open(os.path.join(AQUI, "datos.json"), "w"))


if __name__ == "__main__":
    guardar()
    print("ok")
