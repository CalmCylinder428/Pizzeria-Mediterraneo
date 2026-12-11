import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import type { BusinessInfo, BusinessHours, DeliverySettings } from '../types';

export function useBusinessSettings() {
  const [businessInfo, setBusinessInfo] = useState<BusinessInfo | null>(null);
  const [hours, setHours] = useState<BusinessHours | null>(null);
  const [delivery, setDelivery] = useState<DeliverySettings | null>(null);
  const [loading, setLoading] = useState(true);

  async function fetchSettings() {
    const { data } = await supabase
      .from('business_settings')
      .select('*');

    if (data) {
      for (const row of data) {
        switch (row.key) {
          case 'business_info':
            setBusinessInfo(row.value as unknown as BusinessInfo);
            break;
          case 'hours':
            setHours(row.value as unknown as BusinessHours);
            break;
          case 'delivery':
            setDelivery(row.value as unknown as DeliverySettings);
            break;
        }
      }
    }
    setLoading(false);
  }

  useEffect(() => { fetchSettings(); }, []);

  return { businessInfo, hours, delivery, loading, refetch: fetchSettings };
}
