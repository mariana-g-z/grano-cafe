import { useState } from 'react';
import StatusPill from './StatusPill';
import { KITCHEN_ACTION_LABEL, KITCHEN_STATUS_LABEL, LATE_MINUTES, WARN_MINUTES, minutesSince, nextStatus } from '../lib/orders';
import { formatElapsed, formatMoney, formatStamp } from '../lib/format';
import type { EnrichedOrder } from '../types';

interface Props {
  order: EnrichedOrder;
  now: number;
  isNext: boolean;
  onAdvance: (order: EnrichedOrder) => Promise<void>;
}

export default function KitchenOrderCard({ order, now, isNext, onAdvance }: Props) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const action = KITCHEN_ACTION_LABEL[order.status];
  const to = nextStatus(order.status);
  const withNotes = order.lines.filter((l) => l.notes);
  const single = order.lines.length === 1;

  // Urgencia: solo para lo que aún no está listo.
  const waiting = order.status === 'recibido' || order.status === 'preparando';
  const minutes = minutesSince(order.createdDate, now);
  const urgency = !waiting ? 'ok' : minutes >= LATE_MINUTES ? 'late' : minutes >= WARN_MINUTES ? 'warn' : 'ok';

  async function advance() {
    setBusy(true);
    setError('');
    try {
      await onAdvance(order);
    } catch {
      setError('No se pudo cambiar el estado. Intenta de nuevo.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <li className={`k-order k-order--${order.status}`}>
      <article className="k-card" aria-label={`Pedido ${order.id}`}>
        <header className="k-card__head">
          {isNext && <p className="k-card__next">Sigue este</p>}
          <p className="k-card__row">
            <span className="k-card__label">Número de Pedido</span>
            <span className="k-card__number">{order.id}</span>
          </p>
          <div className="k-card__row k-card__meta">
            <p>Creado hace<br /><strong className={`k-elapsed k-elapsed--${urgency}`}>{formatElapsed(order.createdDate, now)}</strong></p>
            <time dateTime={order.createdAt}>{formatStamp(order.createdDate)}</time>
          </div>
          <p className="k-card__customer clamp-2" title={order.customer}>
            <span className="visually-hidden">Cliente: </span>{order.customer}
          </p>
        </header>

        <div className="k-card__body">
          <ul className="k-lines">
            {order.lines.map((l) => (
              <li key={l.key} className="k-line">
                <span className="k-line__qty">{l.qty}×</span>
                <span className="k-line__name wrap">{l.name}</span>
                <span className="k-line__cat">{l.category}</span>
              </li>
            ))}
          </ul>
          <p className="k-total">Total {formatMoney(order.total)}</p>

          <div className="k-notes">
            <p className="k-notes__label">Notas:</p>
            {withNotes.length === 0 ? (
              <p className="k-notes__empty">—</p>
            ) : (
              withNotes.map((l) => (
                <p key={l.key} className="k-notes__text wrap">
                  {single ? l.notes : <><strong>{l.name}:</strong> {l.notes}</>}
                </p>
              ))
            )}
          </div>

          <footer className="k-card__foot">
            <span className="k-card__state">Estado</span>
            <StatusPill kind={order.status} large>{KITCHEN_STATUS_LABEL[order.status] ?? order.status}</StatusPill>
          </footer>
        </div>
      </article>

      {action && (
        <button type="button" className="btn k-action" onClick={advance} disabled={busy} aria-label={`${action}: pedido ${order.id}, pasa a ${to}`}>
          {busy ? '…' : action.toUpperCase()}
        </button>
      )}
      {error && <p className="form-error k-error" role="alert">{error}</p>}
    </li>
  );
}
