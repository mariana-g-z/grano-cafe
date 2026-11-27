import { useState } from 'react';
import { useMediaQuery } from '../hooks/useMediaQuery';
import type { Product } from '../types';

interface Props {
  products: Product[];
  onToggle: (product: Product) => Promise<void>;
}

// El operador marca agotados; el cliente lo ve en su menú en menos de 5 s.
export default function AvailabilityPanel({ products, onToggle }: Props) {
  const wide = useMediaQuery('(min-width: 1100px)');
  const [busy, setBusy] = useState<Set<number>>(new Set());

  async function toggle(p: Product) {
    setBusy((s) => new Set(s).add(p.id));
    try {
      await onToggle(p);
    } finally {
      setBusy((s) => {
        const next = new Set(s);
        next.delete(p.id);
        return next;
      });
    }
  }

  const soldOut = products.filter((p) => p.soldOut).length;
  return (
    <details className="avail" open={wide} key={String(wide)}>
      <summary className="avail__summary">
        Disponibilidad {soldOut > 0 && <span className="avail__count">{soldOut} agotado{soldOut > 1 ? 's' : ''}</span>}
      </summary>
      <ul className="avail__list">
        {products.map((p) => (
          <li key={p.id} className="avail__item">
            <span className="avail__name clamp-2" title={p.name}>{p.name}</span>
            <button
              type="button" role="switch" aria-checked={!p.soldOut} disabled={busy.has(p.id)}
              className={`switch${p.soldOut ? '' : ' is-on'}`} onClick={() => toggle(p)}
              aria-label={`${p.name}: ${p.soldOut ? 'agotado' : 'disponible'}`}
            >
              <span className="switch__label">{p.soldOut ? 'Agotado' : 'Disponible'}</span>
              <span className="switch__knob" aria-hidden="true" />
            </button>
          </li>
        ))}
      </ul>
    </details>
  );
}
