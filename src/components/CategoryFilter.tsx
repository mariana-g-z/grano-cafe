import { CATEGORIES } from '../lib/orders';

interface Props {
  value: string;
  onChange: (value: string) => void;
}

export default function CategoryFilter({ value, onChange }: Props) {
  return (
    <div className="category-filter" role="group" aria-label="Filtrar por categoría">
      {CATEGORIES.map((c) => (
        <button key={c.value} type="button" className="category-filter__chip" aria-pressed={value === c.value} onClick={() => onChange(c.value)}>
          {c.label}
        </button>
      ))}
    </div>
  );
}
