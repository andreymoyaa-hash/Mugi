// Arnés sin navegador: carga las páginas del laboratorio con stubs del DOM y @napi-rs/canvas.
const { createCanvas, Image, loadImage, GlobalFonts } = require('@napi-rs/canvas');
GlobalFonts.registerFromPath('/usr/share/fonts/opentype/ipafont-gothic/ipag.ttf', 'Noto Sans JP');
const fs = require('fs'), path = require('path'), vm = require('vm');
const raiz = process.argv[2], salida = process.argv[3];
const html = fs.readFileSync(path.join(raiz, 'index.html'), 'utf8');
const els = {};
function el(id) {
  if (els[id]) return els[id];
  const m = new RegExp('id="' + id + '"[^>]*').exec(html); const tag = m ? m[0] : '';
  const v = /value="([^"]*)"/.exec(tag);
  let value = v ? v[1] : '';
  const sel = new RegExp('<select id="' + id + '">([\\s\\S]*?)</select>').exec(html);
  if (sel) { const o = /<option value="([^"]*)"/.exec(sel[1]); value = o ? o[1] : ''; }
  const e = { id, value, checked: / checked/.test(tag), textContent: '', classList: { toggle() {} }, dataset: {}, remove() {}, style: {},
    addEventListener() {}, setPointerCapture() {}, getBoundingClientRect: () => ({ left: 0, top: 0, width: 1280, height: 540 }) };
  if (id === 'escenario') { const c = createCanvas(1280, 540); Object.assign(c, e); els[id] = c; return c; }
  return els[id] = e;
}
class Img { set src(s) { loadImage(path.join(raiz, s)).then(i => { this._i = i; this.width = i.width; this.height = i.height; this.onload && this.onload(); }).catch(e => this.onerror && this.onerror(e)); } }
const document = { getElementById: el, querySelectorAll: () => [], createElement: t => createCanvas(8, 8) };
let raf = null; let reloj = 0;
const performance = { now: () => reloj };
const ctxProto = Object.getPrototypeOf(createCanvas(1, 1).getContext('2d'));
const draw0 = ctxProto.drawImage;
ctxProto.drawImage = function (img, ...a) { return draw0.call(this, img && img._i ? img._i : img, ...a); };
const win = { MUGI: {} };
const sandbox = { window: win, document, Image: Img, performance, requestAnimationFrame: f => { raf = f; }, console, Promise, Math, setTimeout };
sandbox.MUGI = win.MUGI; vm.createContext(sandbox);
for (const f of ['datos', 'motor', 'emociones', 'interfaz', 'main']) vm.runInContext(fs.readFileSync(path.join(raiz, 'js', f + '.js'), 'utf8'), sandbox, { filename: f });
const acciones = JSON.parse(fs.readFileSync(process.argv[4], 'utf8'));
(async () => {
  for (let i = 0; i < 50 && !raf; i++) await new Promise(r => setTimeout(r, 100));
  if (!raf) { console.log('no arrancó:', els.cargando && els.cargando.textContent); process.exit(1); }
  const M = win.MUGI, c = el('escenario');
  for (const a of acciones) {
    if (a.set) for (const [k, v] of Object.entries(a.set)) { const e = el(k); if (typeof v === 'boolean') e.checked = v; else e.value = v; if (e.onchange) e.onchange(); }
    if (a.click) el(a.click).onclick();
    if (a.tab) { vm.runInContext(`0`, sandbox); sandbox.__tab = a.tab; }
    if (a.js) vm.runInContext(a.js, sandbox);
    const pasos = a.ms ? Math.round(a.ms / 16) : 1;
    for (let k = 0; k < pasos; k++) { reloj += 16; const f = raf; raf = null; f(reloj); }
    if (a.foto) { fs.writeFileSync(path.join(salida, a.foto), c.toBuffer('image/png')); console.log('foto', a.foto); }
  }
})();
