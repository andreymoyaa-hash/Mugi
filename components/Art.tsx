import { ART, artSrc } from '@/lib/assets';

/** Ilustración con proporción reservada. alt vacío = decorativa (el texto ya dice lo mismo). */
export function Art({ name, sizes, alt = '', className, priority }: { name: keyof typeof ART; sizes: string; alt?: string; className?: string; priority?: boolean }) {
  const a = ART[name];
  const [s, l] = a.widths;
  return (
    <img className={'art ' + (className || '')} src={artSrc(a, l)} srcSet={`${artSrc(a, s)} ${s}w, ${artSrc(a, l)} ${l}w`} sizes={sizes}
      width={l} height={Math.round(l / a.ratio)} alt={alt} loading={priority ? 'eager' : 'lazy'} decoding="async"
      fetchPriority={priority ? 'high' : undefined} />
  );
}
