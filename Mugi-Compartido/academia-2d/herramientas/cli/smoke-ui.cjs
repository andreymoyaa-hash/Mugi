// Prueba de humo de una página HTML de herramientas sin navegador: jsdom + @napi-rs/canvas.
// Carga los <script src> locales, hace clic en botones y guarda los lienzos como PNG.
// Uso: NODE_PATH=<node_modules con jsdom y @napi-rs/canvas> node smoke-ui.cjs <pagina.html> <salida> [acciones.json]
// No verifica el diseño CSS ni el rendimiento: solo que la lógica y el dibujo corren sin errores.
const fs = require('fs'), path = require('path');
const { JSDOM } = require('jsdom');
const { createCanvas, Image } = require('@napi-rs/canvas');

const [page, out, actionsFile] = process.argv.slice(2);
fs.mkdirSync(out, { recursive: true });
const html = fs.readFileSync(page, 'utf8'), dir = path.dirname(page);
const errors = [];
const dom = new JSDOM(html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/g, ''), { pretendToBeVisual: true, runScripts: 'outside-only', url: 'file://' + path.resolve(page) });
const { window } = dom;
window.addEventListener('error', e => errors.push(String(e.error || e.message)));
window.alert = m => console.log('[alert]', m);
window.URL.createObjectURL = () => 'blob:fake';
window.HTMLAnchorElement.prototype.click = function () { console.log('[descarga]', this.download); };

// Lienzos: cada <canvas> del DOM se respalda con uno de @napi-rs/canvas del mismo tamaño.
const unwrap = a => (a && a._backing) ? a._backing() : a;
window.HTMLCanvasElement.prototype._backing = function () {
  const w = this.width || 300, h = this.height || 150;
  if (!this._n || this._n.width !== w || this._n.height !== h) { this._n = createCanvas(w, h); this._ctx = null; }
  return this._n;
};
window.HTMLCanvasElement.prototype.getContext = function () {
  const n = this._backing();
  if (!this._ctx) {
    const real = n.getContext('2d');
    this._ctx = new Proxy(real, {
      get(t, k) { const v = t[k]; if (k === 'canvas') return this; if (typeof v === 'function') return (...args) => v.apply(t, k === 'drawImage' ? [unwrap(args[0]), ...args.slice(1)] : args); return v; },
      set(t, k, v) { t[k] = v; return true; }
    });
  }
  return this._ctx;
};
Object.defineProperty(window.HTMLCanvasElement.prototype, 'clientWidth', { get() { return this.width; } });
// Imágenes locales: <img>/new Image() con src relativo se cargan desde el disco con @napi-rs/canvas.
window.Image = class {
  constructor() { this.complete = false; this.naturalWidth = 0; }
  set src(v) { this._src = v; try { const im = new Image(); im.src = fs.readFileSync(path.join(dir, decodeURI(v))); this._im = im; this.width = this.naturalWidth = im.width; this.height = im.height; this.complete = true; setTimeout(() => this.onload && this.onload()); } catch (e) { setTimeout(() => this.onerror && this.onerror(e)); } }
  get src() { return this._src; }
  _backing() { return this._im; }
};

// Scripts en orden: externos (src local) e internos.
const scripts = [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/g)].map(m => { const src = /src="([^"]+)"/.exec(m[1]); return src ? { name: src[1], code: fs.readFileSync(path.join(dir, src[1]), 'utf8') } : { name: 'inline', code: m[2] }; });
for (const s of scripts) {
  try { window.eval(s.code); } catch (e) { errors.push(s.name + ': ' + e.stack); }
}
const actions = actionsFile ? JSON.parse(fs.readFileSync(actionsFile, 'utf8')) : [];
(async () => {
  for (const a of actions) {
    try {
      if (a.click) { const el = window.document.querySelector(a.click); if (!el) throw new Error('no existe ' + a.click); el.click(); }
      if (a.check) { const el = window.document.querySelector(a.check); el.checked = a.value !== false; el.dispatchEvent(new window.Event('change')); }
      if (a.set) { const el = window.document.querySelector(a.set); el.value = a.value; el.dispatchEvent(new window.Event('change')); el.dispatchEvent(new window.Event('input')); }
      if (a.wait) await new Promise(r => setTimeout(r, a.wait));
      if (a.shot) { const el = window.document.querySelector(a.shot); fs.writeFileSync(path.join(out, a.name + '.png'), el._backing().toBuffer('image/png')); }
      if (a.text) console.log('[texto]', a.text, '→', (window.document.querySelector(a.text) || {}).textContent.replace(/\s+/g, ' ').trim().slice(0, 600));
    } catch (e) { errors.push(JSON.stringify(a) + ': ' + e.message); }
  }
  console.log(errors.length ? 'ERRORES:\n' + errors.join('\n') : 'Sin errores de script.');
  window.close(); process.exit(errors.length ? 1 : 0);
})();
