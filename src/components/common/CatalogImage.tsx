import { useState } from 'react';
import { getPizzaImage } from '../../lib/pizzaImages';

interface Props {
  url: string | null | undefined;
  alt: string;
  fallback?: string;
}

export default function CatalogImage({ url, alt, fallback }: Props) {
  const [failed, setFailed] = useState<string[]>([]);
  const localImage = url?.match(/^\/pizzas\/([a-z0-9-]+)\.(?:jpe?g|webp|avif)$/)?.[1];
  const primary = localImage ? getPizzaImage(localImage) : url && /^https:\/\//i.test(url) ? url : undefined;
  const src = [primary, fallback].find((source): source is string => !!source && !failed.includes(source));
  return src ? (
    <img src={src} alt={alt} loading="lazy" decoding="async" className="h-full w-full object-cover"
      onError={() => setFailed(previous => [...previous, src])} />
  ) : (
    <div aria-hidden="true" className="grid h-full w-full place-items-center bg-beige/40">
      <span className="text-3xl opacity-40">🍕</span>
    </div>
  );
}
