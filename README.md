# Corner Basket — grocery delivery demo

A React and TypeScript storefront for a made-up grocery delivery service: browse a catalogue by category, search it,
open a product, fill a cart with stock-aware quantities and place a demo order.

**What this project is.** A training exercise from a web development bootcamp (August–September 2022), inspired by
quick-commerce grocery apps. The 2022 commits are kept as they are; at that point the app had a landing page and the
static frame of a shop screen. In December 2026 it was picked up again and finished: migration to Vite and TypeScript,
every brand asset replaced with original shapes and text, and the whole shopping flow written. All neighbourhoods and
products are invented; the app calls no external service, needs no API key and charges nothing.

**Live demo:** https://stephane-boulanger.github.io/grocery-delivery-app/

![Shop: category filter and quantity stepper](docs/screenshot-shop.png)

![Cart with totals, delivery fee and minimum order](docs/screenshot-cart.png)

## Features

- Catalogue of 24 invented products in 6 categories, filtered by category in the sidebar and by a search in the
  header that ignores case and accents; filters live in the URL, so a filtered list can be shared or reloaded.
- Product page with stock information; out-of-stock products cannot be added.
- Cart with − / + steppers capped by stock and by 10 per product, line totals, delivery fee (€2.99, free from €30)
  and a €10 minimum order; the cart is kept in `localStorage` and survives a reload.
- Loading, empty, error (with *Try again*, which reloads the page and the category list together) and not-found
  states; unknown routes show a 404 page. The search is capped at 80 characters, including when it comes from the URL.

## Quick start

Requires Node.js `^22.13.0 || ^24.0.0 || >=26.0.0`.

```bash
npm install
npm start          # dev server on http://localhost:5173
npm test           # unit tests (Vitest)
npm run lint       # ESLint
npm run build      # type check, then production build in dist/
```

## How it works

```
public/catalog.json ──fetch──▶ src/api/catalog.ts ──▶ pages (Products, ProductPage, CartPage)
                               parseCatalog            │
                               filterProducts          ▼
                               createCatalogApi     src/cart/cart.ts  (pure reducer + summary in integer cents)
                                                    src/cart/storage.ts (versioned localStorage schema)
```

- **Data access** (`src/api/catalog.ts`) is the only module that knows where the data comes from. It validates the
  JSON (`parseCatalog`), filters with a pure function (`filterProducts`), loads the catalogue once and forgets a
  failed load so *Try again* really retries.
- **Cart logic** (`src/cart/cart.ts`) is a pure reducer; totals are computed in integer cents to avoid floating-point
  errors. The saved cart is read defensively: a corrupt value or another schema version gives an empty cart,
  duplicate lines are merged, and as soon as the catalogue loads (on any page, also after a failed attempt) the cart
  drops removed products and is capped to the current stock, so every count and quantity stepper agrees with it.

## Tests

- **Unit tests** (Vitest, `npm test`): catalogue validation, filtering, loading and retry, the cart reducer, the
  totals and the saved-cart schema (`src/**/*.test.ts`).
- **End-to-end tests** (Playwright, `npm run test:e2e`, desktop and mobile viewports): landing page to shop, category
  filter and accent-insensitive search, capped long search, full order with stock cap and minimum order, cart kept
  after a reload, edited or outdated saved cart, out-of-stock product, network error then retry (page and categories),
  search capped from the URL, unknown product and page, keyboard-only add to cart (`e2e/shop.spec.ts`). Run `npx playwright install chromium` once before the first run.
- **Continuous integration** (GitHub Actions, `.github/workflows/ci.yml`): lint, type check, unit tests, build and
  `npm audit` on Node 22.13.0 (lowest supported version) and 24, in parallel with the end-to-end tests.

## Deployment

`.github/workflows/pages.yml` builds the site with `BASE_PATH=/<repository>/` and publishes it to GitHub Pages on
every push to `main`. GitHub Pages has no rewrite rules, so the build copies `index.html` to `404.html`: a deep link
such as `/products/sourdough-loaf` is served by that page (with an HTTP 404 status) and the router takes over.

## Stack

React 19, React Router 7, TypeScript (strict), Vite 8; Vitest, Playwright, ESLint. No other runtime dependency.

## The 2022 starting point

![Shop screen with the 2022 layout](docs/screenshot-2022-shop.png)

The shop screen as the 2022 commits left it, captured after the first 2026 step had replaced the brand assets and
translated the text; layout and features are unchanged.
