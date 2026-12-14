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
    <article className="overflow-hidden rounded-2xl border border-beige/60 bg-white-warm shadow-sm">
      <div className="aspect-[16/8]">
        <CatalogImage url={image_url} fallback={pizzaPhoto} alt="" />
      </div>
      <div className="space-y-2 p-5 sm:p-6">
        <h3 className="font-serif text-2xl font-semibold">{title}</h3>
        {discount && <p className="font-semibold text-brown-cafe">{discount}</p>}
        {description && <p>{description}</p>}
        {start_date && <p className="text-sm">Desde {dateLabel.format(new Date(start_date))}</p>}
        {end_date && <p className="text-sm">Hasta {dateLabel.format(new Date(end_date))}</p>}
      </div>
    </article>
  );
}
