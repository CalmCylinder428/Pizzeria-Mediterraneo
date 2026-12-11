import { Link } from 'react-router-dom';
import { Phone, Clock, MapPin } from 'lucide-react';
import { useBusinessSettings } from '../../hooks/useBusinessSettings';
import { DAY_LABELS } from '../../lib/utils';
import WhatsAppButton from '../common/WhatsAppButton';

export default function Footer() {
  const { businessInfo, hours } = useBusinessSettings();

  return (
    <footer className="bg-brown-dark text-cream/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-12">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <span className="text-2xl">🍕</span>
              <span className="font-serif text-xl font-bold text-white">Mediterráneo</span>
            </div>
            <p className="text-sm leading-relaxed text-cream/60">
              {businessInfo?.description ?? 'Auténtica pizza artesanal con ingredientes selectos y recetas de la tradición italiana.'}
            </p>
          </div>

          <div>
            <h3 className="font-serif text-lg font-semibold text-white mb-4">Navegación</h3>
            <ul className="space-y-2">
              {[
                { to: '/', label: 'Inicio' },
                { to: '/menu', label: 'Menú' },
                { to: '/promociones', label: 'Promociones' },
                { to: '/nosotros', label: 'Nosotros' },
                { to: '/contacto', label: 'Contacto' },
              ].map(link => (
                <li key={link.to}>
                  <Link to={link.to} className="text-sm hover:text-terracotta transition-colors">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="font-serif text-lg font-semibold text-white mb-4">Horarios</h3>
            {hours && (
              <ul className="space-y-1">
                {Object.entries(hours).map(([day, h]) => (
                  <li key={day} className="flex justify-between text-sm">
                    <span>{DAY_LABELS[day]}</span>
                    <span className={h.is_open ? '' : 'text-cream/40'}>
                      {h.is_open ? `${h.open} - ${h.close}` : 'Cerrado'}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div>
            <h3 className="font-serif text-lg font-semibold text-white mb-4">Contacto</h3>
            <ul className="space-y-3">
              <li className="flex items-center gap-2 text-sm">
                <Phone size={16} className="text-terracotta shrink-0" />
                <span>{businessInfo?.phone ?? '0982710165'}</span>
              </li>
              {businessInfo?.address && (
                <li className="flex items-start gap-2 text-sm">
                  <MapPin size={16} className="text-terracotta shrink-0 mt-0.5" />
                  <span>{businessInfo.address}</span>
                </li>
              )}
              <li className="flex items-center gap-2 text-sm">
                <Clock size={16} className="text-terracotta shrink-0" />
                <span>Consulta nuestros horarios</span>
              </li>
            </ul>
            <div className="mt-4">
              <WhatsAppButton size="sm" />
            </div>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-cream/10 text-center">
          <p className="text-sm text-cream/40">
            © {new Date().getFullYear()} Pizzería Mediterráneo. Todos los derechos reservados.
          </p>
        </div>
      </div>
    </footer>
  );
}
