"""
pxl.py · Núcleo de dibujo pixel art para los escenarios de Mugi Aprende Japonés.

Todo se dibuja a resolución base (por defecto 640x270) en capas RGBA de numpy
y se exporta a 2x con vecino más cercano (1280x540), que coincide con el lienzo
lógico del juego (960x540 de alto 540, suelo en y=440 lógico = y=220 base).
Sin antialias, sin desenfoque. Degradados con tramado Bayer 4x4.
"""
import math, random, json, os
import numpy as np
from PIL import Image, ImageDraw, ImageFont

BAYER = (np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]], float) + 0.5) / 16.0
GROUND_Y = 220  # suelo base (y=440 lógico)
FONT_PX = "/usr/share/fonts/opentype/unifont/unifont_jp.otf"
FONT_GOTHIC = "/usr/share/fonts/opentype/ipafont-gothic/ipag.ttf"

LAYER_ORDER = [
    ("01_cielo", "Cielo"),
    ("02_paisaje_lejano", "Paisaje lejano"),
    ("03_arquitectura_lejana", "Arquitectura lejana"),
    ("04_arquitectura_principal", "Arquitectura principal"),
    ("05_vegetacion", "Vegetación"),
    ("06_elementos_intermedios", "Elementos intermedios"),
    ("07_superficie", "Superficie transitable"),
    ("08_interactivos", "Objetos interactivos"),
    ("09_primer_plano", "Primer plano"),
    ("10_iluminacion", "Iluminación ambiental"),
    ("11_atmosfera", "Efectos atmosféricos"),
]


# ---------------------------------------------------------------- color
def C(h):
    h = h.lstrip("#")
    return (int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16))


def hexs(c):
    return "#%02X%02X%02X" % tuple(int(v) for v in c[:3])


def mix(a, b, t):
    return tuple(int(round(a[i] + (b[i] - a[i]) * t)) for i in range(3))


COOL = (28, 30, 52)
WARM = (255, 238, 196)


def dk(c, t=0.25, cool=COOL):
    """oscurece con desplazamiento de tono hacia frío"""
    return mix(c, cool, t)


def lt(c, t=0.25, warm=WARM):
    """aclara con desplazamiento hacia cálido"""
    return mix(c, warm, t)


def ramp(c, n=5, span=0.55, cool=COOL, warm=WARM):
    """rampa de n tonos de oscuro a claro alrededor de c"""
    out = []
    for i in range(n):
        t = (i / (n - 1)) * 2 - 1
        out.append(dk(c, -t * span, cool) if t < 0 else lt(c, t * span * 0.8, warm))
    return out


def desat(c, t):
    l = 0.3 * c[0] + 0.59 * c[1] + 0.11 * c[2]
    return mix(c, (l, l, l), t)


# ---------------------------------------------------------------- noise
def vnoise1(n, scale, rng, octaves=3):
    out = np.zeros(n)
    amp, tot = 1.0, 0
    for o in range(octaves):
        s = max(2, int(scale / (2 ** o)))
        pts = np.array([rng.random() for _ in range(n // s + 3)])
        xs = np.arange(n) / s
        i = xs.astype(int)
        f = xs - i
        f = (1 - np.cos(f * math.pi)) / 2
        out += amp * (pts[i] * (1 - f) + pts[i + 1] * f)
        tot += amp
        amp *= 0.5
    return out / tot


def vnoise2(w, h, scale, seed=0, octaves=2):
    rng = np.random.RandomState(seed)
    out = np.zeros((h, w))
    amp, tot = 1.0, 0
    for o in range(octaves):
        s = max(1, scale / (2 ** o))
        gw, gh = int(w / s) + 3, int(h / s) + 3
        g = rng.rand(gh, gw)
        ys = np.arange(h) / s
        xs = np.arange(w) / s
        yi, xi = ys.astype(int), xs.astype(int)
        yf, xf = ys - yi, xs - xi
        yf = (1 - np.cos(yf * math.pi)) / 2
        xf = (1 - np.cos(xf * math.pi)) / 2
        a = g[yi][:, xi]
        b = g[yi][:, xi + 1]
        c = g[yi + 1][:, xi]
        d = g[yi + 1][:, xi + 1]
        top = a * (1 - xf) + b * xf
        bot = c * (1 - xf) + d * xf
        out += amp * (top * (1 - yf[:, None]) + bot * yf[:, None])
        tot += amp
        amp *= 0.5
    return out / tot


# ---------------------------------------------------------------- layer
class Layer:
    def __init__(self, w, h):
        self.w, self.h = w, h
        self.a = np.zeros((h, w, 4), np.uint8)

    # --- masks
    def _mask(self, fn):
        m = Image.new("L", (self.w, self.h), 0)
        fn(ImageDraw.Draw(m))
        return np.array(m) > 127

    def mpoly(self, pts):
        return self._mask(lambda d: d.polygon([tuple(map(round, p)) for p in pts], fill=255))

    def mrect(self, x0, y0, x1, y1):
        m = np.zeros((self.h, self.w), bool)
        x0, x1 = max(0, int(x0)), min(self.w, int(x1))
        y0, y1 = max(0, int(y0)), min(self.h, int(y1))
        if x1 > x0 and y1 > y0:
            m[y0:y1, x0:x1] = True
        return m

    def mell(self, cx, cy, rx, ry):
        return self._mask(lambda d: d.ellipse([cx - rx, cy - ry, cx + rx, cy + ry], fill=255))

    def mline(self, pts, w=1):
        return self._mask(lambda d: d.line([tuple(map(round, p)) for p in pts], fill=255, width=w))

    # --- fills
    def fill(self, mask, c, alpha=255):
        if mask is None or not mask.any():
            return
        if alpha >= 255:
            self.a[mask, :3] = c[:3]
            self.a[mask, 3] = 255
        else:
            src = np.array(c[:3], float)
            sa = alpha / 255.0
            dst = self.a[mask].astype(float)
            da = dst[:, 3:4] / 255.0
            oa = sa + da * (1 - sa)
            rgb = (src * sa + dst[:, :3] * da * (1 - sa)) / np.maximum(oa, 1e-6)
            self.a[mask, :3] = rgb.astype(np.uint8)
            self.a[mask, 3] = (oa[:, 0] * 255).astype(np.uint8)

    def poly(self, pts, c, alpha=255):
        self.fill(self.mpoly(pts), c, alpha)

    def rect(self, x0, y0, x1, y1, c, alpha=255):
        self.fill(self.mrect(x0, y0, x1, y1), c, alpha)

    def ell(self, cx, cy, rx, ry, c, alpha=255):
        self.fill(self.mell(cx, cy, rx, ry), c, alpha)

    def line(self, pts, c, w=1, alpha=255):
        self.fill(self.mline(pts, w), c, alpha)

    def px(self, x, y, c, alpha=255):
        x, y = int(x), int(y)
        if 0 <= x < self.w and 0 <= y < self.h:
            if alpha >= 255:
                self.a[y, x, :3] = c[:3]
                self.a[y, x, 3] = 255
            else:
                m = np.zeros((self.h, self.w), bool)
                m[y, x] = True
                self.fill(m, c, alpha)

    def dither(self, mask, c1, c2, level):
        """mezcla c1/c2 con tramado: level 0 = todo c1, 1 = todo c2. level puede ser array HxW"""
        if not mask.any():
            return
        H, W = self.h, self.w
        th = np.tile(BAYER, (H // 4 + 1, W // 4 + 1))[:H, :W]
        lv = level if isinstance(level, np.ndarray) else np.full((H, W), level)
        sel = lv > th
        self.fill(mask & ~sel, c1)
        self.fill(mask & sel, c2)

    def grad(self, mask, stops, y0=None, y1=None, axis=0, offset=None):
        """degradado tramado con varias paradas (lista de colores) sobre mask"""
        H, W = self.h, self.w
        if axis == 0:
            a, b = (0 if y0 is None else y0), (H if y1 is None else y1)
            t = (np.arange(H)[:, None] - a) / max(1, (b - a)) * np.ones((1, W))
        else:
            a, b = (0 if y0 is None else y0), (W if y1 is None else y1)
            t = (np.arange(W)[None, :] - a) / max(1, (b - a)) * np.ones((H, 1))
        if offset is not None:
            t = t + offset
        t = np.clip(t, 0, 0.9999) * (len(stops) - 1)
        i = t.astype(int)
        f = t - i
        th = np.tile(BAYER, (H // 4 + 1, W // 4 + 1))[:H, :W]
        idx = np.where(f > th, i + 1, i)
        idx = np.clip(idx, 0, len(stops) - 1)
        for k, c in enumerate(stops):
            self.fill(mask & (idx == k), c)

    def paste(self, src, x, y):
        """src: Layer o array RGBA; composición alfa"""
        arr = src.a if isinstance(src, Layer) else src
        h, w = arr.shape[:2]
        x, y = int(x), int(y)
        sx0, sy0 = max(0, -x), max(0, -y)
        dx0, dy0 = max(0, x), max(0, y)
        ww = min(w - sx0, self.w - dx0)
        hh = min(h - sy0, self.h - dy0)
        if ww <= 0 or hh <= 0:
            return
        s = arr[sy0:sy0 + hh, sx0:sx0 + ww].astype(float)
        d = self.a[dy0:dy0 + hh, dx0:dx0 + ww].astype(float)
        sa = s[..., 3:4] / 255
        da = d[..., 3:4] / 255
        oa = sa + da * (1 - sa)
        rgb = (s[..., :3] * sa + d[..., :3] * da * (1 - sa)) / np.maximum(oa, 1e-6)
        out = np.concatenate([rgb, oa * 255], -1)
        self.a[dy0:dy0 + hh, dx0:dx0 + ww] = np.clip(out, 0, 255).astype(np.uint8)

    def alpha_mask(self):
        return self.a[..., 3] > 0

    # --- shading on existing pixels
    def recolor(self, mask, fn):
        """aplica fn(rgb_array Nx3)->Nx3 a los píxeles de mask con alfa"""
        m = mask & (self.a[..., 3] > 0)
        if m.any():
            self.a[m, :3] = np.clip(fn(self.a[m, :3].astype(float)), 0, 255).astype(np.uint8)

    def tint(self, mask, c, t):
        cc = np.array(c, float)
        self.recolor(mask, lambda x: x + (cc - x) * t)

    def text(self, x, y, s, c, size=16, font=FONT_PX, thresh=110, anchor="la"):
        f = ImageFont.truetype(font, size)
        m = Image.new("L", (self.w, self.h), 0)
        ImageDraw.Draw(m).text((x, y), s, font=f, fill=255, anchor=anchor)
        self.fill(np.array(m) > thresh, c)

    def to_image(self):
        return Image.fromarray(self.a, "RGBA")


# ------------------------------------------------------------ mask utils
def shift(m, dx, dy):
    o = np.zeros_like(m)
    H, W = m.shape
    xs0, xs1 = max(0, -dx), min(W, W - dx)
    ys0, ys1 = max(0, -dy), min(H, H - dy)
    o[ys0 + dy:ys1 + dy, xs0 + dx:xs1 + dx] = m[ys0:ys1, xs0:xs1]
    return o


def edge(m, dx, dy):
    """píxeles de m cuyo vecino en (dx,dy) está fuera"""
    return m & ~shift(m, -dx, -dy)


def outline_of(m):
    return m & ~(shift(m, 1, 0) & shift(m, -1, 0) & shift(m, 0, 1) & shift(m, 0, -1))


def erode(m, n=1):
    for _ in range(n):
        m = m & shift(m, 1, 0) & shift(m, -1, 0) & shift(m, 0, 1) & shift(m, 0, -1)
    return m


def dilate(m, n=1):
    for _ in range(n):
        m = m | shift(m, 1, 0) | shift(m, -1, 0) | shift(m, 0, 1) | shift(m, 0, -1)
    return m


def shade_form(L, mask, base, light=(-1, -1), hi=0.28, lo=0.32, outline=None, depth=1):
    """rellena mask con base; borde hacia la luz más claro, borde opuesto más oscuro.
    light = dirección hacia la fuente (-1,-1 = arriba a la izquierda)"""
    L.fill(mask, base)
    lx, ly = light
    far = mask & ~shift(mask, lx, ly)
    lit = mask & ~shift(mask, -lx, -ly) & ~far
    L.fill(lit, lt(base, hi))
    L.fill(far, dk(base, lo))
    if depth > 1:
        far2 = mask & ~shift(mask, 2 * lx, 2 * ly) & ~far & ~lit
        L.fill(far2, dk(base, lo * 0.5))
    if outline is not None:
        L.fill(outline_of(mask) & ~lit, outline)


# ------------------------------------------------------------- scene
class Scene:
    def __init__(self, w=640, h=270, seed=0):
        self.w, self.h = w, h
        self.seed = seed
        self.rng = random.Random(seed)
        self.layers = {k: Layer(w, h) for k, _ in LAYER_ORDER}
        self.anims = {}     # nombre -> lista de frames (Layer) + meta
        self.meta = {"zones": {}}

    def __getitem__(self, k):
        for key, _ in LAYER_ORDER:
            if key.startswith(k) or key[3:].startswith(k):
                return self.layers[key]
        raise KeyError(k)

    def composite(self, skip=(), bg=(0, 0, 0)):
        out = Layer(self.w, self.h)
        out.a[..., :3] = bg
        out.a[..., 3] = 255
        for k, _ in LAYER_ORDER:
            if k in skip:
                continue
            out.paste(self.layers[k], 0, 0)
        return out

    def zone(self, name, x0, y0, x1, y1, note=""):
        self.meta["zones"][name] = {"rect": [x0, y0, x1, y1], "note": note}


def up(img, k=2):
    return img.resize((img.width * k, img.height * k), Image.NEAREST)


def save_png(img, path):
    img.save(path, optimize=True)


def save_webp(img, path):
    img.save(path, "WEBP", lossless=True, quality=100, method=6)
