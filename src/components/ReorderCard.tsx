import { formatMoney } from '../lib/format';
import type { EnrichedOrder } from '../types';

// "Lo de siempre": repite el último pedido en 2 toques (este botón + confirmar).
export default function ReorderCard({ order, onRepeat }: { order: EnrichedOrder; onRepeat: (order: EnrichedOrder) => void }) {
  const summary = order.lines.map((l) => `${l.qty}× ${l.name}`).join(' · ');
  return (
    <button type="button" className="reorder" onClick={() => onRepeat(order)}>
      <span className="reorder__text">
        <span className="reorder__title">Pedir lo de siempre</span>
        <span className="reorder__summary clamp-2">{summary}</span>
      </span>
      <strong className="reorder__total">{formatMoney(order.total)}</strong>
    </button>
  );
}
