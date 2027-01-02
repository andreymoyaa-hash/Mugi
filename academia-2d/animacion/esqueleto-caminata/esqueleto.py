#!/usr/bin/env python3
"""Esqueleto de referencia para la caminata 2D pixel art de Mugi y Sumi.

Genera, en la carpeta de este archivo:
  cuadros/<variante>_01..08.png   cuadros de 64 × 64 con fondo transparente
  hoja-guia-<variante>.png        los 8 cuadros con etiquetas, suelo y altura
  caminata-<variante>.gif         animación en el lugar
  gemini-paso-A.png / -B.png      hojas 2 × 2 de 2048 × 2048, fondo magenta, sin texto
                                  (formato de prompts/gemini/00-reglas-de-hoja.md)

Modelo: cada pie recorre una trayectoria de 8 fases. Fases 0 a 4 en el suelo
(de +S a −S, a velocidad constante, así el pie no patina cuando el cuerpo avanza
S/2 por cuadro); fases 5 a 7 en el aire. La pierna lejana va 4 fases detrás.
La cadera sube y baja: contacto 0, bajada −1, paso 0, impulso +1.
Uso: python3 esqueleto.py
"""
import math, os
from PIL import Image, ImageDraw, ImageFont

AQUI = os.path.dirname(os.path.abspath(__file__))
CELDA = 128         # cuadro en píxeles de arte
SUELO = 112         # fila del suelo dentro del cuadro (112/128 = 87,5 %)
CX = 60

# Colores: lado cercano claro, lado lejano 20 % más oscuro (regla de la hoja)
# En el esqueleto el lado lejano va en otro color para que se lea de un vistazo;
# en el dibujo final va del mismo color, 15–20 % más oscuro.
CERCA = (255, 159, 67)
LEJOS = (52, 120, 170)
CUERPO = (120, 140, 200)
CUERPO_OSC = (70, 85, 140)
CABEZA = (235, 235, 245)
LINEA = (40, 40, 60)

VARIANTES = {
    # chibi de dos cabezas, como Mugi y Sumi
    "chibi": dict(muslo=14, canilla=13, cadera=26, zancada=11, alzada=(4, 7, 4), bob=3,
                  torso=19, radio=23, brazo=(12, 10), giro=34, grosor=7, pie=9),
    # cuerpo de cinco cabezas, para comparar
    "estandar": dict(muslo=20, canilla=19, cadera=37, zancada=14, alzada=(4, 8, 4), bob=2,
                     torso=26, radio=10, brazo=(14, 13), giro=28, grosor=4, pie=8),
}

NOMBRES = ["Contacto", "Bajada", "Paso", "Impulso"]
NOTAS = [
    "naranja adelante · cadera media",
    "apoya la naranja · cadera abajo",
    "se cruzan · cadera media",
    "empuja la naranja · cadera arriba",
    "azul adelante · cadera media",
    "apoya la azul · cadera abajo",
    "se cruzan · cadera media",
    "empuja la azul · cadera arriba",
]


def pie(fase, v):
    """Posición del tobillo (x adelante, y arriba desde el suelo) y estado."""
    S = v["zancada"]
    if fase <= 4:
        x = S - fase * S / 2
        estado = "talon" if fase == 0 else ("punta" if fase == 4 else "plano")
        return x, 0.0, estado
    x = -S + (fase - 4) * S / 2
    return x, float(v["alzada"][fase - 5]), "aire"


def ik(cadera, tobillo, a, b):
    """Rodilla por cinemática inversa de dos huesos; la rodilla apunta adelante."""
    hx, hy = cadera
    tx, ty = tobillo
    dx, dy = tx - hx, ty - hy
    d = math.hypot(dx, dy)
    if d > a + b - 0.01:   # no llega: el pie sube en punta hacia la cadera
        k = (a + b - 0.01) / d
        tx, ty = hx + dx * k, hy + dy * k
        dx, dy, d = tx - hx, ty - hy, a + b - 0.01
    ang = math.atan2(dy, dx)
    c = (a * a + d * d - b * b) / (2 * a * d)
    c = max(-1, min(1, c))
    ang_r = ang + math.acos(c)   # + gira hacia adelante (x positivo) con y hacia arriba
    rx, ry = hx + a * math.cos(ang_r), hy + a * math.sin(ang_r)
    return (rx, ry), (tx, ty)


def a_pantalla(p, ox=0):
    x, y = p
    return (CX + ox + x, SUELO - y)


def postura(f, v):
    """Todas las articulaciones del cuadro f (0..7)."""
    bob = [0, -1, 0, 1][f % 4] * v["bob"]
    cad = (0.0, v["cadera"] + bob)
    piernas = {}
    for lado, fase in (("cerca", f), ("lejos", (f + 4) % 8)):
        tx, ty, estado = pie(fase, v)
        rod, tob = ik(cad, (tx, ty), v["muslo"], v["canilla"])
        piernas[lado] = (rod, tob, estado, tx)
    hombro = (0.8, cad[1] + v["torso"])
    cabeza = (1.5, hombro[1] + v["radio"] + 1)
    brazos = {}
    for lado in ("cerca", "lejos"):
        px = piernas[lado][3]
        ang = -px / v["zancada"] * math.radians(v["giro"])   # pierna adelante, brazo atrás
        a, b = v["brazo"]
        codo = (hombro[0] + a * math.sin(ang), hombro[1] - a * math.cos(ang))
        ang2 = ang + math.radians(18)                           # codo apenas doblado
        mano = (codo[0] + b * math.sin(ang2), codo[1] - b * math.cos(ang2))
        brazos[lado] = (codo, mano)
    return dict(cad=cad, hombro=hombro, cabeza=cabeza, piernas=piernas, brazos=brazos, bob=bob)


def dibujar_cuadro(f, v, fondo=(0, 0, 0, 0)):
    im = Image.new("RGBA", (CELDA, CELDA), fondo)
    d = ImageDraw.Draw(im)
    P = postura(f, v)
    g = v["grosor"]
    S = lambda p: tuple(round(c) for c in a_pantalla(p))

    def pierna(lado, color):
        rod, tob, estado, _ = P["piernas"][lado]
        d.line([S(P["cad"]), S(rod), S(tob)], fill=color, width=g)
        rx, ry = S(rod)
        d.ellipse([rx - 3, ry - 3, rx + 3, ry + 3], fill=color, outline=LINEA)
        tx, ty = tob
        L = v["pie"]
        if estado == "talon":
            punta = (tx + L, ty + 1)
        elif estado == "punta":
            punta, tob2 = (tx + 1, 0), None
            # talón levantado: el tobillo queda arriba de la punta
            punta = (tx + L - 1, max(0, ty - 1))
        elif estado == "aire":
            punta = (tx + L - 1, ty - 1)
        else:
            punta = (tx + L, ty)
        d.line([S(tob), S(punta)], fill=color, width=max(2, g - 1))

    def brazo(lado, color):
        codo, mano = P["brazos"][lado]
        d.line([S(P["hombro"]), S(codo), S(mano)], fill=color, width=max(2, g - 1))

        mx, my = S(mano)
        d.ellipse([mx - 3, my - 3, mx + 3, my + 3], fill=color, outline=LINEA)

    brazo("lejos", LEJOS)
    pierna("lejos", LEJOS)
    # torso
    d.line([S(P["cad"]), S(P["hombro"])], fill=CUERPO, width=g + 2)
    hx, hy = S(P["cad"])
    d.ellipse([hx - 5, hy - 4, hx + 5, hy + 4], fill=CUERPO_OSC, outline=LINEA)
    # cabeza con ojo y hocico mirando a la derecha
    cx, cy = S(P["cabeza"])
    r = v["radio"]
    d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=CABEZA, outline=LINEA)
    d.rectangle([cx + r // 2, cy - 3, cx + r // 2 + 2, cy], fill=LINEA)
    d.polygon([(cx + r - 2, cy + 1), (cx + r + 6, cy + 5), (cx + r - 2, cy + 9)], fill=CABEZA, outline=LINEA)
    pierna("cerca", CERCA)
    brazo("cerca", CERCA)
    return im


def fuente(tam):
    for ruta in ("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
                 "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"):
        if os.path.exists(ruta):
            return ImageFont.truetype(ruta, tam)
    return ImageFont.load_default()


def hoja_guia(nombre, v, esc=3):
    cuadros = [dibujar_cuadro(f, v) for f in range(8)]
    cw, ch = CELDA * esc, CELDA * esc + 70
    W, H = cw * 4, ch * 2 + 90
    hoja = Image.new("RGB", (W, H), (24, 24, 34))
    d = ImageDraw.Draw(hoja)
    d.text((16, 14), f"Esqueleto de caminata · {nombre} · 8 cuadros, 2 pasos", font=fuente(30), fill=(240, 240, 250))
    d.text((16, 54), "Naranja = lado cercano (pierna y brazo derechos). Azul = lado lejano (en el dibujo final, 15–20 % más oscuro). Pierna adelante, brazo del mismo lado atrás.",
           font=fuente(17), fill=(190, 190, 210))
    base_cad = SUELO - v["cadera"]
    for f, im in enumerate(cuadros):
        col, fila = f % 4, f // 4
        x0, y0 = col * cw, 90 + fila * ch
        fondo = (38, 38, 52) if (f // 4) == 0 else (44, 36, 52)
        d.rectangle([x0 + 4, y0 + 4, x0 + cw - 4, y0 + CELDA * esc], fill=fondo)
        # suelo y altura media de la cadera
        d.line([x0 + 4, y0 + SUELO * esc, x0 + cw - 4, y0 + SUELO * esc], fill=(110, 200, 120), width=3)
        yc = y0 + base_cad * esc
        for xx in range(x0 + 8, x0 + cw - 8, 14):
            d.line([xx, yc, xx + 7, yc], fill=(110, 110, 150), width=2)
        grande = im.resize((CELDA * esc, CELDA * esc), Image.NEAREST)
        hoja.paste(grande, (x0, y0), grande)
        # marca del pie que carga el peso
        P = postura(f, v)
        for lado in ("cerca", "lejos"):
            _, tob, estado, tx = P["piernas"][lado]
            if estado in ("plano", "talon") or (estado == "punta" and f % 4 == 0):
                px = x0 + (CX + tx) * esc
                d.ellipse([px - 6, y0 + SUELO * esc + 6, px + 6, y0 + SUELO * esc + 18],
                          fill=CERCA if lado == "cerca" else LEJOS)
        paso = "paso 1" if f < 4 else "paso 2"
        d.text((x0 + 14, y0 + 12), f"{f + 1}", font=fuente(34), fill=(255, 255, 255))
        d.text((x0 + 14, y0 + CELDA * esc + 6), f"{NOMBRES[f % 4]} · {paso}", font=fuente(22), fill=(240, 240, 250))
        d.text((x0 + 14, y0 + CELDA * esc + 36), NOTAS[f], font=fuente(18), fill=(185, 185, 205))
    ruta = os.path.join(AQUI, f"hoja-guia-{nombre}.png")
    hoja.save(ruta, optimize=True)
    return ruta


def gif(nombre, v, esc=3, ms=120):
    marcos = []
    for f in range(8):
        base = Image.new("RGBA", (CELDA, CELDA), (30, 30, 42, 255))
        dd = ImageDraw.Draw(base)
        dd.line([0, SUELO, CELDA, SUELO], fill=(110, 200, 120, 255))
        im = dibujar_cuadro(f, v)
        base.alpha_composite(im)
        marcos.append(base.resize((CELDA * esc, CELDA * esc), Image.NEAREST).convert("P", palette=Image.ADAPTIVE))
    ruta = os.path.join(AQUI, f"caminata-{nombre}.gif")
    marcos[0].save(ruta, save_all=True, append_images=marcos[1:], duration=ms, loop=0, disposal=2)
    return ruta


def hojas_gemini(v):
    """Dos hojas 2 × 2 de 2048, fondo magenta, suelo a 88 % de la celda, sin texto."""
    rutas = []
    esc = 1024 // CELDA   # 8
    for letra, rango in (("A", range(0, 4)), ("B", range(4, 8))):
        hoja = Image.new("RGB", (2048, 2048), (255, 0, 255))
        for i, f in enumerate(rango):
            im = dibujar_cuadro(f, v).resize((1024, 1024), Image.NEAREST)
            hoja.paste(im, ((i % 2) * 1024, (i // 2) * 1024), im)
        ruta = os.path.join(AQUI, f"gemini-paso-{letra}.png")
        hoja.save(ruta, optimize=True)
        rutas.append(ruta)
    return rutas


def main():
    os.makedirs(os.path.join(AQUI, "cuadros"), exist_ok=True)
    for nombre, v in VARIANTES.items():
        for f in range(8):
            dibujar_cuadro(f, v).save(os.path.join(AQUI, "cuadros", f"{nombre}_{f + 1:02d}.png"))
        print(hoja_guia(nombre, v))
        print(gif(nombre, v))
    for r in hojas_gemini(VARIANTES["chibi"]):
        print(r)


if __name__ == "__main__":
    main()


def datos_json():
    """Datos por cuadro para la página: pies apoyados, altura y nombres."""
    import json
    out = {}
    for nombre, v in VARIANTES.items():
        cuadros = []
        for f in range(8):
            P = postura(f, v)
            apoyos = []
            for lado in ("cerca", "lejos"):
                _, tob, estado, tx = P["piernas"][lado]
                if estado in ("plano", "talon") or (estado == "punta" and f % 4 == 0):
                    apoyos.append([lado, round(CX + tx, 1)])
            cuadros.append(dict(nombre=NOMBRES[f % 4], nota=NOTAS[f], bob=P["bob"], apoyos=apoyos))
        out[nombre] = dict(zancada=v["zancada"], cadera=SUELO - v["cadera"], cuadros=cuadros)
    out["celda"], out["suelo"] = CELDA, SUELO
    ruta = os.path.join(AQUI, "datos.json")
    open(ruta, "w").write(json.dumps(out, ensure_ascii=False, indent=1))
    return ruta


if __name__ == "__main__" and os.environ.get("SOLO_DATOS") is None:
    print(datos_json())
