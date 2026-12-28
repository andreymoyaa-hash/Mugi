"""Sirve la demo de Mugi y Sumi solo en este equipo: http://127.0.0.1:8122/  (Ctrl+C para detenerla)"""
import functools
import http.server
import pathlib

PUERTO = 8122


class Manejador(http.server.SimpleHTTPRequestHandler):
    protocol_version = "HTTP/1.1"
    extensions_map = {**http.server.SimpleHTTPRequestHandler.extensions_map, ".js": "text/javascript"}

    def end_headers(self):
        self.send_header("Cache-Control", "no-cache")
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
