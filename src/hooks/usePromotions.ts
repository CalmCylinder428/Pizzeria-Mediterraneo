import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import type { Promotion } from '../types';

export function usePromotions(activeOnly = true) {
  const [promotions, setPromotions] = useState<Promotion[]>([]);
  const [loading, setLoading] = useState(true);

  const [error, setError] = useState<string | null>(null);

  async function fetchPromotions() {
    setLoading(true);
    let query = supabase.from('promotions').select('*').order('created_at', { ascending: false });
    if (activeOnly) {
      const now = new Date().toISOString();
      query = query.eq('is_active', true)
        .or(`start_date.is.null,start_date.lte.${now}`)
        .or(`end_date.is.null,end_date.gte.${now}`);
    }
    const { data, error } = await query;
    setError(error ? 'No pudimos cargar las promociones. Intenta de nuevo.' : null);
    setPromotions(data ?? []);
    setLoading(false);
  }

  useEffect(() => { fetchPromotions(); }, [activeOnly]);

  return { promotions, loading, error, refetch: fetchPromotions };
}
