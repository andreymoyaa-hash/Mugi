"""Hoja guía de un ciclo de dos pasos hecha con los dibujos reales (primer paso) y el cambio de tono
(segundo paso, como boceto). Para adjuntarla a Gemini como guía de poses.
uso: python3 guia-dos-pasos.py hoja.webp n suelo frames(ej 1,2,3,4) salida.png titulo"""
import sys
from PIL import Image, ImageDraw, ImageFont, ImageEnhance
import numpy as np
hoja, n, suelo, fr, out, titulo = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), [int(x)-1 for x in sys.argv[4].split(',')], sys.argv[5], sys.argv[6]
F = lambda s: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', s)
im = Image.open(hoja).convert('RGBA'); cel = [im.crop((k*384, 0, k*384+384, 384)) for k in range(n)]
def tono(c):
    a = np.asarray(c).astype(float); al = a[..., 3] > 0
    ys, xs = np.nonzero(al); top, izq, der = ys.min(), xs.min(), xs.max()
    y0 = int(suelo - (suelo-top)*0.17); xa = int(izq + (der-izq)*0.38)
    reg = al[y0:suelo+1, xa:der+1]; yy, xx = np.nonzero(reg); cx = xx.mean()+xa if len(xx) else (izq+der)/2
    lum = 0.3*a[..., 0]+0.59*a[..., 1]+0.11*a[..., 2]
    for y in range(y0, min(384, suelo+2)):
        for x in range(xa, der+1):
            if al[y, x] and lum[y, x] >= 35:
                f = 0.78 if x > cx else 1.16; a[y, x, :3] = np.minimum(255, a[y, x, :3]*f)
    return Image.fromarray(a.astype(np.uint8), 'RGBA')
nombres = ['CONTACTO', 'BAJADA', 'PASO', 'IMPULSO']
CW, CH = 300, 330
W = CW*8; H = CH + 300
S = Image.new('RGB', (W, H), (247, 239, 225)); d = ImageDraw.Draw(S)
d.text((20, 14), titulo, font=F(30), fill=(27, 20, 48))
d.text((20, 54), 'Cuadros 1-4: dibujo real (primer paso, pierna cercana adelante).  Cuadros 5-8: BOCETO con el tono cambiado (segundo paso, pierna lejana adelante). Pedí a Gemini que dibuje 5-8 de verdad.', font=F(16), fill=(91, 74, 110))
alturas = []
for i in range(8):
    c = cel[fr[i % 4]]; c = c if i < 4 else tono(c)
    bb = c.getbbox(); alturas.append(bb[1])
    x0 = i*CW
    d.rectangle([x0+6, 90, x0+CW-6, 90+CH+30], fill=(255, 250, 242) if i < 4 else (240, 232, 246), outline=(200, 185, 160), width=2)
    t = c.crop((20, 20, 364, 384)).resize((CW-70, int((CW-70)*364/344)), Image.NEAREST)
    S.paste(t, (x0+35, 142), t)
    y = 90+CH-10
    d.text((x0+14, 98), f'{i+1}  {nombres[i % 4]}', font=F(20), fill=(27, 20, 48))
    d.text((x0+14, 124), 'adelante: ' + ('pierna CERCANA (clara)' if i < 4 else 'pierna LEJANA (oscura)'), font=F(13), fill=(91, 74, 110) if i < 4 else (110, 60, 140))
# curva de altura del cuerpo
gy = 90+CH+50; d.text((20, gy-4), 'Altura del cuerpo (más alto = arriba): dos subidas por ciclo', font=F(16), fill=(27, 20, 48))
mn, mx = min(alturas), max(alturas)
pts = [(i*CW+CW/2, gy+110 - (mx-a)/(max(1, mx-mn))*70) for i, a in enumerate(alturas)]
d.line(pts + [(W-10, pts[0][1])], fill=(240, 138, 36), width=5)
for p in pts: d.ellipse([p[0]-7, p[1]-7, p[0]+7, p[1]+7], fill=(27, 20, 48))
d.text((20, H-34), 'Reglas: el brazo libre va al revés que la pierna del mismo lado · la cabeza no cambia de tamaño · cola y ropa llegan un cuadro tarde · el pie de apoyo no se desliza.', font=F(15), fill=(91, 74, 110))
S.save(out); print('ok', out, S.size)
