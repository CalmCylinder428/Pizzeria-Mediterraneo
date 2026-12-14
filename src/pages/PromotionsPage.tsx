import { usePromotions } from '../hooks/usePromotions';
import PromotionCard from '../components/menu/PromotionCard';
import ScrollReveal from '../components/common/ScrollReveal';

export default function PromotionsPage() {
  const { promotions, loading, error } = usePromotions();
  return (
    <div className="pizzeria-ambience min-h-screen bg-cream pt-24 sm:pt-28 pb-16">
      <div className="max-w-6xl mx-auto px-4">
        <ScrollReveal>
          <div className="text-center mb-10">
            <h1 className="font-serif text-4xl sm:text-5xl font-bold leading-tight text-brown-dark mb-3">Promociones</h1>
            <p className="text-brown-cafe max-w-xl mx-auto">Aprovechá nuestras ofertas especiales y combos irresistibles</p>
          </div>
        </ScrollReveal>
        {loading ? <p role="status" className="text-center text-brown-cafe">Cargando promociones…</p>
          : error ? <p role="alert" className="text-center">{error}</p>
          : promotions.length ? (
            <div className="grid gap-6 md:grid-cols-2">
              {promotions.map(promotion => (
                <ScrollReveal key={promotion.id}><PromotionCard promotion={promotion} /></ScrollReveal>
              ))}
            </div>
          ) : <p className="text-center text-brown-cafe">No hay promociones vigentes en este momento.</p>}
      </div>
    </div>
  );
}
