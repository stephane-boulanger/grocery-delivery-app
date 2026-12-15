import { Link, useSearchParams } from "react-router-dom";
import { catalogApi } from "../api/catalog";
import { ProductCard } from "../components/ProductCard";
import { LoadingMessage, StatusMessage } from "../components/StatusMessage";
import { useCatalogReload } from "../components/ShopLayout";
import { useAsync } from "../hooks/useAsync";
import { readQuery } from "../lib/search";

export function Products() {
  const [params] = useSearchParams();
  const categoryId = params.get("category") ?? undefined;
  const query = readQuery(params);
  const { attempt, retry } = useCatalogReload();
  const [state] = useAsync(
    async () => {
      const [products, categories] = await Promise.all([
        catalogApi.listProducts({ categoryId, query }),
        catalogApi.listCategories(),
      ]);
      return { products, category: categories.find((category) => category.id === categoryId) };
    },
    `${categoryId ?? ""}|${query}#${attempt}`
  );

  if (state.status === "loading") return <LoadingMessage label="Loading products…" />;
  if (state.status === "error") {
    return (
      <StatusMessage title="We couldn't load the products." tone="error">
        <p>Check your connection, then try again.</p>
        <button type="button" className="btn btn-primary" onClick={retry}>
          Try again
        </button>
      </StatusMessage>
    );
  }

  const { products, category } = state.data;
  const heading = categoryId ? category?.name ?? "Unknown category" : "All products";
  return (
    <section aria-labelledby="products-heading">
      <h1 id="products-heading">{heading}</h1>
      <p className="results-count" role="status">
        {products.length} {products.length === 1 ? "product" : "products"}
        {query && (
          <>
            {" "}
            for “<span className="query-echo">{query}</span>”
          </>
        )}
      </p>
      {products.length === 0 ? (
        <StatusMessage title="No products match your search." level={2}>
          <Link to="/products">See all products</Link>
        </StatusMessage>
      ) : (
        <ul className="product-grid">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </ul>
      )}
    </section>
  );
}
