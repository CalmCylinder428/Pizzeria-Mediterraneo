import { Phone, Clock, MapPin } from 'lucide-react';
import { useBusinessSettings } from '../hooks/useBusinessSettings';
import { DAY_LABELS } from '../lib/utils';
import WhatsAppButton from '../components/common/WhatsAppButton';
import ScrollReveal from '../components/common/ScrollReveal';

export default function ContactPage() {
  const { businessInfo, hours, delivery, loading } = useBusinessSettings();

  return (
    <div className="pizzeria-ambience min-h-screen bg-cream pt-24 sm:pt-28 pb-16">
      <div className="max-w-4xl mx-auto px-4 sm:px-6">
        <ScrollReveal>
          <div className="text-center mb-12">
            <h1 className="font-serif text-4xl sm:text-5xl font-bold leading-tight text-brown-dark mb-3">Contacto</h1>
            <p className="text-brown-cafe max-w-xl mx-auto">
              Estamos para servirte. Contáctanos por cualquiera de estos medios.
            </p>
          </div>
        </ScrollReveal>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <ScrollReveal>
            <div className="bg-white rounded-2xl p-6 sm:p-8 shadow-sm border border-beige/30 h-full">
              <h2 className="font-serif text-xl font-semibold text-brown-dark mb-6">Información</h2>

              <div className="space-y-5">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 bg-terracotta/10 rounded-xl flex items-center justify-center shrink-0">
                    <Phone size={20} className="text-terracotta" />
                  </div>
                  <div>
                    <p className="text-sm text-brown-cafe">Teléfono</p>
                    <p className="font-medium text-brown-dark">{businessInfo?.phone ?? '0982710165'}</p>
                  </div>
                </div>

                {businessInfo?.address && (
                  <div className="flex items-start gap-4">
                    <div className="w-10 h-10 bg-terracotta/10 rounded-xl flex items-center justify-center shrink-0">
                      <MapPin size={20} className="text-terracotta" />
                    </div>
                    <div>
                      <p className="text-sm text-brown-cafe">Dirección</p>
                      <p className="font-medium text-brown-dark">{businessInfo.address}</p>
                    </div>
                  </div>
                )}

                {businessInfo?.description && <p className="text-brown-cafe">{businessInfo.description}</p>}
                <div>
                  <h3 className="font-semibold text-brown-dark">Delivery y retiro</h3>
                  <p className="text-brown-cafe">Retiro de pedidos en el local.</p>
                  {delivery?.is_available && <p className="text-brown-cafe">Delivery {delivery.estimated_time && `· ${delivery.estimated_time}`}{delivery.zone_description && ` · ${delivery.zone_description}`}</p>}
                </div>
                <div className="pt-4">
                  <WhatsAppButton businessInfo={businessInfo} size="lg" className="w-full justify-center" />
                </div>
              </div>
            </div>
          </ScrollReveal>

          <ScrollReveal delay={0.15}>
            <div className="bg-white rounded-2xl p-6 sm:p-8 shadow-sm border border-beige/30 h-full">
              <h2 className="font-serif text-xl font-semibold text-brown-dark mb-6">
                <Clock size={20} className="inline mr-2 text-terracotta" />
                Horarios de Atención
              </h2>

              {loading ? (
                <div className="space-y-3 animate-pulse">
                  {[1, 2, 3, 4, 5, 6, 7].map(i => (
                    <div key={i} className="h-5 bg-beige/40 rounded" />
                  ))}
                </div>
              ) : hours ? (
                <div className="space-y-3">
                  {Object.entries(hours).map(([day, h]) => (
                    <div key={day} className="flex items-center justify-between py-1.5 border-b border-beige/30 last:border-0">
                      <span className="font-medium text-brown-dark text-sm">{DAY_LABELS[day]}</span>
                      <span className={`text-sm ${h.is_open ? 'text-brown-cafe' : 'text-brown-dark/30'}`}>
                        {h.is_open ? `${h.open} - ${h.close}` : 'Cerrado'}
                      </span>
                    </div>
                  ))}
                </div>
              ) : null}
            </div>
          </ScrollReveal>
        </div>
      </div>
    </div>
  );
}
