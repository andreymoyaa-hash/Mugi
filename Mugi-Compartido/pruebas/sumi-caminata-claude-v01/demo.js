// Página de revisión: tiempo, controles, suelo y guía.
import { CICLO } from './ciclo.js';
import { cargarSumi, dibujarSumi } from './sumi-caminata.js';

const $ = id => document.getElementById(id);
const { cuadros: N, avancePorCuadro: PASO, duracionMs, suelo: SUELO, lienzo } = CICLO;
const ESCALA = 0.5;                 // igual para la caminata y la pose original
const ALTO = 1190, ARRIBA = 80;     // franja visible del dibujo
const est = { t: 0, corre: true, vel: 1, avanza: false, guia: false, compara: false };
let img, orig;

const sumi = Object.assign(document.createElement('canvas'), { width: lienzo[0], height: lienzo[1] });
const mundo = document.createElement('canvas');
const mod = (a, b) => ((a % b) + b) % b;

function medir() {
  const cont = $('vista').clientWidth;
  const ancho = Math.max(860, Math.min(2480, Math.round(cont / ESCALA)));
  if (mundo.width !== ancho) { mundo.width = ancho; mundo.height = ALTO; }
  for (const [c, a] of [[$('escena'), ancho], [$('original'), 860]]) {
    if (c.width !== a * ESCALA) { c.width = a * ESCALA; c.height = ALTO * ESCALA; }
  }
}

function suelo(g, ancho, corrido) {
  g.fillStyle = '#cfe0d8'; g.fillRect(0, 0, ancho, ALTO);
  g.fillStyle = '#b9a27c'; g.fillRect(0, SUELO - ARRIBA - 40, ancho, ALTO);
  g.fillStyle = '#9d8662';
  g.fillRect(0, SUELO - ARRIBA - 40, ancho, 10);
  for (let x = -mod(corrido, 200); x < ancho; x += 200) {
    g.fillRect(x + 30, SUELO - ARRIBA + 20, 60, 10);
    g.fillRect(x + 140, SUELO - ARRIBA - 20, 30, 10);
  }
}

function guia(g, x0, f, corrido, ancho) {
  // Marcas fijas al suelo cada media zancada, y bajo cada pie el tramo que está apoyado.
  g.fillStyle = '#ffffff';
  for (let x = -mod(corrido, 100); x < ancho; x += 100) g.fillRect(x, SUELO - ARRIBA - 40, 4, 80);
  const p = CICLO.pose[f];
  ['#c2410c', '#1d4ed8'].forEach((color, i) => {
    g.fillStyle = color;
    const x = x0 + p.pies[i];
    if (p.apoyo[i]) g.fillRect(x - 70, SUELO - ARRIBA + (i ? 14 : 2), 200, 10);
    g.fillRect(x - 3, 830 - ARRIBA, 6, 330);
  });
}

function pintar() {
  medir();
  const f = Math.floor(mod(est.t, 1) * N) % N;
  const ancho = mundo.width, g = mundo.getContext('2d');
  const s = sumi.getContext('2d');
  s.clearRect(0, 0, ...lienzo);
  dibujarSumi(s, img, f);
  const recorrido = Math.floor(est.t * N) * PASO;
  let x0 = Math.round(ancho / 2 - 590), corrido = 0;
  if (est.avanza) x0 = mod(recorrido + x0 + 1000, ancho + 1000) - 1000;
  else corrido = recorrido;         // en el lugar, es el suelo el que pasa por debajo
  g.imageSmoothingEnabled = false;
  suelo(g, ancho, corrido);
  if (est.guia) guia(g, x0, f, corrido, ancho);
  g.drawImage(sumi, x0, -ARRIBA);
  reducir(mundo, $('escena'));
  if (est.compara) {
    const c = document.createElement('canvas'); c.width = 860; c.height = ALTO;
    const h = c.getContext('2d');
    suelo(h, 860, 0); h.drawImage(orig, -150, -ARRIBA);
    reducir(c, $('original'));
  }
  $('barra').value = f;
  $('cuadro').textContent = `Cuadro ${f + 1} de ${N}`;
  const [d, i] = CICLO.pose[f].apoyo;
  $('leyenda').textContent = `Apoya: ${d && i ? 'las dos patas' : d ? 'pata derecha' : 'pata izquierda'}` +
    (est.guia ? '. Naranja: pata derecha. Azul: pata izquierda.' : '');
}

function reducir(de, a) {
  const g = a.getContext('2d');
  g.imageSmoothingEnabled = false;
  g.drawImage(de, 0, 0, a.width, a.height);
}

function botones() {
  $('pausa').textContent = est.corre ? 'Pausar' : 'Reproducir';
  document.querySelectorAll('[data-v]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.v === est.vel));
  $('lugar').setAttribute('aria-pressed', !est.avanza);
  $('avance').setAttribute('aria-pressed', est.avanza);
  $('comparar').setAttribute('aria-pressed', est.compara);
  $('guia').setAttribute('aria-pressed', est.guia);
  $('comparacion').hidden = !est.compara;
  pintar();
}
const pausar = () => { est.corre = false; };
const mover = d => { pausar(); est.t = (Math.floor(est.t * N) + d + .5) / N; if (est.t < 0) est.t += 1; botones(); };

$('pausa').onclick = () => { est.corre = !est.corre; botones(); };
$('anterior').onclick = () => mover(-1);
$('siguiente').onclick = () => mover(1);
$('barra').max = N - 1;
$('barra').oninput = e => { pausar(); est.t = Math.floor(est.t) + (+e.target.value + .5) / N; botones(); };
document.querySelectorAll('[data-v]').forEach(b => { b.onclick = () => { est.vel = +b.dataset.v; botones(); }; });
$('lugar').onclick = () => { est.avanza = false; botones(); };
$('avance').onclick = () => { est.avanza = true; botones(); };
$('comparar').onclick = () => { est.compara = !est.compara; botones(); };
$('guia').onclick = () => { est.guia = !est.guia; botones(); };
addEventListener('keydown', e => {
  if (e.key === ' ' && e.target.tagName !== 'BUTTON') { e.preventDefault(); $('pausa').click(); }
  if (e.target.id !== 'barra' && e.key === 'ArrowLeft') mover(-1);
  if (e.target.id !== 'barra' && e.key === 'ArrowRight') mover(1);
});
addEventListener('resize', () => img && pintar());

img = await cargarSumi();
orig = new Image(); orig.src = './art/pose_original_v05.png'; await orig.decode();
botones();
let antes = performance.now();
requestAnimationFrame(function ciclo(ahora) {
  const dt = Math.min(100, ahora - antes); antes = ahora;
  if (est.corre) { est.t += dt * est.vel / duracionMs; pintar(); }
  requestAnimationFrame(ciclo);
});
window.demoSumi = { est, pintar, botones };   // para la verificación
