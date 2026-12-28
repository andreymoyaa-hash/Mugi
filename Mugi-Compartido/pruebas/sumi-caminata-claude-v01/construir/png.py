"""Lee y escribe PNG RGBA de 8 bits solo con zlib y numpy."""
import struct, zlib
import numpy as np


def leer(ruta):
    b = open(ruta, 'rb').read()
    i, datos = 8, b''
    while i < len(b):
        n = struct.unpack('>I', b[i:i + 4])[0]
        t, c = b[i + 4:i + 8], b[i + 8:i + 8 + n]
        i += 12 + n
        if t == b'IHDR':
            w, h, prof, color, _, _, entrel = struct.unpack('>IIBBBBB', c)
            assert (prof, color, entrel) == (8, 6, 0), 'se espera RGBA de 8 bits'
        elif t == b'IDAT':
            datos += c
    raw = np.frombuffer(zlib.decompress(datos), np.uint8).reshape(h, 1 + w * 4)
    out = np.zeros((h, w * 4), np.uint8)
    prev = np.zeros(w * 4, np.uint8)
    for y in range(h):
        f, l = raw[y, 0], raw[y, 1:]
        if f == 0:
            r = l.copy()
        elif f == 2:
            r = l + prev
        elif f == 1:
            r = np.add.accumulate(l.reshape(w, 4), axis=0, dtype=np.uint8).ravel()
        else:
            r = bytearray(l.tobytes()); p = prev.tolist()
            for x in range(w * 4):
                a = r[x - 4] if x > 3 else 0
                if f == 3:
                    v = (a + p[x]) >> 1
                else:
                    c = p[x - 4] if x > 3 else 0
                    q = a + p[x] - c
                    pa, pb, pc = abs(q - a), abs(q - p[x]), abs(q - c)
                    v = a if pa <= pb and pa <= pc else p[x] if pb <= pc else c
                r[x] = (r[x] + v) & 255
            r = np.frombuffer(bytes(r), np.uint8)
        out[y] = r
        prev = out[y]
    return out.reshape(h, w, 4).copy()


def escribir(ruta, a):
    h, w = a.shape[:2]
    raw = np.zeros((h, 1 + w * 4), np.uint8)
    raw[:, 1:] = a.astype(np.uint8).reshape(h, -1)
    tr = lambda t, c: struct.pack('>I', len(c)) + t + c + struct.pack('>I', zlib.crc32(t + c))
    open(ruta, 'wb').write(b'\x89PNG\r\n\x1a\n' + tr(b'IHDR', struct.pack('>IIBBBBB', w, h, 8, 6, 0, 0, 0))
                           + tr(b'IDAT', zlib.compress(raw.tobytes(), 9)) + tr(b'IEND', b''))
