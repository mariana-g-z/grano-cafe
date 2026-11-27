import ProductImage from './ProductImage';
import QuantityStepper from './QuantityStepper';
import StatusPill from './StatusPill';
import { PlusIcon } from './Icons';
import { formatMoney } from '../lib/format';
import type { Product } from '../types';

interface Props {
  product: Product;
  qty: number;
  onAdd: (id: number) => void;
  onSetQty: (id: number, qty: number) => void;
}

export default function FavoriteCard({ product, qty, onAdd, onSetQty }: Props) {
  const { name, category, price, soldOut } = product;
  return (
    <article className={`favorite-card${soldOut ? ' is-soldout' : ''}`}>
      <ProductImage category={category} className="favorite-card__image" />
      <div className="favorite-card__info">
        <h3 className="favorite-card__name clamp-2" title={name}>{name}</h3>
        <p className="truncate">{category}</p>
        <p className="favorite-card__price">{formatMoney(price)}</p>
        <StatusPill kind={soldOut ? 'agotado' : 'disponible'}>{soldOut ? 'agotado' : 'disponible'}</StatusPill>
      </div>
      <div className="favorite-card__action">
        {!soldOut && qty > 0 ? (
          <QuantityStepper qty={qty} onChange={(n) => onSetQty(product.id, n)} label={name} />
        ) : (
          <button type="button" className="round-add" disabled={soldOut} onClick={() => onAdd(product.id)} aria-label={`Agregar ${name}`}>
            <PlusIcon />
          </button>
        )}
      </div>
    </article>
  );
}
