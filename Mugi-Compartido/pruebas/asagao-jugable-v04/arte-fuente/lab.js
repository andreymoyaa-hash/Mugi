self.SALIDA = {}; self.NOTAS = [];
addEventListener("error", (e) => { self.ERROR = e.message + " " + e.lineno; }); addEventListener("unhandledrejection", (e) => { self.ERROR = String(e.reason && e.reason.stack || e.reason); });
const img = (u) => new Promise((r, j) => { const i = new Image(); i.onload = () => r(i); i.onerror = () => j("no " + u); i.src = "../art/" + u; });
const lienzo = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; c.g = c.getContext("2d", { willReadFrequently: true }); c.g.imageSmoothingEnabled = false; return c; };
const copia = (i) => { const c = lienzo(i.width, i.height); c.g.drawImage(i, 0, 0); return c; };
const guarda = (n, c, q) => { SALIDA[n] = /jpg$/.test(n) ? c.toDataURL("image/jpeg", q || .93) : c.toDataURL("image/png"); };
