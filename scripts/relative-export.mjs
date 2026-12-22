// Copia out/ a out-preview/ con rutas relativas, para abrir la exportación desde una subcarpeta
// o como vista previa en Claude. Vercel usa out/ tal cual (rutas desde la raíz).
// Algunos alojamientos reservan los nombres que empiezan con «_»: la carpeta _next pasa a «nx»
// y se omiten los manifiestos con «_», que la app (rutas en el hash) no carga.
// Uso: npm run build && node scripts/relative-export.mjs
import { cpSync, readFileSync, readdirSync, renameSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const SRC = 'out', DST = 'out-preview';
rmSync(DST, { recursive: true, force: true });
/* Los PNG originales del paquete no se usan en pantalla (la app usa los WebP): se dejan fuera. */
cpSync(SRC, DST, { recursive: true, filter: (p) => !/assets[\\/]mugi[\\/](characters|scenes)[\\/].+\.png$/.test(p) && !/(^|[\\/])_(?!next$)[^\\/]*$/.test(p) && !/[\\/](404|_not-found)/.test(p) });
renameSync(join(DST, '_next'), join(DST, 'nx'));
const walk = (d) => readdirSync(d).flatMap((f) => { const p = join(d, f); return statSync(p).isDirectory() ? walk(p) : [p]; });
let changed = 0;
for (const f of walk(DST)) {
  if (!/\.(html|js|css|txt)$/.test(f)) continue;
  const s = readFileSync(f, 'utf8');
  const t = s.replace(/(["'(]|\\")\/(_next|fonts|assets)\//g, '$1./$2/').replace(/\.\/_next\//g, './nx/');
  if (t !== s) { writeFileSync(f, t); changed++; }
}
console.log(`out-preview listo: ${walk(DST).length} archivos, ${changed} con rutas reescritas`);
