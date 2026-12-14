import { usePromotions } from '../hooks/usePromotions';
import PromotionCard from '../components/menu/PromotionCard';
import ScrollReveal from '../components/common/ScrollReveal';

export default function PromotionsPage() {
  const { promotions, loading, error } = usePromotions();
  return (
    <div className="pizzeria-ambience min-h-screen bg-cream pt-20 pb-10 sm:pt-28 sm:pb-16">
      <div className="mx-auto max-w-6xl px-3 sm:px-4">
        <ScrollReveal>
          <div className="mb-5 text-center sm:mb-10">
            <h1 className="font-serif text-3xl sm:text-5xl font-bold leading-tight text-brown-dark mb-3">Promociones</h1>
            <p className="mx-auto max-w-xl text-sm text-brown-cafe sm:text-base">Aprovechá nuestras ofertas especiales y combos irresistibles</p>
          </div>
        </ScrollReveal>
        {loading ? <p role="status" className="text-center text-brown-cafe">Cargando promociones…</p>
          : error ? <p role="alert" className="text-center">{error}</p>
          : promotions.length ? (
            <div className="grid auto-rows-fr grid-cols-2 gap-2.5 sm:gap-6">
              {promotions.map(promotion => (
                <ScrollReveal key={promotion.id} className="h-full"><PromotionCard promotion={promotion} /></ScrollReveal>
              ))}
            </div>
          ) : <p className="text-center text-brown-cafe">No hay promociones vigentes en este momento.</p>}
      </div>
    </div>
  );
}
