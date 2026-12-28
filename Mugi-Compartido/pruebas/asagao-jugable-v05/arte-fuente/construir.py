"""Construye los PNG de art/v02 a partir del arte aprobado. No toca los originales.
Uso: python -X utf8 arte-fuente/construir.py [sprites|fondos|objetos]"""
import sys, os, json, base64, time, threading, functools, http.server
AQUI = os.path.dirname(os.path.abspath(__file__)); RAIZ = os.path.dirname(AQUI)
sys.path.insert(0, os.path.join(os.path.dirname(RAIZ), 'demo-animaciones-v14', 'verificacion'))
from cdp import Chrome
class M(http.server.SimpleHTTPRequestHandler):
    extensions_map = {**http.server.SimpleHTTPRequestHandler.extensions_map, '.js': 'text/javascript'}
    def log_message(s, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(M, directory=RAIZ)); threading.Thread(target=srv.serve_forever, daemon=True).start()
c = Chrome(); base = 'http://127.0.0.1:%d/arte-fuente/' % srv.server_address[1]
for parte in sys.argv[1:] or ['sprites', 'fondos', 'objetos']:
    c.cmd('Page.navigate', url=base + 'lab.html?' + parte); t = time.time()
    while time.time() - t < 90:
        time.sleep(.3)
        if c.js('self.LISTO||self.ERROR||0'): break
    print(parte, c.js('self.ERROR||"ok"'), c.js('JSON.stringify(self.NOTAS||[])'))
    for n in c.js('Object.keys(self.SALIDA||{})'):
        d = c.js('SALIDA[%s]' % json.dumps(n)); b = base64.b64decode(d.split(',')[1]); open(os.path.join(RAIZ, 'art', 'v02', n), 'wb').write(b); print(' ', n, len(b))
c.close()
