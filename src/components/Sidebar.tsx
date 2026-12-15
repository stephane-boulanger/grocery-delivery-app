import { Link, useLocation, useSearchParams } from "react-router-dom";
import { catalogApi } from "../api/catalog";
import { useAsync } from "../hooks/useAsync";
import { readQuery } from "../lib/search";

export function Sidebar({ attempt }: { attempt: number }) {
  const [params] = useSearchParams();
  const [categories] = useAsync(() => catalogApi.listCategories(), `categories#${attempt}`);
  const { pathname } = useLocation();
  const onList = pathname === "/products";
  const active = params.get("category");
  const query = readQuery(params);
  const href = (categoryId?: string) => {
    const next = new URLSearchParams();
    if (categoryId) next.set("category", categoryId);
    if (query) next.set("q", query);
    const search = next.toString();
    return `/products${search ? `?${search}` : ""}`;
  };

  return (
    <aside className="sidebar">
      <p className="delivery-chip">
        <span className="time-delivery">~15 min</span> delivery to Riverside
      </p>
      <nav aria-label="Categories">
        <h2 className="sidebar-title">Categories</h2>
        <ul className="category-list">
          <li>
            <Link to={href()} className={onList && !active ? "active" : ""} aria-current={onList && !active ? "page" : undefined}>
              All products
            </Link>
          </li>
          {categories.status === "success" &&
            categories.data.map((category) => (
              <li key={category.id}>
                <Link
                  to={href(category.id)}
                  className={active === category.id ? "active" : ""}
                  aria-current={active === category.id ? "page" : undefined}
                >
                  {category.name}
                </Link>
              </li>
            ))}
        </ul>
      </nav>
    </aside>
  );
}
