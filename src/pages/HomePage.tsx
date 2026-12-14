import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import WhatsAppButton from '../components/common/WhatsAppButton';
import KitchenMark from '../components/common/KitchenMark';
import ScrollReveal from '../components/common/ScrollReveal';
import HomeHero from '../components/home/HomeHero';
import { useProducts } from '../hooks/useProducts';
import ProductCard from '../components/menu/ProductCard';
import PromotionCard from '../components/menu/PromotionCard';
import { usePromotions } from '../hooks/usePromotions';
import { useBusinessSettings } from '../hooks/useBusinessSettings';
import pizzaPhoto from '../assets/pizzeria-hero.webp';

const kitchen = [
  { mark: 'recipe', title: 'Masa hecha a mano', text: 'Una base suave por dentro, con un borde que cruje al salir del horno.' },
  { mark: 'basil', title: 'Ingredientes frescos', text: 'Cada combinación está pensada para que se distinga el sabor de cada ingrediente.' },
  { mark: 'oven', title: 'Cocción al horno', text: 'El calor intenso dora la masa y funde el queso de cada pizza.' },
] as const;

export default function HomePage() {
  const { products, loading: productsLoading, error: productsError } = useProducts();
  const { promotions } = usePromotions();
  const { businessInfo, delivery } = useBusinessSettings();
  const featured = products.filter(product => product.is_featured);
  const display = (featured.length ? featured : products).slice(0, 3);

  return (
    <>
      <HomeHero businessInfo={businessInfo} offersDelivery={Boolean(delivery?.is_available)} />

      <section className="section-decorated bg-cream px-5 py-14 sm:px-10 sm:py-20">
        <div className="mx-auto max-w-7xl relative z-10">
          <ScrollReveal className="mb-8 flex flex-wrap items-end justify-between gap-4 sm:mb-10">
            <div>
              <h2 className="font-serif text-4xl leading-tight text-brown-dark sm:text-5xl">Las favoritas de la casa</h2>
              <p className="mt-3 text-brown-cafe">Elegí tu pizza y pedila en el tamaño que prefieras.</p>
            </div>
            <Link to="/menu" className="store-action store-action-outline group">
              Ver todo el menú <ArrowUpRight size={18} aria-hidden="true" />
            </Link>
          </ScrollReveal>
          {productsLoading ? (
            <div role="status" aria-label="Cargando pizzas" className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 3 }, (_, index) => (
                <div key={index} className="aspect-[4/5] rounded-2xl bg-beige/60 animate-pulse" />
              ))}
            </div>
          ) : productsError ? (
            <p role="status" className="text-brown-cafe">{productsError}</p>
          ) : display.length ? (
            <div className="grid auto-rows-fr gap-5 sm:grid-cols-2 lg:grid-cols-3 sm:gap-7">
              {display.map((product, index) => (
                <ScrollReveal key={product.id} delay={index * 0.09} className="h-full">
                  <ProductCard product={product} />
                </ScrollReveal>
              ))}
            </div>
          ) : <p className="text-brown-cafe">Por ahora no hay pizzas disponibles.</p>}
        </div>
      </section>

      <section id="nuestra-cocina" className="section-decorated scroll-mt-20 bg-white-warm px-5 py-14 sm:px-10 sm:py-20">
        <div className="mx-auto grid max-w-7xl items-center gap-9 relative z-10 lg:grid-cols-[1.04fr_0.96fr] lg:gap-16">
          <ScrollReveal>
            <div className="relative aspect-[6/5] overflow-hidden rounded-tl-[4rem] rounded-br-[4rem] bg-brown-dark sm:aspect-[5/4]">
              <motion.img src={pizzaPhoto} alt="Pizza artesanal con borde dorado" loading="lazy" decoding="async"
                animate={{
                  scale: [1, 1.15, 1.08, 1.18, 1],
                  x: ['0%', '2%', '-1.5%', '1%', '0%'],
                  y: ['0%', '-1.5%', '1%', '-0.5%', '0%'],
                }}
                transition={{ duration: 20, repeat: Infinity, ease: 'easeInOut' }}
                className="size-full object-cover" />
            </div>
          </ScrollReveal>
          <div>
            <ScrollReveal>
              <h2 className="font-serif text-4xl leading-tight sm:text-5xl">Nuestra cocina</h2>
            </ScrollReveal>
            <div className="mt-5 divide-y divide-brown-cafe/20 border-y border-brown-cafe/20">
              {kitchen.map(({ mark, title, text }, index) => (
                <ScrollReveal key={mark} delay={index * 0.08}>
                  <div className="group flex items-start gap-4 py-4">
                    <div className="text-brown-cafe transition-transform group-hover:-rotate-6">
                      <KitchenMark subject={mark} />
                    </div>
                    <div>
                      <h3 className="font-serif text-xl font-semibold">{title}</h3>
                      <p className="mt-1 text-sm leading-relaxed text-brown-cafe sm:text-base">{text}</p>
                    </div>
                  </div>
                </ScrollReveal>
              ))}
            </div>
            <Link to="/nosotros" className="store-action store-action-outline group mt-7">
              Conocé nuestra historia <ArrowUpRight size={18} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {promotions.length > 0 && (
        <section className="section-decorated bg-beige/60 px-5 py-14 sm:px-10 sm:py-20">
          <div className="mx-auto max-w-7xl relative z-10">
            <ScrollReveal className="mb-7 flex flex-wrap items-center justify-between gap-4">
              <h2 className="font-serif text-4xl sm:text-5xl">Promociones</h2>
              <Link to="/promociones" className="store-action store-action-outline group">
                Ver promociones <ArrowUpRight size={18} aria-hidden="true" />
              </Link>
            </ScrollReveal>
            <div className="grid gap-5 md:grid-cols-2">
              {promotions.slice(0, 2).map(promotion => (
                <ScrollReveal key={promotion.id}><PromotionCard promotion={promotion} /></ScrollReveal>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="bg-cream px-5 py-12 sm:px-10 sm:py-16">
        <ScrollReveal className="mx-auto grid max-w-7xl items-center gap-6 rounded-3xl bg-[#713824] px-6 py-8 text-white-warm sm:px-12 sm:py-10 lg:grid-cols-[1fr_auto]">
          <div>
            <h2 className="font-serif text-3xl sm:text-4xl">{delivery?.is_available ? 'Delivery y retiro' : 'Retiro en el local'}</h2>
            <p className="mt-3 max-w-[48ch] leading-relaxed text-cream">
              Hacé tu pedido desde el menú o escribinos si querés consultar horarios{delivery?.is_available ? ' y cobertura de delivery.' : '.'}
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link to="/menu" className="store-action store-action-primary group">
              Hacer un pedido <ArrowUpRight size={18} aria-hidden="true" />
            </Link>
            <WhatsAppButton appearance="hero" businessInfo={businessInfo} />
          </div>
        </ScrollReveal>
      </section>
    </>
  );
}
