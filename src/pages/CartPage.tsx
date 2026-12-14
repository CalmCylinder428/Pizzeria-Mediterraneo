import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Trash2, Plus, Minus, ShoppingCart, ArrowRight, ArrowLeft } from 'lucide-react';
import { useCart } from '../context/CartContext';
import CatalogImage from '../components/common/CatalogImage';
import { getPizzaImage } from '../lib/pizzaImages';
import { formatPrice } from '../lib/utils';

export default function CartPage() {
  const { items, removeItem, updateQuantity, subtotal, itemCount, notes, setNotes } = useCart();

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-cream pt-24 sm:pt-28 pb-16 flex items-center justify-center">
        <div className="text-center px-4">
          <ShoppingCart size={64} className="mx-auto mb-6 text-brown-dark/20" />
          <h1 className="font-serif text-3xl sm:text-4xl font-bold leading-tight text-brown-dark mb-3">
            Tu carrito está vacío
          </h1>
          <p className="text-brown-cafe mb-8">Agrega productos desde nuestro menú</p>
          <Link
            to="/menu"
            className="inline-flex items-center gap-2 px-6 py-3 bg-brown-cafe text-white rounded-full font-medium hover:bg-brown-dark transition-colors"
          >
            <ArrowLeft size={18} />
            Ver Menú
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-cream pt-24 sm:pt-28 pb-16">
      <div className="max-w-3xl mx-auto px-4 sm:px-6">
        <h1 className="font-serif text-3xl sm:text-4xl font-bold leading-tight text-brown-dark mb-8">
          Tu Carrito ({itemCount} {itemCount === 1 ? 'producto' : 'productos'})
        </h1>

        <div className="space-y-4 mb-8">
          {items.map(item => (
            <motion.div
              key={`${item.product.id}-${item.size.id}`}
              layout
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, x: -100 }}
              className="bg-white rounded-xl p-4 sm:p-5 shadow-sm border border-beige/30 flex gap-4"
            >
              <div className="w-20 h-20 sm:w-24 sm:h-24 bg-beige/30 rounded-lg overflow-hidden shrink-0">
                <CatalogImage url={item.product.image_url} fallback={getPizzaImage(item.product.slug)} alt={item.product.name} />
              </div>

              <div className="flex-1 min-w-0">
                <h3 className="font-serif font-semibold text-brown-dark truncate">{item.product.name}</h3>
                <p className="text-sm text-brown-cafe">{item.size.name}</p>
                <p className="text-terracotta font-bold mt-1">{formatPrice(item.size.price)}</p>

                <div className="flex items-center justify-between mt-3">
                  <div className="flex items-center gap-2">
                    <button
                      aria-label={`Disminuir cantidad de ${item.product.name}`}
                      onClick={() => updateQuantity(item.product.id, item.size.id, item.quantity - 1)}
                      className="w-8 h-8 rounded-full border border-beige flex items-center justify-center hover:bg-beige/50 transition-colors"
                    >
                      <Minus size={14} />
                    </button>
                    <span className="w-8 text-center font-medium text-brown-dark">{item.quantity}</span>
                    <button
                      aria-label={`Aumentar cantidad de ${item.product.name}`}
                      disabled={item.quantity >= 30}
                      onClick={() => updateQuantity(item.product.id, item.size.id, item.quantity + 1)}
                      className="w-8 h-8 rounded-full border border-beige flex items-center justify-center hover:bg-beige/50 transition-colors"
                    >
                      <Plus size={14} />
                    </button>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="font-bold text-brown-dark">
                      {formatPrice(item.size.price * item.quantity)}
                    </span>
                    <button
                      aria-label={`Quitar ${item.product.name}`}
                      onClick={() => removeItem(item.product.id, item.size.id)}
                      className="p-1.5 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-full transition-colors"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        <div className="bg-white rounded-xl p-5 sm:p-6 shadow-sm border border-beige/30">
          <label className="mb-5 block text-sm font-medium text-brown-dark">
            Observaciones del pedido
            <textarea value={notes} maxLength={500} rows={2} onChange={event => setNotes(event.target.value)}
              className="mt-2 w-full rounded-lg border border-beige p-3 text-brown-dark focus-visible:outline-terracotta" />
          </label>
          <div className="flex items-center justify-between mb-6">
            <span className="text-lg font-medium text-brown-dark">Subtotal</span>
            <span className="text-2xl font-bold text-terracotta">{formatPrice(subtotal)}</span>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <Link
              to="/menu"
              className="flex-1 inline-flex items-center justify-center gap-2 px-6 py-3 border-2 border-beige text-brown-dark rounded-full font-medium hover:bg-beige/30 transition-colors"
            >
              <ArrowLeft size={18} />
              Seguir Comprando
            </Link>
            <Link
              to="/checkout"
              className="flex-1 inline-flex items-center justify-center gap-2 px-6 py-3 bg-brown-cafe text-white rounded-full font-medium hover:bg-brown-dark transition-colors shadow-sm"
            >
              Finalizar Pedido
              <ArrowRight size={18} />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
