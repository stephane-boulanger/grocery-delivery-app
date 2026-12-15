import { Link, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { useCart } from "../cart/CartContext";
import { readQuery, SEARCH_MAX_LENGTH } from "../lib/search";
import { Logo } from "./Logo";

export function Header() {
  const { cart } = useCart();
  const [params] = useSearchParams();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const query = pathname === "/products" ? readQuery(params) : "";
  const itemCount = cart.lines.reduce((sum, line) => sum + line.quantity, 0);

  function updateQuery(value: string) {
    const next = new URLSearchParams(pathname === "/products" ? params : undefined);
    if (value) next.set("q", value.slice(0, SEARCH_MAX_LENGTH));
    else next.delete("q");
    const search = next.toString();
    navigate({ pathname: "/products", search: search ? `?${search}` : "" }, { replace: pathname === "/products" });
  }

  return (
    <header className="header">
      <Link to="/" className="header-logo" aria-label="Corner Basket home">
        <Logo />
      </Link>
      <form className="header-search" role="search" onSubmit={(event) => event.preventDefault()}>
        <input
          className="searchbar-header"
          type="search"
          placeholder="Search products..."
          aria-label="Search products"
          maxLength={SEARCH_MAX_LENGTH}
          value={query}
          onChange={(event) => updateQuery(event.target.value)}
        />
      </form>
      <Link to="/cart" className="btn btn-primary btn-cart" aria-label={`Cart, ${itemCount} ${itemCount === 1 ? "item" : "items"}`}>
        Cart <span className="badge" aria-hidden="true">{itemCount}</span>
      </Link>
    </header>
  );
}
