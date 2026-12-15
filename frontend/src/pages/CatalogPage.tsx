import { useMemo, useState, type FormEvent } from "react";
import { ChevronDown, Search } from "lucide-react";
import { useSearchParams } from "react-router-dom";
import Breadcrumb from "../components/Breadcrumb";
import FilterGroup from "../components/FilterGroup";
import ProductGrid from "../components/ProductGrid";
import { useStore } from "../context/StoreContext";

export default function CatalogPage() {
  const { products, categories, addToCart } = useStore();
  const [params, setParams] = useSearchParams();
  const [search, setSearch] = useState(params.get("search") ?? "");
  const [category, setCategory] = useState(params.get("category") ?? "");
  const [brand, setBrand] = useState("");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [sort, setSort] = useState("relevance");
  const [filtersOpen, setFiltersOpen] = useState(false);

  const filtered = useMemo(() => {
    let result = products.filter(product =>
      (!search || `${product.name} ${product.brand}`.toLowerCase().includes(search.toLowerCase())) &&
      (!category || product.category === category) &&
      (!brand || product.brand === brand) &&
      (!minPrice || product.price >= Number(minPrice)) &&
      (!maxPrice || product.price <= Number(maxPrice)));
    if (sort === "price-asc") result = [...result].sort((a, b) => a.price - b.price);
    if (sort === "price-desc") result = [...result].sort((a, b) => b.price - a.price);
    if (sort === "rating") result = [...result].sort((a, b) => b.rating - a.rating);
    return result;
  }, [products, search, category, brand, minPrice, maxPrice, sort]);
  const brands = [...new Set(products.map(product => product.brand))];

  const reset = () => {
    setSearch("");
    setCategory("");
    setBrand("");
    setMinPrice("");
    setMaxPrice("");
    setParams({});
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const next: Record<string, string> = {};
    if (search) next.search = search;
    if (category) next.category = category;
    setParams(next);
  };

  return (
    <main className="page-shell catalog-page">
      <Breadcrumb current="Toutes les pièces" />
      <span className="eyebrow">LE CATALOGUE</span>
      <h1>Trouvez votre pièce auto</h1>
      <p className="page-intro">Des pièces d’entretien et de réparation pour toutes les marques.</p>
      <form className="catalog-search" onSubmit={submit}>
        <label className="search-field"><Search size={18} /><input value={search} onChange={event => setSearch(event.target.value)} placeholder="Rechercher par nom ou référence (ex. filtre à huile)" aria-label="Rechercher par nom ou référence" /></label>
        <button className="button button--dark">Rechercher <Search size={17} /></button>
      </form>
      <button className="filter-toggle" onClick={() => setFiltersOpen(!filtersOpen)}>Filtres et tri <ChevronDown size={17} /></button>
      <div className="catalog-layout">
        <aside className={`filters ${filtersOpen ? "filters--open" : ""}`}>
          <div className="filter-heading"><h2>Filtres</h2><button onClick={reset}>Réinitialiser</button></div>
          <FilterGroup title="Catégorie">{categories.map(item => <label className="check-option" key={item}><input type="checkbox" checked={category === item} onChange={() => setCategory(category === item ? "" : item)} />{item}</label>)}</FilterGroup>
          <FilterGroup title="Marque">{brands.map(item => <label className="check-option" key={item}><input type="checkbox" checked={brand === item} onChange={() => setBrand(brand === item ? "" : item)} />{item}</label>)}</FilterGroup>
          <FilterGroup title="Prix"><div className="price-inputs"><label><span>Min. €</span><input type="number" min="0" value={minPrice} onChange={event => setMinPrice(event.target.value)} aria-label="Prix minimum" /></label><label><span>Max. €</span><input type="number" min="0" value={maxPrice} onChange={event => setMaxPrice(event.target.value)} aria-label="Prix maximum" /></label></div></FilterGroup>
        </aside>
        <section className="catalog-results">
          <div className="results-toolbar">
            <strong>{filtered.length} produit{filtered.length > 1 ? "s" : ""}</strong>
            <label className="sort-select">Trier : <select value={sort} onChange={event => setSort(event.target.value)}><option value="relevance">Pertinence</option><option value="price-asc">Prix croissant</option><option value="price-desc">Prix décroissant</option><option value="rating">Meilleures notes</option></select><ChevronDown size={15} /></label>
          </div>
          <ProductGrid products={filtered} onAdd={addToCart} />
        </section>
      </div>
    </main>
  );
}
