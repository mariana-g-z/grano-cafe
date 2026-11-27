import { MAX_QTY } from '../lib/orders';

interface Props {
  qty: number;
  onChange: (qty: number) => void;
  label: string;
}

export default function QuantityStepper({ qty, onChange, label }: Props) {
  return (
    <div className="stepper" role="group" aria-label={`Cantidad de ${label}`}>
      <button type="button" onClick={() => onChange(qty - 1)} aria-label={`Quitar uno de ${label}`}>−</button>
      <output aria-live="polite">{qty}</output>
      <button type="button" onClick={() => onChange(qty + 1)} disabled={qty >= MAX_QTY} aria-label={`Agregar uno de ${label}`}>+</button>
    </div>
  );
}
