// Única capa que habla con json-server. Ninguna otra parte de la app usa fetch.
import type { Order, OrderItem, OrderStatus, Product } from '../types';

const BASE_URL = (import.meta.env.VITE_API_URL || 'http://localhost:3001').replace(/\/$/, '');

export class ApiError extends Error {
  status: number | null;
  constructor(message: string, status: number | null = null) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PATCH';
  body?: unknown;
  signal?: AbortSignal;
}

async function request<T>(path: string, { method = 'GET', body, signal }: RequestOptions = {}): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${BASE_URL}${path}`, {
      method,
      signal,
      headers: body ? { 'Content-Type': 'application/json' } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') throw err;
    throw new ApiError('No se pudo conectar con el servidor.');
  }
  if (!res.ok) throw new ApiError(`El servidor respondió con un error (${res.status}).`, res.status);
  return res.json() as Promise<T>;
}

export const getMenu = (signal?: AbortSignal) => request<Product[]>('/menu', { signal });

export const setProductSoldOut = (id: number, soldOut: boolean) =>
  request<Product>(`/menu/${id}`, { method: 'PATCH', body: { soldOut } });

export const getOrders = (signal?: AbortSignal) => request<Order[]>('/orders', { signal });

export function getOrdersByIds(ids: number[], signal?: AbortSignal) {
  if (!ids.length) return Promise.resolve<Order[]>([]);
  return request<Order[]>(`/orders?${ids.map((id) => `id=${id}`).join('&')}`, { signal });
}

export const createOrder = ({ customer, items }: { customer: string; items: OrderItem[] }) =>
  request<Order>('/orders', {
    method: 'POST',
    body: {
      customer,
      items: items.map(({ menuId, qty, notes }) => ({ menuId, qty, notes })),
      status: 'recibido',
      createdAt: new Date().toISOString(),
    },
  });

export const updateOrderStatus = (id: number, status: OrderStatus) =>
  request<Order>(`/orders/${id}`, { method: 'PATCH', body: { status } });
