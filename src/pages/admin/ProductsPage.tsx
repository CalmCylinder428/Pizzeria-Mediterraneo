import CatalogImage from '../../components/common/CatalogImage';
import { getPizzaImage } from '../../lib/pizzaImages';
import { useState } from 'react';
import { Plus, Edit2, Trash2, Eye, EyeOff, RefreshCw, X, Save } from 'lucide-react';
import { useAllProducts } from '../../hooks/useProducts';
import { useCategories } from '../../hooks/useProducts';
import { supabase } from '../../lib/supabase';
import { formatPrice } from '../../lib/utils';
import type { Product, ProductSize } from '../../types';
import toast from 'react-hot-toast';

interface ProductForm {
  name: string;
  slug: string;
  description: string;
  ingredients: string;
  image_url: string;
  category_id: string;
  is_active: boolean;
  is_featured: boolean;
  sizes: { id?: string; name: string; price: number; sort_order: number; is_active: boolean }[];
}

const emptyForm: ProductForm = { name: '', slug: '', description: '', ingredients: '', image_url: '', category_id: '', is_active: true, is_featured: false, sizes: [] };

export default function ProductsPage() {
  const { products, loading, refetch } = useAllProducts();
  const { categories } = useCategories();
  const [editing, setEditing] = useState<string | null>(null);
  const [form, setForm] = useState<ProductForm>(emptyForm);
  const [saving, setSaving] = useState(false);

  function openNew() {
    setForm({ ...emptyForm, category_id: categories[0]?.id ?? '' });
    setEditing('new');
  }

  function openEdit(p: Product) {
    setForm({
      name: p.name,
      slug: p.slug,
      description: p.description ?? '',
      ingredients: p.ingredients ?? '',
      image_url: p.image_url ?? '',
      category_id: p.category_id,
      is_active: p.is_active,
      is_featured: p.is_featured,
      sizes: (p.sizes ?? []).map(s => ({ id: s.id, name: s.name, price: s.price, sort_order: s.sort_order, is_active: s.is_active })),
    });
    setEditing(p.id);
  }

  function addSize() {
    setForm(f => ({ ...f, sizes: [...f.sizes, { name: '', price: 0, sort_order: f.sizes.length, is_active: true }] }));
  }

  function removeSize(index: number) {
    setForm(f => ({ ...f, sizes: f.sizes.filter((_, i) => i !== index) }));
  }

  function updateSize(index: number, field: string, value: string | number | boolean) {
    setForm(f => ({ ...f, sizes: f.sizes.map((s, i) => i === index ? { ...s, [field]: value } : s) }));
  }

  async function handleSave() {
    if (!form.name.trim() || !form.category_id) {
      toast.error('Nombre y categoría son obligatorios');
      return;
    }
    if (form.sizes.some(size => !size.name.trim() || !Number.isSafeInteger(size.price) || size.price < 0)) {
      toast.error('Cada tamaño necesita un nombre y un precio en guaraníes.');
      return;
    }
    setSaving(true);
    try {
      const slug = form.slug || form.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
      const productData = {
        name: form.name.trim(),
        slug,
        description: form.description.trim() || null,
        ingredients: form.ingredients.trim() || null,
        image_url: form.image_url.trim() || null,
        category_id: form.category_id,
        is_active: form.is_active,
        is_featured: form.is_featured,
      };

      const { error } = await supabase.rpc('save_product', {
        product_id: editing === 'new' ? null : editing,
        details: productData,
        sizes: form.sizes.map((size, index) => ({ ...size, sort_order: index })),
      });
      if (error) {
        toast.error(error.code === '23505' ? 'Ya existe un producto con ese identificador.' : error.message);
        return;
      }

      toast.success(editing === 'new' ? 'Producto creado' : 'Producto actualizado');
      setEditing(null);
      refetch();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Error al guardar');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm('¿Eliminar este producto?')) return;
    const { error } = await supabase.from('products').delete().eq('id', id);
    if (error?.code === '23503') toast.error('El producto tiene pedidos asociados. Puedes desactivarlo para conservar el historial.');
    else if (error) toast.error(error.message);
    else { toast.success('Producto eliminado'); refetch(); }
  }

  async function toggleActive(id: string, current: boolean) {
    const { error } = await supabase.from('products').update({ is_active: !current }).eq('id', id);
    if (error) { toast.error(error.message); return; }
    refetch();
  }

  if (editing) {
    return (
      <div className="max-w-2xl space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-brown-dark">{editing === 'new' ? 'Nuevo Producto' : 'Editar Producto'}</h1>
          <button onClick={() => setEditing(null)} className="p-2 text-brown-cafe/60 hover:text-brown-dark"><X size={20} /></button>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-sm border border-beige/60 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-brown-cafe mb-1">Nombre *</label>
              <input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} className="w-full px-3 py-2 border border-beige rounded-lg focus:ring-2 focus:ring-terracotta/30 focus:border-terracotta" />
            </div>
            <div>
              <label className="block text-sm font-medium text-brown-cafe mb-1">Categoría *</label>
              <select value={form.category_id} onChange={e => setForm(f => ({ ...f, category_id: e.target.value }))} className="w-full px-3 py-2 border border-beige rounded-lg focus:ring-2 focus:ring-terracotta/30 focus:border-terracotta">
                {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-brown-cafe mb-1">Descripción</label>
            <textarea value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} rows={2} className="w-full px-3 py-2 border border-beige rounded-lg focus:ring-2 focus:ring-terracotta/30 focus:border-terracotta resize-none" />
          </div>
          <div>
            <label className="block text-sm font-medium text-brown-cafe mb-1">Ingredientes</label>
            <input value={form.ingredients} onChange={e => setForm(f => ({ ...f, ingredients: e.target.value }))} className="w-full px-3 py-2 border border-beige rounded-lg focus:ring-2 focus:ring-terracotta/30 focus:border-terracotta" />
          </div>
          <div>
            <label className="block text-sm font-medium text-brown-cafe mb-1">URL de Imagen</label>
            <input value={form.image_url} onChange={e => setForm(f => ({ ...f, image_url: e.target.value }))} className="w-full px-3 py-2 border border-beige rounded-lg focus:ring-2 focus:ring-terracotta/30 focus:border-terracotta" placeholder="https://..." />
          </div>
          <div className="flex gap-4">
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={form.is_active} onChange={e => setForm(f => ({ ...f, is_active: e.target.checked }))} className="rounded border-beige text-terracotta focus:ring-terracotta" />
              <span className="text-sm">Activo</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={form.is_featured} onChange={e => setForm(f => ({ ...f, is_featured: e.target.checked }))} className="rounded border-beige text-terracotta focus:ring-terracotta" />
              <span className="text-sm">Destacado</span>
            </label>
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-sm border border-beige/60 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold text-brown-dark">Tamaños y Precios</h2>
            <button onClick={addSize} className="text-sm text-terracotta hover:text-terracotta/80 flex items-center gap-1"><Plus size={16} /> Agregar</button>
          </div>
          {form.sizes.map((size, i) => (
            <div key={size.id ?? i} className="flex flex-wrap items-center gap-3 p-3 bg-white-warm rounded-lg">
              <input value={size.name} onChange={e => updateSize(i, 'name', e.target.value)} aria-label="Nombre del tamaño" placeholder="Nombre" className="min-w-24 flex-1 px-3 py-1.5 border border-beige rounded text-sm" />
              <input aria-label="Precio en guaraníes" type="number" min={0} value={size.price} onChange={e => updateSize(i, 'price', Number(e.target.value))} placeholder="Precio" className="w-28 px-3 py-1.5 border border-beige rounded text-sm" />
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={size.is_active} onChange={event => updateSize(i, 'is_active', event.target.checked)} />
                Disponible
              </label>
              <button aria-label={`Quitar tamaño ${size.name}`} onClick={() => removeSize(i)} className="p-1 text-red-400 hover:text-red-600"><Trash2 size={16} /></button>
            </div>
          ))}
          {form.sizes.length === 0 && <p className="text-sm text-brown-cafe/40 text-center py-4">Sin tamaños configurados</p>}
        </div>

        <div className="flex justify-end gap-3">
          <button onClick={() => setEditing(null)} className="px-5 py-2.5 text-brown-cafe bg-cream hover:bg-beige rounded-lg font-medium transition-colors">Cancelar</button>
          <button onClick={handleSave} disabled={saving} className="px-5 py-2.5 bg-terracotta text-white rounded-lg font-medium hover:bg-terracotta/90 transition-colors disabled:opacity-50 flex items-center gap-2">
            <Save size={16} /> {saving ? 'Guardando...' : 'Guardar'}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-brown-dark">Productos</h1>
        <div className="flex items-center gap-2">
          <button onClick={refetch} className="p-2 text-brown-cafe/60 hover:text-brown-dark hover:bg-cream rounded-lg"><RefreshCw size={18} className={loading ? 'animate-spin' : ''} /></button>
          <button onClick={openNew} className="px-4 py-2 bg-terracotta text-white rounded-lg text-sm font-medium hover:bg-terracotta/90 flex items-center gap-2"><Plus size={16} /> Nuevo</button>
        </div>
      </div>

      {loading ? (
        <div className="space-y-3">{[1, 2, 3].map(i => <div key={i} className="bg-white rounded-xl p-5 animate-pulse h-16" />)}</div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm border border-beige/60 divide-y divide-beige/30">
          {products.map(p => (
            <div key={p.id} className="p-4 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-12 h-12 bg-cream rounded-lg overflow-hidden shrink-0">
                  <CatalogImage url={p.image_url} fallback={getPizzaImage(p.slug)} alt="" />
                </div>
                <div className="min-w-0">
                  <p className="font-medium text-brown-dark truncate">{p.name}</p>
                  <p className="text-xs text-brown-cafe/60">{(p.category as any)?.name} · {(p.sizes as ProductSize[])?.length ?? 0} tamaños</p>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button onClick={() => toggleActive(p.id, p.is_active)} className={`p-1.5 rounded ${p.is_active ? 'text-green-600' : 'text-beige'}`} title={p.is_active ? 'Desactivar' : 'Activar'}>
                  {p.is_active ? <Eye size={16} /> : <EyeOff size={16} />}
                </button>
                <button onClick={() => openEdit(p)} className="p-1.5 text-brown-cafe/60 hover:text-blue-600 rounded"><Edit2 size={16} /></button>
                <button onClick={() => handleDelete(p.id)} className="p-1.5 text-brown-cafe/60 hover:text-red-600 rounded"><Trash2 size={16} /></button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
