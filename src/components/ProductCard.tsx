import { Link } from "react-router-dom";
import { formatPrice } from "../lib/money";
import type { Product } from "../types";
import { ProductImage } from "./ProductImage";
import { QuantityControl } from "./QuantityControl";

export function ProductCard({ product }: { product: Product }) {
  return (
    <li className="product-card">
      <ProductImage productId={product.id} name={product.name} categoryId={product.categoryId} size={120} />
      <h2 className="product-name">
        <Link to={`/products/${product.id}`}>{product.name}</Link>
      </h2>
      <p className="product-meta">
        <span>{formatPrice(product.priceCents)}</span> · <span>{product.unit}</span>
      </p>
      <QuantityControl product={product} />
    </li>
  );
}
