/* Iconos funcionales lineales. Los trazos vienen de public/assets/mugi/brand/ui-icons.svg
 * (paquete de diseño); los marcados «extra» siguen el mismo trazo de 1.8 px. Siempre decorativos:
 * el control que los contiene lleva el nombre accesible. */
const P: Record<string, string> = {
  home: 'm3 10 9-7 9 7v10a1 1 0 0 1-1 1h-6v-7h-4v7H4a1 1 0 0 1-1-1Z',
  course: 'M12 5c-3-2-6-2-9-1v15c3-1 6-1 9 1 3-2 6-2 9-1V4c-3-1-6-1-9 1ZM12 5v15',
  review: 'M20 7a8 8 0 0 0-14-2L3 8m0-5v5h5M4 17a8 8 0 0 0 14 2l3-3m0 5v-5h-5',
  write: 'm15 4 5 5M4 20l4-1L21 6a2.8 2.8 0 0 0-4-4L4 15Z',
  progress: 'M4 21v-7m5 7V9m5 12V4m5 17V1',
  settings: 'm9 3 1-2h4l1 2 3 2 2 1v4l-2 1v2l2 1v4l-2 1-3 2-1 2h-4l-1-2-3-2-2-1v-4l2-1v-2l-2-1V6l2-1ZM15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z',
  play: 'm8 4 12 8-12 8Z',
  sound: 'M4 9H1v6h3l6 5V4Zm10-2a7 7 0 0 1 0 10m4-13a11 11 0 0 1 0 16',
  undo: 'm8 4-6 6 6 6M2 10h12a7 7 0 0 1 0 14',
  trash: 'M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7',
  eye: 'M1 12S5 5 12 5s11 7 11 7-4 7-11 7S1 12 1 12ZM15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z',
  check: 'm4 12 5 5L21 5',
  menu: 'M3 6h18M3 12h18M3 18h18',
  close: 'm5 5 14 14M19 5 5 19',
  'arrow-right': 'M3 12h18m-7-7 7 7-7 7',
  'arrow-left': 'M21 12H3m7-7-7 7 7 7',
  /* extra */
  calendar: 'M4 6h16v15H4ZM4 10h16M8 3v5m8-5v5',
  bookmark: 'M6 3h12v18l-6-5-6 5Z',
  flame: 'M12 22c4 0 7-3 7-7 0-5-5-7-5-12-3 2-5 5-5 8-1-1-2-2-2-4-2 2-2 5-2 8 0 4 3 7 7 7Z',
  star: 'm12 3 2.8 5.7 6.2.9-4.5 4.4 1 6.2L12 17.3 6.5 20.2l1-6.2L3 9.6l6.2-.9Z',
  alert: 'M12 3 2 21h20ZM12 10v5m0 3v.01',
  info: 'M12 22a10 10 0 1 1 0-20 10 10 0 0 1 0 20ZM12 11v6m0-10v.01',
  image: 'M3 4h18v16H3ZM3 16l5-5 5 5 3-3 5 5M15.5 8.5a1 1 0 1 1 0 .01',
  lock: 'M5 11h14v10H5ZM8 11V7a4 4 0 0 1 8 0v4',
  map: 'M12 21s-7-6-7-12a7 7 0 0 1 14 0c0 6-7 12-7 12ZM14.5 9a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0Z',
  download: 'M12 3v12m-5-5 5 5 5-5M4 21h16',
  upload: 'M12 21V9m-5 5 5-5 5 5M4 3h16',
  torii: 'M3 5c6 1 12 1 18 0M5 9h14M7 5v16m10-16v16M12 5v4',
  kata: 'M5 6h14c0 7-4 12-11 14M12 6v5',
  chat: 'M4 5h16v11H9l-5 4ZM9 10.5v.01m3-.01v.01m3-.01v.01',
  shop: 'M3 9l2-5h14l2 5M3 9h18v2a3 3 0 0 1-6 0 3 3 0 0 1-6 0 3 3 0 0 1-6 0ZM5 13v8h14v-8M10 21v-5h4v5',
  mic: 'M12 3a3 3 0 0 0-3 3v5a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3ZM5 11a7 7 0 0 0 14 0M12 18v3m-4 0h8',
  keyboard: 'M2 6h20v12H2ZM6 10v.01m4-.01v.01m4-.01v.01m4-.01v.01M8 14h8',
  user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM4 21c1-4 4-6 8-6s7 2 8 6',
};
export type IconName = keyof typeof P;
export function Icon({ name, size = 22, className }: { name: IconName | string; size?: number; className?: string }) {
  return (
    <svg className={'icon ' + (className || '')} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      <path d={P[name] || P.info} />
    </svg>
  );
}
