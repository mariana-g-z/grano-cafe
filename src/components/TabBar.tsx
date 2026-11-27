import { MenuIcon, ReceiptIcon } from './Icons';

export type Tab = 'menu' | 'pedidos';

interface Props {
  tab: Tab;
  onChange: (tab: Tab) => void;
  ordersCount: number;
}

export default function TabBar({ tab, onChange, ordersCount }: Props) {
  return (
    <nav className="tabbar" role="tablist" aria-label="Secciones">
      <button role="tab" className="tabbar__tab" aria-selected={tab === 'menu'} onClick={() => onChange('menu')}>
        <MenuIcon /> Menú
      </button>
      <button role="tab" className="tabbar__tab" aria-selected={tab === 'pedidos'} onClick={() => onChange('pedidos')}>
        <ReceiptIcon /> Mis pedidos
        {ordersCount > 0 && <span className="tabbar__badge" aria-label={`${ordersCount} en curso`}>{ordersCount}</span>}
      </button>
    </nav>
  );
}
