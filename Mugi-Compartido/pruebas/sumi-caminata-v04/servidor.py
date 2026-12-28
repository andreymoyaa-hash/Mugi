"""Sirve la demo de Sumi solo en este equipo: http://127.0.0.1:8120/  (Ctrl+C para detenerlo)

El servidor simple de Python (python -m http.server) admite muy pocas conexiones en espera y
rechaza archivos cuando el navegador los pide todos juntos. Este admite más y las reutiliza.
"""
import functools
import http.server
import pathlib

PUERTO = 8120


class Manejador(http.server.SimpleHTTPRequestHandler):
    protocol_version = "HTTP/1.1"
    extensions_map = {**http.server.SimpleHTTPRequestHandler.extensions_map, ".js": "text/javascript"}

    def end_headers(self):
        self.send_header("Cache-Control", "no-cache")  # al recargar se ve siempre la última versión
        super().end_headers()


class Servidor(http.server.ThreadingHTTPServer):
    request_queue_size = 128
    daemon_threads = True


if __name__ == "__main__":
    carpeta = str(pathlib.Path(__file__).resolve().parent)
    with Servidor(("127.0.0.1", PUERTO), functools.partial(Manejador, directory=carpeta)) as s:
        print(f"Demo en http://127.0.0.1:{PUERTO}/", flush=True)
        try:
            s.serve_forever()
        except KeyboardInterrupt:
            pass



