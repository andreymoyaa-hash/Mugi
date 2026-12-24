"""pipeline.py · exporta una propuesta: capas, compuesto, versión 2x, vistas previas,
mapa funcional, hoja de capas, paleta y metadatos."""
import json, os, hashlib, math
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from pxl import *

MUGI_SHEET = "/home/user/ad/ref/mugi_focus_sheet.png"
MUGI_META = {"fw": 352, "fh": 352, "footX": 184.6, "footY": 337, "scale": 0.44}
_mugi = None


def mugi_frame():
    global _mugi
    if _mugi is None:
        sh = Image.open(MUGI_SHEET).convert("RGBA")
        fr = sh.crop((0, 0, 352, 352))
        s = MUGI_META["scale"]
        _mugi = fr.resize((round(352 * s), round(352 * s)), Image.NEAREST)
    return _mugi


def with_mugi(img2x, x_logical, ground=440):
    im = img2x.copy()
    fr = mugi_frame()
    s = MUGI_META["scale"]
    ox = round(x_logical - MUGI_META["footX"] * s)
    oy = round(ground - MUGI_META["footY"] * s)
    # sombra
    d = ImageDraw.Draw(im, "RGBA")
    d.ellipse([x_logical - 30, ground - 5, x_logical + 30, ground + 5], fill=(0, 0, 0, 70))
    im.alpha_composite(fr, (ox, oy))
    return im


ZONE_COLORS = {
    "suelo": (120, 220, 160), "inicio": (120, 200, 255), "combate": (255, 140, 120), "enemigo": (255, 90, 90),
    "tinta": (90, 220, 230), "escritura": (255, 230, 120), "salida": (255, 200, 80), "foto": (230, 160, 255),
    "interactivo": (180, 255, 120), "plataforma": (160, 255, 200),
}


def functional_map(img2x, zones, k=2):
    im = img2x.convert("RGBA").copy()
    ov = Image.new("RGBA", im.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(ov)
    f = ImageFont.truetype(FONT_GOTHIC, 15)
    for name, z in zones.items():
        x0, y0, x1, y1 = [v * k for v in z["rect"]]
        key = name.split(":")[0]
        c = ZONE_COLORS.get(key, (255, 255, 255))
        d.rectangle([x0, y0, x1, y1], fill=c + (46,), outline=c + (230,), width=2)
        label = name.replace(":", " ")
        tw = d.textlength(label, font=f)
        d.rectangle([x0 + 2, y0 + 2, x0 + 8 + tw, y0 + 21], fill=(10, 14, 20, 200))
        d.text((x0 + 5, y0 + 3), label, font=f, fill=c + (255,))
    im.alpha_composite(ov)
    return im


def palette_of(arr, n=16):
    rgb = arr[..., :3].reshape(-1, 3)
    a = arr[..., 3].reshape(-1)
    rgb = rgb[a > 0]
    q = (rgb // 12) * 12 + 6
    keys, counts = np.unique(q, axis=0, return_counts=True)
    order = np.argsort(-counts)
    picked = []
    for i in order:
        c = keys[i]
        if all(np.abs(c.astype(int) - p).sum() > 54 for p in picked):
            picked.append(c.astype(int))
        if len(picked) >= n:
            break
    picked.sort(key=lambda c: 0.3 * c[0] + 0.59 * c[1] + 0.11 * c[2])
    return [hexs(c) for c in picked], int(len(keys))


def layer_sheet(scene, k=1):
    thumbs = []
    f = ImageFont.truetype(FONT_GOTHIC, 12)
    tw, th = scene.w // 2, scene.h // 2
    cols = 4
    used = [(key, label) for key, label in LAYER_ORDER if scene.layers[key].a[..., 3].any()]
    rows = (len(used) + cols - 1) // cols
    sheet = Image.new("RGBA", (cols * (tw + 8) + 8, rows * (th + 26) + 8), (22, 26, 34, 255))
    d = ImageDraw.Draw(sheet)
    for i, (key, label) in enumerate(used):
        r, c = divmod(i, cols)
        x, y = 8 + c * (tw + 8), 8 + r * (th + 26)
        # fondo ajedrezado para ver transparencia
        chk = Image.new("RGBA", (tw, th), (60, 64, 72, 255))
        cd = ImageDraw.Draw(chk)
        for yy in range(0, th, 8):
            for xx in range(0, tw, 8):
                if (xx // 8 + yy // 8) % 2:
                    cd.rectangle([xx, yy, xx + 7, yy + 7], fill=(78, 82, 90, 255))
        li = scene.layers[key].to_image().resize((tw, th), Image.NEAREST)
        chk.alpha_composite(li)
        sheet.alpha_composite(chk, (x, y))
        d.text((x, y + th + 4), f"{key[:2]} · {label}", font=f, fill=(230, 228, 220, 255))
    return sheet, [k for k, _ in used]


def export(scene, outdir, meta, mugi_x=None, variants=None):
    """escribe la propuesta en outdir. meta: dict con id, título, descripción, etc."""
    os.makedirs(os.path.join(outdir, "layers"), exist_ok=True)
    comp = scene.composite()
    base = comp.to_image()
    big = up(base, 2)
    save_png(base, os.path.join(outdir, "original_1x.png"))
    save_webp(big, os.path.join(outdir, "optimizada_2x.webp"))
    used = []
    for key, label in LAYER_ORDER:
        L = scene.layers[key]
        if L.a[..., 3].any():
            save_png(L.to_image(), os.path.join(outdir, "layers", key + ".png"))
            used.append(key)
    # animaciones
    anim_files = []
    for name, frames in scene.anims.items():
        fw, fh = frames[0].w, frames[0].h
        sheet = Image.new("RGBA", (fw * len(frames), fh), (0, 0, 0, 0))
        for i, fr in enumerate(frames):
            sheet.alpha_composite(fr.to_image(), (i * fw, 0))
        p = os.path.join(outdir, "layers", f"12_anim_{name}.png")
        save_png(sheet, p)
        anim_files.append({"name": name, "file": f"layers/12_anim_{name}.png", "frames": len(frames), "frameW": fw,
                           "frameH": fh, "fps": scene.meta.get("anim_fps", {}).get(name, 8),
                           "pos": scene.meta.get("anim_pos", {}).get(name, [0, 0])})
    os.makedirs(os.path.join(outdir, "preview"), exist_ok=True)
    mx = mugi_x if mugi_x is not None else scene.meta.get("mugi_x", 140) * 2
    pv = with_mugi(big, mx, ground=scene.meta.get("mugi_ground", GROUND_Y) * 2)
    save_webp(pv, os.path.join(outdir, "preview", "con_mugi.webp"))
    fm = functional_map(pv, scene.meta["zones"])
    save_webp(fm, os.path.join(outdir, "preview", "mapa_funcional.webp"))
    sh, _ = layer_sheet(scene)
    save_webp(sh, os.path.join(outdir, "preview", "capas.webp"))
    save_webp(up(base, 1).resize((base.width // 1, base.height // 1), Image.NEAREST), os.path.join(outdir, "preview", "mini_1x.webp"))
    pal, ncolors = palette_of(comp.a)
    meta = dict(meta)
    meta.update({
        "size_base": [scene.w, scene.h], "size_2x": [scene.w * 2, scene.h * 2], "ground_y_base": GROUND_Y,
        "layers": used, "animations": anim_files, "palette": pal, "unique_colors": ncolors,
        "zones": scene.meta["zones"], "mugi_preview_x_2x": mx, "mugi_ground": scene.meta.get("mugi_ground"),
        "files": {"original": "original_1x.png", "optimized": "optimizada_2x.webp",
                  "preview": "preview/con_mugi.webp", "map": "preview/mapa_funcional.webp",
                  "layers_sheet": "preview/capas.webp"},
    })
    if variants:
        meta["variants"] = variants
    with open(os.path.join(outdir, "metadata.json"), "w") as fh:
        json.dump(meta, fh, ensure_ascii=False, indent=1)
    return comp, meta


# ------------------------------------------------ variantes de tinta
PAPER = (226, 218, 200)


def ink_loss(comp, scene, seed=1, strength=0.85, erase_rect=None):
    """versión desteñida: desatura hacia sepia, manchas de papel sin tinta y hueco tramado"""
    L = Layer(comp.w, comp.h)
    L.a = comp.a.copy()
    rgb = L.a[..., :3].astype(float)
    l = (0.3 * rgb[..., 0] + 0.59 * rgb[..., 1] + 0.11 * rgb[..., 2])[..., None]
    sep = np.concatenate([l * 1.02 + 18, l * 0.97 + 14, l * 0.86 + 8], -1) * 0.72 + np.array(PAPER) * 0.28
    rgb = rgb * (1 - strength) + sep * strength
    L.a[..., :3] = np.clip(rgb, 0, 255).astype(np.uint8)
    n = vnoise2(comp.w, comp.h, 18, seed, 3)
    th = np.tile(BAYER, (comp.h // 4 + 1, comp.w // 4 + 1))[:comp.h, :comp.w]
    patch = (n - 0.58) * 6
    L.fill((patch > th) & (patch > 0), PAPER)
    L.fill(((patch > 0) & (patch < 0.25) & (patch > th * 0.25)), (176, 168, 150))
    if erase_rect:
        x0, y0, x1, y1 = erase_rect
        m = L.mrect(x0, y0, x1, y1)
        L.dither(m, PAPER, (240, 234, 220), 0.4)
        o = outline_of(m)
        xs = np.arange(comp.w)[None, :] * np.ones((comp.h, 1))
        L.fill(o & ((xs.astype(int) // 3) % 2 == 0), (120, 110, 96))
    return L


def restored(comp, scene, seed=2, door_rect=None, glowc=(143, 230, 214)):
    L = Layer(comp.w, comp.h)
    L.a = comp.a.copy()
    rgb = L.a[..., :3].astype(float)
    mean = rgb.mean(-1, keepdims=True)
    rgb = mean + (rgb - mean) * 1.08
    L.a[..., :3] = np.clip(rgb, 0, 255).astype(np.uint8)
    import random as _r
    rng = _r.Random(seed)
    from elem import glow, ink_motes
    if door_rect:
        x0, y0, x1, y1 = door_rect
        glow(L, (x0 + x1) / 2, (y0 + y1) / 2, (x1 - x0) * 0.9, glowc, 110, 5, ry=(y1 - y0) * 0.75)
        m = L.mrect(x0, y0, x1, y1)
        L.fill(outline_of(m), lt(glowc, 0.4))
        L.fill(outline_of(erode(m, 2)), glowc)
    ink_motes(L, rng, 70, [glowc, (242, 196, 109), (244, 241, 233)], (0, 20, comp.w, comp.h - 30))
    return L


def combat_preview(img2x, meta):
    """vista de combate de prueba: Mugi, un monstruo de tinta genérico (maqueta), proyectil y el lienzo vacío"""
    from PIL import ImageDraw
    z = meta.get("zones", {})
    gy = (meta.get("mugi_ground") or GROUND_Y) * 2
    mx = meta.get("mugi_preview_x_2x", 280)
    im = with_mugi(img2x, mx, ground=gy)
    d = ImageDraw.Draw(im, "RGBA")
    en = z.get("enemigo", {}).get("rect")
    if en:
        x0, y0, x1, y1 = [v * 2 for v in en]
        cx, cy = (x0 + x1) / 2, y1 - 60
        d.ellipse([cx - 52, cy - 48, cx + 52, cy + 56], fill=(11, 15, 22, 235))
        for k in range(7):
            a = k / 7 * 6.283
            d.ellipse([cx + 50 * math.cos(a) - 14, cy + 46 * math.sin(a) - 12, cx + 50 * math.cos(a) + 14, cy + 46 * math.sin(a) + 12], fill=(11, 15, 22, 235))
        for s in (-1, 1):
            d.ellipse([cx + s * 18 - 9, cy - 16, cx + s * 18 + 9, cy + 2], fill=(244, 241, 233, 255))
            d.ellipse([cx + s * 18 - 3, cy - 10, cx + s * 18 + 3, cy - 4], fill=(11, 15, 22, 255))
        # barra de vida
        d.rectangle([cx - 60, y0 - 4, cx + 60, y0 + 6], fill=(20, 24, 32, 220))
        d.rectangle([cx - 58, y0 - 2, cx + 20, y0 + 4], fill=(232, 115, 74, 255))
        # proyectil de tinta desde el pincel
        sx, sy = mx + 60, gy - 90
        for i in range(10):
            t = i / 9
            px, py = sx + (cx - 60 - sx) * t, sy + (cy - sy) * t
            r = 4 + 10 * t
            d.ellipse([px - r, py - r, px + r, py + r], fill=(143, 217, 203, int(80 + 150 * t)))
    w = z.get("escritura", {}).get("rect")
    if w:
        x0, y0, x1, y1 = [v * 2 for v in w]
        cxw, cyw = (x0 + x1) / 2, (y0 + y1) / 2
        hw = min(150, (x1 - x0) / 2)
        hh = min(90, max(50, (y1 - y0) / 2))
        d.rounded_rectangle([cxw - hw, cyw - hh, cxw + hw, cyw + hh], 10, fill=(241, 228, 207, 215), outline=(142, 217, 203, 255), width=3)
        f = ImageFont.truetype(FONT_GOTHIC, 16)
        d.text((cxw - hw + 10, cyw - hh + 8), "lienzo de escritura (vacío)", font=f, fill=(34, 49, 67, 255))
    # corazones
    for i in range(3):
        d.ellipse([20 + i * 30, 18, 40 + i * 30, 38], fill=(242, 166, 90, 255))
    return im
