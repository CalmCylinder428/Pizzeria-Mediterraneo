import { useState, useEffect } from 'react';
import { ShoppingBag, Package, DollarSign, Clock, TrendingUp, CheckCircle } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { formatPrice, formatDate, ORDER_STATUS_LABELS, ORDER_STATUS_COLORS } from '../../lib/utils';
import type { Order } from '../../types';

interface Stats {
  totalOrders: number;
  pendingOrders: number;
  completedOrders: number;
  totalRevenue: number;
  totalProducts: number;
}

export default function DashboardPage() {
  const [stats, setStats] = useState<Stats>({ totalOrders: 0, pendingOrders: 0, completedOrders: 0, totalRevenue: 0, totalProducts: 0 });
  const [recentOrders, setRecentOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    async function fetch() {
      const [statsRes, ordersRes, productsRes] = await Promise.all([
        supabase.rpc('admin_order_stats'),
        supabase.from('orders').select('*').order('created_at', { ascending: false }).limit(5),
        supabase.from('products').select('id', { count: 'exact', head: true }),
      ]);

      if (statsRes.error || ordersRes.error || productsRes.error) {
        setError(true);
      } else {
        setRecentOrders(ordersRes.data ?? []);
        setStats({ ...statsRes.data, totalProducts: productsRes.count ?? 0 });
      }
      setLoading(false);
    }
    fetch();
  }, []);

  const statCards = [
    { label: 'Total Pedidos', value: stats.totalOrders, icon: ShoppingBag, color: 'bg-blue-50 text-blue-600' },
    { label: 'Pendientes', value: stats.pendingOrders, icon: Clock, color: 'bg-yellow-50 text-yellow-600' },
    { label: 'Completados', value: stats.completedOrders, icon: CheckCircle, color: 'bg-green-50 text-green-600' },
    { label: 'Ingresos de pedidos completados', value: formatPrice(stats.totalRevenue), icon: DollarSign, color: 'bg-terracotta/10 text-terracotta' },
    { label: 'Productos', value: stats.totalProducts, icon: Package, color: 'bg-purple-50 text-purple-600' },
  ];

  if (error) return <p role="alert">No pudimos cargar el panel. Actualiza la página para reintentar.</p>;

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
          {[1, 2, 3, 4, 5].map(i => (
            <div key={i} className="bg-white rounded-xl p-5 animate-pulse">
              <div className="h-4 bg-gray-200 rounded w-20 mb-3" />
              <div className="h-8 bg-gray-200 rounded w-16" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>

      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        {statCards.map(card => (
          <div key={card.label} className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
            <div className="flex items-center gap-3 mb-2">
              <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${card.color}`}>
                <card.icon size={18} />
              </div>
            </div>
            <p className="text-xs text-gray-500">{card.label}</p>
            <p className="text-xl font-bold text-gray-900 mt-1">{card.value}</p>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100">
        <div className="p-5 border-b border-gray-100 flex items-center gap-2">
          <TrendingUp size={18} className="text-gray-500" />
          <h2 className="font-semibold text-gray-900">Actividad Reciente</h2>
        </div>
        {recentOrders.length === 0 ? (
          <div className="p-8 text-center text-gray-400">No hay pedidos aún</div>
        ) : (
          <div className="divide-y divide-gray-50">
            {recentOrders.map(order => (
              <div key={order.id} className="p-4 flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-sm font-medium text-gray-900">{order.order_number}</span>
                    <span className={`px-2 py-0.5 text-xs rounded-full font-medium ${ORDER_STATUS_COLORS[order.status]}`}>
                      {ORDER_STATUS_LABELS[order.status]}
                    </span>
                  </div>
                  <p className="text-sm text-gray-500 truncate">{order.customer_name} · {order.customer_phone}</p>
                </div>
                <div className="text-right shrink-0">
                  <p className="font-semibold text-gray-900">{formatPrice(Number(order.total))}</p>
                  <p className="text-xs text-gray-400">{formatDate(order.created_at)}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
