import { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, Save, X } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import type { Category } from '../../types';
import toast from 'react-hot-toast';

export default function CategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<string | null>(null);
  const [form, setForm] = useState({ name: '', description: '', sort_order: 0 });

  async function fetch() {
    setLoading(true);
    const { data } = await supabase.from('categories').select('*').order('sort_order');
    setCategories(data ?? []);
    setLoading(false);
  }

  useEffect(() => { fetch(); }, []);

  function openNew() {
    setForm({ name: '', description: '', sort_order: categories.length });
    setEditing('new');
  }

  function openEdit(c: Category) {
    setForm({ name: c.name, description: c.description ?? '', sort_order: c.sort_order });
    setEditing(c.id);
  }

  async function handleSave() {
    if (!form.name.trim()) { toast.error('El nombre es obligatorio'); return; }
    const slug = categories.find(category => category.id === editing)?.slug
      ?? form.name.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    if (!slug) { toast.error('Ingresa un nombre con letras o números.'); return; }
    const data = { name: form.name.trim(), slug, description: form.description.trim() || null, sort_order: form.sort_order };

    if (editing === 'new') {
      const { error } = await supabase.from('categories').insert(data);
      if (error) { toast.error(error.message); return; }
      toast.success('Categoría creada');
    } else {
      const { error } = await supabase.from('categories').update(data).eq('id', editing);
      if (error) { toast.error(error.message); return; }
      toast.success('Categoría actualizada');
    }
    setEditing(null);
    fetch();
  }

  async function handleDelete(id: string) {
    if (!confirm('¿Eliminar esta categoría? Para eliminarla, primero reasigna sus productos.')) return;
    const { error } = await supabase.from('categories').delete().eq('id', id);
    if (error?.code === '23503') toast.error('Reasigna los productos de esta categoría antes de eliminarla.');
    else if (error) toast.error(error.message);
    else { toast.success('Categoría eliminada'); fetch(); }
  }

  return (
    <div className="w-full space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Categorías</h1>
        <button onClick={openNew} className="px-4 py-2 bg-terracotta text-white rounded-lg text-sm font-medium hover:bg-terracotta/90 flex items-center gap-2"><Plus size={16} /> Nueva</button>
      </div>

      {editing && (
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold">{editing === 'new' ? 'Nueva Categoría' : 'Editar Categoría'}</h2>
            <button onClick={() => setEditing(null)} className="p-1 text-gray-400"><X size={18} /></button>
          </div>
          <input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} placeholder="Nombre" className="w-full px-3 py-2 border border-gray-300 rounded-lg" />
          <textarea value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} placeholder="Descripción" rows={2} className="w-full px-3 py-2 border border-gray-300 rounded-lg resize-none" />
          <input type="number" value={form.sort_order} onChange={e => setForm(f => ({ ...f, sort_order: Number(e.target.value) }))} placeholder="Orden" className="w-24 px-3 py-2 border border-gray-300 rounded-lg" />
          <div className="flex justify-end gap-3">
            <button onClick={() => setEditing(null)} className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg text-sm">Cancelar</button>
            <button onClick={handleSave} className="px-4 py-2 bg-terracotta text-white rounded-lg text-sm flex items-center gap-2"><Save size={14} /> Guardar</button>
          </div>
        </div>
      )}

      {loading ? (
        <div className="space-y-2">{[1, 2, 3].map(i => <div key={i} className="h-14 bg-white rounded-xl animate-pulse" />)}</div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 divide-y divide-gray-50">
          {categories.map(c => (
            <div key={c.id} className="p-4 flex items-center justify-between gap-4">
              <div className="min-w-0 wrap-break-word">
                <p className="font-medium text-gray-900">{c.name}</p>
                {c.description && <p className="text-sm text-gray-500">{c.description}</p>}
              </div>
              <div className="flex gap-2 shrink-0">
                <button onClick={() => openEdit(c)} className="p-1.5 text-gray-500 hover:text-blue-600"><Edit2 size={16} /></button>
                <button onClick={() => handleDelete(c.id)} className="p-1.5 text-gray-500 hover:text-red-600"><Trash2 size={16} /></button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
