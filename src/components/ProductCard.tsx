import ProductImage from './ProductImage';
import QuantityStepper from './QuantityStepper';
import StatusPill from './StatusPill';
import { formatMoney } from '../lib/format';
import type { Product } from '../types';

interface Props {
  product: Product;
  qty: number;
  onAdd: (id: number) => void;
  onSetQty: (id: number, qty: number) => void;
}

export default function ProductCard({ product, qty, onAdd, onSetQty }: Props) {
  const { name, category, price, soldOut } = product;
  return (
    <article className={`product-card${soldOut ? ' is-soldout' : ''}`}>
      <div className="product-card__box">
        <ProductImage name={name} category={category} />
        <div className="product-card__body">
          <h3 className="product-card__name clamp-2" title={name}>{name}</h3>
          <p className="product-card__category truncate">{category}</p>
          <p className="product-card__price">{formatMoney(price)}</p>
          <StatusPill kind={soldOut ? 'agotado' : 'disponible'}>{soldOut ? 'agotado' : 'disponible'}</StatusPill>
        </div>
      </div>
      <div className="product-card__action">
        {!soldOut && qty > 0 ? (
          <QuantityStepper qty={qty} onChange={(n) => onSetQty(product.id, n)} label={name} />
        ) : (
          <button
            type="button" className="btn product-card__add" disabled={soldOut}
            onClick={() => onAdd(product.id)} aria-label={soldOut ? `${name}, agotado` : `Agregar ${name}`}
          >
            Agregar
          </button>
        )}
      </div>
    </article>
  );
}
