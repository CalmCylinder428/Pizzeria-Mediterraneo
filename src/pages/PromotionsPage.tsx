import { usePromotions } from '../hooks/usePromotions';
import ScrollReveal from '../components/common/ScrollReveal';
import { formatPrice } from '../lib/utils';
import { Tag, Calendar } from 'lucide-react';

export default function PromotionsPage() {
  const { promotions, loading } = usePromotions();

  return (
    <div className="min-h-screen bg-cream pt-24 sm:pt-28 pb-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <ScrollReveal>
          <div className="text-center mb-10">
            <h1 className="font-serif text-3xl sm:text-4xl font-bold text-brown-dark mb-3">Promociones</h1>
            <p className="text-brown-dark/60 max-w-xl mx-auto">
              Aprovecha nuestras ofertas especiales y ahorra en tus pizzas favoritas
            </p>
          </div>
        </ScrollReveal>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {[1, 2, 3].map(i => (
              <div key={i} className="bg-white rounded-2xl overflow-hidden animate-pulse">
                <div className="h-48 bg-beige/40" />
                <div className="p-6 space-y-3">
                  <div className="h-6 bg-beige/40 rounded w-2/3" />
                  <div className="h-4 bg-beige/30 rounded w-full" />
                </div>
              </div>
            ))}
          </div>
        ) : promotions.length === 0 ? (
          <div className="text-center py-16">
            <Tag size={48} className="mx-auto mb-4 text-brown-dark/20" />
            <p className="text-brown-dark/50 text-lg">No hay promociones activas en este momento</p>
            <p className="text-brown-dark/40 mt-2">Vuelve pronto para descubrir nuevas ofertas</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {promotions.map((promo, i) => (
              <ScrollReveal key={promo.id} delay={i * 0.1}>
                <div className="bg-white rounded-2xl overflow-hidden shadow-sm border border-beige/30 hover:shadow-md transition-shadow">
                  {promo.image_url && (
                    <div className="h-48 bg-beige/30">
                      <img src={promo.image_url} alt={promo.title} className="w-full h-full object-cover" />
                    </div>
                  )}
                  <div className="p-6">
                    <div className="flex items-start justify-between gap-4 mb-3">
                      <h3 className="font-serif text-xl font-semibold text-brown-dark">{promo.title}</h3>
                      {promo.discount_type && promo.discount_value && (
                        <span className="shrink-0 px-3 py-1 bg-terracotta/10 text-terracotta text-sm font-bold rounded-full">
                          {promo.discount_type === 'percentage'
                            ? `${promo.discount_value}% OFF`
                            : promo.discount_type === 'fixed'
                              ? `${formatPrice(promo.discount_value)} OFF`
                              : 'Especial'}
                        </span>
                      )}
                    </div>
                    {promo.description && (
                      <p className="text-brown-dark/60 mb-4">{promo.description}</p>
                    )}
                    {(promo.start_date || promo.end_date) && (
                      <div className="flex items-center gap-2 text-sm text-brown-dark/40">
                        <Calendar size={14} />
                        <span>
                          {promo.start_date && new Date(promo.start_date).toLocaleDateString('es-PY')}
                          {promo.start_date && promo.end_date && ' - '}
                          {promo.end_date && new Date(promo.end_date).toLocaleDateString('es-PY')}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              </ScrollReveal>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
