r"""Separa las piezas de la pose v05 y calcula el ciclo de caminata.

Uso, desde esta carpeta:  ..\..\..\herramientas\graphify-env\Scripts\python.exe construir.py
Lee la pose original (no la modifica) y escribe ..\art\*.png y ..\ciclo.js.
"""
import json, math, pathlib
import numpy as np
from png import leer, escribir

AQUI = pathlib.Path(__file__).resolve().parent
ART = AQUI.parent / 'art'
ART.mkdir(exist_ok=True)
SRC = leer(AQUI.parents[2] / 'assets/propuestas/sumi_pose_caminata_v05/sumi_pose_caminata_v05.png')
H, W = SRC.shape[:2]
SRC[SRC[..., 3] < 128] = 0
SRC[SRC[..., 3] >= 128, 3] = 255
Y, X = np.mgrid[0:H, 0:W]
R, G, B, A = (SRC[..., i].astype(int) for i in range(4))
OP = A > 0
OSCURO = OP & (R + G + B < 200)
VERDE = OP & (G > R + 4)


def poli(*pts, x=X, y=Y):
    m = np.zeros(np.shape(x), bool)
    for (x0, y0), (x1, y1) in zip(pts, pts[1:] + pts[:1]):
        if y0 != y1:
            m ^= ((y0 <= y) != (y1 <= y)) & (x < (x1 - x0) * (y - y0) / (y1 - y0) + x0)
    return m


def color(x0, y0, x1, y1):
    z = SRC[y0:y1, x0:x1].reshape(-1, 4)
    return [int(v) for v in np.median(z[z[:, 3] > 0], axis=0)[:3]]


C_LINEA = [51, 31, 25]
C_CLARO, C_MEDIO, C_PIE = color(730, 1040, 800, 1080), color(480, 1020, 520, 1050), color(715, 1135, 770, 1160)
C_SOMBRA_BATA, C_CUELLO = color(440, 950, 480, 970), color(700, 610, 735, 630)


def vecino(img, hueco, valido):
    """Rellena 'hueco' con el color válido más cercano (sin mezclar colores)."""
    ok, hueco = valido.copy(), hueco.copy()
    while hueco.any():
        antes = hueco.sum()
        for dy, dx in ((0, 1), (0, -1), (1, 0), (-1, 0)):
            v = np.roll(ok, (dy, dx), (0, 1)) & hueco
            img[v] = np.roll(img, (dy, dx), (0, 1))[v]
            ok |= v
            hueco &= ~v
        if hueco.sum() == antes:
            break


def guardar(nombre, img):
    ys, xs = np.where(img[..., 3] > 0)
    x0, y0, x1, y1 = xs.min(), ys.min(), xs.max() + 1, ys.max() + 1
    escribir(ART / f'{nombre}.png', img[y0:y1, x0:x1])
    return dict(x=int(x0), y=int(y0), w=int(x1 - x0), h=int(y1 - y0))


def engordar(m, n):
    for _ in range(n):
        m = m | np.roll(m, 1, 0) | np.roll(m, -1, 0) | np.roll(m, 1, 1) | np.roll(m, -1, 1)
    return m


def pieza(m):
    out = np.zeros_like(SRC)
    out[m & OP] = SRC[m & OP]
    return out


# ---- máscaras ------------------------------------------------------------------------------
menton = np.select([X < 528, X < 597, X < 675, X < 746, X < 800], [600, 608, 616, 602, 607], 600)
m_cabeza = OP & (Y < menton)

m_puntero = poli((395, 918), (412, 934), (262, 1094), (238, 1094), (238, 1062))
m_mano = poli((372, 852), (392, 830), (418, 829), (448, 848), (460, 872), (457, 908), (446, 926), (432, 952), (418, 976),
              (396, 966), (385, 950), (366, 938), (349, 936), (349, 885), (358, 878)) | m_puntero
m_libro = poli((829, 706), (884, 699), (900, 697), (925, 699), (990, 770), (990, 860), (920, 926), (864, 926), (864, 916),
               (854, 916), (854, 894), (845, 894), (845, 832), (837, 832), (837, 772), (829, 772))

# borde inferior de la ropa, columna por columna
m_cuerpo = np.zeros((H, W), bool)
CREMA = OP & (R > 215) & (B > 140)
PIEL = OP & (R - G > 35) & (R + G + B > 260)
TELA = OP & (G >= R - 4)
fines = []
for x in range(360, 985):
    v = np.where(TELA[:, x])[0]
    if x < 634 or x >= 824:
        fin = v.max() + 1 if len(v) else 0
        n = 0
        while 0 < fin < H and n < 11 and OP[fin, x] and not PIEL[fin, x]:
            fin, n = fin + 1, n + 1
    elif x < 652:                       # canto de la solapa: solo contorno
        d = np.where(OSCURO[960:1046, x])[0]
        fin = 961 + d.max() if len(d) else 1016
        if x >= 646:
            fin = max(1016, fin if fin < 1040 else 0)
    else:                               # túnica, más la franja de sombra que le sigue
        v = np.where(CREMA[600:1010, x])[0] + 600
        fin = (v.max() if len(v) else 970) + 15
    fines.append(fin)
f2 = np.pad(fines, 3, mode='edge')
fines = np.median(np.stack([f2[k:k + len(fines)] for k in range(7)]), 0).astype(int)
for x, fin in zip(range(360, 985), fines):
    if 820 <= x < 884:                  # solapa del lado del libro, medida sobre el dibujo
        fin = 1002 if x < 851 else 997 if x < 871 else 989
    m_cuerpo[588:fin, x] = True
m_cuerpo[588:, 884:] |= X[588:, 884:] > 0
m_cuerpo &= OP & ~m_mano & ~m_libro & ~((X < 372) & (Y > 832))
m_cuerpo &= ~((X < 364) & (Y > 790)) & ~(((Y < 600) & (X < 531)) | ((Y < 607) & (X > 788)))
m_cuerpo &= ~((X > 885) & (Y > 926))
m_cuerpo |= (OSCURO | TELA) & (X >= 352) & (X < 374) & (Y > 790) & (Y < 860) & ~m_mano   # contorno de la manga sobre la cola

cabeza = pieza(m_cabeza)

# ---- cuerpo: se completa lo que tapan mano, libro y mentón ----------------------------------
cuerpo = pieza(m_cuerpo)
cuello = (Y >= 588) & (Y < 603) & (X >= 676) & (X < 745)
cuerpo[cuello] = C_CUELLO + [255]
borde = lambda y: np.interp(y, [828, 985], [366, 418])
franja = (X >= 646) & (X < 822) & (Y > 960) & m_cuerpo & PIEL & (R < 200)
cuerpo[franja] = C_MEDIO + [255]
bajo_mano = ((engordar(m_mano, 4) & ~VERDE) | m_mano) & (X >= (borde(Y) // 10 * 10)) & (Y > 826) & (Y < 980)
cuerpo[bajo_mano] = C_SOMBRA_BATA + [255]
cuerpo[bajo_mano & (X < borde(Y) // 10 * 10 + 10)] = C_LINEA + [255]
cuerpo[(X >= 438) & (X < 458) & (Y >= 912) & (Y < 922)] = C_LINEA + [255]   # sigue la costura de la manga
bajo_libro = m_libro & (X < 866) & (Y > 700)
vecino(cuerpo, bajo_libro, m_cuerpo & VERDE)
cuerpo[bajo_libro & (X >= 856) & (Y > 880)] = C_LINEA + [255]

libro = pieza(m_libro)
mano = pieza(m_mano)
puno = pieza(poli((374, 818), (420, 818), (490, 870), (490, 886), (466, 886), (444, 856), (418, 837), (388, 838)) & OSCURO)

# ---- cola: se completa lo que tapan puntero, mano y bata -------------------------------------
m_cola = OP & (X < 402) & (Y > 780) & (Y < 1052) & ~m_mano & ~((X > 350) & (Y < 862)) & ~((X > 366) & (Y > 1018))
m_cola &= ~engordar(m_mano, 11)
silueta = poli((300, 800), (340, 822), (460, 822), (460, 1048), (330, 1048), (290, 1018), (262, 1005), (300, 900))
cola = pieza(m_cola)
vecino(cola, silueta & ~m_cola, m_cola & PIEL & (X < 350))
cola[silueta & ~m_cola & (Y > 940) & (X > 412 - (Y - 934) * .94)] = color(350, 985, 385, 1012) + [255]
for x0, x1, y0 in ((262, 285, 1008), (285, 300, 1016), (300, 312, 1024), (312, 330, 1032), (330, 460, 1040)):
    t = (X >= x0) & (X < x1) & ~m_cola
    cola[t & (Y >= y0) & (Y < y0 + 10)] = C_LINEA + [255]
    cola[t & (Y >= y0 + 10)] = 0

for x0, x1, y0 in ((350, 392, 822),):
    t = (X >= x0) & (X < x1)
    cola[t & (Y < y0)] = 0
    cola[t & (Y >= y0) & (Y < y0 + 10)] = C_LINEA + [255]

cajas = {n: guardar(n, i) for n, i in dict(cola=cola, cuerpo=cuerpo, libro=libro, mano=mano, puno=puno, cabeza=cabeza).items()}

# ==== ciclo =================================================================================
N, PASO, APOYO = 40, 5, 25          # cuadros, avance del cuerpo por cuadro, cuadros de apoyo por pata
CEL = 10                            # un bloque del dibujo
SUELO = 1178
CX, CY, NX, NY = 330, 928, 62, 26   # zona de patas (NY incluye una fila libre bajo el suelo)
VIDEO = dict(ms=1150)
CADERA = dict(izq=(705, 955), der=(512, 955))
NEUTRO = dict(izq=695, der=486)     # x del tobillo cuando la pata pasa bajo la cadera
FASE = dict(der=0, izq=20)          # cuadro de contacto

PIE = ['.....############..', '...###############.', '.##################', '###################',
       '###################', '###################', '###################', '.#################.']
PIE = np.array([[c == '#' for c in f] for f in PIE])
DEDOS = ((10, 4, 1), (15, 4, 1))   # columna, fila y corrimiento de las marcas
TOB = (6.5, 1.6)                    # tobillo, en bloques desde la esquina del pie
PUNTA = (17.0, 8.0)                 # punto de giro del pie al despegar


def onda(f, pico):
    return math.cos(2 * math.pi * (f - pico) / N)


def pie(lado, f):
    """Punta del pie en el mundo (x, altura) y giro del talón, en grados."""
    k = (f - FASE[lado]) % N
    base = NEUTRO[lado] + (PUNTA[0] - TOB[0]) * CEL
    ini = APOYO * PASO / 2
    if k < APOYO:
        x, alto = ini - PASO * k, 0
        giro = max(0, k - APOYO + 6) * 3.6
    else:
        u = (k - APOYO) / (N - APOYO)
        T, d, v = N - APOYO, 2 * ini, -PASO
        x = -ini + d * (3 * u * u - 2 * u ** 3) + v * T * (u - 3 * u * u + 2 * u ** 3)
        alto = 32 * math.sin(math.pi * u)
        giro = 20 * max(0, 1 - u / .6)
    return base + x, alto, giro


def patas(f, dx):
    """Dibuja caderas y patas en la cuadrícula del suelo: devuelve bloques RGBA."""
    desf = (PASO * f) % CEL         # la cuadrícula está fija en el suelo, no en el cuerpo
    gx = CX - desf + CEL * np.arange(NX) + CEL / 2
    gy = CY + CEL * np.arange(NY) + CEL / 2
    gx, gy = np.meshgrid(gx, gy)
    out = np.zeros((NY, NX, 4), np.uint8)
    pelvis = poli((404, 940), (404, 1012), (430, 1030), (480, 1048), (560, 1058), (640, 1058), (760, 1048), (820, 1025),
                  (838, 1000), (838, 940), x=gx - dx, y=gy)

    def borde_de(m, libre):
        fuera = ~(m | libre)
        p = np.pad(fuera, 1, constant_values=False)
        return m & (p[:-2, 1:-1] | p[2:, 1:-1] | p[1:-1, :-2] | p[1:-1, 2:])

    capas = {}
    for lado in ('izq', 'der'):
        px, alto, giro = pie(lado, f)
        px = round((px + desf - CX) / CEL) * CEL + CX - desf
        py = SUELO - round(alto / CEL) * CEL
        a = math.radians(giro)
        ux, uy = (gx - px) / CEL, (gy - py) / CEL
        fx = ux * math.cos(a) + uy * math.sin(a) + PUNTA[0]
        fy = -ux * math.sin(a) + uy * math.cos(a) + PUNTA[1]
        cx, cy = np.floor(fx).astype(int), np.floor(fy).astype(int)
        den = (cx >= 0) & (cx < 19) & (cy >= 0) & (cy < 8)
        mp = np.zeros_like(den)
        mp[den] = PIE[cy[den], cx[den]]
        dedo = np.zeros_like(mp)
        for col, f0, col2 in DEDOS:                 # cada marca conserva su forma de 3 bloques
            qx, qy = (col + .5 - PUNTA[0]) * CEL, (f0 + .5 - PUNTA[1]) * CEL
            i = int((py + qx * math.sin(a) + qy * math.cos(a) - CY) // CEL)
            j = int((px + qx * math.cos(a) - qy * math.sin(a) - CX + desf) // CEL)
            dedo[i, j] = dedo[i + 1, j + col2] = dedo[i + 2, j + col2] = True
        dedo &= mp
        for _ in range(2 if giro else 0):           # quita bloques sueltos que deja el giro
            q = np.pad(mp, 1).astype(int)
            mp &= q[:-2, 1:-1] + q[2:, 1:-1] + q[1:-1, :-2] + q[1:-1, 2:] >= 2
        # tobillo en el mundo; la pata es rígida: mismo largo y mismo ancho en todo el ciclo
        tx, ty = (TOB[0] - PUNTA[0]) * CEL, (TOB[1] - PUNTA[1]) * CEL
        ax = px + tx * math.cos(a) - ty * math.sin(a)
        ay = py + tx * math.sin(a) + ty * math.cos(a)
        hx, hy = CADERA[lado][0] + dx, CADERA[lado][1]
        d = math.hypot(hx - ax, hy - ay)
        nx, ny = (hx - ax) / d, (hy - ay) / d
        t = np.clip(((gx - ax) * nx + (gy - ay) * ny) / 165, 0, 1)
        dist = np.hypot(gx - ax - nx * 165 * t, gy - ay - ny * 165 * t)
        mt = dist <= 60 + 38 * t
        lat = (gx - ax) * -ny + (gy - ay) * nx   # positivo = lado de adelante
        capas[lado] = (mp, mt & ~mp & (gy < py - 10), dedo, lat)

    todo_l = capas['izq'][0] | capas['izq'][1]
    todo_r = capas['der'][0] | capas['der'][1]

    def pintar(m, c):
        out[m] = c + [255]

    def pata(lado, libre):
        mp, mt, dedo, lat = capas[lado]
        pintar(mt, C_CLARO)
        x0 = gx - dx
        if lado == 'izq':
            pintar(mt & (gy < 1062 - (x0 - 650) * .39), C_MEDIO)
        else:
            pintar(mt & (lat > -12) & (gy < 1100), C_MEDIO)
        pintar(mp, C_PIE)
        pintar(dedo, C_LINEA)
        pintar(borde_de(mp | mt, libre), C_LINEA)

    junto = pelvis | todo_r                 # sin muescas de un bloque entre cadera y pata
    pelvis[1:-1] |= ~junto[1:-1] & junto[:-2] & junto[2:]
    pata('izq', pelvis)
    pintar(pelvis & ~todo_l, C_MEDIO)
    pintar(borde_de(pelvis, todo_l | todo_r), C_LINEA)
    pata('der', pelvis)
    return out


cuadros, hojas = [], []
r2 = lambda v: round(v, 2)
for f in range(N):
    peso = -onda(f, 11)                       # -1: apoyo derecho (izquierda de pantalla); +1: apoyo izquierdo
    dx = round(3 * peso)
    hojas.append(patas(f, dx))
    cuadros.append(dict(
        cuerpo=[dx, r2(.5 * peso)],
        cabeza=round(4.2 * -onda(f, 12)),
        cola=r2(2.2 * -onda(f, 17)),
        mano=r2(2.4 * onda(f, 2)),
        libro=r2(-1.2 * onda(f, 3)),
        apoyo=[int((f - FASE[l]) % N < APOYO) for l in ('der', 'izq')],
        pies=[round(pie(l, f)[0] - (PUNTA[0] - TOB[0]) * CEL) for l in ('der', 'izq')]))
escribir(ART / 'patas.png', np.concatenate(hojas, 0))

datos = dict(cuadros=N, duracionMs=VIDEO['ms'], avancePorCuadro=PASO, bloque=CEL, suelo=SUELO, lienzo=[W, H],
             patas=dict(x=CX, y=CY, w=NX, h=NY), piezas=cajas,
             pivotes=dict(cuerpo=[620, 1000], cola=[425, 975], mano=[415, 842], libro=[890, 712]), pose=cuadros)
(AQUI.parent / 'ciclo.js').write_text('// Generado por construir/construir.py. No editar a mano.\nexport const CICLO = '
                                      + json.dumps(datos, separators=(',', ':')).replace('{"cuerpo"', '\n{"cuerpo"') + ';\n', 'utf-8')
print(cajas)
