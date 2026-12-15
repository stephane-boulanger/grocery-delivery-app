# Corner Basket — grocery delivery demo

A small React app for a made-up grocery delivery service: a landing page and the first screen of a shop
(header with search, delivery sidebar).

**What this project is.** A training exercise from a web development bootcamp (August–September 2022), inspired by
quick-commerce grocery apps. The 2022 commits are kept as they are. In 2026 it was picked up again to be finished:
this first step (December 2026) moved it from Create React App to Vite, fixed the build and replaced every brand
asset with original shapes and text. The shop itself (catalogue, search, cart) is not built yet.
All neighbourhoods and products are invented; the app calls no external service and needs no API key.

![Landing page](docs/screenshot-home.png)

![Shop screen, as left in 2022](docs/screenshot-products.png)

## Quick start

Requires Node.js `^20.19.0 || >=22.12.0`.

```bash
npm install
npm start          # dev server on http://localhost:5173
npm run build      # production build in dist/
```

## Stack

React 19, React Router 7, Vite 8. No other runtime dependency.

## Status

| Done | Not done yet |
|---|---|
| Landing page, shop header and sidebar (2022 layout) | Product catalogue and categories |
| Vite build, `npm audit` clean | Search, cart, checkout summary |
| Original logo and illustration (inline SVG) | Tests, CI, online demo |
