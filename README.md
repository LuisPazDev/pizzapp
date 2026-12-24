# PizzApp · Restaurant operations

[Explore PizzApp](https://luispazdev.github.io/pizzapp/)

Pair a 12-inch Garden pie with citrus iced tea for $21.84 including illustrative tax. Try a custom pizza or a meal combo. Schedule pickup or delivery in Dallas time and watch the tracker while moving the ticket through Kitchen in a second tab.

Reserve holds a table for 90 minutes. Half-hour slots have sample holds on large tables to demonstrate the waitlist. Only one active order per fulfillment slot is allowed. The menu, service hours and performance metrics live in Admin.

[![PizzApp storefront with a pizza builder and reservation tools](pizzapp.jpg)](https://luispazdev.github.io/pizzapp/)

Customize size, crust, sauce and toppings, then add a meal combo. Try a tip and a coupon before checkout. Open the [kitchen board](https://luispazdev.github.io/pizzapp/#kitchen) in a second tab to prioritize a ticket, add a delay or advance it through the oven. Compare peak hours and time to ready in Admin.

## Explore the demo

Open Admin to review inventory, manage availability, toggle SAVE10, advance tickets and export the order ledger. Choose Lost acknowledgement at checkout to create a pending handoff. Retry from the queue and replay the same event. The event ID stays stable. Payment declined leaves the cart intact. Orders contains receipts, downloadable JSON and a text invoice.

## Scope

This educational project uses fictional prices, generated product images and a synthetic customer. Taxes, tips, fulfillment, staff controls and CRM receipts are illustrative. No real payments, accounts, messages or merchant connections. The public demo stores state in the current browser. Use a fresh browser context for a clean run. Cross-tab updates need shared storage and a modern HTTPS browser with Web Locks. A temporary session cannot sync.

## Planning a similar project?

[See the full portfolio](https://luispazdev.github.io/portfolio/#projects) or [message Luis on LinkedIn](https://www.linkedin.com/in/luispazdev/) with a sample workflow and the result you need. Please omit credentials and personal data.

## Reproduce

Node 24. Run npm ci, npm run build and node --test studio.test.mjs. Serve index.html, style.css, store.js and studio*.webp with the bundled license notices. Source is on main and static assets on gh-pages. Earlier Python flows cover the previous edition only.

## Local API lab

Run node server.mjs in a private working directory. The SQLite lab is separate from the public browser session. It accepts local CLI requests at http://127.0.0.1:4190 only. Use synthetic fixtures from studio.test.mjs. Never expose this unauthenticated lab as a merchant backend.

GET /api/catalog, /api/inventory, /api/cart, /api/orders, /api/crm and /api/incidents return a revision and data. POST JSON actions with the current rev to /api/cart (add, minus, remove), /api/inventory (stock, hidden), /api/orders (checkout, next, cancel) and /api/webhook (retry by order ID). Re-read on conflict. Amounts are integer USD cents. The test exercises an actual local HTTP restart and duplicate delivery. There is no external webhook destination.
