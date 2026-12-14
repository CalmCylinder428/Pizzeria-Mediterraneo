import { ArrowUpRight, Clock, MapPin, Phone, Truck } from 'lucide-react';
import { Link } from 'react-router-dom';
import ScrollReveal from '../components/common/ScrollReveal';
import WhatsAppButton from '../components/common/WhatsAppButton';
import { useBusinessSettings } from '../hooks/useBusinessSettings';
import { DAY_LABELS, formatPrice } from '../lib/utils';

export default function ContactPage() {
  const { businessInfo, hours, delivery, loading } = useBusinessSettings();
  const phone = businessInfo?.phone?.trim() || '0982710165';
  const address = businessInfo?.address?.trim();
  const orderedHours = hours
    ? (Object.entries(DAY_LABELS) as [keyof typeof hours, string][]).filter(([day]) => hours[day])
    : [];

  return (
    <div className="pizzeria-ambience px-4 pb-12 pt-23 sm:px-8 sm:pb-20 sm:pt-32">
      <div className="mx-auto max-w-6xl">
        <ScrollReveal className="mb-7 sm:mb-10">
          <h1 className="font-serif text-4xl leading-tight text-brown-dark sm:text-6xl">Contacto</h1>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-brown-cafe sm:mt-3 sm:text-base">
            Escribinos para consultar por un pedido, el retiro o la cobertura de delivery.
          </p>
        </ScrollReveal>

        <div className="grid gap-4 md:grid-cols-[1.05fr_0.95fr] md:gap-6">
          <ScrollReveal className="h-full">
            <section className="flex h-full flex-col rounded-2xl bg-brown-dark p-5 text-cream sm:rounded-3xl sm:p-8">
              <h2 className="font-serif text-2xl font-semibold text-white-warm sm:text-3xl">Hablemos</h2>
              <a className="mt-4 inline-flex w-fit items-center gap-3 rounded-sm text-lg font-semibold hover:underline focus-visible:outline-2 focus-visible:outline-cream"
                href={`tel:${phone.replace(/[^+\d]/g, '')}`}>
                <Phone size={18} aria-hidden="true" className="text-[#ffc38f]" /> {phone}
              </a>
              {address && <p className="mt-3 flex items-start gap-3 leading-relaxed">
                <MapPin size={18} aria-hidden="true" className="mt-0.5 shrink-0 text-[#ffc38f]" /> {address}
              </p>}
              <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-3">
                <WhatsAppButton businessInfo={businessInfo} appearance="hero" />
                <Link to="/menu" className="inline-flex items-center gap-1.5 text-sm font-medium text-[#ffc38f] hover:underline">
                  Ver el menú <ArrowUpRight size={16} aria-hidden="true" />
                </Link>
              </div>

              <div className="mt-6 flex gap-3 border-t border-cream/20 pt-4 sm:mt-auto sm:pt-5">
                <Truck size={20} aria-hidden="true" className="mt-0.5 shrink-0 text-[#ffc38f]" />
                <div className="text-sm leading-relaxed">
                  <h3 className="font-semibold text-white-warm">{delivery?.is_available ? 'Delivery y retiro' : 'Retiro en el local'}</h3>
                  {delivery?.is_available && (
                    <p className="mt-1">
                      {delivery.estimated_time && `${delivery.estimated_time} · `}
                      {delivery.fee > 0 ? formatPrice(delivery.fee) : 'Sin costo'}
                      {' · Consultá la cobertura por WhatsApp.'}
                    </p>
                  )}
                </div>
              </div>
            </section>
          </ScrollReveal>

          <ScrollReveal delay={0.1} className="h-full">
            <section className="h-full rounded-2xl border border-beige/80 bg-white-warm p-5 shadow-sm sm:rounded-3xl sm:p-8">
              <h2 className="flex items-center gap-2 font-serif text-2xl font-semibold text-brown-dark">
                <Clock size={20} aria-hidden="true" className="text-brown-cafe" /> Horarios de atención
              </h2>
              {loading ? <p role="status" className="mt-4 text-sm text-brown-cafe">Cargando horarios…</p>
                : hours && orderedHours.length ? (
                  <dl className="mt-4 divide-y divide-beige/65 text-sm">
                    {orderedHours.map(([day, label]) => {
                      const schedule = hours[day];
                      return (
                        <div key={day} className="flex justify-between gap-3 py-2">
                          <dt className="font-medium text-brown-dark">{label}</dt>
                          <dd className="text-right text-brown-cafe tabular-nums">
                            {schedule.is_open ? `${schedule.open} – ${schedule.close}` : 'Cerrado'}
                          </dd>
                        </div>
                      );
                    })}
                  </dl>
                ) : <p className="mt-4 text-sm text-brown-cafe">Consultá los horarios por WhatsApp.</p>}
            </section>
          </ScrollReveal>
        </div>
      </div>
    </div>
  );
}
