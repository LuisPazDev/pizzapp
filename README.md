# PizzApp · Luis Paz Dev

[Open the restaurant demo](https://luispazdev.github.io/pizzapp/)

A 2026 refresh of my original educational restaurant project. Explore the menu, search by ingredient, change a pizza size and test a pickup order or a table reservation. Product images and the cart context come from the earlier project.

## What the demo does

- The cart keeps different sizes separate and stores product IDs, quantities and options in local browser storage when available.
- Prices are calculated in cents. A 16-inch pizza adds $4.50. The 4% example tax is fictional and is rounded once per cart.
- The reservation form checks for a future date and time in the visitor's local time zone. Use a fictional name. The demo does not check real availability.
- Order and reservation confirmations stay in the browser. No payment, account, email, Firebase connection or real booking is involved. The original code remains in Git history.

## Build and check

With Node.js 22+ run npm ci and npm run build. Serve index.html, style.css, store.js and the WebP images at the same path. Keep the third-party license notices with redistributions.

With Python Playwright and its browsers installed, run python test.py after building. ENGINE=webkit selects WebKit. LIVE=1 tests the public GitHub Pages URL. The checks cover filtering, sizes, quantities, local persistence, totals, invalid dates, a blank name, checkout, simulated table booking and unexpected requests.

Source lives on main. The gh-pages branch serves the compiled site.
