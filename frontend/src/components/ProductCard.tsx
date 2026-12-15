import { Plus, Star } from "lucide-react";
import ProductArt from "../ProductArt";
import type { Product } from "../types";
import { formatPrice } from "../utils/formatPrice";

export default function ProductCard({ product, onAdd }: { product: Product; onAdd: (product: Product) => void }) {
  return (
    <article className="product-card">
      <div className="product-image">
        {product.badge && <span className="product-badge">{product.badge}</span>}
        <ProductArt product={product} />
      </div>
      <div className="product-info">
        <span className="product-brand">{product.brand}</span>
        <h3>{product.name}</h3>
        <div className="product-rating"><Star size={15} fill="currentColor" /><span>{product.rating.toFixed(1).replace(".", ",")}</span><span>({product.reviews} avis)</span></div>
        <div className="product-buy">
          <strong>{formatPrice(product.price)}</strong>
          <button className="add-button" onClick={() => onAdd(product)} aria-label={`Ajouter ${product.name} au panier`}><Plus size={20} /></button>
        </div>
      </div>
    </article>
  );
}
