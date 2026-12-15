import { ShoppingCart, Truck, UserRound, Zap } from "lucide-react";
import { Link, NavLink } from "react-router-dom";

export default function Header({ cartCount }: { cartCount: number }) {
  return (
    <header className="site-header">
      <div className="topline">
        <span><Truck size={14} /> Livraison offerte dès 99 €</span>
        <span className="topline-desktop">Pièces auto multimarques&nbsp; / &nbsp;France métropolitaine</span>
      </div>
      <div className="nav-wrap">
        <Link to="/" className="brand-logo">
          <span className="logo-mark"><Zap size={22} /></span>
          <span>Buy my car pieces</span>
        </Link>
        <nav className="main-nav" aria-label="Navigation principale">
          <NavLink to="/">Accueil</NavLink>
          <NavLink to="/catalogue">Toutes les pièces</NavLink>
          <NavLink to="/compte"><UserRound className="nav-mobile-icon" size={16} />Mon compte</NavLink>
          <NavLink to="/panier"><ShoppingCart className="nav-mobile-icon" size={16} />Panier <span className="cart-count">{cartCount}</span></NavLink>
        </nav>
      </div>
    </header>
  );
}
