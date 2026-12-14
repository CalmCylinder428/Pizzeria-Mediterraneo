import brandLogo from '../../assets/brand/mediterraneo-logo.webp';

export default function BrandLogo({ className = '', light = false }: { className?: string; light?: boolean }) {
  return (
    <img
      src={brandLogo}
      alt="Pizzería Mediterráneo"
      width={820}
      height={180}
      className={`block h-auto ${light ? 'brightness-0 invert' : ''} ${className}`}
    />
  );
}
