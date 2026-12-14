import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { ArrowLeft, CheckCircle, Loader2 } from 'lucide-react';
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

const field = 'mt-1 w-full rounded-lg border border-beige bg-white px-4 py-2.5 text-brown-dark focus-visible:outline-terracotta';
const section = 'space-y-4 rounded-xl border border-beige/60 bg-white-warm p-5 sm:p-6';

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
        <CheckCircle aria-hidden="true" size={56} className="mx-auto mb-5 text-emerald-700" />
        <h1 className="font-serif text-3xl font-bold">Pedido recibido</h1>
        <p className="mt-3 text-xl font-semibold">{receipt.order_number} · {formatPrice(receipt.total)}</p>
        <p className="my-5">Guarda el enlace de seguimiento para ver el estado de tu pedido.</p>
        <div className="flex flex-col gap-3">
          <Link className="rounded-full bg-brown-cafe px-5 py-3 text-white" to={`/pedido#${receipt.tracking}`}>Ver y guardar el seguimiento</Link>
          <a className="rounded-full border border-brown-cafe px-5 py-3" href={`${getWhatsAppLink(businessInfo)}?text=${message}`} target="_blank" rel="noreferrer">Consultar por WhatsApp</a>
          <Link className="underline" to="/menu">Volver al menú</Link>
        </div>
      </div>
    );
  }

  if (items.length === 0) return <Navigate to="/carrito" replace />;

  return (
    <div className="mx-auto max-w-3xl px-4 pb-16 pt-24 sm:pt-28">
      <Link to="/carrito" className="mb-6 inline-flex items-center gap-2 hover:underline">
        <ArrowLeft size={18} /> Volver al carrito
      </Link>
      <h1 className="mb-8 font-serif text-3xl font-bold">Finalizar pedido</h1>
      <form onSubmit={submit}>
        <fieldset disabled={submitting} className="min-w-0 space-y-5">
          <section className={section}>
            <h2 className="font-serif text-lg font-semibold">Datos de contacto</h2>
            <label className="block">Nombre completo
              <input className={field} name="customer_name" autoComplete="name" required minLength={2} maxLength={100} />
            </label>
            <label className="block">Teléfono
              <input className={field} name="customer_phone" autoComplete="tel" type="tel" required maxLength={24} />
            </label>
          </section>
          <section className={section}>
            <label className="block font-medium">Modalidad de entrega
              <select className={field} value={mode} onChange={event => setMode(event.target.value as DeliveryMode)}>
                <option value="pickup">Retiro en local</option>
                <option value="delivery" disabled={settingsLoading || !delivery?.is_available}>Delivery</option>
              </select>
            </label>
            {mode === 'delivery' && (
              <>
                <label className="block">Dirección
                  <input className={field} name="customer_address" autoComplete="street-address" required maxLength={250} />
                </label>
                <label className="block">Referencia para encontrar la dirección
                  <input className={field} name="address_reference" maxLength={250} />
                </label>
              </>
            )}
          </section>
          <section className={section}>
            <label className="block">Método de pago
              <select className={field} name="payment_method">
                <option value="cash">Efectivo</option>
                <option value="transfer">Transferencia coordinada con el local</option>
                <option value="card">Tarjeta al recibir o retirar</option>
              </select>
            </label>
            <label className="block">Observaciones
              <textarea className={field} rows={3} maxLength={500} value={notes} onChange={event => setNotes(event.target.value)} />
            </label>
          </section>
          <section className={section} aria-live="polite">
            <h2 className="font-serif text-lg font-semibold">Resumen del pedido</h2>
            {current?.error ? (
              <div>
                <p role="alert">{current.error}</p>
                <button type="button" className="mt-2 underline" onClick={() => setRevision(value => value + 1)}>Recalcular</button>
              </div>
            ) : current?.quote ? (
              <div className="space-y-2">
                {current.quote.lines.map(line => (
                  <div className="flex justify-between gap-4" key={line.product_size_id}>
                    <span>{line.quantity} × {line.product_name} · {line.size_name}</span>
                    <span className="shrink-0">{formatPrice(line.total_price)}</span>
                  </div>
                ))}
                <div className="flex justify-between border-t border-beige pt-2"><span>Subtotal</span><span>{formatPrice(current.quote.subtotal)}</span></div>
                {current.quote.discount > 0 && <div className="flex justify-between"><span>Promoción</span><span>− {formatPrice(current.quote.discount)}</span></div>}
                {mode === 'delivery' && <div className="flex justify-between"><span>Delivery</span><span>{formatPrice(current.quote.delivery_fee)}</span></div>}
                <div className="flex justify-between font-bold"><span>Total</span><span>{formatPrice(current.quote.total)}</span></div>
              </div>
            ) : <p>Calculando el total…</p>}
          </section>
          <button type="submit" disabled={submitting || !current?.quote} className="flex w-full items-center justify-center gap-2 rounded-full bg-brown-cafe px-5 py-4 font-semibold text-white transition-colors hover:bg-brown-dark disabled:opacity-50">
            {submitting ? <><Loader2 className="animate-spin" size={20} /> Enviando pedido…</> : 'Confirmar pedido'}
          </button>
        </fieldset>
      </form>
    </div>
  );
}
