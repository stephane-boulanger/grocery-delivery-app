# Corner Basket — grocery delivery demo

A React and TypeScript storefront for a made-up grocery delivery service: browse a catalogue by category, search it,
open a product, fill a cart with stock-aware quantities and place a demo order.

**What this project is.** A training exercise from a web development bootcamp (August–September 2022), inspired by
quick-commerce grocery apps. The 2022 commits are kept as they are; at that point the app had a landing page and the
static frame of a shop screen. In December 2026 it was picked up again and finished: migration to Vite and TypeScript,
every brand asset replaced with new images and text, and the whole shopping flow written. All neighbourhoods and
products are invented; the app calls no external service, needs no API key and charges nothing.

**Live demo:** https://stephane-boulanger.github.io/grocery-delivery-app/

![Landing page](docs/screenshot-home.png)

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

## Accessibility and design

- Everything works with the keyboard (skip link, visible focus ring, steppers and links in reading order); the
  order confirmation moves focus to its heading, and result counts and status messages are announced.
- When a click replaces or disables its own button (Add to cart, + at the limit, − down to zero, Remove), focus
  moves to the control that takes its place, or to "Browse products" once the cart is empty. On small screens the
  header stays on one row, so the tab order matches what is on screen.
- `e2e/a11y.spec.ts` runs axe on 10 pages and states (including empty, error and 404) in light and dark themes:
  0 violations for the WCAG 2.2 AA and best-practice rules.
- Lighthouse 13.8.0 on the local production build (`npm run build && npm run preview`), mobile and desktop presets,
  pages `/`, `/products` and `/products/aged-cheddar`: 100 in accessibility and 100 in best practices.
- Dark mode follows the system setting; `prefers-reduced-motion` stops the loading animation; layouts checked at
  375, 768 and 1440 px.

| Before: 2022 layout | After (2026) |
|---|---|
| ![Shop screen with the 2022 layout](docs/before/2022-shop.png) | ![Shop screen in 2026](docs/after/shop-1440.png) |

The *before* screenshot is the shop screen as the 2022 commits left it, captured after the first 2026 step had
replaced the brand assets and translated the text; layout and features are unchanged.

| 375 px | 768 px | Dark theme |
|---|---|---|
| ![Shop at 375 px](docs/after/shop-375.png) | ![Shop at 768 px](docs/after/shop-768.png) | ![Shop in dark mode](docs/after/shop-1440-dark.png) |

## Architecture and decisions

- **No backend.** The catalogue is a static JSON file validated at load time. A server would add hosting and a
  second deployment without showing anything the data layer does not already show; GitHub Pages is enough.
- **One data-access module.** `src/api/catalog.ts` is the only place that knows the data source. Pages call
  `catalogApi`; swapping the JSON file for an HTTP API would change this file only. `createCatalogApi` takes the
  loader as a parameter, which is what makes it testable without network.
- **No state library.** Server-like data goes through a small `useAsync` hook (loading, error, retry; a stale
  response is ignored); the cart is a `useReducer` with a pure reducer shared through one context. Everything else
  is local component state, for example the retry counter in `ShopLayout`, the order confirmation in `CartPage` and
  the load-failure flag in `ProductImage`.
- **Money in integer cents.** Prices are stored and summed as integers and formatted only for display, so totals
  never drift (`0.1 + 0.2` problems cannot happen).
- **Rules live in the reducer, not in the buttons.** The stock and per-item caps are enforced by `cartReducer`, so
  no UI path can exceed them; the buttons only reflect the limit.
- **Filters in the URL.** Category and search are query parameters, so the back button, reload and shared links
  all work, and the list needs no extra state.
- **Defensive persistence.** The saved cart has a schema version; anything unreadable is dropped instead of
  crashing the app, and quantities are re-capped against the current stock when totals are computed.
- **Images shipped with the app.** Product pictures live in `public/images/` as 480 px WebP files (about 11 KB each),
  load lazily in the product list and the cart (eagerly on the product page, where the picture is above the fold),
  have fixed dimensions so the layout does not shift, and fall back to an initials tile if one fails to load. No image is fetched from another site.
- **Tooling choices.** TypeScript 6.0 rather than 7 because `typescript-eslint` does not support 7 yet; Node 22.13 or
  later because Vitest 5 and ESLint 10 require it.

## Limits

- Demo only: no accounts, no payment, no real delivery, no address entry.
- Stock is static: it does not decrease when an order is placed.
- Deep links on GitHub Pages are served by a `404.html` copy of the app, so they come back with an HTTP 404 status
  even though the page renders.
