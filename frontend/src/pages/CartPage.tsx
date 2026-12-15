import { useState, type FormEvent } from "react";
import { ArrowLeft, ArrowRight, Check, LockKeyhole, ShoppingCart, Trash2, Truck } from "lucide-react";
import { Link } from "react-router-dom";
import ProductArt from "../ProductArt";
import { placeOrder } from "../api";
import Breadcrumb from "../components/Breadcrumb";
import { useStore } from "../context/StoreContext";
import type { Address } from "../types";
import { formatPrice } from "../utils/formatPrice";

const emptyAddress: Address = { street: "", zipCode: "", city: "", country: "France" };

export default function CartPage() {
  const { cart, changeQuantity, removeFromCart, clearCart } = useStore();
  const [checkout, setCheckout] = useState(false);
  const [orderDone, setOrderDone] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const quantity = cart.reduce((total, line) => total + line.quantity, 0);
  const subtotal = cart.reduce((total, line) => total + line.product.price * line.quantity, 0);
  const shipping = subtotal >= 99 || subtotal === 0 ? 0 : 5.9;

  const confirmOrder = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);
    setError("");
    const form = new FormData(event.currentTarget);
    const address: Address = {
      street: String(form.get("street")),
      zipCode: String(form.get("zipCode")),
      city: String(form.get("city")),
      country: String(form.get("country")),
    };
    try {
      const order = await placeOrder(cart.map(line => ({ productId: line.product.id, quantity: line.quantity })), address);
      setOrderDone(order.id);
      clearCart();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "La commande n’a pas pu être créée.");
      setLoading(false);
    }
  };

  if (orderDone) {
    return <main className="page-shell"><div className="success-panel"><span className="success-icon"><Check /></span><h1>Merci pour votre commande !</h1><p>Votre commande <strong>#{orderDone.slice(0, 8)}</strong> a bien été enregistrée.</p><Link className="button button--dark" to="/catalogue">Continuer mes achats</Link></div></main>;
  }

  return (
    <main className="page-shell cart-page">
      <Breadcrumb current="Panier" />
      <span className="eyebrow">VOTRE SÉLECTION</span>
      <h1>Mon panier</h1>
      <p className="page-intro">{quantity} article{quantity > 1 ? "s" : ""} dans votre panier.</p>
      {cart.length === 0 ? (
        <div className="empty-cart"><ShoppingCart size={34} /><h2>Votre panier est vide</h2><p>Découvrez notre sélection de pièces auto.</p><Link className="button button--lime" to="/catalogue">Voir le catalogue <ArrowRight size={18} /></Link></div>
      ) : (
        <div className="cart-layout">
          <section className="cart-items panel">
            <h2>Vos articles</h2>
            {cart.map(({ product, quantity: count }) => (
              <article className="cart-line" key={product.id}>
                <div className="cart-product-art"><ProductArt product={product} /></div>
                <div className="cart-product-name"><span className="product-brand">{product.brand}</span><h3>{product.name}</h3><span className="stock-status">En stock</span></div>
                <div className="quantity-control"><button onClick={() => changeQuantity(product.id, -1)} aria-label="Diminuer la quantité">−</button><span>{count}</span><button onClick={() => changeQuantity(product.id, 1)} aria-label="Augmenter la quantité">+</button></div>
                <strong className="line-price">{formatPrice(product.price * count)}</strong>
                <button className="icon-button remove-button" onClick={() => removeFromCart(product.id)} aria-label={`Supprimer ${product.name}`}><Trash2 size={17} /></button>
              </article>
            ))}
            <Link className="continue-link" to="/catalogue"><ArrowLeft size={17} /> Continuer mes achats</Link>
          </section>
          <aside className="order-column">
            <section className="summary panel">
              <h2>Récapitulatif</h2>
              <div className="summary-row"><span>Sous-total</span><strong>{formatPrice(subtotal)}</strong></div>
              <div className="summary-row"><span>Livraison estimée</span><strong>{shipping === 0 ? "Offerte" : formatPrice(shipping)}</strong></div>
              <div className="summary-total"><strong>Total TTC</strong><strong>{formatPrice(subtotal + shipping)}</strong></div>
              {checkout ? (
                <form className="checkout-form" onSubmit={confirmOrder}>
                  <h3>Adresse de livraison</h3>
                  <label>Adresse<input name="street" placeholder="N° et nom de rue" required /></label>
                  <div className="address-row"><label>Code postal<input name="zipCode" placeholder="75000" required /></label><label>Ville<input name="city" placeholder="Paris" required /></label></div>
                  <label>Pays<input name="country" defaultValue={emptyAddress.country} required /></label>
                  {error && <p className="form-error" role="alert">{error}</p>}
                  <button className="button button--lime button--full" disabled={loading}>{loading ? "Commande en cours…" : "Confirmer la commande"} <ArrowRight size={18} /></button>
                </form>
              ) : <button className="button button--lime button--full" onClick={() => setCheckout(true)}>Passer la commande <ArrowRight size={18} /></button>}
              <p className="secure-note"><LockKeyhole size={14} /> Paiement sécurisé</p>
            </section>
            {subtotal < 99 && <div className="shipping-note"><Truck size={20} /> Plus que {formatPrice(99 - subtotal)} pour la livraison offerte.</div>}
          </aside>
        </div>
      )}
    </main>
  );
}
