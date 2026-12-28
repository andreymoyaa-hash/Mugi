"""Mide el ciclo ya construido. No juzga si la caminata se ve natural: eso se mira."""
import json, pathlib, sys
import numpy as np
RAIZ = pathlib.Path(__file__).resolve().parents[1]
sys.path.insert(0, str(RAIZ / 'construir'))
from png import leer
t = (RAIZ / 'ciclo.js').read_text('utf-8')
c = json.loads(t[t.index('{'):t.rindex('}') + 1])
N, P, h, B = c['cuadros'], c['avancePorCuadro'], c['patas']['h'], c['bloque']
hoja = leer(RAIZ / 'art/patas.png')
q = [hoja[f * h:(f + 1) * h] for f in range(N)]
fila = (c['suelo'] - c['patas']['y']) // B - 1          # suela
pose = c['pose']


def suela(f, lado):
    """Columnas del mundo que ocupa la suela dibujada (contorno de la fila de abajo) cerca de ese pie."""
    x0 = pose[f]['pies'][lado] - 70
    xs = [c['patas']['x'] - (P * f) % B + B * i for i in range(c['patas']['w'])]
    return {x + P * f for i, x in enumerate(xs) if x0 <= x < x0 + 210 and q[f][fila, i, 3]}


res = {}
for lado, n in enumerate(('derecha', 'izquierda')):
    ini = next(f for f in range(N) if pose[f]['apoyo'][lado] and not pose[f - 1]['apoyo'][lado])
    ap = [f % N for f in range(ini, ini + N) if pose[f % N]['apoyo'][lado]]
    s = []
    for j, f in enumerate(ap):                      # se descuenta la vuelta del ciclo
        corr = P * N if f < ini else 0
        s.append({x + corr for x in suela(f, lado)})
    # el último bloque de la suela es la punta del pie, que no se mueve ni al levantar el talón
    # (se mira solo mientras el otro pie está en el aire, para no confundirlos)
    solo = [max(v) for v, f in zip(s, ap) if not pose[f]['apoyo'][1 - lado]]
    res[f'corrimiento_px_punta_apoyada_{n}'] = max(solo) - min(solo)
for k in ('cabeza', 'cola', 'mano', 'libro'):
    d = [abs(pose[(f + 1) % N][k] - pose[f][k]) for f in range(N)]
    res[f'cambio_max_{k}'] = round(max(d), 2)
    res[f'cambio_enlace_{k}'] = round(d[-1], 2)


def dif(a, b):
    # mismo suelo: se corre medio bloque según el cuadro, así que se compara al doble de resolución
    def m(f):
        g = np.repeat(np.repeat(q[f % N], 2, 0), 2, 1)
        return np.roll(g, (P * f // 5) - (P * f % B) // 5, 1)
    return int((np.abs(m(a).astype(int) - m(b)).sum(2) > 0).sum() / 4)


d = [dif(f, f + 1) for f in range(N)]
res['bloques_que_cambian_por_cuadro_patas'] = dict(min=min(d), max=max(d), enlace_final_inicio=d[-1])
(RAIZ / 'verificacion/resultados.json').write_text(json.dumps(res, indent=1, ensure_ascii=False), 'utf-8')
print(json.dumps(res, indent=1, ensure_ascii=False))
