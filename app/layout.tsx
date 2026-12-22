import type { Metadata, Viewport } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Mugi Aprende Japonés',
  description: 'Japonés para principiantes en español: hiragana, katakana, frases y situaciones de viaje, con repaso espaciado y práctica de escritura.',
  icons: { icon: '/assets/mugi/brand/mugi-icon.svg' },
};
export const viewport: Viewport = { themeColor: '#161F2B', width: 'device-width', initialScale: 1, viewportFit: 'cover' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <head>
        {/* Fuentes locales con licencia OFL: Inter y Noto Sans JP por subconjuntos (unicode-range). */}
        <link rel="stylesheet" href="/fonts/fonts.css" />
        <link rel="preload" href="/fonts/inter/Inter-Variable.ttf" as="font" type="font/ttf" crossOrigin="" />
      </head>
      <body>{children}</body>
    </html>
  );
}
