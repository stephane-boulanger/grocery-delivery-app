import { Outlet } from "react-router-dom";
import { Header } from "./Header";
import { Sidebar } from "./Sidebar";

export function ShopLayout() {
  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <Header />
      <div className="shop">
        <Sidebar />
        <main id="main" className="shop-main" tabIndex={-1}>
          <Outlet />
        </main>
      </div>
    </>
  );
}
