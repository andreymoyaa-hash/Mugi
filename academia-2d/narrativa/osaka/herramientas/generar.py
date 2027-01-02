"""Genera las viñetas del storyboard de Osaka (bocetos, no arte final).
Fondos: propuestas E de art-development cuando existen; el resto se dibuja con formas simples.
Personajes: recortes de 12_Pruebas y del repo. Jefes: siluetas de boceto dibujadas con formas.
uso: python3 generar.py <salida>"""
import sys, os, re, math, random
from PIL import Image, ImageDraw, ImageFont, ImageEnhance, ImageFilter

OUT = sys.argv[1]; os.makedirs(OUT, exist_ok=True)
W, H = 640, 360
BG = os.environ.get('MUGI_FONDOS', 'art-development/backgrounds')
FJ = ImageFont.truetype('/usr/share/fonts/opentype/ipafont-gothic/ipag.ttf', 20)
def fj(n): return ImageFont.truetype('/usr/share/fonts/opentype/ipafont-gothic/ipag.ttf', n)
try:
    FL = lambda n: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', n)
    FL(10)
except Exception:
    FL = fj

def hoja(path, n):
    im = Image.open(path).convert('RGBA'); return [im.crop((k*384, 0, k*384+384, 384)) for k in range(n)]
A = os.environ.get('MUGI_ASSETS', 'pruebas/laboratorio-v03/assets/')
MW = hoja(A+'mugi_walk_v14.webp', 12); MS = hoja(A+'mugi_walk_sinpincel.webp', 8)
SW = hoja(A+'sumi_walk_v01.webp', 12); SN = hoja(A+'sumi_walk_nueva.webp', 8)
MR = hoja(A+'mugi_reacciones.webp', 4); MV = hoja(A+'mugi_victoria.webp', 4); SC = hoja(A+'sumi_cartel.webp', 4)
MI = hoja(A+'mugi_idle_v14.webp', 16)

def fondo_archivo(loc):
    p = f'{BG}/{loc}/proposal-e/original_1x.png'
    im = Image.open(p).convert('RGB').resize((W, int(270*W/640)), Image.NEAREST)
    c = Image.new('RGB', (W, H), (20, 16, 32)); c.paste(im, (0, H-im.size[1]));
    # cielo extendido arriba
    top = im.crop((0, 0, W, 2)).resize((W, H-im.size[1]))
    c.paste(top, (0, 0)); return c

def grad(c1, c2):
    im = Image.new('RGB', (W, H)); d = ImageDraw.Draw(im)
    for y in range(H):
        t = y/H; d.line([(0, y), (W, y)], fill=tuple(int(c1[i]*(1-t)+c2[i]*t) for i in range(3)))
    return im

def fondo_dibujado(tipo):
    if tipo == 'kuromon':
        im = grad((250, 214, 160), (120, 80, 60)); d = ImageDraw.Draw(im)
        d.polygon([(0, 0), (W, 0), (W, 60), (0, 60)], fill=(70, 60, 70))
        for x in range(0, W, 80): d.line([(x, 0), (x+40, 60)], fill=(110, 100, 110), width=3)
        for i, x in enumerate(range(10, W, 125)):
            d.rectangle([x, 150, x+110, 280], fill=(150, 90, 60)); d.rectangle([x, 130, x+110, 152], fill=[(200, 60, 50), (40, 90, 160), (230, 180, 40), (60, 140, 90), (200, 60, 50)][i % 5])
            for j in range(5): d.ellipse([x+8+j*20, 200, x+24+j*20, 214], fill=(240, 200, 90) if i % 2 else (200, 210, 220))
        d.rectangle([0, 280, W, H], fill=(90, 70, 60))
    elif tipo == 'nakanoshima':
        im = grad((255, 200, 170), (120, 150, 190)); d = ImageDraw.Draw(im)
        d.rectangle([340, 110, 600, 240], fill=(170, 80, 60)); d.ellipse([430, 70, 510, 150], fill=(90, 130, 120)); d.rectangle([430, 110, 510, 150], fill=(170, 80, 60))
        for x in range(352, 600, 28): d.rectangle([x, 150, x+14, 190], fill=(250, 230, 200))
        d.rectangle([0, 240, W, 290], fill=(100, 150, 200));
        for x in range(0, W, 30): d.line([(x, 262), (x+14, 262)], fill=(180, 210, 240), width=2)
        for x in range(20, 320, 26): d.ellipse([x, 218, x+20, 238], fill=(230, 120, 160)); d.rectangle([x+8, 236, x+11, 245], fill=(60, 110, 60))
        d.rectangle([0, 290, W, H], fill=(120, 110, 100))
    elif tipo == 'shitennoji':
        im = grad((250, 190, 140), (150, 120, 150)); d = ImageDraw.Draw(im)
        cx = 420
        for k in range(5):
            y = 70+k*40; w = 150-k*18
            d.polygon([(cx-w, y+30), (cx+w, y+30), (cx+w-30, y+12), (cx-w+30, y+12)], fill=(60, 50, 60))
            d.rectangle([cx-w+40, y+30, cx+w-40, y+52], fill=(200, 70, 50))
        d.line([(cx, 20), (cx, 82)], fill=(180, 150, 60), width=5)
        d.rectangle([0, 270, W, H], fill=(210, 200, 180))
    elif tipo == 'umeda':
        im = grad((130, 180, 230), (250, 210, 170)); d = ImageDraw.Draw(im)
        for x in range(0, W, 46): d.rectangle([x, 230 - (x*37 % 90), x+40, 300], fill=(110, 120, 150))
        d.rectangle([300, 40, 380, 300], fill=(190, 200, 215)); d.rectangle([440, 40, 520, 300], fill=(190, 200, 215))
        d.rectangle([300, 40, 520, 70], fill=(170, 180, 200)); d.ellipse([385, 30, 435, 80], outline=(120, 130, 160), width=6)
        for y in range(80, 300, 12): d.line([(304, y), (376, y)], fill=(150, 170, 200)); d.line([(444, y), (516, y)], fill=(150, 170, 200))
        d.rectangle([0, 300, W, H], fill=(80, 90, 110))
    elif tipo == 'sumiyoshi':
        im = grad((230, 240, 220), (140, 170, 150)); d = ImageDraw.Draw(im)
        for x in range(0, W, 70): d.polygon([(x, 200), (x+35, 90), (x+70, 200)], fill=(50, 110, 70))
        d.rectangle([0, 250, W, H], fill=(100, 150, 170))
        d.arc([140, 150, 500, 390], 200, 340, fill=(200, 60, 50), width=14)
        for x in range(170, 480, 30): d.line([(x, 210 + abs(x-320)**1.5/60), (x, 250)], fill=(200, 60, 50), width=4)
    elif tipo == 'tren':
        im = grad((255, 200, 150), (120, 100, 160)); d = ImageDraw.Draw(im)
        for x in range(0, W, 90): d.polygon([(x, 230), (x+60, 150), (x+120, 230)], fill=(90, 80, 120))
        d.rectangle([40, 210, 600, 260], fill=(230, 230, 235)); d.rectangle([40, 240, 600, 248], fill=(240, 140, 40))
        for x in range(60, 600, 60): d.rectangle([x, 216, x+40, 236], fill=(120, 160, 200))
        d.rectangle([0, 262, W, H], fill=(70, 60, 80))
    elif tipo == 'album':
        im = Image.new('RGB', (W, H), (120, 90, 70)); d = ImageDraw.Draw(im)
        d.rectangle([60, 30, 580, 330], fill=(235, 225, 205)); d.line([(320, 30), (320, 330)], fill=(180, 160, 140), width=4)
        for (x, y) in [(90, 60), (350, 60), (90, 200), (350, 200)]: d.rectangle([x, y, x+200, y+110], fill=(150, 150, 155), outline=(255, 255, 255), width=5)
    return im

FONDOS = {'O0': ('album', None), 'O1': (None, 'location-001-estacion-de-osaka'), 'O2': (None, 'location-002-dotonbori'),
          'O3': ('kuromon', None), 'O4': ('nakanoshima', None), 'O5': ('shitennoji', None), 'O6': ('umeda', None),
          'O7': (None, 'location-004-shinsekai'), 'O8': ('sumiyoshi', None), 'O9': (None, 'location-005-acuario-kaiyukan'),
          'O10': (None, 'location-003-castillo-de-osaka')}
COLOR = {'O1': (240, 138, 36), 'O2': (40, 60, 140), 'O3': (240, 200, 40), 'O4': (240, 140, 180), 'O5': (210, 70, 40),
         'O6': (130, 190, 240), 'O7': (150, 80, 200), 'O8': (60, 140, 80), 'O9': (110, 200, 230), 'O10': (250, 250, 250), 'O0': (200, 200, 200)}
FILA = {'O1': 'かきくけこ', 'O2': 'さしすせそ', 'O3': 'たちつてと', 'O4': 'なにぬねの', 'O5': 'はひふへほ', 'O6': 'まみむめも',
        'O7': 'やゆよ ゃゅょ', 'O8': 'らりるれろ', 'O9': 'わ を ん', 'O10': 'が ざ だ ば ぱ', 'O0': 'あいうえお'}
JEFE = {'O1': 'reloj', 'O2': 'platos', 'O3': 'rallador', 'O4': 'tela', 'O5': 'gong', 'O6': 'biombo', 'O7': 'zapatos',
        'O8': 'koto', 'O9': 'aljaba', 'O10': 'mascaras'}

def pegar(base, spr, x, suelo, alto, voltear=False, brillo=1.0):
    bb = spr.getbbox(); s = alto / (bb[3]-bb[1])
    im = spr.resize((int(384*s), int(384*s)), Image.NEAREST)
    if voltear: im = im.transpose(Image.FLIP_LEFT_RIGHT)
    if brillo != 1.0: im = ImageEnhance.Brightness(im).enhance(brillo)
    base.paste(im, (int(x - im.size[0]/2), int(suelo - bb[3]*s)), im)

def jefe(d, tipo, cx, cy, r, color):
    ink = (26, 20, 40); col = color
    d.ellipse([cx-r*1.2, cy+r*0.9, cx+r*1.2, cy+r*1.2], fill=(25, 20, 35))
    if tipo == 'reloj':
        d.ellipse([cx-r, cy-r, cx+r, cy+r], fill=col, outline=ink, width=6); d.line([(cx, cy), (cx-r*0.6, cy-r*0.3)], fill=ink, width=6); d.line([(cx, cy), (cx, cy-r*0.75)], fill=ink, width=4)
    elif tipo == 'platos':
        for k in range(5): d.ellipse([cx-r+k*4, cy+r*0.6-k*r*0.4, cx+r-k*4, cy+r*0.9-k*r*0.4], fill=col, outline=ink, width=4)
        d.line([(cx+r, cy+r), (cx+r*1.3, cy-r*1.2)], fill=(200, 200, 210), width=6)
    elif tipo == 'rallador':
        d.polygon([(cx-r*0.6, cy+r), (cx+r*0.6, cy+r), (cx+r*0.4, cy-r), (cx-r*0.4, cy-r)], fill=col, outline=ink)
        for k in range(8): d.line([(cx-r*0.5+k*r*0.14, cy-r), (cx-r*0.7+k*r*0.2, cy-r*1.5)], fill=ink, width=3)
    elif tipo == 'tela':
        pts = [(cx-r*2+k*r*0.2, cy + math.sin(k/2)*r*0.5) for k in range(21)]
        d.line(pts, fill=col, width=int(r*0.5)); d.line(pts, fill=ink, width=2)
    elif tipo == 'gong':
        d.rectangle([cx-r*1.1, cy-r*1.3, cx+r*1.1, cy-r*1.1], fill=ink); d.ellipse([cx-r, cy-r, cx+r, cy+r], fill=col, outline=ink, width=6); d.ellipse([cx-r*0.3, cy-r*0.3, cx+r*0.3, cy+r*0.3], outline=ink, width=4)
    elif tipo == 'biombo':
        for k in range(4): d.polygon([(cx-r*1.2+k*r*0.6, cy-r), (cx-r*0.6+k*r*0.6, cy-r*(0.8 if k % 2 else 1)), (cx-r*0.6+k*r*0.6, cy+r), (cx-r*1.2+k*r*0.6, cy+r*(0.8 if k % 2 else 1))], fill=col, outline=ink)
    elif tipo == 'zapatos':
        for dx in (-r*0.7, r*0.5): d.rounded_rectangle([cx+dx-r*0.5, cy, cx+dx+r*0.6, cy+r*0.6], 12, fill=col, outline=ink, width=4)
    elif tipo == 'koto':
        d.rounded_rectangle([cx-r*1.8, cy-r*0.3, cx+r*1.8, cy+r*0.3], 14, fill=col, outline=ink, width=5)
        for k in range(6): d.line([(cx-r*1.7, cy-r*0.2+k*r*0.08), (cx+r*1.7, cy-r*0.2+k*r*0.08)], fill=(250, 240, 220), width=1)
    elif tipo == 'aljaba':
        d.rounded_rectangle([cx-r*0.35, cy-r, cx+r*0.35, cy+r], 20, fill=col, outline=ink, width=5)
        for k in range(3): d.line([(cx-r*0.2+k*r*0.2, cy-r), (cx-r*0.3+k*r*0.3, cy-r*1.5)], fill=ink, width=3)
    elif tipo == 'mascaras':
        for k, (ox, oy) in enumerate([(-1, 0), (1, 0), (0, -0.9), (0, 0.9), (0, 0)]):
            d.ellipse([cx+ox*r*0.8-r*0.6, cy+oy*r*0.8-r*0.7, cx+ox*r*0.8+r*0.6, cy+oy*r*0.8+r*0.7], fill=col if k == 4 else (230, 225, 215), outline=ink, width=4)
    # brazos de tinta y ojo menta (lenguaje del canon)
    d.line([(cx-r*0.9, cy+r*0.2), (cx-r*1.6, cy+r*0.9)], fill=ink, width=7); d.line([(cx+r*0.9, cy+r*0.2), (cx+r*1.6, cy+r*0.7)], fill=ink, width=7)
    d.ellipse([cx-r*0.18, cy-r*0.55, cx+r*0.18, cy-r*0.2], fill=(125, 224, 192), outline=ink, width=3)

def velo(im, rgba):
    capa = Image.new('RGBA', im.size, rgba); im.alpha_composite(capa); return ImageDraw.Draw(im, 'RGBA')

def gris(im, cuanto=0.85):
    return ImageEnhance.Color(im).enhance(1-cuanto)

def vineta(esc, titulo, lugar, n):
    tipo, loc = FONDOS[lugar]
    im = fondo_archivo(loc) if loc else fondo_dibujado(tipo)
    im = im.convert('RGBA'); d = ImageDraw.Draw(im, 'RGBA')
    suelo = H - 24 if loc else 300
    col = COLOR[lugar]
    if lugar == 'O0':
        if n == 1:
            d.rectangle([90, 60, 290, 170], fill=(120, 120, 125), outline=(255, 255, 255), width=5); d.text((120, 95), 'おおさか', font=fj(34), fill=(235, 235, 235))
            pegar(im, MR[2], 470, 340, 150)
        elif n == 2:
            im = fondo_dibujado('tren').convert('RGBA'); d = ImageDraw.Draw(im, 'RGBA'); d.text((230, 80), 'あ い う え お', font=fj(34), fill=(40, 30, 60))
        else:
            im = fondo_dibujado('tren').convert('RGBA'); d = ImageDraw.Draw(im, 'RGBA')
            d = velo(im, (30, 20, 40, 90)); pegar(im, MI[0], 230, 330, 190); pegar(im, SC[2], 420, 330, 190)
    elif n == 1:
        pegar(im, SN[0], 330, suelo, 110); pegar(im, MS[0], 250, suelo, 104)
    elif n == 2:
        im = gris(im.convert('RGB'), 0.8).convert('RGBA'); d = ImageDraw.Draw(im, 'RGBA')
        d.rounded_rectangle([200, 60, 440, 130], 10, fill=(240, 235, 225), outline=(30, 20, 40), width=4)
        fila = FILA[lugar].split()[0] if ' ' in FILA[lugar] else FILA[lugar]
        d.text((218, 74), ('_ ' * min(5, len(fila.replace(' ', '')))).strip(), font=fj(38), fill=(60, 50, 70))
        pegar(im, MR[3], 330, suelo, 120); pegar(im, SN[0], 440, suelo, 112)
        d.ellipse([560, 20, 620, 80], fill=col + (255,), outline=(30, 20, 40), width=3); d.line([(560, 80), (620, 20)], fill=(30, 20, 40), width=4)
    elif n == 3:
        d = velo(im, (20, 14, 30, 110))
        d.rounded_rectangle([40, 40, 420, 300], 14, fill=(40, 70, 55), outline=(120, 90, 60), width=10)
        d.text((62, 110), FILA[lugar], font=fj(52 if len(FILA[lugar]) <= 5 else 40), fill=(245, 245, 235))
        pegar(im, SC[2], 520, 340, 230)
    elif n == 4:
        pegar(im, MR[0], 200, suelo, 120); pegar(im, SC[1], 300, suelo, 124)
        d.rounded_rectangle([400, 110, 480, suelo], 20, fill=(90, 80, 110))
        d.ellipse([405, 60, 475, 130], fill=(90, 80, 110))
        for k, txt in enumerate(['Ayudar', 'Seguir']):
            d.rounded_rectangle([140+k*200, 30, 320+k*200, 80], 14, fill=(252, 247, 238), outline=(30, 20, 40), width=4)
            d.text((170+k*200, 42), txt, font=FL(24), fill=(30, 20, 40))
    elif n == 5:
        d = velo(im, (10, 6, 20, 120))
        jefe(d, JEFE[lugar], 430, suelo-130, 70, col)
        pegar(im, MR[1], 180, suelo, 130); pegar(im, SN[3], 80, suelo, 112, brillo=0.85)
    elif n == 6:
        burst = Image.new('RGBA', (W, H), (0, 0, 0, 0)); bd = ImageDraw.Draw(burst)
        for k in range(24):
            a = k/24*math.tau; bd.polygon([(320, 180), (320+math.cos(a)*700, 180+math.sin(a)*700), (320+math.cos(a+0.12)*700, 180+math.sin(a+0.12)*700)], fill=col+(70,))
        im.alpha_composite(burst); d = ImageDraw.Draw(im, 'RGBA')
        pegar(im, MV[1], 280, suelo, 132); pegar(im, SC[1], 390, suelo, 128)
        d.ellipse([500, 30, 600, 130], outline=(30, 20, 40), width=5); d.text((525, 55), '済', font=fj(44), fill=(200, 40, 40))
    else:  # O10-07 y O10-08
        if n == 7:
            pegar(im, MV[3], 300, suelo, 120); pegar(im, SC[3], 400, suelo, 124)
            for k, c in enumerate(COLOR.values()):
                d.ellipse([30+k*55, 20, 70+k*55, 60], fill=c+(255,), outline=(30, 20, 40), width=2)
        else:
            im = fondo_dibujado('album').convert('RGBA'); d = ImageDraw.Draw(im, 'RGBA')
            loc = fondo_archivo('location-003-castillo-de-osaka').resize((200, 110)); im.paste(loc, (90, 60))
            d.text((380, 100), 'きょうと', font=fj(30), fill=(235, 235, 235)); d.line([(320, 30), (320, 330)], fill=(125, 224, 192), width=6)
    # franja del título
    d = ImageDraw.Draw(im, 'RGBA')
    barra = Image.new('RGBA', (W, 26), (20, 14, 34, 220)); im.alpha_composite(barra, (0, H-26)); d = ImageDraw.Draw(im, 'RGBA')
    d.text((10, H-23), f'{esc}  {titulo}', font=fj(17), fill=(255, 255, 255))
    return im.convert('RGB')

texto = open(sys.argv[2], encoding='utf8').read()
escenas = re.findall(r'^\*\*(O\d+-\d+) · (.+?)\*\* — (.*)$', texto, re.M)
for esc, titulo, resto in escenas:
    lugar, n = esc.split('-'); n = int(n)
    im = vineta(esc, titulo, lugar, n)
    im.save(f'{OUT}/{esc}.webp', 'WEBP', quality=82)
print(len(escenas), 'viñetas')
