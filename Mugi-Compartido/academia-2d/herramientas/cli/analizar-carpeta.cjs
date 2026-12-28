// Analiza una carpeta de fotogramas PNG/WebP (un ciclo) y escribe informe JSON + Markdown.
// Con --corregir <carpeta> guarda copias reubicadas al suelo y con escala normalizada (sin redibujar).
// Uso: node analizar-carpeta.cjs <carpeta> [--fps 12] [--izquierda] [--corregir salida] [--informe salida]
const fs = require('fs'), path = require('path');
const { createCanvas, loadImage } = require('@napi-rs/canvas');
const A = require(path.join(__dirname, '../animation-studio/js/analysis.js'));

const args = process.argv.slice(2), dir = args[0];
const opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const fps = +opt('--fps', 12), facing = args.includes('--izquierda') ? -1 : 1;
const fixDir = opt('--corregir', null), repDir = opt('--informe', dir);
const LBL = { alternation: 'Alternancia de patas', headScale: 'Tamaño de la cabeza', loopSeam: 'Enlace último → primero', groundContact: 'Contacto con el suelo', footSlide: 'Pie de apoyo (patinaje)', bob: 'Rebote del cuerpo' };

(async () => {
  const files = fs.readdirSync(dir).filter(f => /\.(png|webp)$/i.test(f)).sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
  if (!files.length) { console.error('No hay PNG/WebP en', dir); process.exit(1); }
  const imgs = [];
  for (const f of files) {
    const im = await loadImage(fs.readFileSync(path.join(dir, f)));
    const c = createCanvas(im.width, im.height), x = c.getContext('2d'); x.drawImage(im, 0, 0);
    imgs.push({ name: f, canvas: c, data: x.getImageData(0, 0, im.width, im.height) });
  }
  const sizes = new Set(imgs.map(i => `${i.data.width}x${i.data.height}`));
  if (sizes.size > 1) console.warn('Atención: lienzos de distinto tamaño:', [...sizes].join(', '));
  const rep = A.analyzeCycle(imgs.map(i => i.data), { fps, facing });
  if (rep.error) { console.error(rep.error + ' Archivos: ' + rep.emptyFrames.map(n => files[n - 1]).join(', ')); process.exit(1); }
  const fixes = A.proposeFixes(rep);
  let md = `# Informe de ciclo: ${path.basename(dir)}\n\n${files.length} fotogramas (${[...sizes].join(', ')}), ${fps} fps, mirando ${facing > 0 ? 'a la derecha' : 'a la izquierda'}.\n\n| Comprobación | Resultado |\n| --- | --- |\n`;
  rep.summary.forEach(s => { md += `| ${LBL[s.check]} | ${s.ok === null ? '–' : s.ok ? '✓' : '✗'} ${s.verdict} |\n`; });
  md += `\nPasos detectados: ${(rep.alternation.steps || []).map(s => `fotograma ${s.frame + 1} pata ${s.leg}`).join(', ') || 'ninguno'}.\n`;
  if (rep.footSlide.perFrame) md += `Pie de apoyo: ${rep.footSlide.perFrame.toFixed(2)} px/fotograma → mover el personaje a ${rep.footSlide.worldSpeed.toFixed(1)} px/s.\n`;
  md += `Cabeza: desviación máxima ${(rep.headScale.maxDev * 100).toFixed(1)} % (fotograma ${rep.headScale.worst + 1}).\n`;
  md += `Enlace: ${rep.loopSeam.ratio.toFixed(2)} × la mediana de cambio entre fotogramas.\n`;
  md += `\n## Correcciones propuestas (no redibujan)\n\n| Fotograma | Archivo | Δy (px) | Escala | Redibujar |\n| --- | --- | --- | --- | --- |\n`;
  fixes.forEach((f, i) => { md += `| ${i + 1} | ${files[i]} | ${f.dy} | ${f.scale} | ${f.needsRedraw ? 'sí' : ''} |\n`; });
  md += '\nLas mediciones encuentran problemas; la aprobación es visual (velocidad real y 0,25×).\n';
  fs.mkdirSync(repDir, { recursive: true });
  fs.writeFileSync(path.join(repDir, 'informe-ciclo.md'), md);
  fs.writeFileSync(path.join(repDir, 'informe-ciclo.json'), JSON.stringify({ files, report: rep, fixes }, null, 1));
  console.log(md);
  if (fixDir) {
    fs.mkdirSync(fixDir, { recursive: true });
    imgs.forEach((im, i) => {
      const f = fixes[i], w = im.data.width, h = im.data.height, c = createCanvas(w, h), x = c.getContext('2d');
      x.imageSmoothingEnabled = false;
      // escala uniforme alrededor del punto de apoyo (centro inferior), luego al suelo común
      x.translate(f.anchorX, f.anchorY + f.dy); x.scale(f.scale, f.scale); x.translate(-f.anchorX, -f.anchorY);
      x.drawImage(im.canvas, 0, 0);
      fs.writeFileSync(path.join(fixDir, im.name.replace(/\.\w+$/, '.png')), c.toBuffer('image/png'));
    });
    console.log('Copias corregidas en', fixDir, '(los originales no se tocan).');
  }
})();
