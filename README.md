# PizzApp · Luis Paz Dev

[Restaurant demo](https://luispazdev.github.io/pizzapp/) · A refresh of my original educational restaurant project. Original product photographs and cart context are retained. The demo uses fictional prices and a simulated kitchen.

## Try a repeat order

1. Add a 12-inch Garden pie and use the tea suggestion in the cart. The cart calculates $21.00 plus $0.84 in example tax.
2. Continue to checkout, enter a fictional name and pick a Dallas time. Confirm to see an itemized ticket. No card, email or network request is required.
3. Choose **Download order JSON**, reload and open **Last order**. Exporting the same ticket again yields the same order and event IDs. A new checkout always creates a new ID.
4. Reorder into an empty cart, or forget the ticket. Any items already in the cart are protected. A simulated table reservation is available separately.

## How the demo works

- Five items with size-specific prices and a limit of 12 per line. A 16-inch pizza adds $4.50. The fictional 4% charge is rounded once in cents per cart.
- Slots run from 11 am to 9 pm every 30 minutes in Dallas (America/Chicago), with a 30-minute lead time. The list covers today and two further calendar days. The cutoff is checked again on submission.
- The cart and most recent pickup ticket stay in browser storage when available. A blocked storage API leaves the experience in memory until reload. The sample name is never included in the ticket or export.
- The JSON file is a local handoff to the CRM demo. It contains order and event IDs, a shared synthetic customer, UTC timestamp, currency, items with SKU, quantity and unit price, the illustrative fee and total in cents. The consumer must validate and deduplicate the event. No real account, booking, payment, remote capacity check, outbound integration or shared order database is active.

## Reproduce

With Node.js 22 or newer, run the following from the source directory.

```sh
npm ci
npm test
npm run portable
```

This produces a self-contained PizzApp.html and the compiled store.js. To serve the multi-file build use index.html, style.css, store.js, all six WebP assets and the included third-party license notices at the same path. Source belongs on main, the compiled site on gh-pages.

With Python Playwright and its browsers installed, run these checks after building.

```sh
python test.py
ENGINE=webkit python test.py
python flow.py
ENGINE=webkit python flow.py
PAGE=PizzApp.html python flow.py
```

Set CHROMIUM_PATH when running a system Chromium binary. Tests use widths 320, 390, 768 and 1280. The original test uses an intercepted route to serve local files unless LIVE=1 is explicitly passed to test.py. The flow test uses a local browser file and rejects outbound HTTP requests. To export a fresh synthetic fixture run SAVE_EVENT=1 python flow.py. The tested desktop browsers emulate viewport sizes. Physical iPhone and live merchant systems are outside these tests.

### Pickup and kitchen
All pickup and reservation times use Dallas (America/Chicago), independent of the browser. Run node --test orders.test.mjs. Confirm a fictional pickup, retry the simulated lost acknowledgement and mark the ticket preparing. Reload and reopen Last order. Cancel it and retry. The same ticket stays cancelled. The kitchen is a local single-browser simulation keyed by receipt ID. No restaurant or inventory service is connected.

Kitchen board lists the latest 64 synthetic receipts plus any older active pickup slots on this browser. Each active ticket holds a pickup slot locally. Cancellation or forgetting releases it. This rehearsal assumes one active browser tab.
