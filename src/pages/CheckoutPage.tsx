import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { ArrowLeft, Check, CheckCircle, ChevronDown, CreditCard, Loader2, MapPin, Package, ShoppingBag, Truck, User } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import { useCart } from '../context/CartContext';
import { useBusinessSettings } from '../hooks/useBusinessSettings';
import { supabase } from '../lib/supabase';
import { formatPrice, getWhatsAppLink } from '../lib/utils';

type DeliveryMode = 'pickup' | 'delivery';

interface Quote {
  lines: {
    product_size_id: string;
    product_name: string;
    size_name: string;
    quantity: number;
    total_price: number;
  }[];
  subtotal: number;
  discount: number;
  delivery_fee: number;
  total: number;
}

const messages: Record<string, string> = {
  INVALID_CART: 'Revisa las cantidades del carrito. El máximo es 30 unidades por tamaño y 40 líneas.',
  UNAVAILABLE_ITEMS: 'Algún producto o tamaño ya no está disponible. Revisa tu carrito y el menú.',
  DELIVERY_UNAVAILABLE: 'El delivery no está disponible. Selecciona retiro en local.',
  DELIVERY_MINIMUM: 'Tu pedido está por debajo del mínimo para delivery. Selecciona retiro o agrega productos.',
  INVALID_CUSTOMER: 'Revisa tu nombre, teléfono y dirección.',
};

const pendingOrderKey = 'pizzeria-pending-order';

const field = 'mt-1.5 w-full rounded-xl border-2 border-beige/80 bg-white px-4 py-3 text-brown-dark shadow-sm transition-all duration-300 focus-visible:border-terracotta focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta/20';

const entrance = [0.22, 1, 0.36, 1] as const;

const sectionVariants = {
  hidden: { opacity: 0, y: 24 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.55, delay: i * 0.12, ease: entrance },
  }),
};

function SectionCard({ children, index, icon: Icon, title }: {
  children: React.ReactNode;
  index: number;
  icon: React.ElementType;
  title: string;
}) {
  return (
    <motion.section
      custom={index}
      variants={sectionVariants}
      initial="hidden"
      animate="visible"
      className="space-y-4 rounded-2xl border border-beige/50 bg-white-warm p-5 shadow-md shadow-brown-dark/[0.04] transition-shadow duration-300 hover:shadow-lg hover:shadow-brown-dark/[0.07] sm:p-7"
    >
      <div className="flex items-center gap-3">
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-terracotta/10 text-terracotta">
          <Icon size={20} />
        </span>
        <h2 className="font-serif text-lg font-semibold text-brown-dark">{title}</h2>
      </div>
      {children}
    </motion.section>
  );
}

interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

function CustomSelect({ name, value, onChange, options, label }: {
  name?: string;
  value: string;
  onChange: (value: string) => void;
  options: SelectOption[];
  label: string;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const selected = options.find(o => o.value === value);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    if (open) document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, [open]);

  return (
    <div className="block text-sm font-medium text-brown-dark/80">
      {label}
      {name && <input type="hidden" name={name} value={value} />}
      <div ref={ref} className="relative mt-1.5">
        <button
          type="button"
          onClick={() => setOpen(o => !o)}
          className="flex w-full items-center justify-between rounded-xl border-2 border-beige/80 bg-white px-4 py-3 text-left text-brown-dark shadow-sm transition-all duration-300 focus-visible:border-terracotta focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta/20"
        >
          <span>{selected?.label}</span>
          <ChevronDown size={18} className={`text-terracotta transition-transform duration-300 ${open ? 'rotate-180' : ''}`} />
        </button>
        <AnimatePresence>
          {open && (
            <motion.ul
              initial={{ opacity: 0, y: -8, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.97 }}
              transition={{ duration: 0.2, ease: entrance }}
              className="absolute z-30 mt-2 w-full overflow-hidden rounded-xl border-2 border-beige/60 bg-white shadow-xl shadow-brown-dark/10"
            >
              {options.map(option => (
                <li key={option.value}>
                  <button
                    type="button"
                    disabled={option.disabled}
                    onClick={() => { onChange(option.value); setOpen(false); }}
                    className={`flex w-full items-center justify-between px-4 py-3 text-left text-sm transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-40 ${
                      option.value === value
                        ? 'bg-terracotta/10 font-semibold text-terracotta'
                        : 'text-brown-dark hover:bg-cream'
                    }`}
                  >
                    <span>{option.label}</span>
                    {option.value === value && <Check size={16} className="text-terracotta" />}
                  </button>
                </li>
              ))}
            </motion.ul>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

function PaymentSelect() {
  const [payment, setPayment] = useState('cash');
  return (
    <CustomSelect
      name="payment_method"
      label="Método de pago"
      value={payment}
      onChange={setPayment}
      options={[
        { value: 'cash', label: 'Efectivo' },
        { value: 'transfer', label: 'Transferencia coordinada con el local' },
        { value: 'card', label: 'Tarjeta al recibir o retirar' },
      ]}
    />
  );
}

export default function CheckoutPage() {
  const { items, notes, setNotes, clearCart } = useCart();
  const { delivery, businessInfo, loading: settingsLoading } = useBusinessSettings();
  const [mode, setMode] = useState<DeliveryMode>('pickup');
  const [revision, setRevision] = useState(0);
  const [preview, setPreview] = useState<{ key: string; quote?: Quote; error?: string }>();
  const [receipt, setReceipt] = useState<{ order_number: string; total: number; tracking: string }>();
  const [submitting, setSubmitting] = useState(false);
  const pending = useRef<{ signature: string; tracking: string } | undefined>(undefined);
  const submissionLock = useRef(false);
  const cartKey = JSON.stringify(items.map(({ size, quantity }) => ({ size_id: size.id, quantity })));
  const quoteKey = JSON.stringify([cartKey, mode, revision]);
  const current = preview?.key === quoteKey ? preview : undefined;

  useEffect(() => {
    if (cartKey === '[]') return;
    const controller = new AbortController();
    void supabase.rpc('checkout_quote', {
      items: JSON.parse(cartKey),
      delivery_mode: mode,
    }).abortSignal(controller.signal).then(({ data, error }) => {
      if (controller.signal.aborted) return;
      setPreview({
        key: quoteKey,
        quote: data as Quote | undefined,
        error: error ? messages[error.message] ?? 'No pudimos calcular el total. Vuelve a intentarlo.' : undefined,
      });
    });
    return () => controller.abort();
  }, [cartKey, mode, quoteKey]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!current?.quote || submissionLock.current) return;
    const values = Object.fromEntries(new FormData(event.currentTarget));
    submissionLock.current = true;
    setSubmitting(true);
    const signature = JSON.stringify([cartKey, mode]);
    let record = pending.current;
    if (!record) {
      try { record = JSON.parse(sessionStorage.getItem(pendingOrderKey) ?? 'null') ?? undefined; }
      catch { /* Retry in memory in browsers without session storage. */ }
    }
    const tracking = record?.signature === signature ? record.tracking : crypto.randomUUID();
    pending.current = { signature, tracking };
    try { sessionStorage.setItem(pendingOrderKey, JSON.stringify(pending.current)); }
    catch { /* Retry in memory in browsers without session storage. */ }

    try {
      const { data, error } = await supabase.rpc('place_order', {
        request_id: tracking,
        items: JSON.parse(cartKey),
        customer: { ...values, notes, delivery_mode: mode },
        expected_quote: current.quote,
      });
      if (error?.message === 'QUOTE_CHANGED') {
        setRevision(value => value + 1);
        toast.error('Cambió el importe o la disponibilidad. Revisa el resumen actualizado antes de confirmar.');
        return;
      }
      if (error || !data) {
        toast.error(messages[error?.message ?? ''] ?? 'No pudimos confirmar el pedido. Intenta de nuevo para recuperar la misma solicitud.');
        return;
      }
      setReceipt({ ...data, tracking });
      try { sessionStorage.removeItem(pendingOrderKey); } catch { /* Storage is optional. */ }
      clearCart();
    } finally {
      submissionLock.current = false;
      setSubmitting(false);
    }
  }

  if (receipt) {
    const message = encodeURIComponent(`Hola, acabo de realizar el pedido ${receipt.order_number}.`);
    return (
      <div className="mx-auto max-w-lg px-4 pb-16 pt-32 text-center">
        <motion.div
          initial={{ scale: 0, rotate: -180 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: 'spring', stiffness: 200, damping: 15 }}
          className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-emerald-100"
        >
          <CheckCircle aria-hidden="true" size={44} className="text-emerald-600" />
        </motion.div>
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.5, ease: entrance }}
          className="font-serif text-3xl font-bold text-brown-dark"
        >
          Pedido recibido
        </motion.h1>
        <motion.p
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.45, duration: 0.5, ease: entrance }}
          className="mt-3 text-xl font-semibold text-terracotta"
        >
          {receipt.order_number} · {formatPrice(receipt.total)}
        </motion.p>
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6, duration: 0.5 }}
          className="my-5 text-brown-dark/70"
        >
          Guarda el enlace de seguimiento para ver el estado de tu pedido.
        </motion.p>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.75, duration: 0.5, ease: entrance }}
          className="flex flex-col gap-3"
        >
          <Link className="rounded-full bg-brown-cafe px-5 py-3.5 font-semibold text-white shadow-md transition-all duration-300 hover:bg-brown-dark hover:shadow-lg" to={`/pedido#${receipt.tracking}`}>Ver y guardar el seguimiento</Link>
          <a className="rounded-full border-2 border-brown-cafe px-5 py-3.5 font-semibold text-brown-cafe transition-all duration-300 hover:bg-brown-cafe hover:text-white" href={`${getWhatsAppLink(businessInfo)}?text=${message}`} target="_blank" rel="noreferrer">Consultar por WhatsApp</a>
          <Link className="mt-2 text-terracotta underline transition-colors hover:text-brown-dark" to="/menu">Volver al menú</Link>
        </motion.div>
      </div>
    );
  }

  if (items.length === 0) return <Navigate to="/carrito" replace />;

  return (
    <div className="mx-auto max-w-3xl px-4 pb-16 pt-24 sm:pt-28">
      <motion.div
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.4, ease: entrance }}
      >
        <Link to="/carrito" className="mb-6 inline-flex items-center gap-2 text-brown-dark/70 transition-colors hover:text-terracotta hover:underline">
          <ArrowLeft size={18} /> Volver al carrito
        </Link>
      </motion.div>
      <motion.h1
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: entrance }}
        className="mb-8 font-serif text-3xl font-bold text-brown-dark sm:text-4xl"
      >
        Finalizar pedido
      </motion.h1>
      <form onSubmit={submit}>
        <fieldset disabled={submitting} className="min-w-0 space-y-5">
          <SectionCard index={0} icon={User} title="Datos de contacto">
            <label className="block text-sm font-medium text-brown-dark/80">Nombre completo
              <input className={field} name="customer_name" autoComplete="name" required minLength={2} maxLength={100} placeholder="Tu nombre" />
            </label>
            <label className="block text-sm font-medium text-brown-dark/80">Teléfono
              <input className={field} name="customer_phone" autoComplete="tel" type="tel" required maxLength={24} placeholder="0981 234 567" />
            </label>
          </SectionCard>

          <SectionCard index={1} icon={mode === 'delivery' ? Truck : Package} title="Modalidad de entrega">
            <CustomSelect
              label="Cómo recibís tu pedido"
              value={mode}
              onChange={v => setMode(v as DeliveryMode)}
              options={[
                { value: 'pickup', label: 'Retiro en local' },
                { value: 'delivery', label: 'Delivery', disabled: settingsLoading || !delivery?.is_available },
              ]}
            />
            <AnimatePresence>
              {mode === 'delivery' && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.35, ease: entrance }}
                  className="space-y-4 overflow-hidden"
                >
                  <label className="block text-sm font-medium text-brown-dark/80">
                    <span className="flex items-center gap-1.5"><MapPin size={14} /> Dirección</span>
                    <input className={field} name="customer_address" autoComplete="street-address" required maxLength={250} placeholder="Tu dirección completa" />
                  </label>
                  <label className="block text-sm font-medium text-brown-dark/80">Referencia para encontrar la dirección
                    <input className={field} name="address_reference" maxLength={250} placeholder="Ej: casa verde, frente al parque" />
                  </label>
                </motion.div>
              )}
            </AnimatePresence>
          </SectionCard>

          <SectionCard index={2} icon={CreditCard} title="Pago y observaciones">
            <PaymentSelect />
            <label className="block text-sm font-medium text-brown-dark/80">Observaciones
              <textarea className={`${field} resize-none`} rows={3} maxLength={500} value={notes} onChange={event => setNotes(event.target.value)} placeholder="Instrucciones especiales, alergias, etc." />
            </label>
          </SectionCard>

          <SectionCard index={3} icon={ShoppingBag} title="Resumen del pedido">
            <div aria-live="polite">
              {current?.error ? (
                <div className="rounded-xl bg-red-50 p-4">
                  <p role="alert" className="text-sm text-red-700">{current.error}</p>
                  <button type="button" className="mt-2 text-sm font-medium text-red-700 underline" onClick={() => setRevision(value => value + 1)}>Recalcular</button>
                </div>
              ) : current?.quote ? (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.4 }}
                  className="space-y-3"
                >
                  {current.quote.lines.map((line, i) => (
                    <motion.div
                      key={line.product_size_id}
                      initial={{ opacity: 0, x: -12 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.06, duration: 0.35, ease: entrance }}
                      className="flex items-center justify-between gap-4 rounded-lg bg-white/60 px-3 py-2"
                    >
                      <span className="text-sm text-brown-dark">
                        <span className="mr-1.5 inline-flex h-6 w-6 items-center justify-center rounded-full bg-terracotta/10 text-xs font-bold text-terracotta">{line.quantity}</span>
                        {line.product_name} · <span className="text-brown-dark/60">{line.size_name}</span>
                      </span>
                      <span className="shrink-0 text-sm font-semibold text-brown-dark">{formatPrice(line.total_price)}</span>
                    </motion.div>
                  ))}
                  <div className="mt-2 space-y-1.5 border-t-2 border-beige/60 pt-3 text-sm">
                    <div className="flex justify-between text-brown-dark/70"><span>Subtotal</span><span>{formatPrice(current.quote.subtotal)}</span></div>
                    {current.quote.discount > 0 && <div className="flex justify-between text-emerald-700"><span>Promoción</span><span>− {formatPrice(current.quote.discount)}</span></div>}
                    {mode === 'delivery' && <div className="flex justify-between text-brown-dark/70"><span>Delivery</span><span>{formatPrice(current.quote.delivery_fee)}</span></div>}
                    <div className="flex justify-between pt-1.5 text-lg font-bold text-brown-dark"><span>Total</span><span className="text-terracotta">{formatPrice(current.quote.total)}</span></div>
                  </div>
                </motion.div>
              ) : (
                <div className="flex items-center justify-center gap-2 py-4 text-brown-dark/50">
                  <Loader2 className="animate-spin" size={18} />
                  <span>Calculando el total…</span>
                </div>
              )}
            </div>
          </SectionCard>

          <motion.div
            custom={4}
            variants={sectionVariants}
            initial="hidden"
            animate="visible"
          >
            <button
              type="submit"
              disabled={submitting || !current?.quote}
              className="flex w-full items-center justify-center gap-2 rounded-2xl bg-brown-cafe px-5 py-4 text-lg font-semibold text-white shadow-lg shadow-brown-cafe/25 transition-all duration-300 hover:bg-brown-dark hover:shadow-xl hover:shadow-brown-dark/30 active:scale-[0.98] disabled:opacity-50 disabled:shadow-none"
            >
              {submitting ? <><Loader2 className="animate-spin" size={20} /> Enviando pedido…</> : 'Confirmar pedido'}
            </button>
          </motion.div>
        </fieldset>
      </form>
    </div>
  );
}
