# Corner Basket

[![CI](https://github.com/stephane-boulanger/grocery-delivery-app/actions/workflows/ci.yml/badge.svg)](https://github.com/stephane-boulanger/grocery-delivery-app/actions/workflows/ci.yml)

**A grocery cart that never holds more than the shop has in stock, survives a reload and works with the keyboard alone.**

[**Open the shop**](https://stephane-boulanger.github.io/grocery-delivery-app/) and try to order seven cinnamon rolls. There are six
left. The shop and its products are fictional, and nothing is charged.

![A visitor opens the bakery, adds cinnamon rolls until the stock runs out at six, then sees the cart with its total and delivery fee](docs/demo.gif)

## Where it comes from

I started it in August 2022, the year I took the full-stack bootcamp of Le Reacteur, while I was a project manager at SNCF Connect.
The idea came from the grocery apps that deliver in minutes. My first version was a landing page and an empty shop layout.
Today you can go from the shelf to the order confirmation. The 2022 commits are kept as they were.

## The shop

There are 24 products in 6 categories. The search ignores case and accents, and the address of the page keeps your filters, so you can
send a filtered shelf to someone.

The cart has real rules: no more than the stock, a €10 minimum, free delivery from €30. Close the tab and come back, and it is
still there. If the stock went down in the meantime, your quantities follow.

It all works from the keyboard, on a phone, and in light or dark theme.

## The code

| Choice | Why |
|---|---|
| The cart rules live in one pure function, not in the buttons | No screen can go over the stock |
| Money is counted in whole cents | Totals never drift |
| One file knows where the data comes from | A real API would change that file only |
| The saved cart is checked before it is used | A damaged one gives an empty cart, not a crash |

React, React Router and TypeScript. Unit tests and browser tests run on every pull request. axe finds no violation on 10 pages and
states, and Lighthouse gives 100 for accessibility.

[All the features, the decisions and the limits](docs/details.md)

## Run it

Needs Node.js 22.13+, 24 or 26+.

```sh
npm install
npm start          # http://localhost:5173
npm test           # unit tests
npm run test:e2e   # browser tests; first run: npx playwright install chromium
npm run lint
npm run build      # type check, then production build in dist/
```

Code: [MIT license](LICENSE).
