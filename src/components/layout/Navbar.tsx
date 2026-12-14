import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ShoppingCart, Menu, X } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { motion, AnimatePresence } from 'framer-motion';

const NAV_LINKS = [
  { to: '/', label: 'Inicio' },
  { to: '/menu', label: 'Menú' },
  { to: '/promociones', label: 'Promociones' },
  { to: '/nosotros', label: 'Nosotros' },
  { to: '/contacto', label: 'Contacto' },
];

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const { itemCount } = useCart();
  const location = useLocation();

  return (
    <nav aria-label="Navegación principal" className="fixed inset-x-0 top-0 z-50 border-b border-brown-cafe/15 bg-white-warm/95 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-20">
          <Link to="/" className="group flex shrink-0 items-center gap-2.5 rounded-md focus-visible:outline-2 focus-visible:outline-brown-cafe">
            <span aria-hidden="true" className="grid size-9 place-items-center rounded-full border border-brown-cafe bg-brown-cafe font-serif text-xl text-white-warm transition-colors group-hover:bg-white-warm group-hover:text-brown-cafe sm:size-11 sm:text-2xl">M</span>
            <span className="leading-none">
              <span className="block text-[0.59rem] font-semibold tracking-[0.18em] text-brown-cafe uppercase">Pizzería</span>
              <span className="font-serif text-lg font-bold text-brown-dark sm:text-2xl">Mediterráneo</span>
            </span>
          </Link>

          <div className="hidden md:flex items-center gap-8">
            {NAV_LINKS.map(link => (
              <Link
                key={link.to}
                to={link.to}
                aria-current={location.pathname === link.to ? 'page' : undefined}
                className={`nav-motion-link text-sm font-medium transition-colors hover:text-brown-cafe ${
                  location.pathname === link.to ? 'text-brown-cafe' : 'text-brown-dark/70'
                }`}
              >
                {link.label}
              </Link>
            ))}
          </div>

          <div className="flex items-center gap-4">
            <Link
              aria-label={`Carrito, ${itemCount} productos`}
              to="/carrito"
              className="relative rounded-full border border-brown-cafe/20 p-2.5 text-brown-dark transition-colors hover:bg-brown-cafe hover:text-white-warm focus-visible:outline-2 focus-visible:outline-brown-cafe"
            >
              <ShoppingCart size={22} />
              <AnimatePresence>
                {itemCount > 0 && (
                  <motion.span
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    exit={{ scale: 0 }}
                    className="absolute -top-1 -right-1 w-5 h-5 bg-terracotta text-white text-xs rounded-full flex items-center justify-center font-bold"
                  >
                    {itemCount}
                  </motion.span>
                )}
              </AnimatePresence>
            </Link>

            <button
              onClick={() => setIsOpen(!isOpen)}
              className="md:hidden p-2 text-brown-dark/70"
              aria-expanded={isOpen}
              aria-label={isOpen ? 'Cerrar menú' : 'Abrir menú'}
            >
              {isOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden bg-cream border-t border-beige/50 overflow-hidden"
          >
            <div className="px-4 py-4 space-y-3">
              {NAV_LINKS.map(link => (
                <Link
                  key={link.to}
                  to={link.to}
                  onClick={() => setIsOpen(false)}
                  className={`block py-2 text-sm font-medium transition-colors ${
                    location.pathname === link.to ? 'text-brown-cafe' : 'text-brown-dark/70'
                  }`}
                >
                  {link.label}
                </Link>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
