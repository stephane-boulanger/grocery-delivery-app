# Corner Basket

[![CI](https://github.com/stephane-boulanger/grocery-delivery-app/actions/workflows/ci.yml/badge.svg)](https://github.com/stephane-boulanger/grocery-delivery-app/actions/workflows/ci.yml)

**A grocery cart that never holds more than the shop has in stock, survives a reload and works with the keyboard alone.**

[**Open the shop**](https://stephane-boulanger.github.io/grocery-delivery-app/) and fill a basket. The shop and its products are
fictional, and nothing is charged.

![A visitor filters the shop by category, adds products until the stock runs out, then opens the cart with its total and delivery fee](docs/demo.gif)

## Why I built it

I started it in August 2022, while I was a project manager at SNCF Connect and a student of the full-stack bootcamp of Le
Reacteur. The idea came from the grocery apps that deliver in minutes. The first version was a landing page and the frame of a
shop. It now has a complete order, from the shelf to the confirmation. The first commits are still in the history.

## What you can do

- **Browse and search** 24 products in 6 categories. The search ignores case and accents, and the address keeps your filters, so
  you can share a filtered page.
- **Fill the cart.** It stops at the stock, asks for a €10 minimum, and delivery is free from €30.
- **Come back later.** The cart is still there. If the stock went down, the quantities follow.
- **Use only the keyboard,** in light or dark theme.

## How it works

- **The rules live in one pure function,** not in the buttons. No screen can go over the stock.
- **Money is counted in whole cents,** so totals never drift.
- **One file knows where the data comes from.** Replacing the JSON catalogue with a real API would change that file only.
- **Errors have a way out.** If the catalogue does not load, "Try again" really tries again.

React, React Router and TypeScript. Unit tests and browser tests run on every pull request. No violation found by axe on 10 pages
and states, and 100 for accessibility in Lighthouse.

[All the features, the decisions and the limits](docs/details.md)

## Run it

Needs Node.js 22.13+, 24 or 26+.

```sh
npm install
npm start          # http://localhost:5173
npm test           # unit tests
npm run test:e2e   # browser tests; first run: npx playwright install chromium
```
