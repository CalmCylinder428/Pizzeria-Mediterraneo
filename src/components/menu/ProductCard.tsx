import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Check } from 'lucide-react';
import type { Product } from '../../types';
import { formatPrice } from '../../lib/utils';
import { useCart } from '../../context/CartContext';
import CatalogImage from '../common/CatalogImage';
import { getPizzaImage } from '../../lib/pizzaImages';

interface Props {
  product: Product;
}

export default function ProductCard({ product }: Props) {
  const { addItem } = useCart();
  const [selectedSizeId, setSelectedSizeId] = useState<string>();
  const selectedSize = product.sizes?.find(size => size.id === selectedSizeId) ?? product.sizes?.[0];
  const [added, setAdded] = useState(false);

  function handleAdd() {
    if (!selectedSize) return;
    addItem(product, selectedSize);
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  }

  const priceRange = product.sizes?.length
    ? `${formatPrice(Math.min(...product.sizes.map(s => s.price)))} - ${formatPrice(Math.max(...product.sizes.map(s => s.price)))}`
    : '';

  return (
    <motion.div
      whileHover={{ y: -4 }}
      className="group flex h-full min-w-0 flex-col overflow-hidden rounded-xl border sm:rounded-2xl border-beige/60 bg-white shadow-sm transition-[box-shadow,border-color] duration-300 hover:border-terracotta/40 hover:shadow-lg focus-within:border-terracotta/50"
    >
      <div className="aspect-[4/3] shrink-0 bg-beige/30 relative overflow-hidden">
        <div className="size-full motion-safe:transition-transform motion-safe:duration-500 motion-safe:ease-out motion-safe:group-hover:scale-105 motion-safe:group-focus-within:scale-105">
          <CatalogImage url={product.image_url} fallback={getPizzaImage(product.slug)} alt={product.name} />
        </div>
      </div>

      <div className="flex min-w-0 flex-1 flex-col p-2.5 sm:p-5">
        <h3 className="mb-1 wrap-break-word font-serif text-sm leading-tight font-semibold text-brown-dark sm:text-lg">
          {product.name}
        </h3>
        {product.description && (
          <p className="mb-1 line-clamp-2 text-xs leading-snug text-brown-dark/70 sm:mb-2 sm:text-sm">{product.description}</p>
        )}
        {product.ingredients && (
          <p className="mb-2 line-clamp-2 text-[0.69rem] leading-snug text-brown-dark/65 italic sm:mb-3 sm:line-clamp-none sm:text-xs">{product.ingredients}</p>
        )}

        <div className="mt-auto space-y-2 sm:space-y-3">
          {product.sizes && product.sizes.length > 0 && (
            <>
              <select
                aria-label={`Tamaño de ${product.name}`}
                value={selectedSize?.id ?? ''}
                onChange={event => setSelectedSizeId(event.target.value)}
                className="min-h-10 w-full appearance-auto truncate rounded-lg px-2 py-1 text-xs sm:hidden"
              >
                {product.sizes.map(size => <option key={size.id} value={size.id}>{size.name}</option>)}
              </select>
              <div className="hidden flex-wrap gap-1.5 sm:flex">
                {product.sizes.map(size => (
                  <button
                    key={size.id}
                    type="button"
                    aria-pressed={selectedSize?.id === size.id}
                    onClick={() => setSelectedSizeId(size.id)}
                    className={`px-3 py-1.5 text-xs rounded-full border transition-all duration-200 ${
                      selectedSize?.id === size.id
                        ? 'bg-terracotta text-white border-terracotta'
                        : 'border-beige text-brown-dark/70 hover:border-terracotta/50'
                    }`}
                  >
                    {size.name}
                  </button>
                ))}
              </div>
            </>
          )}

          <div className="flex items-center justify-between gap-1">
            <div>
              {selectedSize ? (
                <span className="text-[0.82rem] leading-tight font-bold text-brown-cafe tabular-nums sm:text-lg">
                  {formatPrice(selectedSize.price)}
                </span>
              ) : (
                <span className="text-sm text-brown-dark/50">{priceRange}</span>
              )}
            </div>

            <motion.button
              type="button"
              whileTap={{ scale: 0.9 }}
              aria-label={`Agregar ${product.name} al carrito`}
              onClick={handleAdd}
              disabled={!selectedSize}
              className={`inline-flex min-h-10 min-w-10 shrink-0 items-center justify-center gap-1.5 rounded-full text-sm font-medium transition-all duration-300 sm:px-3 sm:py-2 ${
                added
                  ? 'bg-green-500 text-white'
                  : selectedSize
                    ? 'bg-terracotta text-white hover:bg-terracotta/90 shadow-sm hover:shadow'
                    : 'bg-beige/50 text-brown-dark/30 cursor-not-allowed'
              }`}
            >
              <AnimatePresence mode="wait">
                {added ? (
                  <motion.div key="check" initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }}>
                    <Check size={18} />
                  </motion.div>
                ) : (
                  <motion.div key="plus" initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }}>
                    <Plus size={18} />
                  </motion.div>
                )}
              </AnimatePresence>
              <span className="hidden sm:inline">{added ? 'Agregado' : 'Agregar'}</span>
            </motion.button>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
