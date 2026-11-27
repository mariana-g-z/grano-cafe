import { formatMoney } from '../lib/format';

interface Props {
  count: number;
  total: number;
  unavailable: number;
  onOpen: () => void;
}

export default function CartBar({ count, total, unavailable, onOpen }: Props) {
  if (count === 0 && unavailable === 0) return null;
  return (
    <button type="button" className={`cart-bar${unavailable ? ' cart-bar--warn' : ''}`} onClick={onOpen}>
      {unavailable > 0 ? (
        <span role="alert">
          {unavailable === 1 ? 'Un producto de tu pedido se agotó' : `${unavailable} productos de tu pedido se agotaron`} · Revisar
        </span>
      ) : (
        <>
          <span>Ver pedido · {count} {count === 1 ? 'producto' : 'productos'}</span>
          <strong>{formatMoney(total)}</strong>
        </>
      )}
    </button>
  );
}
