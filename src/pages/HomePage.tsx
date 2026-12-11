import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ChefHat, Flame, Star, ArrowRight } from 'lucide-react';
import WhatsAppButton from '../components/common/WhatsAppButton';
import ScrollReveal from '../components/common/ScrollReveal';
import { useProducts } from '../hooks/useProducts';
import ProductCard from '../components/menu/ProductCard';

export default function HomePage() {
  const { products } = useProducts();
  const featured = products.filter(p => p.is_featured).slice(0, 3);
  const display = featured.length > 0 ? featured : products.slice(0, 3);

  return (
    <>
      {/* Hero */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-brown-dark/60 via-brown-dark/40 to-cream z-10" />
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage: `url('https://images.unsplash.com/photo-1513104890138-7c749659a591?w=1920&q=80')`,
          }}
        />
        <div className="relative z-20 text-center px-4 max-w-4xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <span className="inline-block text-5xl mb-4">🍕</span>
            <h1 className="font-serif text-4xl sm:text-5xl md:text-7xl font-bold text-white mb-6 leading-tight">
              Pizzería<br />Mediterráneo
            </h1>
            <p className="text-lg sm:text-xl text-white/90 mb-8 max-w-2xl mx-auto leading-relaxed">
              Auténtica pizza artesanal con ingredientes selectos y recetas de la tradición italiana.
              Una experiencia gastronómica que despierta los sentidos.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.3 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4"
          >
            <Link
              to="/menu"
              className="inline-flex items-center gap-2 px-8 py-4 bg-terracotta hover:bg-terracotta/90 text-white font-medium rounded-full shadow-lg hover:shadow-xl transition-all duration-300 text-lg"
            >
              Explorar Menú
              <ArrowRight size={20} />
            </Link>
            <WhatsAppButton size="lg" />
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1, duration: 1 }}
          className="absolute bottom-8 left-1/2 -translate-x-1/2 z-20"
        >
          <motion.div
            animate={{ y: [0, 8, 0] }}
            transition={{ repeat: Infinity, duration: 2 }}
            className="w-6 h-10 rounded-full border-2 border-white/40 flex items-start justify-center p-1"
          >
            <div className="w-1.5 h-3 bg-white/60 rounded-full" />
          </motion.div>
        </motion.div>
      </section>

      {/* Features */}
      <section className="py-16 sm:py-24 bg-white-warm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { icon: Flame, title: 'Horno Artesanal', desc: 'Cocción perfecta en horno tradicional para una masa crujiente por fuera y suave por dentro.' },
              { icon: Star, title: 'Ingredientes Selectos', desc: 'Solo utilizamos ingredientes de primera calidad, frescos y cuidadosamente seleccionados.' },
              { icon: ChefHat, title: 'Recetas Italianas', desc: 'Recetas auténticas transmitidas de generación en generación desde la tradición italiana.' },
            ].map((feat, i) => (
              <ScrollReveal key={feat.title} delay={i * 0.15}>
                <div className="text-center p-6 sm:p-8">
                  <div className="w-16 h-16 mx-auto mb-4 bg-terracotta/10 rounded-2xl flex items-center justify-center">
                    <feat.icon size={28} className="text-terracotta" />
                  </div>
                  <h3 className="font-serif text-xl font-semibold text-brown-dark mb-3">{feat.title}</h3>
                  <p className="text-brown-dark/60 leading-relaxed">{feat.desc}</p>
                </div>
              </ScrollReveal>
            ))}
          </div>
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
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
              {display.map((product, i) => (
                <ScrollReveal key={product.id} delay={i * 0.1}>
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

      {/* CTA */}
      <section className="py-16 sm:py-24 bg-brown-dark text-white">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <ScrollReveal>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold mb-6">
              ¿Listo para disfrutar?
            </h2>
            <p className="text-cream/70 text-lg mb-8 max-w-xl mx-auto">
              Haz tu pedido ahora y recibe tu pizza favorita en la puerta de tu casa.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link
                to="/menu"
                className="inline-flex items-center gap-2 px-8 py-4 bg-terracotta hover:bg-terracotta/90 text-white font-medium rounded-full shadow-lg transition-all duration-300"
              >
                Hacer Pedido
                <ArrowRight size={20} />
              </Link>
              <WhatsAppButton size="lg" />
            </div>
          </ScrollReveal>
        </div>
      </section>
    </>
  );
}
