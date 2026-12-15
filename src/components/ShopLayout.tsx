import { useCallback, useMemo, useState } from "react";
import { Outlet, useOutletContext } from "react-router-dom";
import { Header } from "./Header";
import { Sidebar } from "./Sidebar";

interface CatalogReload {
  /** Increases on each "Try again"; part of every catalogue request key. */
  attempt: number;
  retry: () => void;
}

/** One retry for the whole shop screen, so the sidebar and the page reload together. */
export function useCatalogReload(): CatalogReload {
  return useOutletContext<CatalogReload>();
}

export function ShopLayout() {
  const [attempt, setAttempt] = useState(0);
  const retry = useCallback(() => setAttempt((count) => count + 1), []);
  const reload = useMemo(() => ({ attempt, retry }), [attempt, retry]);

  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <Header />
      <div className="shop">
        <Sidebar attempt={attempt} />
        <main id="main" className="shop-main" tabIndex={-1}>
          <Outlet context={reload} />
        </main>
      </div>
    </>
  );
}
