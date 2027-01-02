#!/usr/bin/env python3
"""Caminata (8 cuadros) e idle (16 cuadros) armados con una COPIA del maestro de Mugi.

Técnica de recorte (cutout): se baja la copia a su grilla nativa de 128 × 128 (el maestro es pixel art a × 4),
se separan piernas, cola y brazo del pincel, y se mueven con la lógica del esqueleto
(../esqueleto-caminata/esqueleto.py): pies en 8 fases, pierna lejana 4 fases atrás, cuerpo 1 px abajo en la
bajada y 1 px arriba en el impulso, brazo contrario a la pierna, cola con un cuadro de atraso.
El original no se toca: este script solo lee copia-01-Mugi-MAESTRO.png. Uso: python3 rig.py
"""
import json, math, os, sys
import numpy as np
from PIL import Image, ImageDraw

AQUI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(AQUI, "..", "esqueleto-caminata"))
import esqueleto as E  # noqa: E402

N = 128
src = np.array(Image.open(os.path.join(AQUI, "copia-01-Mugi-MAESTRO.png")).convert("RGBA"))
nat = src[2::4, 2::4].copy()          # centro de cada bloque de 4 × 4 → grilla nativa

# ---------- partes (coordenadas nativas medidas sobre el maestro) ----------
CADERA_Y = 94                          # debajo del borde de la sudadera
PIERNA_CERCA = (47, 64)                # x de la pierna de la izquierda de la imagen (derecha anatómica)
PIERNA_LEJOS = (64, 83)                # x de la pierna de la derecha de la imagen (izquierda anatómica)
PIVOTE_CERCA = (56, 92)
PIVOTE_LEJOS = (72, 92)
LARGO = 15                             # cadera a planta, en píxeles nativos
COLA_X = 38                            # todo lo que está a la izquierda de x=38 es cola
PIVOTE_COLA = (39, 90)
BRAZO_X = 83                           # a la derecha de x=83: mano, pincel y cordón
PIVOTE_BRAZO = (81, 71)
OJOS = [(53, 39, 66, 51), (74, 39, 83, 50)]
GRIS_ANTIFAZ = np.array([73, 58, 77])


def capa(mascara):
    out = np.zeros_like(nat)
    out[mascara] = nat[mascara]
    return out


yy, xx = np.mgrid[0:N, 0:N]
m_cerca = (yy >= CADERA_Y) & (xx >= PIERNA_CERCA[0]) & (xx < PIERNA_CERCA[1])
m_lejos = (yy >= CADERA_Y) & (xx >= PIERNA_LEJOS[0]) & (xx < PIERNA_LEJOS[1])
m_cola = (xx < COLA_X) & (yy >= 66)
m_brazo = ((xx >= BRAZO_X) & (yy >= 60)) | ((xx >= 93) & (yy >= 30))
m_cuerpo = (nat[..., 3] > 0) & ~m_cerca & ~m_lejos & ~m_cola & ~m_brazo


def pierna_con_extension(m):
    """La pierna más 4 filas copiadas hacia arriba, que quedan escondidas bajo la sudadera."""
    p = capa(m)
    fila = p[CADERA_Y].copy()
    for k in range(1, 5):
        p[CADERA_Y - k][fila[..., 3] > 0] = fila[fila[..., 3] > 0]
    return p


P_CERCA = pierna_con_extension(m_cerca)
P_LEJOS = pierna_con_extension(m_lejos)
P_LEJOS_QUIETA = P_LEJOS.copy()        # en reposo la pierna lejana queda con su color original
# pierna lejana 15 % más oscura, como pide la regla de la hoja
P_LEJOS[..., :3] = (P_LEJOS[..., :3] * 0.85).astype(np.uint8)
P_COLA, P_BRAZO, P_CUERPO = capa(m_cola), capa(m_brazo), capa(m_cuerpo)


def img(a):
    return Image.fromarray(a, "RGBA")


def rotar(a, ang, pivote, dx=0, dy=0):
    im = img(a).rotate(ang, resample=Image.NEAREST, center=pivote, translate=(dx, dy))
    return im


def ojos(a, estado):
    if estado == "abiertos":
        return a
    a = a.copy()
    for x0, y0, x1, y1 in OJOS:
        caja = a[y0:y1, x0:x1]
        rgb = caja[..., :3].astype(int)
        gris = (np.abs(rgb - GRIS_ANTIFAZ).sum(-1) < 40) | (rgb.max(-1) < 50)
        ojo = (caja[..., 3] > 0) & ~gris
        filas = np.where(ojo.any(1))[0]
        if not len(filas):
            continue
        top, bot = filas[0], filas[-1]
        corte = bot + 1 if estado == "cerrados" else (top + bot) // 2
        sel = ojo.copy()
        sel[corte:] = False
        caja[sel, :3] = GRIS_ANTIFAZ
        cols = np.where(ojo.any(0))[0]
        linea = min(corte, bot) if estado == "medio" else (top + bot) // 2 + 1
        for c in cols[1:-1] if len(cols) > 2 else cols:
            caja[linea, c] = (32, 18, 34, 255)
    return a


def componer(capas):
    base = Image.new("RGBA", (N, N), (0, 0, 0, 0))
    for c in capas:
        base.alpha_composite(c if isinstance(c, Image.Image) else img(c))
    return base


V = dict(E.VARIANTES["chibi"])
S = 4                                  # zancada nativa (± píxeles del pie)
ALZADA = (1, 2, 1)


def pie(fase):
    if fase <= 4:
        return S - fase * S / 2, 0.0
    return -S + (fase - 4) * S / 2, float(ALZADA[fase - 5])


def pierna(p, pivote, fase):
    fx, alto = pie(fase)
    ang = math.degrees(math.atan2(fx, LARGO))
    # en el suelo, la planta tiene que seguir tocando: compensar lo que sube al girar
    baja = LARGO * (1 - math.cos(math.radians(ang)))
    dy = round(baja) - round(alto)
    return rotar(p, ang, pivote, 0, dy), fx


def camina(f):
    bob = [0, 1, 0, -1][f % 4]          # + = más abajo en pantalla
    bob_tarde = [0, 1, 0, -1][(f + 7) % 4]
    pc, fxc = pierna(P_CERCA, PIVOTE_CERCA, f)
    pl, fxl = pierna(P_LEJOS, PIVOTE_LEJOS, (f + 4) % 8)
    # brazo del pincel (lado lejano): va adelante cuando la pierna lejana va atrás
    ang_brazo = 5 * (fxl / S)
    brazo = rotar(P_BRAZO, ang_brazo, PIVOTE_BRAZO, 0, bob)
    cola = rotar(P_COLA, 5 * math.sin(2 * math.pi * f / 4) + 3 * bob_tarde, PIVOTE_COLA, 0, bob_tarde)
    cuerpo = img(P_CUERPO).transform((N, N), Image.AFFINE, (1, 0, 0, 0, 1, -bob), resample=Image.NEAREST)
    return componer([cola, pl, pc, cuerpo, brazo])


def reposo(f):
    resp = -1 if 4 <= f <= 11 else 0    # inhala: 1 px arriba
    estado = "medio" if f == 13 else ("cerrados" if f == 14 else "abiertos")
    cuerpo = img(ojos(P_CUERPO, estado)).transform((N, N), Image.AFFINE, (1, 0, 0, 0, 1, -resp), resample=Image.NEAREST)
    cola = rotar(P_COLA, 5 * math.sin(2 * math.pi * f / 16), PIVOTE_COLA)
    brazo = rotar(P_BRAZO, 2 * math.sin(2 * math.pi * f / 16), PIVOTE_BRAZO, 0, resp)
    return componer([cola, img(P_LEJOS_QUIETA), img(P_CERCA), cuerpo, brazo])


def main():
    os.makedirs(os.path.join(AQUI, "cuadros"), exist_ok=True)
    w = [camina(f) for f in range(8)]
    r = [reposo(f) for f in range(16)]
    for i, im in enumerate(w):
        im.save(os.path.join(AQUI, "cuadros", f"camina_{i + 1:02d}.png"))
    for i, im in enumerate(r):
        im.save(os.path.join(AQUI, "cuadros", f"reposo_{i + 1:02d}.png"))
    hoja = Image.new("RGBA", (N * 4 * 3, N * 2 * 3), (40, 40, 54, 255))
    for i, im in enumerate(w):
        hoja.alpha_composite(im.resize((N * 3, N * 3), Image.NEAREST), ((i % 4) * N * 3, (i // 4) * N * 3))
    hoja.save(os.path.join(AQUI, "hoja-camina.png"))
    for nombre, marcos, ms in (("camina", w, 120), ("reposo", r, 150)):
        gs = []
        for im in marcos:
            b = Image.new("RGBA", im.size, (40, 40, 54, 255))
            b.alpha_composite(im)
            gs.append(b.resize((N * 3, N * 3), Image.NEAREST).convert("P", palette=Image.ADAPTIVE))
        gs[0].save(os.path.join(AQUI, f"{nombre}.gif"), save_all=True, append_images=gs[1:], duration=ms, loop=0, disposal=2)
    print("ok")


if __name__ == "__main__":
    main()
