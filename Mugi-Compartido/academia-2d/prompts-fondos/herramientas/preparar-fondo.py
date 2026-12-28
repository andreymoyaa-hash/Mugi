"""Prepara los fondos que dibujan ChatGPT o Gemini para el juego.

Uso:
  python3 -I preparar-fondo.py ENTRADA SALIDA [--colores 32] [--arreglar-costura 64]

ENTRADA tiene imágenes con nombres NNN-escena, NNN-lejano, NNN-medio y NNN-frente (.png, .jpg o .webp).
Por cada una deja en SALIDA/NNN/:
  NNN-<capa>_1x.png      640x270, pixel art real (paleta limitada, sin suavizado)
  NNN-<capa>_2x.png      1280x540, ampliada al doble con vecino más cercano
  NNN-<capa>_sin_tinta_2x.png   versión descolorida (antes de que Mugi devuelva la tinta)
  NNN-mapa_2x.png        escena con las zonas del juego dibujadas encima
  NNN-compuesta_2x.png   lejano + medio + frente juntos, si están las tres
  informe.json           medidas y avisos
Las capas medio y frente se recortan del magenta (#FF00FF) y quedan con transparencia 0 % o 100 %.
Solo usa Pillow.
"""
import argparse, json, pathlib, sys
from PIL import Image, ImageChops, ImageDraw, ImageFilter, ImageStat

W1, H1 = 640, 270            # píxeles lógicos
W2, H2 = 1280, 540           # tamaño en el juego (2x)
SUELO_Y = 220                # línea de los pies a 1x (81 % de la altura)
SUELO_ARRIBA = 206           # borde de atrás de la franja de suelo a 1x (76 %)
ZONAS = {                    # rectángulos a 1x: x0, y0, x1, y1
    "escritura": (192, 27, 396, 119),
    "combate": (243, 120, 460, 220),
    "inicio": (26, 150, 90, 222),
    "salida": (563, 150, 621, 222),
    "suelo": (0, 206, 640, 229),
}
CAPAS = ("escena", "lejano", "medio", "frente")
CON_MAGENTA = ("medio", "frente")


def recortar_proporcion(img):
    """Recorta al centro hasta 64:27 y lleva a 1280x540."""
    w, h = img.size
    objetivo = W2 / H2
    if w / h > objetivo:
        nw = round(h * objetivo)
        img = img.crop(((w - nw) // 2, 0, (w - nw) // 2 + nw, h))
    else:
        nh = round(w / objetivo)
        img = img.crop((0, (h - nh) // 2, w, (h - nh) // 2 + nh))
    return img.resize((W2, H2), Image.LANCZOS)


def mascara_magenta(rgb):
    """255 donde la imagen es fondo magenta (también el borde rosado), 0 donde hay dibujo."""
    r, g, b = rgb.split()
    alto_r = r.point(lambda v: 255 if v > 150 else 0)
    alto_b = b.point(lambda v: 255 if v > 150 else 0)
    bajo_g = g.point(lambda v: 255 if v < 110 else 0)
    m = ImageChops.multiply(ImageChops.multiply(alto_r, alto_b), bajo_g)
    return m.filter(ImageFilter.MaxFilter(3))  # se come el halo de 1 px


def arreglar_costura(img, k):
    """Funde los primeros k px con los últimos para que el fondo se repita sin corte."""
    w, h = img.size
    izq = img.crop((0, 0, k, h))
    der = img.crop((w - k, 0, w, h))
    degradado = Image.linear_gradient("L").rotate(90, expand=True).resize((k, h))  # 0 a la izquierda -> 255
    degradado = degradado.transpose(Image.FLIP_LEFT_RIGHT)
    fundido = Image.composite(der, izq, degradado)  # x=0: der, x=k-1: izq
    nueva = Image.new(img.mode, (w - k, h))
    nueva.paste(fundido, (0, 0))
    nueva.paste(img.crop((k, 0, w - k, h)), (k, 0))
    return nueva.resize((w, h), Image.LANCZOS)


def pixelar(rgb, alfa, colores):
    """Baja a 640x270 por promedio, limita la paleta y vuelve el alfa binario."""
    chico = rgb.resize((W1, H1), Image.BOX)
    pal = chico.quantize(colors=colores, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE).convert("RGB")
    if alfa is None:
        return pal.convert("RGBA")
    a = alfa.resize((W1, H1), Image.BOX).point(lambda v: 255 if v >= 128 else 0)
    out = pal.convert("RGBA")
    out.putalpha(a)
    return out


def sin_tinta(img):
    """Versión descolorida: casi gris y aclarada hacia el marfil del juego."""
    rgb = img.convert("RGB")
    gris = rgb.convert("L").convert("RGB")
    apagada = Image.blend(rgb, gris, 0.85)
    marfil = Image.new("RGB", rgb.size, (0xF4, 0xF1, 0xE9))
    out = Image.blend(apagada, marfil, 0.25).convert("RGBA")
    out.putalpha(img.getchannel("A"))
    return out


def medir(img, capa):
    a = img.getchannel("A")
    datos = {"colores_unicos": len(img.convert("RGB").getcolors(W1 * H1) or [])}
    hist = a.histogram()
    semi = sum(hist[1:255]) / (W1 * H1)
    datos["semitransparencia_pct"] = round(semi * 100, 2)
    avisos = []
    # Costura: diferencia media entre la primera y la última columna (menos de 12 está bien).
    col0 = img.crop((0, 0, 1, H1)).convert("RGB")
    colN = img.crop((W1 - 1, 0, W1, H1)).convert("RGB")
    costura = sum(ImageStat.Stat(ImageChops.difference(col0, colN)).mean) / 3
    datos["costura"] = round(costura, 1)
    if capa in ("escena", "lejano") and costura >= 12:
        avisos.append(f"costura visible ({costura:.1f}); usar --arreglar-costura 64")
    if capa in ("escena", "lejano"):
        # Zona de escritura tranquila: bordes dentro de la zona comparados con toda la imagen.
        bordes = img.convert("L").filter(ImageFilter.FIND_EDGES)
        zona = ImageStat.Stat(bordes.crop(ZONAS["escritura"])).mean[0]
        total = ImageStat.Stat(bordes).mean[0] or 1
        datos["detalle_zona_escritura"] = round(zona / total, 2)
        if zona / total > 0.8:
            avisos.append("la zona de escritura (arriba al centro) tiene mucho detalle")
    if capa == "medio":
        # Suelo: primera fila, desde abajo, donde casi todo el ancho está dibujado.
        filas = [sum(1 for x in range(0, W1, 4) if a.getpixel((x, y)) > 0) / (W1 / 4) for y in range(H1)]
        # Primera fila de la mitad de abajo con al menos 6 filas seguidas casi completas.
        y = next((y for y in range(H1 // 2, H1 - 6) if all(f > 0.9 for f in filas[y:y + 6])), H1)
        datos["suelo_y_1x"] = y
        if abs(y - SUELO_ARRIBA) > 8:
            avisos.append(f"el suelo empieza en y={y}, se esperaba cerca de {SUELO_ARRIBA} (1x)")
        x0, y0, x1, y1 = ZONAS["combate"]
        caja = a.crop((x0, y0, x1, SUELO_ARRIBA - 2))  # solo lo que está por encima del suelo
        ocupado = sum(caja.histogram()[1:]) / (caja.width * caja.height)
        datos["combate_ocupado_pct"] = round(ocupado * 100, 1)
        if ocupado > 0.15:
            avisos.append(f"la zona de combate tiene {ocupado:.0%} ocupado por objetos")
    if capa in CON_MAGENTA:
        r, g, b, alfa = img.split()
        umbral = lambda v: 255 if v > 90 else 0
        rosado = ImageChops.multiply(ImageChops.subtract(r, g).point(umbral), ImageChops.subtract(b, g).point(umbral))
        rosado = ImageChops.multiply(rosado, alfa)
        if rosado.histogram()[255] / (W1 * H1) > 0.002:
            avisos.append("quedó magenta en la capa; pedir el fondo magenta más plano")
    datos["avisos"] = avisos
    return datos


def mapa(escena2x):
    m = escena2x.convert("RGB").copy()
    d = ImageDraw.Draw(m)
    colores = {"escritura": (142, 217, 203), "combate": (234, 160, 120), "inicio": (244, 241, 233),
               "salida": (244, 241, 233), "suelo": (234, 198, 78)}
    for nombre, (x0, y0, x1, y1) in ZONAS.items():
        d.rectangle((x0 * 2, y0 * 2, x1 * 2 - 1, y1 * 2 - 1), outline=colores[nombre], width=3)
        d.text((x0 * 2 + 6, y0 * 2 + 4), nombre, fill=colores[nombre])
    d.line((0, SUELO_Y * 2, W2, SUELO_Y * 2), fill=(255, 255, 255), width=1)
    return m


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("entrada")
    ap.add_argument("salida")
    ap.add_argument("--colores", type=int, default=32)
    ap.add_argument("--arreglar-costura", type=int, default=0, metavar="PX")
    args = ap.parse_args()
    ent, sal = pathlib.Path(args.entrada), pathlib.Path(args.salida)
    archivos = sorted(p for p in ent.iterdir() if p.suffix.lower() in (".png", ".jpg", ".jpeg", ".webp"))
    if not archivos:
        sys.exit("No hay imágenes en " + str(ent))
    informe, hechas = {}, {}
    for p in archivos:
        partes = p.stem.split("-")
        if len(partes) < 2 or partes[-1] not in CAPAS:
            print("salteo", p.name, "(el nombre debe terminar en -escena, -lejano, -medio o -frente)")
            continue
        num, capa = partes[0], partes[-1]
        img = recortar_proporcion(Image.open(p).convert("RGB"))
        alfa = None
        if capa in CON_MAGENTA:
            alfa = ImageChops.invert(mascara_magenta(img))
        elif args.arreglar_costura and capa in ("escena", "lejano"):
            img = arreglar_costura(img, args.arreglar_costura)
        x1 = pixelar(img, alfa, args.colores)
        x2 = x1.resize((W2, H2), Image.NEAREST)
        carpeta = sal / num
        carpeta.mkdir(parents=True, exist_ok=True)
        x1.save(carpeta / f"{num}-{capa}_1x.png")
        x2.save(carpeta / f"{num}-{capa}_2x.png")
        if capa != "frente":
            sin_tinta(x1).resize((W2, H2), Image.NEAREST).save(carpeta / f"{num}-{capa}_sin_tinta_2x.png")
        if capa == "escena":
            mapa(x2).save(carpeta / f"{num}-mapa_2x.png")
        informe.setdefault(num, {})[capa] = medir(x1, capa)
        hechas.setdefault(num, {})[capa] = x2
        print(num, capa, informe[num][capa])
    for num, capas in hechas.items():
        if "lejano" in capas and "medio" in capas:
            comp = capas["lejano"].copy()
            comp.alpha_composite(capas["medio"])
            if "frente" in capas:
                comp.alpha_composite(capas["frente"])
            comp.save(sal / num / f"{num}-compuesta_2x.png")
        (sal / num / "informe.json").write_text(json.dumps(informe[num], ensure_ascii=False, indent=1), encoding="utf-8")


if __name__ == "__main__":
    main()
