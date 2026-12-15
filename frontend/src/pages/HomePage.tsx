import { useState, type FormEvent } from "react";
import { ArrowRight, ChevronDown, Search, Zap } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import Benefits from "../components/Benefits";
import ProductGrid from "../components/ProductGrid";
import { useStore } from "../context/StoreContext";

export default function HomePage() {
  const { products, addToCart } = useStore();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const navigate = useNavigate();

  const search = (event: FormEvent) => {
    event.preventDefault();
    const params = new URLSearchParams();
    if (query) params.set("search", query);
    if (category) params.set("category", category);
    navigate(`/catalogue${params.size ? `?${params}` : ""}`);
  };

  return (
    <main>
      <section className="hero">
        <div className="hero-copy">
          <span className="eyebrow-pill"><Zap size={14} /> PIÈCES AUTO&nbsp; / &nbsp;TOUTES MARQUES</span>
          <h1>La bonne pièce.<br /><span>Au bon prix.</span></h1>
          <p>Du freinage à l’entretien courant, trouvez les pièces dont votre voiture a besoin.</p>
          <Link className="button button--lime" to="/catalogue">Explorer le catalogue <ArrowRight size={18} /></Link>
        </div>
        <div className="hero-wheel" aria-label="Illustration d'une roue et d'un frein de voiture" role="img">
          <div className="wheel-outer"><div className="wheel-inner"><div className="wheel-disc"><span className="wheel-center" /></div></div></div>
        </div>
      </section>
      <section className="home-content">
        <form className="quick-search" onSubmit={search}>
          <h2><Search size={20} /> Trouvez votre pièce</h2>
          <div className="quick-search-row">
            <label className="search-field"><Search size={18} /><input value={query} onChange={event => setQuery(event.target.value)} placeholder="Nom de la pièce ou référence" aria-label="Nom de la pièce ou référence" /></label>
            <label className="select-field"><select value={category} onChange={event => setCategory(event.target.value)} aria-label="Catégorie"><option value="">Toutes les catégories</option>{[...new Set(products.map(product => product.category))].map(item => <option key={item}>{item}</option>)}</select><ChevronDown size={16} /></label>
            <button className="button button--dark">Rechercher <ArrowRight size={18} /></button>
          </div>
        </form>
        <div className="section-heading">
          <div><span className="eyebrow">SÉLECTION DU MOMENT</span><h2>Les produits phares</h2></div>
          <Link className="button button--outline" to="/catalogue">Voir toutes les pièces <ArrowRight size={17} /></Link>
        </div>
        <ProductGrid products={products.slice(0, 4)} onAdd={addToCart} />
        <Benefits />
      </section>
    </main>
  );
}
