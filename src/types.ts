export type Category = 'café' | 'té' | 'panadería';
export type OrderStatus = 'recibido' | 'preparando' | 'listo' | 'entregado';

export interface Product {
  id: number;
  name: string;
  price: number;
  category: Category;
  soldOut: boolean;
}

export interface OrderItem {
  menuId: number;
  qty: number;
  notes: string;
}

// Lo que guarda la API: sin totales ni nombres de producto.
export interface Order {
  id: number;
  customer: string;
  items: OrderItem[];
  status: OrderStatus;
  createdAt: string;
}

export interface OrderLine {
  key: string;
  menuId: number;
  name: string;
  category: string;
  missing: boolean;
  qty: number;
  notes: string;
  subtotal: number;
}

// Pedido cruzado con /menu para mostrar nombres y calcular el total.
export interface EnrichedOrder extends Order {
  lines: OrderLine[];
  total: number;
  createdDate: Date;
}

export interface CartLine {
  product: Product;
  menuId: number;
  qty: number;
  notes: string;
  subtotal: number;
}
