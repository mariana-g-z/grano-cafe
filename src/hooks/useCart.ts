import { useCallback, useMemo, useReducer } from 'react';
import { MAX_QTY } from '../lib/orders';
import type { CartLine, Product } from '../types';

type State = Record<number, { qty: number; notes: string }>;
type Action =
  | { type: 'add'; id: number }
  | { type: 'setQty'; id: number; qty: number }
  | { type: 'setNotes'; id: number; notes: string }
  | { type: 'setLine'; id: number; qty: number; notes: string }
  | { type: 'removeMany'; ids: number[] }
  | { type: 'clear' };

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case 'add': {
      const current = state[action.id];
      return { ...state, [action.id]: { notes: current?.notes ?? '', qty: Math.min((current?.qty ?? 0) + 1, MAX_QTY) } };
    }
    case 'setQty': {
      if (action.qty <= 0) {
        const next = { ...state };
        delete next[action.id];
        return next;
      }
      return { ...state, [action.id]: { notes: state[action.id]?.notes ?? '', qty: Math.min(action.qty, MAX_QTY) } };
    }
    case 'setNotes':
      return state[action.id] ? { ...state, [action.id]: { ...state[action.id], notes: action.notes } } : state;
    case 'setLine':
      return { ...state, [action.id]: { qty: Math.min(action.qty, MAX_QTY), notes: action.notes } };
    case 'removeMany': {
      const next = { ...state };
      action.ids.forEach((id) => delete next[id]);
      return next;
    }
    case 'clear':
      return {};
  }
}

export function useCart(menuById: Map<number, Product>) {
  const [state, dispatch] = useReducer(reducer, {});

  const add = useCallback((id: number) => dispatch({ type: 'add', id }), []);
  const setQty = useCallback((id: number, qty: number) => dispatch({ type: 'setQty', id, qty }), []);
  const setNotes = useCallback((id: number, notes: string) => dispatch({ type: 'setNotes', id, notes }), []);
  const setLine = useCallback((id: number, qty: number, notes: string) => dispatch({ type: 'setLine', id, qty, notes }), []);
  const removeMany = useCallback((ids: number[]) => dispatch({ type: 'removeMany', ids }), []);
  const clear = useCallback(() => dispatch({ type: 'clear' }), []);

  const lines = useMemo<CartLine[]>(
    () =>
      Object.entries(state).flatMap(([id, { qty, notes }]) => {
        const product = menuById.get(Number(id));
        return product ? [{ product, menuId: product.id, qty, notes, subtotal: product.price * qty }] : [];
      }),
    [state, menuById],
  );

  // Un producto puede agotarse mientras el cliente arma su pedido: no cuenta en el total.
  const available = lines.filter((l) => !l.product.soldOut);
  const unavailable = lines.filter((l) => l.product.soldOut);

  return {
    lines,
    unavailable,
    count: available.reduce((n, l) => n + l.qty, 0),
    total: available.reduce((sum, l) => sum + l.subtotal, 0),
    qtyOf: (id: number) => state[id]?.qty ?? 0,
    add, setQty, setNotes, setLine, removeMany, clear,
  };
}

export type Cart = ReturnType<typeof useCart>;
