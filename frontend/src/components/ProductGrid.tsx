import ProductCard from "./ProductCard";
import type { Product } from "../types";

export default function ProductGrid({ products, onAdd }: { products: Product[]; onAdd: (product: Product) => void }) {
  if (!products.length) return <div className="empty-products">Aucun produit ne correspond à votre recherche.</div>;
  return <div className="product-grid">{products.map(product => <ProductCard key={product.id} product={product} onAdd={onAdd} />)}</div>;
}
