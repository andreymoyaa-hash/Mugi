#!/usr/bin/env python3
"""Analizador de ciclos de caminata en Python (versión portátil para ChatGPT, Gemini o cualquier PC).
Es una versión reducida de academia-2d/herramientas/animation-studio/js/analysis.js: mismas ideas,
mismos umbrales. Requiere Pillow y NumPy.
Uso: python3 analizar_ciclo.py <carpeta_con_png> [--izquierda]
Supone: todos los fotogramas con el mismo lienzo y origen, perfil, suelo abajo, mirando a la derecha."""
import sys, pathlib
import numpy as np
from PIL import Image

ALPHA, FOOT_BAND, HEAD_BAND = 32, 0.03, 0.30

def load(folder):
    files = sorted([p for p in pathlib.Path(folder).iterdir() if p.suffix.lower() in ('.png', '.webp')], key=lambda p: [int(t) if t.isdigit() else t for t in __import__('re').split(r'(\d+)', p.name)])
    return files, [np.array(Image.open(p).convert('RGBA')).astype(np.int32) for p in files]

def metrics(im):
    a = im[..., 3] > ALPHA; ys, xs = np.where(a)
    if ys.size == 0:
        return None  # fotograma vacío o totalmente transparente
    t, b, l, r = ys.min(), ys.max(), xs.min(), xs.max(); H = b - t + 1
    def longest(row):
        best = cur = 0
        for v in row:
            cur = cur + 1 if v else 0; best = max(best, cur)
        return best
    runs = sorted([longest(a[y]) for y in range(t, t + int(round(H * HEAD_BAND)) + 1)], reverse=True)
    head = float(np.mean(runs[:5]))
    band = max(3, int(round(H * FOOT_BAND)))
    y0 = b - band + 1
    cols = a[y0:b + 1].any(axis=0)
    blobs, x = [], l
    while x <= r:
        if cols[x]:
            s = x
            while x <= r and (cols[x] or (x + 1 <= r and cols[x + 1])): x += 1
            blobs.append((s, x - 1))
        x += 1
    feet = []
    for s, e in blobs:
        sub = a[y0:b + 1, s:e + 1]; yy, xx = np.where(sub)
        if len(xx) < band: continue
        sy0 = max(t, b - band * 3)  # color de la pierna justo encima de la suela
        shin = im[sy0:b, s:e + 1][a[sy0:b, s:e + 1]][:, :3]
        feet.append(dict(x=float(xx.mean() + s), xmin=s, xmax=e, rgb=shin.mean(axis=0) if len(shin) else np.zeros(3)))
    return dict(top=t, bottom=b, width=r - l + 1, head=head, feet=feet, mask=a, im=im)

def leg_region_diff(m1, m2):
    b, H = m1['bottom'], m1['bottom'] - m1['top'] + 1
    y0 = max(0, b - int(round(H * 0.2)))
    A, B = m1['mask'][y0:b + 3], m2['mask'][y0:b + 3]
    either = A | B
    if not either.any(): return 0.0
    both = A & B
    d = np.abs(m1['im'][y0:b + 3, :, :3] - m2['im'][y0:b + 3, :, :3]).mean(axis=2)
    return float((d[both].sum() + 255 * (either & ~both).sum()) / either.sum())

def analyze(ims, facing=1):
    ms = [metrics(im) for im in ims]
    vacios = [i + 1 for i, m in enumerate(ms) if m is None]
    if vacios:
        raise SystemExit(f'Fotogramas vacíos o totalmente transparentes: {vacios}. Sacalos o revisalos antes de analizar.')
    if len(ms) < 4:
        raise SystemExit('Hacen falta al menos 4 fotogramas para analizar un ciclo.')
    N = len(ms); out = {}
    hw = np.array([m['head'] for m in ms]); dev = np.abs(hw - hw.mean()) / hw.mean()
    out['cabeza'] = (dev.max() <= 0.02, f'desviación máxima {dev.max()*100:.1f} % (fotograma {dev.argmax()+1})')
    bottoms = np.array([m['bottom'] for m in ms]); off = bottoms.max() - bottoms
    out['suelo'] = (off.max() <= 1, 'desfases: ' + (' '.join(f'{i+1}:{v}px' for i, v in enumerate(off) if v) or 'ninguno'))
    diffs = [1 - (ms[i]['mask'] & ms[(i+1) % N]['mask']).sum() / max(1, (ms[i]['mask'] | ms[(i+1) % N]['mask']).sum()) for i in range(N)]
    med = float(np.median(diffs[:-1])); ratio = diffs[-1] / med if med else 1.0
    out['enlace'] = (0.3 <= ratio <= 2.0, f'{ratio:.2f} × la mediana' + (' (el último repite al primero)' if ratio < 0.3 else ' (salto)' if ratio > 2 else ''))
    ident = sum(1 for i in range(N // 2) if leg_region_diff(ms[i], ms[i + N // 2]) < 2) if N % 2 == 0 else 0
    sep = [(max(f['x'] for f in m['feet']) - min(f['x'] for f in m['feet'])) if len(m['feet']) >= 2 else 0 for m in ms]
    peaks = [i for i in range(N) if sep[i] > 0.55 * max(sep) and sep[i] >= sep[i-1] and sep[i] > sep[(i+1) % N]] if max(sep) > 0 else []
    peaks = [p for k, p in enumerate(peaks) if all(min(abs(p - q), N - abs(p - q)) >= max(1, N // 4) for q in peaks[:k])]
    diffs_c = []
    for p in peaks:
        f = sorted(ms[p]['feet'], key=lambda z: z['x']); front, back = (f[-1], f[0]) if facing > 0 else (f[0], f[-1])
        diffs_c.append(front['rgb'] - back['rgb'])
    flips = [float(np.dot(diffs_c[k], diffs_c[(k+1) % len(diffs_c)])) < 0 for k in range(len(diffs_c))] if len(diffs_c) >= 2 else []
    if ident >= N / 4: out['alternancia'] = (False, 'la segunda mitad repite la primera: la misma pata adelanta dos veces')
    elif len(peaks) < 2: out['alternancia'] = (None, 'no se encontraron dos contactos (¿no es una caminata o los pies siempre se superponen?)')
    else: out['alternancia'] = (all(flips), 'alterna bien' if all(flips) else 'la misma pata adelanta dos veces seguidas')
    return out, [m['head'] for m in ms]

if __name__ == '__main__':
    files, ims = load(sys.argv[1])
    res, _ = analyze(ims, -1 if '--izquierda' in sys.argv else 1)
    print(f'{len(files)} fotogramas en {sys.argv[1]}')
    for k, (ok, txt) in res.items(): print(f"{'–' if ok is None else '✓' if ok else '✗'} {k}: {txt}")
