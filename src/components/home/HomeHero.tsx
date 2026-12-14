import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { ArrowDown, ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import WhatsAppButton from '../common/WhatsAppButton';
import { galleryPizzaImages } from '../../lib/pizzaImages';
import type { BusinessInfo } from '../../types';

const gallery = [
  { slug: 'margherita', label: 'Margherita', className: 'hero-tile-margherita' },
  { slug: 'pepperoni', label: 'Pepperoni', className: 'hero-tile-pepperoni' },
  { slug: 'prosciutto-rucula', label: 'Prosciutto e Rúcula', className: 'hero-tile-prosciutto' },
  { slug: 'quattro-formaggi', label: 'Quattro Formaggi', className: 'hero-tile-formaggi' },
] as const;

const entrance = [0.22, 1, 0.36, 1] as const;

export default function HomeHero({ businessInfo, offersDelivery }: {
  businessInfo: BusinessInfo | null;
  offersDelivery: boolean;
}) {
  const hero = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: hero, offset: ['start start', 'end start'] });
  const galleryOffset = useTransform(scrollYProgress, [0, 1], [0, 42]);

  return (
    <section ref={hero} className="home-hero relative isolate overflow-hidden pt-16 text-white-warm sm:pt-20">
      <div aria-hidden="true" className="hero-glow pointer-events-none absolute inset-0 -z-10" />
      <div className="mx-auto grid max-w-[1440px] items-center gap-5 px-4 pb-7 pt-7 sm:gap-8 sm:px-10 sm:pb-12 lg:min-h-[min(740px,calc(100svh-5rem))] lg:grid-cols-[1fr_0.94fr] lg:gap-8 lg:py-12 xl:px-16">
        <div className="relative z-10">
          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: entrance }}
            className="mb-4 flex items-center gap-3 text-xs font-semibold tracking-[0.17em] text-[#f4b180] uppercase sm:mb-6 sm:text-sm"
          >
            <span aria-hidden="true" className="h-px w-7 bg-current" /> Pizza artesanal de tradición italiana
          </motion.p>
          <motion.h1
            initial={{ x: '-100vw' }}
            animate={{ x: '0vw' }}
            transition={{ duration: 1.18, ease: entrance }}
            className="font-serif text-[clamp(2.25rem,8.5vw,5.25rem)] leading-[0.98] tracking-[-0.06em] lg:text-[clamp(3rem,5.75vw,5.75rem)]"
          >
            Pizzería <span className="mt-1 block font-medium text-[#ffc38f] italic sm:mt-2">Mediterráneo</span>
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.28, duration: 0.65, ease: entrance }}
            className="mt-3 max-w-[34ch] text-sm leading-relaxed text-[#fae5d6] sm:mt-7 sm:text-lg"
          >
            Masa hecha a mano, ingredientes frescos y ese primer bocado que hace que todos quieran otra porción.
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.46, duration: 0.6, ease: entrance }}
            className="mt-4 flex flex-wrap items-center gap-2 sm:mt-9 sm:gap-3"
          >
            <Link to="/menu" className="store-action store-action-primary group">
              Explorar el menú <ArrowUpRight size={18} aria-hidden="true" />
            </Link>
            <WhatsAppButton appearance="hero" businessInfo={businessInfo} />
          </motion.div>
          <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-[#fff1df]/20 pt-3 text-xs text-[#fae5d6] sm:mt-9">
            <Link to="/contacto" className="transition-colors hover:text-white hover:underline">Retiro en el local{offersDelivery && ' y delivery'}</Link>
            <a href="#nuestra-cocina" className="group inline-flex items-center gap-1.5 text-[#ffc38f] transition-colors hover:text-white">
              Nuestra cocina <ArrowDown size={14} aria-hidden="true" className="transition-transform group-hover:translate-y-1" />
            </a>
          </div>
        </div>

        <motion.div
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.85, ease: entrance }}
          className="relative min-w-0"
        >
          <motion.div
            className="pizza-gallery"
            style={{ y: galleryOffset }}
            animate={{ y: [0, -30, 0, 20, 0] }}
            transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
          >
            {gallery.map(({ slug, label, className }, index) => (
              <figure key={slug} className={`pizza-gallery-tile ${className}`}>
                <img src={galleryPizzaImages[slug]} alt="" width={720} height={720}
                  decoding="async" fetchPriority={index === 0 ? 'high' : 'auto'} />
                <figcaption>{label}</figcaption>
              </figure>
            ))}
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
