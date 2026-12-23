/* Paisajes SVG hechos para la app: siluetas de ciudad y fondos de escena.
 * Se dibujan con código (sin descargas) y se mueven con las clases sc-* de globals.css,
 * que se apagan con «Movimiento: Suave» o con la preferencia del sistema. Siempre decorativos. */
import { seededRng } from './engine.ts';

const r = (c: string, x: number, y: number, w: number, h: number, rx = 0, extra = '') => `<rect fill="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" ${extra}/>`;
const p = (c: string, d: string, extra = '') => `<path fill="${c}" d="${d}" ${extra}/>`;
const s = (c: string, d: string, w = 3, extra = '') => `<path fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" d="${d}" ${extra}/>`;
const o = (c: string, x: number, y: number, rad: number, extra = '') => `<circle fill="${c}" cx="${x}" cy="${y}" r="${rad}" ${extra}/>`;
const g = (cls: string, body: string, style = '') => `<g class="${cls}"${style ? ` style="${style}"` : ''}>${body}</g>`;

export interface SkyOpts { seed: number; w: number; base: number; min: number; max: number; color: string; win: string; lit: number; unit?: number }
/** Hilera de edificios con ventanas; algunas titilan (clase sc-win). */
export function skyline({ seed, w, base, min, max, color, win, lit, unit = 9 }: SkyOpts): string {
  const rnd = seededRng(seed);
  let x = -4, out = '';
  while (x < w) {
    const bw = 26 + Math.round(rnd() * 44), bh = min + Math.round(rnd() * (max - min)), top = base - bh;
    out += r(color, x, top, bw, bh + 2, 1.5);
    if (rnd() < 0.25) out += r(color, x + bw / 2 - 1, top - 12, 2, 12);
    else if (rnd() < 0.3) out += r(color, x + 5, top - 5, bw * 0.4, 6);
    for (let wy = top + 7; wy < base - 6; wy += unit + 3) for (let wx = x + 5; wx < x + bw - 6; wx += unit) {
      if (rnd() < lit) out += r(win, wx, wy, 4, 5, 0.6, rnd() < 0.18 ? `class="sc-win" style="animation-delay:-${(rnd() * 9).toFixed(1)}s"` : '');
    }
    x += bw + (rnd() < 0.3 ? 5 : 1);
  }
  return out;
}
export function stars(seed: number, w: number, h: number, n: number): string {
  const rnd = seededRng(seed);
  return Array.from({ length: n }, () => o('#F4F1E9', Math.round(rnd() * w), Math.round(rnd() * h), +(0.6 + rnd() * 0.9).toFixed(1), `opacity="${(0.25 + rnd() * 0.5).toFixed(2)}"`)).join('');
}
const tower = (x: number, base: number, h: number, c: string) => {
  const y = base - h;
  return p(c, `M${x - h * 0.17} ${base}C${x - h * 0.08} ${base - h * 0.35} ${x - h * 0.03} ${y + h * 0.4} ${x - 1.6} ${y}h3.200C${x + h * 0.03} ${y + h * 0.4} ${x + h * 0.08} ${base - h * 0.35} ${x + h * 0.17} ${base}h-${(h * 0.08).toFixed(1)}c-3-14-${(h * 0.14).toFixed(1)}-14-${(h * 0.18).toFixed(1)} 0Z`)
    + r(c, x - h * 0.085, base - h * 0.4, h * 0.17, 4) + r(c, x - h * 0.045, base - h * 0.63, h * 0.09, 3) + o('#EAA078', x, y, 1.8, 'class="sc-win"');
};
const lantern = (x: number, y: number, c = '#D9776B', i = 0) => g('sc-sway', s('#0F1620', `M${x} ${y - 16}v8`, 1.6) + `<ellipse fill="${c}" cx="${x}" cy="${y + 4}" rx="10" ry="12"/>` + r('#0F1620', x - 5, y - 9, 10, 3, 1) + r('#0F1620', x - 5, y + 14, 10, 3, 1) + s('#F6C9A4', `M${x - 8} ${y}h16M${x - 9} ${y + 5}h18M${x - 8} ${y + 10}h16`, 0.8, 'opacity=".6"'), `transform-origin:${x}px ${y - 16}px;animation-delay:-${i * 0.9}s`);
const glow = (x: number, y: number, rad: number, c = '#E9C46A') => o(c, x, y, rad, 'opacity=".1" class="sc-glow"') + o(c, x, y, rad * 0.6, 'opacity=".12" class="sc-glow"');
const noren = (x: number, y: number, n: number, w: number, h: number, c: string) => r('#7F5540', x - 6, y - 5, n * w + 12, 5, 2) + Array.from({ length: n }, (_, i) => g('sc-noren', r(c, x + i * w + 1, y, w - 2, h, 1.5) + (i % 2 ? o('#F4F1E9', x + i * w + w / 2, y + h / 2, w * 0.17) : ''), `transform-origin:${x + i * w + w / 2}px ${y}px;animation-delay:-${i * 0.5}s`)).join('');
const steam = (x: number, y: number) => [0, 1, 2].map((i) => s('#F4F1E9', `M${x + i * 9} ${y}c-5-7 5-9 0-17`, 2.4, `class="sc-steam" style="animation-delay:-${i * 0.9}s"`)).join('');
const SKY = '#1B2A3D';

export const TRAIN_WINDOWS = 6;
/** Tren visto de lado. Lo usan el fondo de estación y la barra de avance. */
export const trainSide = (w = 150) => r('#F4F1E9', 0, 4, w, 30, 7) + p('#F4F1E9', `M${w - 12} 4h4c10 2 16 14 18 24 0 4-2 6-5 6h-17Z`) + r('#8ED9CB', 0, 23, w + 9, 4) + p('#161F2B', `M${w - 8} 9c6 1 10 7 12 13h-12Z`)
  + Array.from({ length: Math.floor((w - 24) / 20) }, (_, i) => r(i % 4 === 3 ? '#526A80' : '#E9C46A', 7 + i * 20, 9, 14, i % 4 === 3 ? 24 : 10, 2)).join('') + r('#526A80', 6, 34, w - 10, 3, 1.5) + o('#E9C46A', w + 7, 28, 2);

export const SCENERY = {
  /* Andén: tren que entra, reloj y faroles. */
  estacion: r(SKY, 0, 0, 800, 220) + stars(3, 800, 70, 26) + skyline({ seed: 11, w: 800, base: 150, min: 24, max: 74, color: '#263A50', win: '#E9C46A', lit: 0.22 }) + tower(612, 150, 104, '#33495F')
    + r('#101823', 0, 148, 800, 24) + s('#3A5068', 'M0 156h800M0 166h800', 2) + g('sc-train', `<g transform="translate(0 122)">${trainSide(300)}</g>`)
    + r('#526A80', 0, 172, 800, 7) + r('#E9C46A', 0, 179, 800, 4, 0, 'opacity=".75"') + r('#3A5068', 0, 183, 800, 37) + p('#0F1620', 'M0 0h800v18L0 34Z') + r('#0F1620', 120, 18, 9, 156) + r('#0F1620', 660, 14, 9, 160)
    + r('#0F1620', 356, 14, 3, 20) + r('#0F1620', 440, 14, 3, 20) + r('#F4F1E9', 326, 34, 148, 34, 4) + r('#6FAF8F', 326, 56, 148, 7) + r('#EAA078', 393, 54, 14, 11, 1) + s('#526A80', 'M350 45h100', 4) + glow(224, 58, 40) + r('#0F1620', 222, 20, 3, 28) + r('#E9C46A', 213, 48, 21, 24, 4)
    + glow(566, 54, 40) + r('#0F1620', 564, 16, 3, 28) + r('#E9C46A', 555, 44, 21, 24, 4),
  /* Izakaya: barra, noren, faroles y vapor. */
  restaurante: r('#2A2431', 0, 0, 800, 220) + r('#3A2F38', 0, 26, 800, 128) + [60, 170, 280, 390, 500, 610, 720].map((x) => r('#2A2431', x, 26, 5, 128)).join('') + glow(400, 60, 150, '#EAA078')
    + [96, 128, 160].map((x, i) => r(['#F4F1E9', '#E9C46A', '#F4F1E9'][i], x, 62, 22, 62, 1) + s('#7F5540', `M${x + 11} 72v${28 + i * 7}`, 3)).join('') + [0, 1, 2, 3, 4, 5].map((i) => r(['#6FAF8F', '#7FA6C9', '#D9776B', '#E9C46A', '#F4F1E9', '#7FA6C9'][i], 590 + i * 22, 74 + (i % 2) * 5, 11, 28 - (i % 2) * 5, 3) + r('#526A80', 593 + i * 22, 67 + (i % 2) * 5, 5, 9, 1)).join('') + r('#7F5540', 578, 102, 144, 6, 1)
    + r('#0F1620', 0, 0, 800, 22) + noren(248, 22, 8, 38, 46, '#D9776B') + lantern(212, 46, '#EAA078', 0) + lantern(586, 46, '#EAA078', 2) + lantern(44, 46, '#EAA078', 1) + lantern(756, 46, '#EAA078', 3)
    + r('#9C6B4E', 0, 152, 800, 14) + r('#7F5540', 0, 166, 800, 54) + p('#F4F1E9', 'M330 128h84c0 18-14 24-42 24s-42-6-42-24Z') + p('#D9776B', 'M332 138h80c-4 10-16 14-40 14s-36-4-40-14Z') + steam(362, 120) + r('#F4F1E9', 470, 130, 22, 22, 3) + r('#6FAF8F', 473, 133, 16, 4) + p('#7FA6C9', 'M250 142h50l-6 10h-38Z') + p('#F4F1E9', 'M256 142c4-14 34-14 38 0Z') + s('#9C6B4E', 'M520 150l54-5M520 146l54-6', 3),
  /* Tienda: estantes, caja y rótulo. */
  tienda: r('#24384B', 0, 0, 800, 220) + r('#2E475D', 0, 24, 800, 136) + r('#F4F1E9', 0, 0, 800, 10) + r('#8ED9CB', 0, 10, 800, 8) + r('#EAA078', 0, 18, 800, 4) + [150, 400, 650].map((x) => r('#F4F1E9', x - 50, 28, 100, 5, 2, 'class="sc-glow2"') + p('#F4F1E9', `M${x - 50} 33h100l40 120h-180Z`, 'opacity=".05"')).join('')
    + [40, 230].map((x, k) => r('#1B2A3D', x, 52, 160, 108, 3) + [0, 1, 2].map((row) => r('#526A80', x + 4, 84 + row * 34, 152, 4) + Array.from({ length: 9 }, (_, i) => { const h = 14 + ((i * 7 + row * 5 + k * 3) % 12); return r(['#D9776B', '#E9C46A', '#8ED9CB', '#F4F1E9', '#EAA078', '#7FA6C9'][(i + row * 2 + k) % 6], x + 9 + i * 16, 84 + row * 34 - h, 11, h, 2); }).join('')).join('')).join('')
    + r('#1B2A3D', 610, 44, 150, 60, 4) + [0, 1, 2].map((i) => r(['#D9776B', '#8ED9CB', '#E9C46A'][i], 620 + i * 46, 52, 38, 32, 3) + r('#F4F1E9', 620 + i * 46, 88, 38, 8, 1)).join('') + r('#9C6B4E', 440, 134, 330, 12, 2) + r('#F4F1E9', 448, 146, 314, 56) + r('#8ED9CB', 448, 158, 314, 10) + r('#161F2B', 500, 98, 62, 36, 4) + r('#8ED9CB', 506, 104, 50, 16, 2) + r('#526A80', 520, 134, 22, 4) + p('#F4F1E9', 'M640 134l4-30h34l4 30Z') + s('#F4F1E9', 'M652 106c0-12 18-12 18 0', 2.6) + o('#EAA078', 661, 120, 7) + r('#1B2A3D', 0, 200, 800, 20),
  /* Calle de noche: rótulos, señales y cruce. */
  calle: r(SKY, 0, 0, 800, 220) + stars(8, 800, 60, 20) + skyline({ seed: 21, w: 800, base: 168, min: 50, max: 120, color: '#22354A', win: '#E9C46A', lit: 0.2 })
    + r('#33495F', 0, 48, 150, 122) + r('#2B4056', 640, 36, 160, 134) + [[20, 66], [64, 66], [108, 66], [20, 98], [64, 98], [108, 98], [660, 56], [704, 56], [748, 56], [660, 90], [704, 90], [748, 90]].map(([x, y], i) => r(i % 3 === 1 ? '#3A5068' : '#E9C46A', x, y, 26, 20, 2, i % 4 === 0 ? 'class="sc-win"' : '')).join('')
    + noren(24, 130, 4, 26, 22, '#6FAF8F') + r('#D9776B', 150, 60, 26, 82, 4) + r('#F4F1E9', 157, 70, 12, 12, 6) + r('#F4F1E9', 157, 90, 12, 4) + r('#F4F1E9', 157, 100, 12, 4) + r('#F4F1E9', 157, 110, 12, 4) + r('#EAA078', 616, 54, 24, 70, 4) + s('#161F2B', 'M628 64v20M622 74h12M628 94v18', 3)
    + r('#526A80', 396, 62, 6, 112) + r('#6FAF8F', 318, 46, 160, 36, 5) + s('#F4F1E9', 'M340 64h34M362 54l12 10-12 10', 4) + s('#F4F1E9', 'M400 56h58M400 68h40', 4) + r('#0F1620', 520, 76, 5, 98) + r('#0F1620', 510, 54, 25, 44, 5) + o('#D9776B', 522, 66, 6) + o('#8ED9CB', 522, 85, 6, 'class="sc-win"')
    + r('#263A50', 0, 168, 800, 10) + r('#141D28', 0, 178, 800, 42) + [0, 1, 2, 3, 4, 5, 6].map((i) => p('#BBC7D3', `M${262 + i * 40} 184h20l${(i - 3) * 7 + 2} 32h-26Z`, 'opacity=".5"')).join('') + lantern(214, 100, '#EAA078', 1) + glow(214, 104, 40, '#EAA078'),
  /* Recepción del hotel. */
  hotel: r('#2B3446', 0, 0, 800, 220) + r('#344259', 0, 0, 800, 150) + [0, 1, 2, 3, 4, 5, 6, 7].map((i) => r('#2F3C52', i * 104, 0, 3, 150)).join('') + r('#1B2A3D', 60, 26, 190, 104, 4) + `<svg x="66" y="32" width="178" height="92" viewBox="0 0 356 184" preserveAspectRatio="xMidYMax slice">${r(SKY, 0, 0, 356, 184)}${stars(5, 356, 70, 14)}${skyline({ seed: 33, w: 356, base: 184, min: 40, max: 100, color: '#263A50', win: '#E9C46A', lit: 0.25 })}${tower(250, 184, 132, '#3A5068')}</svg>` + r('#1B2A3D', 153, 30, 4, 96)
    + r('#1B2A3D', 330, 34, 200, 76, 4) + [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => { const x = 344 + (i % 5) * 37, y = 42 + Math.floor(i / 5) * 33; return r('#9C6B4E', x, y, 26, 26, 2) + (i % 3 ? o('#E9C46A', x + 13, y + 9, 4) + r('#E9C46A', x + 12, y + 12, 2.6, 10) : ''); }).join('')
    + r('#9C6B4E', 270, 124, 330, 12, 3) + r('#7F5540', 280, 136, 310, 66) + [0, 1, 2, 3].map((i) => r('#9C6B4E', 292 + i * 75, 146, 60, 46, 2)).join('') + p('#E9C46A', 'M560 124a12 11 0 0 1 24 0Z') + r('#E9C46A', 570, 109, 4, 5, 1) + r('#161F2B', 380, 92, 52, 32, 3) + r('#526A80', 402, 122, 8, 4)
    + glow(660, 70, 60) + r('#0F1620', 659, 0, 3, 40) + p('#E9C46A', 'M638 40h44l10 34h-64Z') + r('#6FAF8F', 706, 92, 8, 60) + ['M710 96c-30-6-34-26-30-36 20 4 30 18 30 36', 'M710 96c30-6 34-26 30-36-20 4-30 18-30 36', 'M710 100c-22 8-36 0-42-10 18-6 34-2 42 10', 'M710 100c22 8 36 0 42-10-18-6-34-2-42 10'].map((d) => p('#6FAF8F', d + 'Z')).join('') + p('#EAA078', 'M690 150h40l-6 40h-28Z') + r('#1B2A3D', 0, 200, 800, 20) + r('#D9776B', 80, 178, 74, 24, 5) + r('#EAA078', 100, 148, 48, 32, 5) + s('#526A80', 'M112 148v-10h24v10', 3),
  /* Santuario al anochecer: unidad 1. */
  torii: r('#233349', 0, 0, 800, 220) + r('#3B4560', 0, 90, 800, 70, 0, 'opacity=".6"') + r('#7A5E68', 0, 128, 800, 40, 0, 'opacity=".45"') + stars(14, 800, 90, 34) + o('#F4F1E9', 640, 52, 22) + o('#233349', 631, 46, 19) + p('#2C3F58', 'M0 170 130 96l90 50 110-86 150 96 120-60 200 84v50H0Z') + p('#F4F1E9', 'M330 60l-28 22 14 6 12-8 14 10 12-8 8-2Z', 'opacity=".85"') + p('#1C2A3C', 'M0 172c100-22 180-10 260-2s200-14 320-6 160 4 220-2v58H0Z')
    + r('#D9776B', 336, 74, 13, 116) + r('#D9776B', 452, 74, 13, 116) + p('#D9776B', 'M300 52c70 12 130 12 200 0l5 15c-70 11-140 11-210 0Z') + p('#0F1620', 'M298 46c70 12 136 12 204 0v8c-68 12-134 12-204 0Z') + r('#D9776B', 318, 92, 165, 11, 2) + r('#D9776B', 393, 66, 15, 28) + r('#0F1620', 332, 182, 21, 9) + r('#0F1620', 448, 182, 21, 9) + p('#526A80', 'M360 190h80l70 30H290Z') + [0, 1, 2].map((i) => s('#3A5068', `M${352 - i * 18} ${196 + i * 8}h${96 + i * 36}`, 2)).join('')
    + [230, 560].map((x, i) => r('#3A5068', x - 5, 150, 10, 36) + r('#3A5068', x - 13, 184, 26, 7, 1) + r('#E9C46A', x - 9, 132, 18, 18, 2, 'class="sc-win"') + p('#3A5068', `M${x - 17} 132l17-13 17 13Z`) + glow(x, 141, 34) + (i ? '' : '')).join('') + p('#141D28', 'M0 60c40 10 60 40 54 74 18 10 22 30 8 46H0ZM800 40c-50 14-70 50-62 84-22 14-24 40-6 58h68Z') + Array.from({ length: 10 }, (_, i) => `<ellipse class="sc-petal" style="animation-delay:-${i * 1.3}s" fill="#F2C3C0" cx="${60 + i * 78}" cy="${-8}" rx="4" ry="2.500"/>`).join(''),
  /* Calle de rótulos en katakana (palabras comunes, solo ambiente): unidad 2. */
  rotulos: r('#1D2A3E', 0, 0, 800, 220) + skyline({ seed: 44, w: 800, base: 200, min: 70, max: 170, color: '#26394F', win: '#E9C46A', lit: 0.16 })
    + ([[70, 30, 44, 128, '#EAA078', 'ラーメン'], [150, 74, 34, 88, '#8ED9CB', 'カフェ'], [250, 24, 40, 96, '#E9C46A', 'ホテル'], [326, 80, 84, 36, '#D9776B', 'バス'], [450, 34, 38, 120, '#7FA6C9', 'カラオケ'], [526, 84, 92, 34, '#EAA078', 'タクシー'], [650, 34, 42, 100, '#8ED9CB', 'ビール'], [724, 82, 34, 66, '#E9C46A', 'パン']] as [number, number, number, number, string, string][]).map(([X, Y, W, H, k, t], i) => r('#0F1620', X - 4, Y - 4, W + 8, H + 8, 5) + r(k, X, Y, W, H, 3, i % 3 === 0 ? 'class="sc-glow2"' : '')
      + `<text x="${X + W / 2}" y="${H > W ? Y + 9 : Y + H / 2 + 7}" font-size="${H > W ? Math.min(W - 10, (H - 18) / t.length) : Math.min(20, (W - 14) / t.length)}" font-weight="700" fill="#161F2B" style="font-family:var(--font-ja);${H > W ? 'writing-mode:vertical-rl' : ''}" ${H > W ? '' : 'text-anchor="middle"'}>${t}</text>`).join('')
    + s('#0F1620', 'M0 30c200 34 380 10 800 22M0 44c260 24 480 4 800 26', 1.6) + r('#141D28', 0, 186, 800, 34) + r('#3A5068', 0, 184, 800, 3) + [100, 270, 470, 670].map((x, i) => `<ellipse fill="${['#EAA078', '#E9C46A', '#7FA6C9', '#8ED9CB'][i]}" opacity=".16" cx="${x}" cy="203" rx="54" ry="7" class="sc-glow"/>`).join(''),
  /* Cafetería junto a la ventana: unidad 3. */
  cafe: r('#33303C', 0, 0, 800, 220) + r('#1B2A3D', 90, 18, 620, 134, 6) + `<svg x="96" y="24" width="608" height="122" viewBox="0 0 608 122">${r(SKY, 0, 0, 608, 122)}${stars(2, 608, 50, 18)}${skyline({ seed: 55, w: 608, base: 122, min: 26, max: 82, color: '#263A50', win: '#E9C46A', lit: 0.24 })}${tower(438, 122, 94, '#3A5068')}</svg>` + r('#33303C', 296, 18, 7, 134) + r('#33303C', 498, 18, 7, 134)
    + [200, 400, 600].map((x) => glow(x, 46, 46, '#EAA078') + r('#0F1620', x - 1, 0, 2.4, 30) + p('#EAA078', `M${x - 17} 46c0-22 34-22 34 0Z`) + o('#F4F1E9', x, 47, 4)).join('') + r('#9C6B4E', 0, 160, 800, 12) + r('#7F5540', 0, 172, 800, 48)
    + r('#F4F1E9', 330, 134, 40, 26, 6) + s('#F4F1E9', 'M370 140c13-1 13 14 0 14', 4) + r('#F4F1E9', 322, 158, 58, 4, 2) + steam(341, 128) + r('#8ED9CB', 440, 138, 38, 22, 6) + s('#8ED9CB', 'M440 144c-13-1-13 13 0 13', 4) + r('#F4F1E9', 430, 158, 58, 4, 2) + steam(450, 132) + p('#F2C3C0', 'M560 158l40-20c8 2 12 10 12 20Z') + r('#F4F1E9', 552, 158, 68, 4, 2) + p('#F4F1E9', 'M210 160v-20l34 4 34-4v20l-34 2Z') + s('#526A80', 'M244 144v17', 2),
} as const;
export type SceneryName = keyof typeof SCENERY;
/** Fondo de cada escena del curso y de cada unidad. */
export const SCENE_BG: Record<string, SceneryName> = { estacion: 'estacion', restaurante: 'restaurante', menu: 'restaurante', tienda: 'tienda', direcciones: 'calle', hotel: 'hotel', ayuda: 'calle', reto: 'estacion' };
export const UNIT_BG: SceneryName[] = ['torii', 'rotulos', 'cafe', 'estacion'];
