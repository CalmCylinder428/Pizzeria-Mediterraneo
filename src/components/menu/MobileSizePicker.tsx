import { useId, useRef } from 'react';
import { Check, ChevronDown, X } from 'lucide-react';
import type { ProductSize } from '../../types';
import { formatPrice } from '../../lib/utils';

export default function MobileSizePicker({ productName, sizes, selected, onSelect }: {
  productName: string;
  sizes: ProductSize[];
  selected?: ProductSize;
  onSelect: (id: string) => void;
}) {
  const panel = useRef<HTMLDialogElement>(null);
  const id = useId();

  return (
    <div className="sm:hidden">
      <button type="button" aria-haspopup="dialog"
        aria-label={`Tamaño de ${productName}: ${selected?.name ?? 'Elegir tamaño'}`}
        className="flex min-h-10 w-full items-center justify-between gap-1.5 rounded-lg border border-brown-cafe/25 bg-white-warm px-2.5 text-left text-xs font-medium text-brown-dark transition-colors hover:border-terracotta focus-visible:outline-2 focus-visible:outline-terracotta"
        onClick={() => panel.current?.showModal()}
      >
        <span className="truncate">{selected?.name ?? 'Elegir tamaño'}</span>
        <ChevronDown size={15} aria-hidden="true" className="shrink-0 text-brown-cafe" />
      </button>

      <dialog ref={panel} aria-labelledby={id}
        className="fixed inset-x-0 top-auto bottom-0 mx-auto mb-0 max-h-[85dvh] w-full max-w-md overflow-y-auto rounded-t-2xl border border-beige bg-white-warm p-0 text-brown-dark shadow-2xl backdrop:bg-brown-dark/60"
        onClick={event => { if (event.target === event.currentTarget) panel.current?.close(); }}
      >
        <div className="space-y-4 p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 id={id} className="font-serif text-2xl font-semibold">Elegí el tamaño</h2>
              <p className="mt-1 text-sm text-brown-cafe">{productName}</p>
            </div>
            <button type="button" aria-label="Cerrar tamaños" className="grid size-10 shrink-0 place-items-center rounded-full border border-beige hover:bg-cream"
              onClick={() => panel.current?.close()}>
              <X size={18} aria-hidden="true" />
            </button>
          </div>
          <div className="grid gap-2">
            {sizes.map(size => (
              <button key={size.id} type="button" aria-pressed={size.id === selected?.id}
                className="flex min-h-12 items-center justify-between gap-2 rounded-xl border border-beige px-3 text-sm hover:bg-cream aria-pressed:border-terracotta aria-pressed:bg-cream"
                onClick={() => { onSelect(size.id); panel.current?.close(); }}
              >
                <span className="flex items-center gap-2">
                  {size.id === selected?.id && <Check size={16} aria-hidden="true" className="text-brown-cafe" />}
                  {size.name}
                </span>
                <span className="shrink-0 font-semibold text-brown-cafe">{formatPrice(size.price)}</span>
              </button>
            ))}
          </div>
        </div>
      </dialog>
    </div>
  );
}
