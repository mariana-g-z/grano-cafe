import { useCallback, useMemo, useState } from 'react';
import ReorderCard from '../components/ReorderCard';
import AppHeader from '../components/AppHeader';
import BottomWave from '../components/BottomWave';
import CartBar from '../components/CartBar';
import CartSheet from '../components/CartSheet';
import CategoryFilter from '../components/CategoryFilter';
import FavoriteCard from '../components/FavoriteCard';
import MyOrderCard from '../components/MyOrderCard';
import ProductCard from '../components/ProductCard';
import StatePanel from '../components/StatePanel';
import TabBar, { type Tab } from '../components/TabBar';
import { useCart } from '../hooks/useCart';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { usePolling } from '../hooks/usePolling';
import { createOrder, getMenu, getOrdersByIds } from '../services/api';
import { enrichOrder, indexMenu } from '../lib/orders';
import type { EnrichedOrder } from '../types';
import '../styles/client.css';

const RefreshBtn = ({ onClick }: { onClick: () => void }) => (
  <button type="button" className="btn" onClick={onClick}>Reintentar</button>
);

export default function ClientPage() {
  const [tab, setTab] = useState<Tab>('menu');
  const [category, setCategory] = useState('todos');
  const [sheetOpen, setSheetOpen] = useState(false);
  const [customer, setCustomer] = useLocalStorage('grano.customer', '');
  const [notice, setNotice] = useState('');
  // Sin login: los pedidos de este dispositivo se recuerdan por id.
  const [orderIds, setOrderIds] = useLocalStorage<number[]>('grano.orderIds', []);

  // El menú se refresca solo: si algo se agota mientras el cliente arma su pedido, lo ve.
  const menu = usePolling(getMenu, { interval: 5000 });
  const menuById = useMemo(() => indexMenu(menu.data ?? []), [menu.data]);
  const cart = useCart(menuById);

  const orders = usePolling((signal) => getOrdersByIds(orderIds, signal), {
    interval: tab === 'pedidos' ? 5000 : 0,
    deps: [orderIds.join(',')],
  });

  const myOrders = useMemo(
    () =>
      (orders.data ?? [])
        .map((o) => enrichOrder(o, menuById))
        .sort((a, b) => b.createdDate.getTime() - a.createdDate.getTime() || b.id - a.id),
    [orders.data, menuById],
  );
  const activeCount = myOrders.filter((o) => o.status !== 'entregado').length;

  // "Tus favoritos": el producto que más has pedido desde este dispositivo.
  const favorite = useMemo(() => {
    const counts = new Map<number, number>();
    (orders.data ?? []).forEach((o) => o.items?.forEach((i) => counts.set(i.menuId, (counts.get(i.menuId) ?? 0) + i.qty)));
    const [topId] = [...counts.entries()].sort((a, b) => b[1] - a[1])[0] ?? [];
    return topId === undefined ? null : (menuById.get(topId) ?? null);
  }, [orders.data, menuById]);

  const visibleProducts = (menu.data ?? []).filter((p) => category === 'todos' || p.category === category);

  const closeSheet = useCallback(() => setSheetOpen(false), []);

  function repeatOrder(order: EnrichedOrder) {
    cart.clear();
    const skipped: string[] = [];
    order.lines.forEach((l) => {
      const product = menuById.get(l.menuId);
      if (!product || product.soldOut) skipped.push(l.name);
      else cart.setLine(l.menuId, l.qty, l.notes);
    });
    setNotice(skipped.length ? `No agregamos ${skipped.join(', ')} porque está agotado.` : '');
    setSheetOpen(true);
  }

  async function submitOrder(name: string) {
    // Revalida disponibilidad: un producto pudo agotarse mientras el cliente armaba el pedido.
    const fresh = await getMenu();
    menu.mutate(() => fresh);
    const freshById = indexMenu(fresh);
    const unavailable = cart.lines.filter((l) => freshById.get(l.menuId)?.soldOut !== false);
    if (unavailable.length) {
      cart.removeMany(unavailable.map((l) => l.menuId));
      const names = unavailable.map((l) => l.product.name).join(', ');
      throw new Error(`Se agotó: ${names}. Lo quitamos de tu pedido; revisa y confirma de nuevo.`);
    }
    const order = await createOrder({
      customer: name,
      items: cart.lines.map((l) => ({ menuId: l.menuId, qty: l.qty, notes: l.notes.trim() })),
    });
    setOrderIds((ids) => [...ids, order.id]);
    cart.clear();
    return order;
  }

  return (
    <div className="client">
      <AppHeader variant="client" />

      <main className="client__main">
        {tab === 'menu' ? (
          <>
            {menu.loading && <StatePanel kind="loading" title="Cargando el menú…" />}
            {menu.error && !menu.data && (
              <StatePanel kind="error" title="No pudimos cargar el menú" text={menu.error.message} action={<RefreshBtn onClick={menu.refresh} />} />
            )}
            {menu.data && (
              <>
                {menu.error && <p className="inline-error" role="alert">Sin conexión: el menú puede no estar actualizado.</p>}
                {myOrders[0] && <ReorderCard order={myOrders[0]} onRepeat={repeatOrder} />}
                {favorite && (
                  <section aria-labelledby="fav-title">
                    <h2 id="fav-title" className="section-title">Tus Favoritos</h2>
                    <FavoriteCard product={favorite} qty={cart.qtyOf(favorite.id)} onAdd={cart.add} onSetQty={cart.setQty} />
                  </section>
                )}
                <section aria-labelledby="menu-title">
                  <h2 id="menu-title" className="section-title">Menú</h2>
                  <CategoryFilter value={category} onChange={setCategory} />
                  {menu.data.length === 0 ? (
                    <StatePanel title="El menú está vacío" text="Aún no hay productos disponibles." />
                  ) : visibleProducts.length === 0 ? (
                    <StatePanel title="Nada por aquí" text="No hay productos en esta categoría." />
                  ) : (
                    <div className="product-grid">
                      {visibleProducts.map((p) => (
                        <ProductCard key={p.id} product={p} qty={cart.qtyOf(p.id)} onAdd={cart.add} onSetQty={cart.setQty} />
                      ))}
                    </div>
                  )}
                </section>
              </>
            )}
          </>
        ) : (
          <section aria-labelledby="orders-title">
            <h2 id="orders-title" className="section-title">Mis Pedidos</h2>
            {orders.loading && orderIds.length > 0 && <StatePanel kind="loading" title="Cargando tus pedidos…" />}
            {orders.error && !orders.data && (
              <StatePanel kind="error" title="No pudimos cargar tus pedidos" text={orders.error.message} action={<RefreshBtn onClick={orders.refresh} />} />
            )}
            {orders.error && orders.data && (
              <p className="inline-error" role="alert">No se pudo actualizar. Mostrando la última información.</p>
            )}
            {orderIds.length === 0 || (orders.data && myOrders.length === 0) ? (
              <StatePanel title="Aún no tienes pedidos" text="Cuando confirmes uno, aquí verás cómo va." />
            ) : (
              <div className="orders-list">
                {myOrders.map((o) => <MyOrderCard key={o.id} order={o} onRepeat={repeatOrder} />)}
              </div>
            )}
          </section>
        )}
      </main>

      {tab === 'menu' && !sheetOpen && <CartBar count={cart.count} total={cart.total} unavailable={cart.unavailable.length} onOpen={() => { setNotice(''); setSheetOpen(true); }} />}
      <BottomWave />
      <TabBar tab={tab} onChange={setTab} ordersCount={activeCount} />

      {sheetOpen && (
        <CartSheet
          cart={cart}
          customer={customer}
          notice={notice}
          onCustomerChange={setCustomer}
          onSubmit={submitOrder}
          onClose={closeSheet}
          onGoToOrders={() => { setTab('pedidos'); setSheetOpen(false); }}
        />
      )}
    </div>
  );
}
