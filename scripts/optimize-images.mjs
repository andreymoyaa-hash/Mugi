// Genera WebP optimizados a partir de los PNG del paquete de diseño (que se conservan sin cambios).
// Uso: npm run images
import sharp from 'sharp';
import { mkdirSync } from 'node:fs';

const jobs = [
  ['scenes/mugi-sumi-bench.png', [560, 900]],
  ['scenes/tokyo-station.png', [1000, 1600]],
  ['characters/mugi-welcome.png', [320, 520]],
  ['characters/sumi-writing.png', [320, 520]],
];
mkdirSync('public/assets/mugi/web', { recursive: true });
for (const [file, widths] of jobs) {
  for (const w of widths) {
    const name = file.split('/').pop().replace('.png', `-${w}.webp`);
    const info = await sharp('public/assets/mugi/' + file).resize({ width: w, withoutEnlargement: true })
      .webp({ quality: 82, alphaQuality: 90, effort: 5 }).toFile('public/assets/mugi/web/' + name);
    console.log(name, info.width + 'x' + info.height, Math.round(info.size / 1024) + ' KB');
  }
}
