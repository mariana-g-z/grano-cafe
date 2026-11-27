import { useEffect, useRef, useState, type FormEvent } from 'react';
import QuantityStepper from './QuantityStepper';
import { CloseIcon } from './Icons';
import { formatMoney } from '../lib/format';
import type { Cart } from '../hooks/useCart';
import type { Order } from '../types';

interface Props {
  cart: Cart;
  customer: string;
  notice: string;
  onCustomerChange: (name: string) => void;
  onSubmit: (name: string) => Promise<Order>;
  onClose: () => void;
  onGoToOrders: () => void;
}

export default function CartSheet({ cart, customer, notice, onCustomerChange, onSubmit, onClose, onGoToOrders }: Props) {
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [nameError, setNameError] = useState('');
  const [confirmed, setConfirmed] = useState<{ id: number; customer: string } | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && !submitting && onClose();
    document.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [onClose, submitting]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const name = customer.trim().replace(/\s+/g, ' ');
    if (!name) {
      setNameError('Escribe tu nombre para confirmar el pedido.');
      return;
    }
    setNameError('');
    setError('');
    setSubmitting(true);
    try {
      const order = await onSubmit(name);
      setConfirmed({ id: order.id, customer: name });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo enviar el pedido. Inténtalo de nuevo.');
    } finally {
      setSubmitting(false);
    }
  }

  const hasSoldOut = cart.unavailable.length > 0;

  return (
    <div className="sheet-backdrop" onMouseDown={(e) => e.target === e.currentTarget && !submitting && onClose()}>
      <div className="sheet" role="dialog" aria-modal="true" aria-labelledby="sheet-title">
        <div className="sheet__head">
          <h2 id="sheet-title" className="sheet__title">{confirmed ? '¡Pedido enviado!' : 'Tu pedido'}</h2>
          <button ref={closeRef} type="button" className="sheet__close" onClick={onClose} aria-label="Cerrar" disabled={submitting}>
            <CloseIcon />
          </button>
        </div>

        {confirmed ? (
          <div className="sheet__confirm" role="status">
            <p>
              Gracias, <strong className="clamp-2">{confirmed.customer}</strong>. Recibimos tu pedido
              <strong> #{confirmed.id}</strong> y la cocina ya lo tiene en su lista.
            </p>
            <p className="sheet__hint">Puedes seguir su estado en “Mis pedidos”.</p>
            <div className="sheet__actions">
              <button type="button" className="btn btn--block" onClick={onGoToOrders}>Ver mis pedidos</button>
              <button type="button" className="btn btn--ghost btn--block" onClick={onClose}>Volver al menú</button>
            </div>
          </div>
        ) : cart.lines.length === 0 ? (
          <div className="sheet__empty">
            <p className="state-panel__title">Tu pedido está vacío</p>
            <p className="state-panel__text">Agrega algo del menú para continuar.</p>
            <button type="button" className="btn" onClick={onClose}>Ver el menú</button>
          </div>
        ) : (
          <form className="sheet__form" onSubmit={handleSubmit} noValidate>
            {notice && <p className="notice" role="status">{notice}</p>}
            {hasSoldOut && (
              <div className="notice notice--warn" role="alert">
                <p>Se agotó {cart.unavailable.map((l) => l.product.name).join(', ')}. No cuenta en tu total.</p>
                <button type="button" className="link-btn" onClick={() => cart.removeMany(cart.unavailable.map((l) => l.menuId))}>
                  Quitar agotados
                </button>
              </div>
            )}
            <ul className="cart-lines">
              {cart.lines.map((l) => (
                <li key={l.menuId} className={`cart-line${l.product.soldOut ? ' is-soldout' : ''}`}>
                  <div className="cart-line__top">
                    <p className="cart-line__name wrap" title={l.product.name}>{l.product.name}</p>
                    <p className="cart-line__subtotal">{l.product.soldOut ? 'Agotado' : formatMoney(l.subtotal)}</p>
                  </div>
                  <div className="cart-line__controls">
                    {l.product.soldOut ? (
                      <span className="pill pill--agotado">agotado</span>
                    ) : (
                      <QuantityStepper qty={l.qty} onChange={(n) => cart.setQty(l.menuId, n)} label={l.product.name} />
                    )}
                    <button type="button" className="link-btn" onClick={() => cart.setQty(l.menuId, 0)}>Quitar</button>
                  </div>
                  {!l.product.soldOut && (
                    <label className="field">
                      <span className="field__label">Nota para este producto (opcional)</span>
                      <textarea
                        rows={2} maxLength={200} value={l.notes} placeholder="Ej. sin hielo, leche deslactosada"
                        onChange={(e) => cart.setNotes(l.menuId, e.target.value)}
                      />
                    </label>
                  )}
                </li>
              ))}
            </ul>

            <p className="cart-total"><span>Total</span><strong>{formatMoney(cart.total)}</strong></p>

            <label className="field">
              <span className="field__label">Tu nombre</span>
              <input
                type="text" maxLength={60} value={customer} autoComplete="given-name"
                aria-invalid={Boolean(nameError)} aria-describedby={nameError ? 'name-error' : undefined}
                onChange={(e) => { onCustomerChange(e.target.value); setNameError(''); }}
              />
              {nameError && <span id="name-error" className="field__error">{nameError}</span>}
            </label>

            {error && <p className="form-error" role="alert">{error}</p>}

            <button type="submit" className="btn btn--block" disabled={submitting || hasSoldOut || cart.count === 0}>
              {submitting ? 'Enviando…' : hasSoldOut ? 'Quita los productos agotados' : `Confirmar pedido · ${formatMoney(cart.total)}`}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
