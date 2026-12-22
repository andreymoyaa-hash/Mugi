import { MugiApp } from '@/components/MugiApp';

/* Una sola página con rutas en el hash (#/curso, #/leccion/L05…): funciona como sitio estático
 * en Vercel y también como archivo local o vista previa, sin servidor. */
export default function Page() {
  return <MugiApp />;
}
