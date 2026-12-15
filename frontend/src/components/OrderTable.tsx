import type { AccountOrder } from "../types";
import { formatPrice } from "../utils/formatPrice";

export default function OrderTable({ title, orders }: { title: string; orders: AccountOrder[] }) {
  return (
    <section className="panel order-history">
      <h2>{title}</h2>
      {orders.length ? (
        <>
          <div className="order-table-head"><span>Commande</span><span>Statut</span><span>Total</span></div>
          {orders.map(order => (
            <div className="order-table-row" key={order.id}>
              <strong>#{order.id.slice(0, 8).toUpperCase()}</strong>
              <span><em className="order-status">{order.status === "pending" ? "En préparation" : order.status}</em></span>
              <strong>{formatPrice(order.totalPrice)}</strong>
            </div>
          ))}
        </>
      ) : <p className="muted-copy">Vos commandes apparaîtront ici après votre premier achat.</p>}
    </section>
  );
}
