import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import type { Promotion } from '../types';

export function usePromotions(activeOnly = true) {
  const [promotions, setPromotions] = useState<Promotion[]>([]);
  const [loading, setLoading] = useState(true);

  async function fetchPromotions() {
    setLoading(true);
    let query = supabase.from('promotions').select('*').order('created_at', { ascending: false });
    if (activeOnly) {
      query = query.eq('is_active', true);
    }
    const { data } = await query;
    setPromotions(data ?? []);
    setLoading(false);
  }

  useEffect(() => { fetchPromotions(); }, [activeOnly]);

  return { promotions, loading, refetch: fetchPromotions };
}
