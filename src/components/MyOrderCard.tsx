
import ProductImage from './ProductImage';
import StatusPill from './StatusPill';
import { CLIENT_STATUS_LABEL } from '../lib/orders';
import { formatMoney, formatStamp } from '../lib/format';
import type { EnrichedOrder } from '../types';

export default function MyOrderCard({
  order,
  onRepeat,
}: {
  order: EnrichedOrder;
  onRepeat: (order: EnrichedOrder) => void;
}) {
  const first = order.lines[0];

  return (
    <article
      className={`my-order${order.status === 'entregado' ? ' is-done' : ''}`}
    >
      <div className="my-order__image">
        <ProductImage
          name={first?.name}
          category={first?.category}
        />
      </div>

      <div className="my-order__info">
        <h3 className="my-order__title">
          Pedido #{order.id}
        </h3>

        <p className="my-order__date">
          {formatStamp(order.createdDate)}
        </p>

        <ul className="my-order__lines">
          {order.lines.map((l) => (
            <li
              key={l.key}
              className="clamp-2"
              title={l.name}
            >
              {l.qty}× {l.name}
            </li>
          ))}
        </ul>

        <p className="my-order__total">
          Total {formatMoney(order.total)}
        </p>

        <div className="my-order__foot">
          <button
            type="button"
            className="link-btn"
            onClick={() => onRepeat(order)}
          >
            Pedir de nuevo
          </button>

          <StatusPill kind={order.status} large>
            {CLIENT_STATUS_LABEL[order.status] ?? order.status}
          </StatusPill>
        </div>
      </div>
    </article>
  );
}
