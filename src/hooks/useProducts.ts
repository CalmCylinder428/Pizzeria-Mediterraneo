import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import type { Product, Category, ProductSize } from '../types';

export function useCategories() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase
      .from('categories')
      .select('*')
      .eq('is_active', true)
      .order('sort_order')
      .then(({ data }) => {
        setCategories(data ?? []);
        setLoading(false);
      });
  }, []);

  return { categories, loading };
}

export function useProducts(categorySlug?: string) {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    setError(null);
    setLoading(true);
    let query = supabase
      .from('products')
      .select('*, category:categories(*), sizes:product_sizes(*)')
      .eq('is_active', true)
      .order('sort_order');

    if (categorySlug) {
      query = query.eq('category.slug', categorySlug);
    }

    query.abortSignal(controller.signal).then(({ data, error }) => {
      if (controller.signal.aborted) return;
      if (error) setError('No pudimos cargar el menú. Actualiza la página para volver a intentar.');
      const filtered = categorySlug
        ? (data ?? []).filter(p => p.category?.slug === categorySlug)
        : (data ?? []);
      const sorted = filtered.map(p => ({
        ...p,
        sizes: (p.sizes as ProductSize[])
          ?.filter(s => s.is_active)
          .sort((a, b) => a.sort_order - b.sort_order),
      }));
      setProducts(sorted);
      setLoading(false);
    });
    return () => controller.abort();
  }, [categorySlug]);

  return { products, loading, error };
}

export function useAllProducts() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  async function fetchProducts() {
    setLoading(true);
    const { data } = await supabase
      .from('products')
      .select('*, category:categories(*), sizes:product_sizes(*)')
      .order('sort_order');
    setProducts(data ?? []);
    setLoading(false);
  }

  useEffect(() => { fetchProducts(); }, []);

  return { products, loading, refetch: fetchProducts };
}
