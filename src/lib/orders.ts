import type { EnrichedOrder, Order, OrderLine, OrderStatus, Product } from '../types';

export const CATEGORIES = [
  { value: 'todos', label: 'Todos' },
  { value: 'café', label: 'Café' },
  { value: 'té', label: 'Té' },
  { value: 'panadería', label: 'Panadería' },
];

export const MAX_QTY = 20;

// recibido -> preparando -> listo -> entregado
const NEXT_STATUS: Partial<Record<OrderStatus, OrderStatus>> = { recibido: 'preparando', preparando: 'listo', listo: 'entregado' };
export const nextStatus = (status: OrderStatus): OrderStatus | null => NEXT_STATUS[status] ?? null;

// Etiqueta que ve el cliente / etiqueta que ve la cocina (según el diseño)
export const CLIENT_STATUS_LABEL: Record<OrderStatus, string> = {
  recibido: 'recibido',
  preparando: 'preparando',
  listo: 'listo',
  entregado: 'entregado',
};
export const KITCHEN_STATUS_LABEL: Record<OrderStatus, string> = {
  recibido: 'por empezar',
  preparando: 'preparando',
  listo: 'listo',
  entregado: 'entregado',
};
export const KITCHEN_ACTION_LABEL: Partial<Record<OrderStatus, string>> = { recibido: 'Empezar', preparando: 'Listo', listo: 'Entregado' };

export const indexMenu = (menu: Product[] = []) => new Map(menu.map((p) => [p.id, p]));

/**
 * Los pedidos solo guardan menuId: aquí se cruzan con /menu para obtener
 * nombre, categoría, precio y total.
 */
export function enrichOrder(order: Order, menuById: Map<number, Product>): EnrichedOrder {
  const lines: OrderLine[] = (order.items ?? []).map((item, index) => {
    const product = menuById.get(item.menuId);
    const price = product?.price ?? 0;
    return {
      key: `${item.menuId}-${index}`,
      menuId: item.menuId,
      name: product?.name ?? `Producto #${item.menuId} (ya no está en el menú)`,
      category: product?.category ?? '',
      missing: !product,
      qty: item.qty,
      notes: (item.notes ?? '').trim(),
      subtotal: price * item.qty,
    };
  });
  return {
    ...order,
    lines,
    total: lines.reduce((sum, l) => sum + l.subtotal, 0),
    createdDate: new Date(order.createdAt),
  };
}

export const byOldestFirst = (a: EnrichedOrder, b: EnrichedOrder) => a.createdDate.getTime() - b.createdDate.getTime() || a.id - b.id;

// Minutos desde que se creó el pedido, para priorizar en cocina.
export const minutesSince = (date: Date, now: number) => Math.max(0, Math.floor((now - date.getTime()) / 60000));
export const WARN_MINUTES = 5;
export const LATE_MINUTES = 10;
