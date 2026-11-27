import { useCallback, useMemo, useState } from 'react';
import AppHeader from '../components/AppHeader';
import AvailabilityPanel from '../components/AvailabilityPanel';
import BottomWave from '../components/BottomWave';
import KitchenOrderCard from '../components/KitchenOrderCard';
import StatePanel from '../components/StatePanel';
import Toast, { type ToastData } from '../components/Toast';
import { useNow } from '../hooks/useNow';
import { usePolling } from '../hooks/usePolling';
import { getMenu, getOrders, setProductSoldOut, updateOrderStatus } from '../services/api';
import { KITCHEN_STATUS_LABEL, byOldestFirst, enrichOrder, indexMenu, nextStatus } from '../lib/orders';
import type { EnrichedOrder, Order, Product } from '../types';
import '../styles/kitchen.css';

const POLL_MS = 5000;

interface KitchenData {
  orders: Order[];
  menu: Product[];
}

// Pedidos y menú juntos: los pedidos solo guardan menuId.
const fetchKitchenData = async (signal: AbortSignal): Promise<KitchenData> => {
  const [orders, menu] = await Promise.all([getOrders(signal), getMenu(signal)]);
  return { orders, menu };
};

export default function KitchenPage() {
  const { data, error, loading, refresh, mutate } = usePolling(fetchKitchenData, { interval: POLL_MS });
  const now = useNow(15000);
  const [toast, setToast] = useState<ToastData | null>(null);
  const dismissToast = useCallback(() => setToast(null), []);
  const showToast = (message: string, onUndo?: () => void) => setToast({ id: Date.now(), message, onUndo });

  const { active, delivered, nextId } = useMemo(() => {
    if (!data) return { active: [], delivered: [], nextId: null };
    const menuById = indexMenu(data.menu);
    const all = data.orders.map((o) => enrichOrder(o, menuById)).sort(byOldestFirst);
    const active = all.filter((o) => o.status !== 'entregado');
    return {
      active,
      delivered: all.filter((o) => o.status === 'entregado'),
      // El más antiguo que aún no se empieza: lo siguiente a atender.
      nextId: active.find((o) => o.status === 'recibido')?.id ?? null,
    };
  }, [data]);

  const applyOrder = (updated: Order) => {
    mutate((d) => ({ ...d, orders: d.orders.map((o) => (o.id === updated.id ? updated : o)) }));
    refresh(); // evita que una respuesta de polling anterior pise el cambio
  };

  async function advance(order: EnrichedOrder) {
    const to = nextStatus(order.status);
    if (!to) return;
    const from = order.status;
    applyOrder(await updateOrderStatus(order.id, to));
    // Sin modal de confirmación: se hace de inmediato y se puede deshacer.
    showToast(`Pedido ${order.id} → ${KITCHEN_STATUS_LABEL[to]}`, async () => {
      try {
        applyOrder(await updateOrderStatus(order.id, from));
      } catch {
        showToast(`No se pudo deshacer el pedido ${order.id}`);
      }
    });
  }

  async function toggleSoldOut(product: Product) {
    const soldOut = !product.soldOut;
    const setLocal = (value: boolean) =>
      mutate((d) => ({ ...d, menu: d.menu.map((p) => (p.id === product.id ? { ...p, soldOut: value } : p)) }));
    setLocal(soldOut); // optimista
    try {
      await setProductSoldOut(product.id, soldOut);
      refresh();
    } catch {
      setLocal(product.soldOut);
      showToast(`No se pudo actualizar ${product.name}`);
    }
  }

  return (
    <div className="kitchen">
      <AppHeader variant="kitchen" />
      <main className="kitchen__main">
        <h1 className="kitchen__title">Pedidos Siguientes</h1>

        {loading && <StatePanel kind="loading" title="Cargando pedidos…" />}
        {error && !data && (
          <StatePanel
            kind="error" title="No se pudo conectar con la API"
            text={`${error.message} Revisa que "npm run api" esté corriendo.`}
            action={<button type="button" className="btn" onClick={refresh}>Reintentar</button>}
          />
        )}
        {error && data && (
          <p className="kitchen__banner" role="alert">
            Sin conexión con la API. Mostrando la última información; reintentando cada {POLL_MS / 1000} s…
          </p>
        )}

        {data && (
          <div className="kitchen__layout">
            <div className="kitchen__orders">
              {active.length === 0 ? (
                <StatePanel title="Sin pedidos pendientes" text="Cuando llegue uno nuevo aparecerá aquí automáticamente." />
              ) : (
                <ul className="kitchen__grid" aria-label="Pedidos en curso">
                  {active.map((o) => <KitchenOrderCard key={o.id} order={o} now={now} isNext={o.id === nextId} onAdvance={advance} />)}
                </ul>
              )}

              {delivered.length > 0 && (
                <details className="kitchen__delivered">
                  <summary>Entregados ({delivered.length})</summary>
                  <ul className="kitchen__grid">
                    {delivered.map((o) => <KitchenOrderCard key={o.id} order={o} now={now} isNext={false} onAdvance={advance} />)}
                  </ul>
                </details>
              )}
            </div>
            <aside className="kitchen__aside" aria-label="Disponibilidad de productos">
              <AvailabilityPanel products={data.menu} onToggle={toggleSoldOut} />
            </aside>
          </div>
        )}
      </main>
      <BottomWave fixed={false} />
      <Toast toast={toast} onDismiss={dismissToast} />
    </div>
  );
}
