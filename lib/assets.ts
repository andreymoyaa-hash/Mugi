/* Ilustraciones del paquete de diseño (ChatGPT, 22-12-2026). Los PNG originales siguen en
 * public/assets/mugi/{characters,scenes}; la app usa los WebP de public/assets/mugi/web
 * generados con `npm run images`, con proporción reservada para evitar saltos. */
export const asset = (p: string) => p;

export interface ArtDef { base: string; widths: [number, number]; ratio: number }
export const ART = {
  bench: { base: 'mugi-sumi-bench', widths: [560, 900], ratio: 1683 / 935 },
  station: { base: 'tokyo-station', widths: [1000, 1600], ratio: 1983 / 793 },
  mugi: { base: 'mugi-welcome', widths: [320, 520], ratio: 1303 / 1207 },
  sumi: { base: 'sumi-writing', widths: [320, 520], ratio: 1312 / 1199 },
} satisfies Record<string, ArtDef>;
export const artSrc = (a: ArtDef, w: number) => asset(`/assets/mugi/web/${a.base}-${w}.webp`);
