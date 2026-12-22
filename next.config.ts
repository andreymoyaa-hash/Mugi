import type { NextConfig } from 'next';

/* Exportación estática: el resultado (out/) se sirve en Vercel o en cualquier hosting de archivos.
 * La app no usa funciones de servidor; todo el progreso vive en el navegador. */
const nextConfig: NextConfig = {
  output: 'export',
  trailingSlash: true,
  images: { unoptimized: true },
  reactStrictMode: true,
};

export default nextConfig;
