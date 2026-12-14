import { useState } from 'react';
import { useOrders } from '../../hooks/useOrders';
import { formatPrice, formatDate, ORDER_STATUS_LABELS, ORDER_STATUS_COLORS, PAYMENT_LABELS, DELIVERY_LABELS } from '../../lib/utils';
import { ChevronDown, ChevronUp, RefreshCw } from 'lucide-react';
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
        <button onClick={refetch} className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors">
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

function OrderCard({ order, expanded, onToggle, onStatusChange }: { order: Order; expanded: boolean; onToggle: () => void; onStatusChange: (id: string, status: string) => void }) {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
      <button onClick={onToggle} className="w-full p-4 flex items-center justify-between gap-4 text-left hover:bg-gray-50 transition-colors">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-mono text-sm font-semibold text-gray-900">{order.order_number}</span>
            <span className={`px-2 py-0.5 text-xs rounded-full font-medium ${ORDER_STATUS_COLORS[order.status]}`}>
              {ORDER_STATUS_LABELS[order.status]}
            </span>
            <span className="text-xs text-gray-400">{DELIVERY_LABELS[order.delivery_mode]}</span>
          </div>
          <p className="text-sm text-gray-500 mt-0.5">{order.customer_name} · {formatDate(order.created_at)}</p>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          <span className="font-semibold text-gray-900">{formatPrice(Number(order.total))}</span>
          {expanded ? <ChevronUp size={16} className="text-gray-400" /> : <ChevronDown size={16} className="text-gray-400" />}
        </div>
      </button>

      {expanded && (
        <div className="border-t border-gray-100 p-4 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-gray-500">Cliente</p>
              <p className="font-medium">{order.customer_name}</p>
              <p>{order.customer_phone}</p>
            </div>
            <div>
              <p className="text-gray-500">Entrega</p>
              <p className="font-medium">{DELIVERY_LABELS[order.delivery_mode]}</p>
              {order.customer_address && <p>{order.customer_address}</p>}
              {order.address_reference && <p className="text-gray-400 text-xs">Ref: {order.address_reference}</p>}
            </div>
            <div>
              <p className="text-gray-500">Pago</p>
              <p className="font-medium">{PAYMENT_LABELS[order.payment_method]}</p>
            </div>
            {order.notes && (
              <div>
                <p className="text-gray-500">Observaciones</p>
                <p>{order.notes}</p>
              </div>
            )}
          </div>

          {order.items && order.items.length > 0 && (
            <div>
              <p className="text-sm text-gray-500 mb-2">Productos</p>
              <div className="bg-gray-50 rounded-lg divide-y divide-gray-100">
                {order.items.map(item => (
                  <div key={item.id} className="px-3 py-2 flex justify-between text-sm">
                    <span>{item.quantity}x {item.product_name} {item.size_name ? `(${item.size_name})` : ''}</span>
                    <span className="font-medium">{formatPrice(Number(item.total_price))}</span>
                  </div>
                ))}
              </div>
              <div className="mt-2 text-right space-y-1 text-sm">
                <div className="flex justify-end gap-8"><span className="text-gray-500">Subtotal:</span> <span>{formatPrice(Number(order.subtotal))}</span></div>
                {Number(order.discount) > 0 && <div className="flex justify-end gap-8"><span className="text-gray-500">Promoción:</span> <span>−{formatPrice(Number(order.discount))}</span></div>}
                {Number(order.delivery_fee) > 0 && <div className="flex justify-end gap-8"><span className="text-gray-500">Delivery:</span> <span>{formatPrice(Number(order.delivery_fee))}</span></div>}
                <div className="flex justify-end gap-8 font-bold"><span>Total:</span> <span className="text-terracotta">{formatPrice(Number(order.total))}</span></div>
              </div>
            </div>
          )}

          <div>
            <p className="text-sm text-gray-500 mb-2">Cambiar estado</p>
            <div className="flex flex-wrap gap-2">
              {STATUSES.map(s => (
                <button
                  key={s}
                  onClick={() => onStatusChange(order.id, s)}
                  disabled={order.status === s}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                    order.status === s
                      ? 'bg-gray-900 text-white cursor-default'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  {ORDER_STATUS_LABELS[s]}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
