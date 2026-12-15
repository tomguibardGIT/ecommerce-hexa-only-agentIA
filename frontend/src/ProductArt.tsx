import { Battery, Disc3, Gauge, Settings2, Sparkles, Wrench } from "lucide-react";
import type { Product } from "./types";

export default function ProductArt({ product, large = false }: { product: Product; large?: boolean }) {
  const common = { size: large ? 116 : 88, strokeWidth: 1.3 };
  const art = product.photoName === "brake-disc.svg"
    ? <Disc3 {...common} />
    : product.photoName === "oil-filter.svg"
      ? <Gauge {...common} />
      : product.photoName === "shock-absorber.svg"
        ? <Wrench {...common} />
        : product.photoName === "battery.svg"
          ? <Battery {...common} />
          : product.photoName === "brake-pads.svg"
            ? <Settings2 {...common} />
            : <Sparkles {...common} />;

  return (
    <div className={`product-art product-art--${product.photoName.replace(".svg", "")}${large ? " product-art--large" : ""}`}>
      <span className="art-glow" />
      <span className="art-icon">{art}</span>
      <span className="art-label">{product.brand}</span>
    </div>
  );
}
