import BrandLogo from '../common/BrandLogo';
import { Link } from 'react-router-dom';
import { useBusinessSettings } from '../../hooks/useBusinessSettings';
import { DAY_LABELS } from '../../lib/utils';
import WhatsAppButton from '../common/WhatsAppButton';

const navigation = [
  { to: '/menu', label: 'Menú' },
  { to: '/promociones', label: 'Promociones' },
  { to: '/nosotros', label: 'Nosotros' },
  { to: '/contacto', label: 'Contacto' },
];

const footerLink = 'underline-offset-4 transition-colors hover:text-white hover:underline focus-visible:underline';

export default function Footer() {
  const { businessInfo, hours, delivery, loading } = useBusinessSettings();
  const phone = businessInfo?.phone || '0982710165';

  return (
    <footer className="border-t-4 border-terracotta bg-brown-dark text-cream/85">
      <div className="mx-auto grid max-w-7xl gap-x-10 gap-y-9 px-5 py-12 sm:grid-cols-2 sm:px-8 lg:grid-cols-[1.3fr_0.65fr_1.1fr_1fr] lg:py-16">
        <div>
          <Link to="/" className="inline-block rounded-sm focus-visible:outline-2 focus-visible:outline-white-warm">
            <BrandLogo light className="w-56 max-w-full" />
          </Link>
          <p className="mt-4 max-w-xs text-sm leading-relaxed">Pizza artesanal de tradición italiana. Pedí para retirar en el local{delivery?.is_available ? ' o recibir por delivery.' : '.'}</p>
          <Link to="/menu" className="mt-5 inline-flex rounded-full border border-cream/45 px-4 py-2 text-sm font-medium transition-colors hover:bg-cream hover:text-brown-dark">
            Hacer un pedido
          </Link>
        </div>

        <nav aria-label="Navegación del pie de página">
          <h2 className="mb-4 font-serif text-lg font-semibold text-white-warm">Explorá</h2>
          <ul className="space-y-2 text-sm">
            {navigation.map(({ to, label }) => <li key={to}><Link className={footerLink} to={to}>{label}</Link></li>)}
          </ul>
        </nav>

        <section>
          <h2 className="mb-4 font-serif text-lg font-semibold text-white-warm">Horarios</h2>
          {hours ? (
            <dl className="space-y-2 text-sm">
              {(Object.keys(hours) as Array<keyof typeof hours>).sort((a, b) =>
                Object.keys(DAY_LABELS).indexOf(a) - Object.keys(DAY_LABELS).indexOf(b)
              ).map(day => (
                <div key={day} className="flex justify-between gap-4">
                  <dt>{DAY_LABELS[day]}</dt>
                  <dd className="shrink-0 tabular-nums">{hours[day].is_open ? `${hours[day].open} – ${hours[day].close}` : 'Cerrado'}</dd>
                </div>
              ))}
            </dl>
          ) : loading ? <p className="text-sm">Cargando horarios…</p>
            : <Link to="/contacto" className={footerLink}>Consultá los horarios</Link>}
        </section>

        <section>
          <h2 className="mb-4 font-serif text-lg font-semibold text-white-warm">Contacto</h2>
          <address className="space-y-2 break-words text-sm not-italic">
            <a className={footerLink} href={`tel:${phone.replace(/[^+\d]/g, '')}`}>{phone}</a>
            {businessInfo?.address && <p>{businessInfo.address}</p>}
            {businessInfo?.email && <p><a className={footerLink} href={`mailto:${businessInfo.email}`}>{businessInfo.email}</a></p>}
          </address>
          <div className="mt-4"><WhatsAppButton businessInfo={businessInfo} size="sm" /></div>
        </section>
      </div>
      <div className="border-t border-cream/15 px-5 py-5 text-center text-sm">
        © {new Date().getFullYear()} Pizzería Mediterráneo
      </div>
    </footer>
  );
}
