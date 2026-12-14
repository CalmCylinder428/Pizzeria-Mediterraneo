import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { formatDate, ORDER_STATUS_LABELS } from '../lib/utils';

interface TrackedOrder {
  order_number: string;
  status: string;
  updated_at: string;
}

export default function OrderStatusPage() {
  const { hash } = useLocation();
  const tracking = hash.slice(1);
  const valid = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(tracking);
  const [refresh, setRefresh] = useState(0);
  const [copyMessage, setCopyMessage] = useState('');
  const [lookup, setLookup] = useState<{ key: string; order: TrackedOrder | null; error: boolean }>();
  const key = `${tracking}:${refresh}`;
  const result = lookup?.key === key ? lookup : undefined;

  useEffect(() => {
    if (!valid) return;
    const controller = new AbortController();
    void supabase.rpc('track_order', { tracking_id: tracking }).abortSignal(controller.signal).then(({ data, error }) => {
      if (!controller.signal.aborted) setLookup({ key, order: data, error: Boolean(error) });
    });
    return () => controller.abort();
  }, [key, tracking, valid]);

  async function copyTrackingLink() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopyMessage('Enlace copiado.');
    } catch {
      setCopyMessage('Puedes copiar el enlace desde la barra de direcciones.');
    }
  }

  return (
    <section className="mx-auto max-w-lg px-4 pb-16 pt-32">
      <div className="space-y-4 rounded-2xl border border-beige bg-white-warm p-6 sm:p-8">
        <h1 className="font-serif text-3xl font-bold">Estado del pedido</h1>
        <div aria-live="polite">
          {!valid ? <p>Abre el enlace privado que recibiste al confirmar el pedido.</p>
            : !result ? <p>Consultando el pedido…</p>
            : result.error ? <p>No pudimos consultar el estado. Intenta actualizar.</p>
            : result.order ? (
              <>
                <p className="text-lg font-bold">{result.order.order_number} · {ORDER_STATUS_LABELS[result.order.status]}</p>
                <p className="mt-1 text-sm">Última actualización {formatDate(result.order.updated_at)}</p>
              </>
            ) : <p>No encontramos un pedido con este enlace.</p>}
        </div>
        {valid && (
          <div className="flex flex-wrap gap-3">
            <button type="button" className="rounded-full bg-brown-cafe px-4 py-2 text-white disabled:opacity-50" disabled={!result} onClick={() => setRefresh(value => value + 1)}>Actualizar estado</button>
            {result?.order && <button type="button" className="rounded-full border border-brown-cafe px-4 py-2" onClick={copyTrackingLink}>Copiar enlace privado</button>}
          </div>
        )}
        {copyMessage && <p role="status">{copyMessage}</p>}
        <Link className="inline-block underline" to="/menu">Volver al menú</Link>
      </div>
    </section>
  );
}
