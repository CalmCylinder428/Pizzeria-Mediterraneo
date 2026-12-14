import { Link } from 'react-router-dom';
import { motion, type Variants } from 'framer-motion';
import { Phone, Clock, MapPin, Mail, ArrowRight } from 'lucide-react';
import { useBusinessSettings } from '../../hooks/useBusinessSettings';
import { DAY_LABELS } from '../../lib/utils';
import WhatsAppButton from '../common/WhatsAppButton';

const blockVariants: Variants = {
  hidden: { opacity: 0, y: 40 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, delay: i * 0.15, ease: 'easeOut' },
  }),
};

export default function Footer() {
  const { businessInfo, hours } = useBusinessSettings();

  return (
    <footer className="bg-brown-dark text-cream/80">
      {/* Blocks Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">

          {/* Navigation Block */}
          <motion.div
            custom={0}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-50px' }}
            variants={blockVariants}
            className="bg-white/5 backdrop-blur-sm border border-cream/10 rounded-2xl p-8 hover:border-terracotta/30 transition-colors duration-300"
          >
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 bg-terracotta/20 rounded-xl flex items-center justify-center">
                <ArrowRight size={20} className="text-terracotta" />
              </div>
              <h3 className="font-serif text-xl font-semibold text-white">Navegación</h3>
            </div>
            <ul className="space-y-3">
              {[
                { to: '/', label: 'Inicio' },
                { to: '/menu', label: 'Menú' },
                { to: '/promociones', label: 'Promociones' },
                { to: '/nosotros', label: 'Nosotros' },
                { to: '/contacto', label: 'Contacto' },
              ].map(link => (
                <li key={link.to}>
                  <Link
                    to={link.to}
                    className="group flex items-center gap-2 text-sm text-cream/70 hover:text-terracotta transition-colors duration-200"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-terracotta/40 group-hover:bg-terracotta transition-colors" />
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </motion.div>

          {/* Hours Block */}
          <motion.div
            custom={1}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-50px' }}
            variants={blockVariants}
            className="bg-white/5 backdrop-blur-sm border border-cream/10 rounded-2xl p-8 hover:border-terracotta/30 transition-colors duration-300"
          >
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 bg-terracotta/20 rounded-xl flex items-center justify-center">
                <Clock size={20} className="text-terracotta" />
              </div>
              <h3 className="font-serif text-xl font-semibold text-white">Horarios</h3>
            </div>
            {hours ? (
              <ul className="space-y-2.5">
                {Object.entries(hours).map(([day, h]) => (
                  <li key={day} className="flex justify-between text-sm">
                    <span className="text-cream/70">{DAY_LABELS[day]}</span>
                    <span className={h.is_open
                      ? 'text-white font-medium'
                      : 'text-cream/30 italic'
                    }>
                      {h.is_open ? `${h.open} - ${h.close}` : 'Cerrado'}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-cream/40">Cargando horarios...</p>
            )}
          </motion.div>

          {/* Contact Block */}
          <motion.div
            custom={2}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-50px' }}
            variants={blockVariants}
            className="bg-white/5 backdrop-blur-sm border border-cream/10 rounded-2xl p-8 hover:border-terracotta/30 transition-colors duration-300"
          >
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 bg-terracotta/20 rounded-xl flex items-center justify-center">
                <Phone size={20} className="text-terracotta" />
              </div>
              <h3 className="font-serif text-xl font-semibold text-white">Contacto</h3>
            </div>
            <ul className="space-y-4">
              <li className="flex items-center gap-3 text-sm">
                <Phone size={16} className="text-terracotta shrink-0" />
                <span className="text-cream/80">{businessInfo?.phone ?? '0982710165'}</span>
              </li>
              {businessInfo?.email && (
                <li className="flex items-center gap-3 text-sm">
                  <Mail size={16} className="text-terracotta shrink-0" />
                  <span className="text-cream/80">{businessInfo.email}</span>
                </li>
              )}
              {businessInfo?.address && (
                <li className="flex items-start gap-3 text-sm">
                  <MapPin size={16} className="text-terracotta shrink-0 mt-0.5" />
                  <span className="text-cream/80">{businessInfo.address}</span>
                </li>
              )}
            </ul>
            <div className="mt-6">
              <WhatsAppButton businessInfo={businessInfo} size="sm" />
            </div>
          </motion.div>

        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-cream/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="text-xl">🍕</span>
            <span className="font-serif text-lg font-bold text-white">Mediterráneo</span>
          </div>
          <p className="text-xs text-cream/40">
            © {new Date().getFullYear()} Pizzería Mediterráneo. Todos los derechos reservados.
          </p>
        </div>
      </div>
    </footer>
  );
}
