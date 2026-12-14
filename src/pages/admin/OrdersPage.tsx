import { useId, useState, type ReactNode } from 'react';
import { useOrders } from '../../hooks/useOrders';
import { formatPrice, formatDate, ORDER_STATUS_LABELS, ORDER_STATUS_COLORS, PAYMENT_LABELS, DELIVERY_LABELS } from '../../lib/utils';
import { ChevronDown, ChevronUp, CreditCard, RefreshCw, Truck, UserRound } from 'lucide-react';
import type { Order, OrderStatus } from '../../types';
import toast from 'react-hot-toast';

const STATUSES: OrderStatus[] = ['pending', 'confirmed', 'preparing', 'on_the_way', 'completed', 'cancelled'];

export default function OrdersPage() {
  const { orders, loading, refetch, updateOrderStatus } = useOrders();
  const [expanded, setExpanded] = useState<string | null>(null);
  const [filterStatus, setFilterStatus] = useState<string>('all');

  const filtered = filterStatus === 'all' ? orders : orders.filter(o => o.status === filterStatus);

  async function handleStatusChange(orderId: string, status: string) {
    const { error } = await updateOrderStatus(orderId, status);
    if (error) toast.error(error);
    else toast.success('Estado actualizado');
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Pedidos</h1>
        <button type="button" aria-label="Actualizar pedidos" onClick={refetch} className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors">
          <RefreshCw size={18} className={loading ? 'animate-spin' : ''} />
        </button>
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => setFilterStatus('all')}
          className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${filterStatus === 'all' ? 'bg-gray-900 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
        >
          Todos ({orders.length})
        </button>
        {STATUSES.map(s => {
          const count = orders.filter(o => o.status === s).length;
          return (
            <button
              key={s}
              onClick={() => setFilterStatus(s)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${filterStatus === s ? 'bg-gray-900 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
            >
              {ORDER_STATUS_LABELS[s]} ({count})
            </button>
          );
        })}
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map(i => <div key={i} className="bg-white rounded-xl p-5 animate-pulse h-20" />)}
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white rounded-xl p-12 text-center text-gray-400">No hay pedidos</div>
      ) : (
        <div className="space-y-3">
          {filtered.map(order => (
            <OrderCard
              key={order.id}
              order={order}
              expanded={expanded === order.id}
              onToggle={() => setExpanded(expanded === order.id ? null : order.id)}
              onStatusChange={handleStatusChange}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function OrderCard({ order, expanded, onToggle, onStatusChange }: {
  order: Order;
  expanded: boolean;
  onToggle: () => void;
  onStatusChange: (id: string, status: OrderStatus) => void;
}) {
  const detailsId = useId();
  const phone = order.customer_phone?.replace(/[^+\d]/g, '');

  return (
    <article className="overflow-hidden rounded-2xl border border-beige/60 bg-white shadow-sm">
      <button type="button" onClick={onToggle} aria-expanded={expanded} aria-controls={expanded ? detailsId : undefined}
        className="flex w-full items-center justify-between gap-2 px-4 py-4 text-left transition-colors hover:bg-cream/50 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-terracotta sm:gap-4 sm:px-5">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-sm font-bold text-brown-dark">{order.order_number}</span>
            <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${ORDER_STATUS_COLORS[order.status]}`}>
              {ORDER_STATUS_LABELS[order.status]}
            </span>
            <span className="text-xs text-brown-cafe">{DELIVERY_LABELS[order.delivery_mode]}</span>
          </div>
          <div className="mt-1 flex flex-wrap gap-x-2 text-xs text-gray-600 sm:text-sm">
            <span className="wrap-break-word">{order.customer_name}</span>
            <span>{formatDate(order.created_at)}</span>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-1.5 text-sm font-bold text-brown-dark tabular-nums sm:gap-3 sm:text-base">
          {formatPrice(Number(order.total))}
          {expanded ? <ChevronUp size={16} aria-hidden="true" /> : <ChevronDown size={16} aria-hidden="true" />}
        </div>
      </button>

      {expanded && (
        <div id={detailsId} className="space-y-5 border-t border-beige/60 p-4 sm:p-5">
          <div className="grid gap-3 sm:grid-cols-3">
            <OrderInfo title="Cliente" icon={<UserRound size={17} aria-hidden="true" />}>
              <p className="font-semibold">{order.customer_name}</p>
              {phone && <a className="text-brown-cafe underline-offset-4 hover:underline" href={`tel:${phone}`}>{order.customer_phone}</a>}
            </OrderInfo>
            <OrderInfo title="Entrega" icon={<Truck size={17} aria-hidden="true" />}>
              <p className="font-semibold">{DELIVERY_LABELS[order.delivery_mode]}</p>
              {order.customer_address && <p>{order.customer_address}</p>}
              {order.address_reference && <p className="mt-1 text-xs text-brown-cafe">Referencia: {order.address_reference}</p>}
            </OrderInfo>
            <OrderInfo title="Pago" icon={<CreditCard size={17} aria-hidden="true" />}>
              <p className="font-semibold">{PAYMENT_LABELS[order.payment_method]}</p>
            </OrderInfo>
          </div>

          {order.notes && (
            <section className="rounded-lg border-l-2 border-terracotta bg-cream/40 px-3 py-2.5 text-sm">
              <h2 className="mb-1 font-semibold text-brown-dark">Observaciones</h2>
              <p className="wrap-break-word whitespace-pre-line text-brown-cafe">{order.notes}</p>
            </section>
          )}

          <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(14rem,0.45fr)]">
            <section className="min-w-0 overflow-hidden rounded-xl border border-beige/65">
              <h2 className="border-b border-beige/60 bg-cream/40 px-3 py-2.5 text-sm font-semibold text-brown-dark">Productos</h2>
              {order.items?.length ? (
                <ul className="divide-y divide-beige/50">
                  {order.items.map(item => (
                    <li key={item.id} className="flex items-center gap-2 px-3 py-2.5 text-sm sm:gap-3">
                      <span className="rounded-md bg-cream px-1.5 py-1 text-xs font-semibold text-brown-cafe">{item.quantity}×</span>
                      <div className="min-w-0 flex-1 wrap-break-word">
                        <p className="font-medium text-brown-dark">{item.product_name}</p>
                        {item.size_name && <p className="text-xs text-gray-600">{item.size_name}</p>}
                      </div>
                      <span className="shrink-0 font-medium text-brown-dark tabular-nums">{formatPrice(Number(item.total_price))}</span>
                    </li>
                  ))}
                </ul>
              ) : <p className="px-3 py-2.5 text-sm text-gray-600">No hay productos registrados en este pedido.</p>}
            </section>

            <section className="rounded-xl border border-beige/65 bg-white-warm p-3 sm:p-4">
              <h2 className="mb-3 text-sm font-semibold text-brown-dark">Resumen</h2>
              <dl className="space-y-2 text-sm text-brown-cafe tabular-nums">
                <div className="flex justify-between gap-2"><dt>Subtotal</dt><dd>{formatPrice(Number(order.subtotal))}</dd></div>
                {Number(order.discount) > 0 && <div className="flex justify-between gap-2"><dt>Promoción</dt><dd>−{formatPrice(Number(order.discount))}</dd></div>}
                {Number(order.delivery_fee) > 0 && <div className="flex justify-between gap-2"><dt>Delivery</dt><dd>{formatPrice(Number(order.delivery_fee))}</dd></div>}
                <div className="flex justify-between gap-2 border-t border-beige pt-2 font-bold text-brown-dark"><dt>Total</dt><dd>{formatPrice(Number(order.total))}</dd></div>
              </dl>
            </section>
          </div>

          <section className="border-t border-beige/60 pt-4">
            <h2 className="mb-2.5 text-sm font-semibold text-brown-dark">Cambiar estado</h2>
            <div className="flex flex-wrap gap-2">
              {STATUSES.map(status => (
                <button key={status} type="button" aria-pressed={order.status === status} disabled={order.status === status}
                  onClick={() => onStatusChange(order.id, status)}
                  className={`min-h-9 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${order.status === status
                    ? 'border-brown-dark bg-brown-dark text-white'
                    : 'border-beige bg-white text-brown-cafe hover:bg-cream'}`}>
                  {ORDER_STATUS_LABELS[status]}
                </button>
              ))}
            </div>
          </section>
        </div>
      )}
    </article>
  );
}

function OrderInfo({ title, icon, children }: { title: string; icon: ReactNode; children: ReactNode }) {
  return (
    <section className="min-w-0 rounded-xl border border-beige/60 bg-white-warm px-3 py-2.5 text-sm">
      <h2 className="mb-1.5 flex items-center gap-2 font-semibold text-brown-cafe">{icon}{title}</h2>
      <div className="wrap-break-word leading-relaxed text-brown-dark">{children}</div>
    </section>
  );
}
