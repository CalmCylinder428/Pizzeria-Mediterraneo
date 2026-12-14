import CatalogImage from '../common/CatalogImage';
import pizzaPhoto from '../../assets/pizzeria-hero.webp';
import type { Promotion } from '../../types';
import { formatPrice } from '../../lib/utils';

const dateLabel = new Intl.DateTimeFormat('es-PY', { dateStyle: 'medium', timeZone: 'America/Asuncion' });

export default function PromotionCard({ promotion }: { promotion: Promotion }) {
  const { title, description, image_url, discount_type, discount_value, start_date, end_date } = promotion;
  const discount = discount_type === 'percentage' && discount_value
    ? `${discount_value}% de descuento`
    : discount_type === 'fixed' && discount_value ? `${formatPrice(discount_value)} de descuento` : null;
  return (
    <article className="flex h-full min-w-0 flex-col overflow-hidden rounded-xl sm:rounded-2xl border border-beige/60 bg-white-warm shadow-sm">
      <div className="aspect-[16/8] shrink-0 overflow-hidden bg-beige">
        <CatalogImage url={image_url} fallback={pizzaPhoto} alt="" />
      </div>
      <div className="flex flex-1 flex-col gap-1.5 p-2.5 sm:gap-2 sm:p-5">
        <h3 className="wrap-break-word font-serif text-sm leading-tight font-semibold sm:text-2xl">{title}</h3>
        {discount && <p className="text-xs font-semibold text-brown-cafe sm:text-sm">{discount}</p>}
        {description && <p className="text-xs leading-snug sm:text-sm sm:leading-relaxed">{description}</p>}
        {(start_date || end_date) && (
          <div className="mt-auto space-y-1 pt-1 text-[0.69rem] leading-snug text-brown-cafe sm:pt-2 sm:text-sm">
            {start_date && <p>Desde {dateLabel.format(new Date(start_date))}</p>}
            {end_date && <p>Hasta {dateLabel.format(new Date(end_date))}</p>}
          </div>
        )}
      </div>
    </article>
  );
}
