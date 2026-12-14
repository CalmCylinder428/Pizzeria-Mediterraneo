import { useState } from 'react';
import { Plus, Edit2, Trash2, Save, X, Eye, EyeOff } from 'lucide-react';
import { usePromotions } from '../../hooks/usePromotions';
import { supabase } from '../../lib/supabase';
import type { Promotion } from '../../types';
import toast from 'react-hot-toast';

interface PromoForm {
  title: string;
  description: string;
  image_url: string;
  discount_type: string;
  discount_value: number;
  start_date: string;
  end_date: string;
  is_active: boolean;
}

const asuncionDate = new Intl.DateTimeFormat('sv-SE', { timeZone: 'America/Asuncion' });

const emptyForm: PromoForm = { title: '', description: '', image_url: '', discount_type: 'percentage', discount_value: 0, start_date: '', end_date: '', is_active: true };

export default function AdminPromotionsPage() {
  const { promotions, loading, error, refetch } = usePromotions(false);
  const [editing, setEditing] = useState<string | null>(null);
  const [form, setForm] = useState<PromoForm>(emptyForm);
  const [saving, setSaving] = useState(false);

  function openNew() { setForm(emptyForm); setEditing('new'); }

  function openEdit(p: Promotion) {
    setForm({
      title: p.title,
      description: p.description ?? '',
      image_url: p.image_url ?? '',
      discount_type: p.discount_type ?? 'special',
      discount_value: p.discount_value ?? 0,
      start_date: p.start_date ? asuncionDate.format(new Date(p.start_date)) : '',
      end_date: p.end_date ? asuncionDate.format(new Date(p.end_date)) : '',
      is_active: p.is_active,
    });
    setEditing(p.id);
  }

  async function handleSave() {
    if (!form.title.trim()) { toast.error('El título es obligatorio'); return; }
    if (form.start_date && form.end_date && form.start_date > form.end_date) {
      toast.error('La fecha final debe ser igual o posterior a la fecha inicial.');
      return;
    }
    if (form.discount_type !== 'special' && (!Number.isSafeInteger(form.discount_value) || form.discount_value <= 0
      || (form.discount_type === 'percentage' && form.discount_value > 100))) {
      toast.error('Ingresa un descuento válido.');
      return;
    }
    setSaving(true);
    const data = {
      title: form.title.trim(),
      description: form.description.trim() || null,
      image_url: form.image_url.trim() || null,
      discount_type: form.discount_type || null,
      discount_value: form.discount_type === 'special' ? null : form.discount_value,
      start_date: form.start_date ? `${form.start_date}T00:00:00-03:00` : null,
      end_date: form.end_date ? `${form.end_date}T23:59:59.999-03:00` : null,
      is_active: form.is_active,
    };
    if (editing === 'new') {
      const { error } = await supabase.from('promotions').insert(data);
      if (error) { toast.error(error.message); setSaving(false); return; }
      toast.success('Promoción creada');
    } else {
      const { error } = await supabase.from('promotions').update(data).eq('id', editing);
      if (error) { toast.error(error.message); setSaving(false); return; }
      toast.success('Promoción actualizada');
    }
    setSaving(false);
    setEditing(null);
    refetch();
  }

  async function handleDelete(id: string) {
    if (!confirm('¿Eliminar esta promoción?')) return;
    const { error } = await supabase.from('promotions').delete().eq('id', id);
    if (error) toast.error(error.message);
    else { toast.success('Eliminada'); refetch(); }
  }

  async function toggleActive(id: string, current: boolean) {
    const { error } = await supabase.from('promotions').update({ is_active: !current }).eq('id', id);
    if (error) { toast.error(error.message); return; }
    refetch();
  }

  if (editing) {
    return (
      <div className="w-full space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-gray-900">{editing === 'new' ? 'Nueva Promoción' : 'Editar Promoción'}</h1>
          <button onClick={() => setEditing(null)} className="p-2 text-gray-500"><X size={20} /></button>
        </div>
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Título *</label>
            <input value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} className="w-full px-3 py-2 border border-gray-300 rounded-lg" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Descripción</label>
            <textarea value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} rows={3} className="w-full px-3 py-2 border border-gray-300 rounded-lg resize-none" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">URL de Imagen</label>
            <input value={form.image_url} onChange={e => setForm(f => ({ ...f, image_url: e.target.value }))} className="w-full px-3 py-2 border border-gray-300 rounded-lg" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Tipo de descuento</label>
              <select value={form.discount_type} onChange={e => setForm(f => ({ ...f, discount_type: e.target.value }))} className="w-full px-3 py-2 border border-gray-300 rounded-lg">
                <option value="percentage">Porcentaje</option>
                <option value="fixed">Monto fijo</option>
                <option value="special">Especial</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Valor</label>
              <input type="number" min={0} disabled={form.discount_type === 'special'} value={form.discount_value} onChange={e => setForm(f => ({ ...f, discount_value: Number(e.target.value) }))} className="w-full px-3 py-2 border border-gray-300 rounded-lg" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Fecha inicio</label>
              <input type="date" value={form.start_date} onChange={e => setForm(f => ({ ...f, start_date: e.target.value }))} className="w-full px-3 py-2 border border-gray-300 rounded-lg" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Fecha fin</label>
              <input type="date" value={form.end_date} onChange={e => setForm(f => ({ ...f, end_date: e.target.value }))} className="w-full px-3 py-2 border border-gray-300 rounded-lg" />
            </div>
          </div>
          <label className="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={form.is_active} onChange={e => setForm(f => ({ ...f, is_active: e.target.checked }))} className="rounded border-gray-300 text-terracotta focus:ring-terracotta" />
            <span className="text-sm">Activa</span>
          </label>
        </div>
        <div className="flex justify-end gap-3">
          <button onClick={() => setEditing(null)} className="px-5 py-2.5 text-gray-700 bg-gray-100 rounded-lg font-medium">Cancelar</button>
          <button onClick={handleSave} disabled={saving} className="px-5 py-2.5 bg-terracotta text-white rounded-lg font-medium flex items-center gap-2"><Save size={16} /> {saving ? 'Guardando...' : 'Guardar'}</button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Promociones</h1>
        <button onClick={openNew} className="px-4 py-2 bg-terracotta text-white rounded-lg text-sm font-medium hover:bg-terracotta/90 flex items-center gap-2"><Plus size={16} /> Nueva</button>
      </div>

      {loading ? (
        <div className="space-y-3">{[1, 2, 3].map(i => <div key={i} className="h-16 bg-white rounded-xl animate-pulse" />)}</div>
      ) : error ? <p role="alert">{error}</p> : promotions.length === 0 ? (
        <div className="bg-white rounded-xl p-12 text-center text-gray-400">No hay promociones</div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 divide-y divide-gray-50">
          {promotions.map(p => (
            <div key={p.id} className="p-4 flex items-center justify-between gap-4">
              <div className="min-w-0">
                <p className="wrap-break-word font-medium text-gray-900">{p.title}</p>
                {p.description && <p className="text-sm text-gray-600 wrap-break-word">{p.description}</p>}
              </div>
              <div className="flex gap-2 shrink-0">
                <button onClick={() => toggleActive(p.id, p.is_active)} className={p.is_active ? 'text-green-600' : 'text-gray-300'} title={p.is_active ? 'Desactivar' : 'Activar'}>{p.is_active ? <Eye size={16} /> : <EyeOff size={16} />}</button>
                <button onClick={() => openEdit(p)} className="p-1.5 text-gray-500 hover:text-blue-600"><Edit2 size={16} /></button>
                <button onClick={() => handleDelete(p.id)} className="p-1.5 text-gray-500 hover:text-red-600"><Trash2 size={16} /></button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
