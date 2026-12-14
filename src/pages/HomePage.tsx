import { Link } from 'react-router-dom';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { useRef } from 'react';
import { ArrowRight } from 'lucide-react';
import WhatsAppButton from '../components/common/WhatsAppButton';
import KitchenMark from '../components/common/KitchenMark';
import ScrollReveal from '../components/common/ScrollReveal';
import { useProducts } from '../hooks/useProducts';
import ProductCard from '../components/menu/ProductCard';
import PromotionCard from '../components/menu/PromotionCard';
import { usePromotions } from '../hooks/usePromotions';
import { useBusinessSettings } from '../hooks/useBusinessSettings';
import pizzaPhoto from '../assets/pizzeria-hero.webp';

export default function HomePage() {
  const reduceMotion = useReducedMotion();
  const hero = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: hero, offset: ['start start', 'end start'] });
  const photoOffset = useTransform(scrollYProgress, [0, 1], ['0%', '13%']);
  const photoScale = useTransform(scrollYProgress, [0, 1], [1.04, 1.14]);
  const { products } = useProducts();
  const { promotions, loading: promotionsLoading, error: promotionsError } = usePromotions();
  const { businessInfo, delivery } = useBusinessSettings();
  const featured = products.filter(p => p.is_featured).slice(0, 3);
  const display = featured.length > 0 ? featured : products.slice(0, 3);

  return (
    <>
      {/* Hero */}
      <section ref={hero} className="relative isolate flex min-h-[100svh] items-center justify-center overflow-hidden bg-brown-dark">
        <motion.div
          data-hero-photo
          className="pointer-events-none absolute inset-x-0 -top-[18%] h-[136%]"
          style={reduceMotion ? undefined : { y: photoOffset, scale: photoScale }}
        >
          <img src={pizzaPhoto} alt="" fetchPriority="high" className="size-full object-cover" />
        </motion.div>
        <div className="pointer-events-none absolute inset-0 bg-linear-to-b from-black/55 via-brown-dark/60 to-brown-dark/85" />
        <div className="relative mx-auto max-w-4xl px-4 pb-26 pt-24 text-center">
          <motion.h1
            className="font-serif text-4xl sm:text-5xl md:text-7xl font-bold text-white mb-6 leading-tight"
            initial={reduceMotion ? false : { x: '-100vw' }}
            animate={{ x: '0vw' }}
            transition={{ duration: 1.15, ease: [0.22, 0.72, 0.22, 1] }}
          >
            Pizzería<br />Mediterráneo
          </motion.h1>
          <motion.p
            className="text-lg sm:text-xl text-white/90 mb-8 max-w-2xl mx-auto leading-relaxed"
            initial={reduceMotion ? false : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: reduceMotion ? 0 : 0.2 }}
          >
            Auténtica pizza artesanal con ingredientes selectos y recetas de la tradición italiana.
            Una experiencia gastronómica que despierta los sentidos.
          </motion.p>

          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: reduceMotion ? 0 : 0.38 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4"
          >
            <Link
              to="/menu"
              className="inline-flex items-center gap-2 px-8 py-4 bg-terracotta hover:bg-terracotta/90 text-white font-medium rounded-full shadow-lg hover:shadow-xl transition-all duration-300 text-lg"
            >
              Explorar Menú
              <ArrowRight size={20} />
            </Link>
            <WhatsAppButton size="lg" businessInfo={businessInfo} />
          </motion.div>
        </div>

        <a href="#nuestra-cocina" className="absolute bottom-6 inline-flex items-center gap-2 rounded-full border border-cream/40 px-4 py-2 text-sm font-medium text-cream transition-colors hover:bg-cream hover:text-brown-dark focus-visible:outline-2 focus-visible:outline-cream">
          Nuestra cocina <ArrowRight size={16} className="rotate-90" aria-hidden="true" />
        </a>
      </section>

      {/* Features */}
      <section id="nuestra-cocina" className="scroll-mt-20 bg-white-warm py-16 sm:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <ScrollReveal>
            <h2 className="mb-10 text-center font-serif text-4xl font-bold">Nuestra cocina</h2>
          </ScrollReveal>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-3 md:gap-6">
            {[
              { subject: 'oven' as const, title: 'Horno Artesanal', desc: 'Cocción perfecta en horno tradicional para una masa crujiente por fuera y suave por dentro.' },
              { subject: 'basil' as const, title: 'Ingredientes Selectos', desc: 'Solo utilizamos ingredientes de primera calidad, frescos y cuidadosamente seleccionados.' },
              { subject: 'recipe' as const, title: 'Recetas Italianas', desc: 'Recetas auténticas transmitidas de generación en generación desde la tradición italiana.' },
            ].map((feat, i) => (
              <ScrollReveal key={feat.title} delay={i * 0.15}>
                <div className="group h-full border-t border-brown-cafe/25 px-2 py-6 md:px-4">
                  <div className="mb-4 text-brown-cafe transition-transform duration-300 motion-safe:group-hover:-translate-y-1">
                    <KitchenMark subject={feat.subject} />
                  </div>
                  <h3 className="font-serif text-xl font-semibold text-brown-dark mb-3">{feat.title}</h3>
                  <p className="text-brown-dark/60 leading-relaxed">{feat.desc}</p>
                </div>
              </ScrollReveal>
            ))}
          </div>
          <div className="mt-7 text-center"><Link className="font-medium text-brown-cafe underline" to="/nosotros">Conoce Pizzería Mediterráneo</Link></div>
        </div>
      </section>

      {/* Featured Products */}
      {display.length > 0 && (
        <section className="py-16 sm:py-24 bg-cream">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <ScrollReveal>
              <div className="text-center mb-12">
                <h2 className="font-serif text-3xl sm:text-4xl font-bold text-brown-dark mb-4">
                  Nuestras Favoritas
                </h2>
                <p className="text-brown-dark/60 max-w-xl mx-auto">
                  Descubre las pizzas más pedidas por nuestros clientes
                </p>
              </div>
            </ScrollReveal>
            <div className="grid auto-rows-fr grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
              {display.map((product, i) => (
                <ScrollReveal key={product.id} delay={i * 0.1} className="h-full">
                  <ProductCard product={product} />
                </ScrollReveal>
              ))}
            </div>
            <ScrollReveal>
              <div className="text-center mt-12">
                <Link
                  to="/menu"
                  className="inline-flex items-center gap-2 px-6 py-3 border-2 border-terracotta text-terracotta hover:bg-terracotta hover:text-white font-medium rounded-full transition-all duration-300"
                >
                  Ver Menú Completo
                  <ArrowRight size={18} />
                </Link>
              </div>
            </ScrollReveal>
          </div>
        </section>
      )}

      <section className="bg-white-warm px-4 py-16">
        <div className="mx-auto max-w-6xl">
          <div className="mb-6 flex flex-wrap items-baseline justify-between gap-3">
            <h2 className="font-serif text-3xl font-bold">Promociones</h2>
            <Link className="font-medium text-brown-cafe underline" to="/promociones">Ver promociones</Link>
          </div>
          {promotionsLoading ? <p role="status">Cargando promociones…</p>
            : promotionsError ? <p role="alert">{promotionsError}</p>
            : promotions.length ? (
              <div className="grid gap-5 md:grid-cols-2">
                {promotions.slice(0, 2).map(promotion => <PromotionCard key={promotion.id} promotion={promotion} />)}
              </div>
            ) : <p>No hay promociones vigentes en este momento.</p>}
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 sm:py-24 bg-brown-dark text-white">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <ScrollReveal>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold mb-6">
              Delivery, retiro y contacto
            </h2>
            <p className="text-cream/70 text-lg mb-8 max-w-xl mx-auto">
              {delivery?.is_available ? 'Haz tu pedido para delivery o retiro en el local.' : 'Haz tu pedido para retiro en el local.'}
              {' '}<Link to="/contacto" className="underline">Consulta nuestros horarios.</Link>
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link
                to="/menu"
                className="inline-flex items-center gap-2 px-8 py-4 bg-terracotta hover:bg-terracotta/90 text-white font-medium rounded-full shadow-lg transition-all duration-300"
              >
                Hacer Pedido
                <ArrowRight size={20} />
              </Link>
              <WhatsAppButton size="lg" businessInfo={businessInfo} />
            </div>
          </ScrollReveal>
        </div>
      </section>
    </>
  );
}
