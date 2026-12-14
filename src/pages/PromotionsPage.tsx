import { usePromotions } from '../hooks/usePromotions';
import PromotionCard from '../components/menu/PromotionCard';
import ScrollReveal from '../components/common/ScrollReveal';

export default function PromotionsPage() {
  const { promotions, loading, error } = usePromotions();
  return (
    <section className="mx-auto min-h-screen max-w-6xl px-4 pb-16 pt-24 sm:pt-28">
      <h1 className="mb-8 text-center font-serif text-4xl font-bold">Promociones</h1>
      {loading ? <p role="status" className="text-center">Cargando promociones…</p>
        : error ? <p role="alert" className="text-center">{error}</p>
        : promotions.length ? (
          <div className="grid gap-6 md:grid-cols-2">
            {promotions.map(promotion => (
              <ScrollReveal key={promotion.id}><PromotionCard promotion={promotion} /></ScrollReveal>
            ))}
          </div>
        ) : <p className="text-center">No hay promociones vigentes en este momento.</p>}
    </section>
  );
}
