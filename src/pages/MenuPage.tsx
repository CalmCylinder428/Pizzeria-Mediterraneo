import { useState } from 'react';
import { motion } from 'framer-motion';
import { useCategories, useProducts } from '../hooks/useProducts';
import ProductCard from '../components/menu/ProductCard';
import ScrollReveal from '../components/common/ScrollReveal';

export default function MenuPage() {
  const { categories, loading: catLoading } = useCategories();
  const [activeCategory, setActiveCategory] = useState<string | undefined>();
  const { products, loading, error } = useProducts(activeCategory);

  return (
    <div className="min-h-screen bg-cream pt-24 sm:pt-28 pb-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <ScrollReveal>
          <div className="text-center mb-10">
            <h1 className="font-serif text-3xl sm:text-4xl font-bold text-brown-dark mb-3">
              Nuestro Menú
            </h1>
            <p className="text-brown-dark/60 max-w-xl mx-auto">
              Descubre nuestra selección de pizzas artesanales, preparadas con los mejores ingredientes
            </p>
          </div>
        </ScrollReveal>

        {!catLoading && (
          <ScrollReveal>
            <div className="flex flex-wrap justify-center gap-2 mb-10">
              <button
                onClick={() => setActiveCategory(undefined)}
                className={`px-5 py-2 rounded-full text-sm font-medium transition-all duration-300 ${
                  !activeCategory
                    ? 'bg-terracotta text-white shadow-sm'
                    : 'bg-white text-brown-dark/70 hover:bg-beige/50 border border-beige/50'
                }`}
              >
                Todos
              </button>
              {categories.map(cat => (
                <button
                  key={cat.id}
                  onClick={() => setActiveCategory(cat.slug)}
                  className={`px-5 py-2 rounded-full text-sm font-medium transition-all duration-300 ${
                    activeCategory === cat.slug
                      ? 'bg-terracotta text-white shadow-sm'
                      : 'bg-white text-brown-dark/70 hover:bg-beige/50 border border-beige/50'
                  }`}
                >
                  {cat.name}
                </button>
              ))}
            </div>
          </ScrollReveal>
        )}

        {loading ? (
          <div className="grid auto-rows-fr grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {[1, 2, 3, 4, 5, 6].map(i => (
              <div key={i} className="bg-white rounded-2xl overflow-hidden animate-pulse">
                <div className="aspect-[4/3] bg-beige/40" />
                <div className="p-5 space-y-3">
                  <div className="h-5 bg-beige/40 rounded w-2/3" />
                  <div className="h-4 bg-beige/30 rounded w-full" />
                  <div className="h-4 bg-beige/30 rounded w-1/2" />
                </div>
              </div>
            ))}
          </div>
        ) : error ? <p role="alert" className="py-10 text-center">{error}</p> : products.length === 0 ? (
          <div className="text-center py-16">
            <span className="text-5xl mb-4 block">🍕</span>
            <p className="text-brown-dark/50 text-lg">No hay productos disponibles en esta categoría</p>
          </div>
        ) : (
          <motion.div
            layout
            className="grid auto-rows-fr grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8"
          >
            {products.map((product, i) => (
              <ScrollReveal key={product.id} delay={i * 0.05} className="h-full">
                <ProductCard product={product} />
              </ScrollReveal>
            ))}
          </motion.div>
        )}
      </div>
    </div>
  );
}
