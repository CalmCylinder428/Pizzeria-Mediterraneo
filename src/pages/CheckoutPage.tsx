import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, Loader2, CheckCircle } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useBusinessSettings } from '../hooks/useBusinessSettings';
import { supabase } from '../lib/supabase';
import { formatPrice } from '../lib/utils';
import toast from 'react-hot-toast';

interface FormData {
  customer_name: string;
  customer_phone: string;
  customer_address: string;
  address_reference: string;
  delivery_mode: 'delivery' | 'pickup';
  payment_method: 'cash' | 'transfer' | 'card';
  notes: string;
}

export default function CheckoutPage() {
  const { items, subtotal, clearCart } = useCart();
  const { delivery } = useBusinessSettings();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [orderNumber, setOrderNumber] = useState<string | null>(null);
  const [form, setForm] = useState<FormData>({
    customer_name: '',
    customer_phone: '',
    customer_address: '',
    address_reference: '',
    delivery_mode: 'delivery',
    payment_method: 'cash',
    notes: '',
  });

  const deliveryFee = form.delivery_mode === 'delivery' ? (delivery?.fee ?? 0) : 0;
  const total = subtotal + deliveryFee;

  function update(field: keyof FormData, value: string) {
    setForm(prev => ({ ...prev, [field]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (items.length === 0) return;

    if (!form.customer_name.trim() || !form.customer_phone.trim()) {
      toast.error('Por favor completa tu nombre y teléfono');
      return;
    }
    if (form.delivery_mode === 'delivery' && !form.customer_address.trim()) {
      toast.error('Por favor ingresa tu dirección de entrega');
      return;
    }

    setLoading(true);

    try {
      const sizeIds = items.map(item => item.size.id);
      const { data: serverSizes, error: sizeError } = await supabase
        .from('product_sizes')
        .select('id, price, product_id')
        .in('id', sizeIds);

      if (sizeError || !serverSizes) throw new Error('Error al verificar precios');

      const priceMap = new Map(serverSizes.map(s => [s.id, s.price]));

      let serverSubtotal = 0;
      const orderItems = items.map(item => {
        const serverPrice = priceMap.get(item.size.id);
        if (serverPrice === undefined) throw new Error(`Precio no encontrado para ${item.product.name}`);
        const itemTotal = serverPrice * item.quantity;
        serverSubtotal += itemTotal;
        return {
          product_id: item.product.id,
          product_size_id: item.size.id,
          product_name: item.product.name,
          size_name: item.size.name,
          quantity: item.quantity,
          unit_price: serverPrice,
          total_price: itemTotal,
        };
      });

      const serverTotal = serverSubtotal + deliveryFee;

      const { data: order, error: orderError } = await supabase
        .from('orders')
        .insert({
          customer_name: form.customer_name.trim(),
          customer_phone: form.customer_phone.trim(),
          customer_address: form.delivery_mode === 'delivery' ? form.customer_address.trim() : null,
          address_reference: form.delivery_mode === 'delivery' ? form.address_reference.trim() || null : null,
          delivery_mode: form.delivery_mode,
          payment_method: form.payment_method,
          notes: form.notes.trim() || null,
          subtotal: serverSubtotal,
          delivery_fee: deliveryFee,
          total: serverTotal,
        })
        .select('id, order_number')
        .single();

      if (orderError || !order) throw new Error(orderError?.message ?? 'Error al crear el pedido');

      const itemsWithOrder = orderItems.map(item => ({ ...item, order_id: order.id }));
      const { error: itemsError } = await supabase.from('order_items').insert(itemsWithOrder);
      if (itemsError) throw new Error('Error al guardar los productos del pedido');

      setOrderNumber(order.order_number);
      clearCart();
      toast.success('Pedido realizado con éxito');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Error al procesar el pedido');
    } finally {
      setLoading(false);
    }
  }

  if (orderNumber) {
    return (
      <div className="min-h-screen bg-cream pt-24 sm:pt-28 pb-16 flex items-center justify-center">
        <div className="text-center px-4 max-w-md">
          <CheckCircle size={64} className="mx-auto mb-6 text-green-500" />
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-brown-dark mb-3">
            ¡Pedido Confirmado!
          </h1>
          <p className="text-brown-dark/60 mb-2">Tu número de pedido es:</p>
          <p className="text-3xl font-bold text-terracotta mb-6">{orderNumber}</p>
          <p className="text-brown-dark/60 mb-8">
            Guarda este número para consultar el estado de tu pedido. Te contactaremos pronto para confirmar.
          </p>
          <div className="flex flex-col gap-3">
            <Link
              to="/menu"
              className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-terracotta text-white rounded-full font-medium hover:bg-terracotta/90 transition-colors"
            >
              Volver al Menú
            </Link>
            <a
              href={`https://wa.me/595982710165?text=${encodeURIComponent(`Hola! Acabo de realizar el pedido ${orderNumber}. Quiero confirmar mi orden.`)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-[#25D366] text-white rounded-full font-medium hover:bg-[#20BD5A] transition-colors"
            >
              Confirmar por WhatsApp
            </a>
          </div>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    navigate('/carrito');
    return null;
  }

  return (
    <div className="min-h-screen bg-cream pt-24 sm:pt-28 pb-16">
      <div className="max-w-3xl mx-auto px-4 sm:px-6">
        <Link to="/carrito" className="inline-flex items-center gap-2 text-brown-dark/60 hover:text-terracotta mb-6 transition-colors">
          <ArrowLeft size={18} /> Volver al carrito
        </Link>

        <h1 className="font-serif text-2xl sm:text-3xl font-bold text-brown-dark mb-8">
          Finalizar Pedido
        </h1>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="bg-white rounded-xl p-5 sm:p-6 shadow-sm border border-beige/30 space-y-4">
            <h2 className="font-serif text-lg font-semibold text-brown-dark">Datos de contacto</h2>

            <div>
              <label className="block text-sm font-medium text-brown-dark/70 mb-1">Nombre completo *</label>
              <input
                type="text"
                required
                value={form.customer_name}
                onChange={e => update('customer_name', e.target.value)}
                className="w-full px-4 py-2.5 border border-beige rounded-lg focus:outline-none focus:ring-2 focus:ring-terracotta/30 focus:border-terracotta bg-white text-brown-dark"
                placeholder="Tu nombre"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-brown-dark/70 mb-1">Teléfono *</label>
              <input
                type="tel"
                required
                value={form.customer_phone}
                onChange={e => update('customer_phone', e.target.value)}
                className="w-full px-4 py-2.5 border border-beige rounded-lg focus:outline-none focus:ring-2 focus:ring-terracotta/30 focus:border-terracotta bg-white text-brown-dark"
                placeholder="0981..."
              />
            </div>
          </div>

          <div className="bg-white rounded-xl p-5 sm:p-6 shadow-sm border border-beige/30 space-y-4">
            <h2 className="font-serif text-lg font-semibold text-brown-dark">Modalidad de entrega</h2>

            <div className="grid grid-cols-2 gap-3">
              {(['delivery', 'pickup'] as const).map(mode => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => update('delivery_mode', mode)}
                  className={`p-4 rounded-xl border-2 text-center transition-all ${
                    form.delivery_mode === mode
                      ? 'border-terracotta bg-terracotta/5 text-terracotta'
                      : 'border-beige text-brown-dark/60 hover:border-beige/80'
                  }`}
                >
                  <span className="text-2xl block mb-1">{mode === 'delivery' ? '🛵' : '🏪'}</span>
                  <span className="text-sm font-medium">{mode === 'delivery' ? 'Delivery' : 'Retiro en local'}</span>
                </button>
              ))}
            </div>

            {form.delivery_mode === 'delivery' && (
              <>
                <div>
                  <label className="block text-sm font-medium text-brown-dark/70 mb-1">Dirección *</label>
                  <input
                    type="text"
                    required
                    value={form.customer_address}
                    onChange={e => update('customer_address', e.target.value)}
                    className="w-full px-4 py-2.5 border border-beige rounded-lg focus:outline-none focus:ring-2 focus:ring-terracotta/30 focus:border-terracotta bg-white text-brown-dark"
                    placeholder="Tu dirección"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-brown-dark/70 mb-1">Referencia</label>
                  <input
                    type="text"
                    value={form.address_reference}
                    onChange={e => update('address_reference', e.target.value)}
                    className="w-full px-4 py-2.5 border border-beige rounded-lg focus:outline-none focus:ring-2 focus:ring-terracotta/30 focus:border-terracotta bg-white text-brown-dark"
                    placeholder="Cerca de... / Color de la casa..."
                  />
                </div>
              </>
            )}
          </div>

          <div className="bg-white rounded-xl p-5 sm:p-6 shadow-sm border border-beige/30 space-y-4">
            <h2 className="font-serif text-lg font-semibold text-brown-dark">Método de pago</h2>
            <div className="grid grid-cols-3 gap-3">
              {([
                { key: 'cash', emoji: '💵', label: 'Efectivo' },
                { key: 'transfer', emoji: '📱', label: 'Transferencia' },
                { key: 'card', emoji: '💳', label: 'Tarjeta' },
              ] as const).map(pm => (
                <button
                  key={pm.key}
                  type="button"
                  onClick={() => update('payment_method', pm.key)}
                  className={`p-3 rounded-xl border-2 text-center transition-all ${
                    form.payment_method === pm.key
                      ? 'border-terracotta bg-terracotta/5 text-terracotta'
                      : 'border-beige text-brown-dark/60 hover:border-beige/80'
                  }`}
                >
                  <span className="text-xl block mb-1">{pm.emoji}</span>
                  <span className="text-xs font-medium">{pm.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-xl p-5 sm:p-6 shadow-sm border border-beige/30">
            <label className="block text-sm font-medium text-brown-dark/70 mb-1">Observaciones</label>
            <textarea
              value={form.notes}
              onChange={e => update('notes', e.target.value)}
              rows={3}
              className="w-full px-4 py-2.5 border border-beige rounded-lg focus:outline-none focus:ring-2 focus:ring-terracotta/30 focus:border-terracotta bg-white text-brown-dark resize-none"
              placeholder="Instrucciones especiales, alergias, etc."
            />
          </div>

          <div className="bg-white rounded-xl p-5 sm:p-6 shadow-sm border border-beige/30">
            <h2 className="font-serif text-lg font-semibold text-brown-dark mb-4">Resumen del pedido</h2>
            <div className="space-y-2 mb-4">
              {items.map(item => (
                <div key={`${item.product.id}-${item.size.id}`} className="flex justify-between text-sm">
                  <span className="text-brown-dark/70">
                    {item.quantity}x {item.product.name} ({item.size.name})
                  </span>
                  <span className="text-brown-dark font-medium">{formatPrice(item.size.price * item.quantity)}</span>
                </div>
              ))}
            </div>
            <div className="border-t border-beige pt-3 space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-brown-dark/70">Subtotal</span>
                <span className="text-brown-dark">{formatPrice(subtotal)}</span>
              </div>
              {form.delivery_mode === 'delivery' && (
                <div className="flex justify-between text-sm">
                  <span className="text-brown-dark/70">Delivery</span>
                  <span className="text-brown-dark">{deliveryFee > 0 ? formatPrice(deliveryFee) : 'Gratis'}</span>
                </div>
              )}
              <div className="flex justify-between text-lg font-bold pt-2 border-t border-beige">
                <span className="text-brown-dark">Total</span>
                <span className="text-terracotta">{formatPrice(total)}</span>
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-4 bg-terracotta text-white rounded-full font-medium text-lg hover:bg-terracotta/90 transition-colors shadow-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <Loader2 size={20} className="animate-spin" />
                Procesando...
              </>
            ) : (
              `Confirmar Pedido - ${formatPrice(total)}`
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
