import { Link, useParams } from "react-router-dom";
import { catalogApi } from "../api/catalog";
import { ProductImage } from "../components/ProductImage";
import { QuantityControl } from "../components/QuantityControl";
import { LoadingMessage, StatusMessage } from "../components/StatusMessage";
import { useCatalogReload } from "../components/ShopLayout";
import { useAsync } from "../hooks/useAsync";
import { formatPrice } from "../lib/money";

export function ProductPage() {
  const { productId = "" } = useParams();
  const { attempt, retry } = useCatalogReload();
  const [state] = useAsync(async () => {
    const product = await catalogApi.getProduct(productId);
    const categories = await catalogApi.listCategories();
    return { product, category: categories.find((category) => category.id === product?.categoryId) };
  }, `${productId}#${attempt}`);

  if (state.status === "loading") return <LoadingMessage label="Loading product…" />;
  if (state.status === "error") {
    return (
      <StatusMessage title="We couldn't load this product." tone="error">
        <button type="button" className="btn btn-primary" onClick={retry}>
          Try again
        </button>
      </StatusMessage>
    );
  }
  const { product, category } = state.data;
  if (!product) {
    return (
      <StatusMessage title="This product doesn't exist.">
        <Link to="/products">Back to all products</Link>
      </StatusMessage>
    );
  }
  return (
    <article className="product-detail">
      <nav aria-label="Breadcrumb" className="breadcrumb">
        <Link to="/products">All products</Link>
        {category && (
          <>
            {" / "}
            <Link to={`/products?category=${category.id}`}>{category.name}</Link>
          </>
        )}
      </nav>
      <div className="product-detail-body">
        <ProductImage productId={product.id} name={product.name} categoryId={product.categoryId} size={240} eager />
        <div>
          <h1>{product.name}</h1>
          <p className="product-price">{formatPrice(product.priceCents)}</p>
          <p className="product-meta">{product.unit}</p>
          <p>{product.description}</p>
          {product.stock > 0 && product.stock <= 5 && <p className="low-stock">Only {product.stock} left</p>}
          <QuantityControl product={product} />
        </div>
      </div>
    </article>
  );
}
