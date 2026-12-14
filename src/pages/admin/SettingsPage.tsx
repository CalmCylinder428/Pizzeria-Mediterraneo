import { useState, useEffect } from 'react';
import { Save, Loader2 } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useBusinessSettings } from '../../hooks/useBusinessSettings';
import { DAY_LABELS } from '../../lib/utils';
import type { BusinessInfo, BusinessHours, DeliverySettings } from '../../types';
import toast from 'react-hot-toast';

export default function SettingsPage() {
  const { businessInfo, hours, delivery, loading, refetch } = useBusinessSettings();
  const [info, setInfo] = useState<BusinessInfo>({ name: '', phone: '', whatsapp_link: '', address: '', description: '' });
  const [h, setH] = useState<BusinessHours | null>(null);
  const [del, setDel] = useState<DeliverySettings>({ is_available: true, fee: 0, min_order: 0, estimated_time: '', zone_description: '' });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (businessInfo) setInfo(businessInfo);
    if (hours) setH(hours);
    if (delivery) setDel(delivery);
  }, [businessInfo, hours, delivery]);

  async function handleSave() {
    if (!Number.isSafeInteger(del.fee) || !Number.isSafeInteger(del.min_order) || del.fee < 0 || del.min_order < 0) {
      toast.error('La tarifa y el pedido mínimo deben ser importes válidos en guaraníes.');
      return;
    }
    if (info.whatsapp_link && !/^https:\/\/wa\.me\/[1-9]\d{7,14}$/.test(info.whatsapp_link.trim())) {
      toast.error('Usa un enlace de WhatsApp como https://wa.me/595982710165.');
      return;
    }
    setSaving(true);
    try {
      const rows = [
        { key: 'business_info', value: { ...info, whatsapp_link: info.whatsapp_link.trim() } },
        { key: 'delivery', value: del },
        ...(h ? [{ key: 'hours', value: h }] : []),
      ];
      const { error } = await supabase.from('business_settings').upsert(rows, { onConflict: 'key' });
      if (error) throw error;
      toast.success('Configuración guardada');
      refetch();
    } catch {
      toast.error('Error al guardar');
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <div className="animate-pulse space-y-4">{[1, 2, 3].map(i => <div key={i} className="h-32 bg-white rounded-xl" />)}</div>;

  return (
    <div className="max-w-2xl space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Configuración del Negocio</h1>

      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 space-y-4">
        <h2 className="font-semibold text-gray-900">Información General</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Nombre</label>
            <input value={info.name} onChange={e => setInfo(i => ({ ...i, name: e.target.value }))} className="w-full px-3 py-2 border border-gray-300 rounded-lg" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Teléfono</label>
            <input value={info.phone} onChange={e => setInfo(i => ({ ...i, phone: e.target.value }))} className="w-full px-3 py-2 border border-gray-300 rounded-lg" />
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Dirección</label>
          <input value={info.address} onChange={e => setInfo(i => ({ ...i, address: e.target.value }))} className="w-full px-3 py-2 border border-gray-300 rounded-lg" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Descripción</label>
          <textarea value={info.description} onChange={e => setInfo(i => ({ ...i, description: e.target.value }))} rows={3} className="w-full px-3 py-2 border border-gray-300 rounded-lg resize-none" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Link de WhatsApp</label>
          <input value={info.whatsapp_link} onChange={e => setInfo(i => ({ ...i, whatsapp_link: e.target.value }))} className="w-full px-3 py-2 border border-gray-300 rounded-lg" />
        </div>
      </div>

      {h && (
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 space-y-4">
          <h2 className="font-semibold text-gray-900">Horarios</h2>
          {(Object.keys(h) as Array<keyof BusinessHours>).map(day => (
            <div key={day} className="flex items-center gap-4 py-1">
              <label className="flex items-center gap-2 w-28 shrink-0">
                <input type="checkbox" checked={h[day].is_open} onChange={e => setH(prev => prev ? { ...prev, [day]: { ...prev[day], is_open: e.target.checked } } : prev)} className="rounded border-gray-300 text-terracotta" />
                <span className="text-sm">{DAY_LABELS[day]}</span>
              </label>
              <input type="time" value={h[day].open} onChange={e => setH(prev => prev ? { ...prev, [day]: { ...prev[day], open: e.target.value } } : prev)} disabled={!h[day].is_open} className="px-2 py-1 border border-gray-300 rounded text-sm disabled:opacity-30" />
              <span className="text-gray-400">-</span>
              <input type="time" value={h[day].close} onChange={e => setH(prev => prev ? { ...prev, [day]: { ...prev[day], close: e.target.value } } : prev)} disabled={!h[day].is_open} className="px-2 py-1 border border-gray-300 rounded text-sm disabled:opacity-30" />
            </div>
          ))}
        </div>
      )}

      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 space-y-4">
        <h2 className="font-semibold text-gray-900">Delivery</h2>
        <label className="flex items-center gap-2">
          <input type="checkbox" checked={del.is_available} onChange={e => setDel(d => ({ ...d, is_available: e.target.checked }))} className="rounded border-gray-300 text-terracotta" />
          <span className="text-sm">Delivery disponible</span>
        </label>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Costo de delivery</label>
            <input type="number" value={del.fee} onChange={e => setDel(d => ({ ...d, fee: Number(e.target.value) }))} className="w-full px-3 py-2 border border-gray-300 rounded-lg" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Tiempo estimado</label>
            <input value={del.estimated_time} onChange={e => setDel(d => ({ ...d, estimated_time: e.target.value }))} className="w-full px-3 py-2 border border-gray-300 rounded-lg" placeholder="30-45 min" />
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Zona de cobertura</label>
          <input value={del.zone_description} onChange={e => setDel(d => ({ ...d, zone_description: e.target.value }))} className="w-full px-3 py-2 border border-gray-300 rounded-lg" />
        </div>
      </div>

      <button onClick={handleSave} disabled={saving} className="w-full py-3 bg-terracotta text-white rounded-xl font-medium hover:bg-terracotta/90 transition-colors disabled:opacity-50 flex items-center justify-center gap-2">
        {saving ? <Loader2 size={18} className="animate-spin" /> : <Save size={18} />}
        {saving ? 'Guardando...' : 'Guardar Configuración'}
      </button>
    </div>
  );
}
