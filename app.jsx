import React, { useState, useEffect, useRef, useContext } from "react";
import { createRoot } from "react-dom/client";
import { CartContext } from "./CartContext.jsx";
((images = IMAGES),
  (brand = "PizzApp"),
  (key = "lp.v3." + brand),
  (bag = "Cart"),
  (money = (c) => "$" + (c / 100).toFixed(2)));
const catalog = [
  [
    "Garden pie",
    "Pizzas",
    "pizzacard",
    1650,
    "Fresh greens, mushrooms & mozzarella",
  ],
  [
    "Classic pepperoni",
    "Pizzas",
    "pizzacard2",
    1800,
    "Tomato sauce, pepperoni & mozzarella",
  ],
  [
    "Basil margherita",
    "Pizzas",
    "pizzacard3",
    1500,
    "Fresh basil, tomatoes & olive oil",
  ],
  [
    "Chocolate shakes",
    "Desserts",
    "dessertsmenu",
    950,
    "A pair of chocolate milkshakes",
  ],
  [
    "Citrus iced tea",
    "Drinks",
    "drinksmenu",
    450,
    "Fresh citrus, mint & black tea",
  ],
].map(([name, category, img, price, detail], i) => ({
  id: i + 1,
  name,
  category,
  img,
  price,
  detail,
  options: i < 3 ? ["12″", "16″"] : ["Regular"],
}));
const get = (r) => catalog[r.id - 1],
  price = (r) => get(r).price + (r.option === "16″" ? 450 : 0),
  line = (r) => r.id + ":" + r.option;
function valid(c) {
  return (
    Array.isArray(c) &&
    c.length <= 50 &&
    c.every(
      (r) =>
        r &&
        Number.isInteger(r.id) &&
        get(r)?.options.includes(r.option) &&
        Number.isInteger(r.quantity) &&
        r.quantity > 0 &&
        r.quantity <= 12,
    ) &&
    new Set(c.map(line)).size === c.length
  );
}
function load() {
  try {
    const c = JSON.parse(localStorage.getItem(key));
    if (valid(c))
      return c.map(({ id, option, quantity }) => ({ id, option, quantity }));
  } catch {}
  return [];
}
function day(d = new Date()) {
  return [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, "0"),
    String(d.getDate()).padStart(2, "0"),
  ].join("-");
}
function Product({ item }) {
  const { add } = useContext(CartContext),
    [option, set] = useState(item.options.length === 1 ? "Regular" : "12″");
  const r = { id: item.id, option, quantity: 1 };
  return (
    <article>
      <div className={"pic " + item.img}>
        <img src={images[item.img]} alt={item.name} />
      </div>
      <div className="line">
        <h3>{item.name}</h3>
        <b>{money(price(r))}</b>
      </div>
      <p>{item.detail}</p>
      <div className="line">
        {item.options.length > 1 && (
          <select
            aria-label={"Size for " + item.name}
            value={option}
            onChange={(e) => set(e.target.value)}
          >
            {item.options.map((x) => (
              <option key={x} value={x}>
                {x}
              </option>
            ))}
          </select>
        )}
        <button className="add" disabled={!option} onClick={() => add(r)}>
          {option ? "Add to " + bag.toLowerCase() + " ＋" : "Select size"}
        </button>
      </div>
    </article>
  );
}
function App() {
  const [cart, setCart] = useState(load),
    [cat, setCat] = useState("All"),
    [view, setView] = useState(""),
    [receipt, setReceipt] = useState(""),
    [q, setQ] = useState(""),
    [busy, setBusy] = useState(false),
    [error, err] = useState(""),
    [saved, save] = useState(true),
    dlg = useRef(),
    lock = useRef(false);
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(cart));
    } catch {
      save(false);
    }
  }, [cart]);
  function show(v) {
    err("");
    setView(v);
    if (!dlg.current.open) dlg.current.showModal();
  }
  const count = cart.reduce((a, r) => a + r.quantity, 0),
    subtotal = cart.reduce((a, r) => a + price(r) * r.quantity, 0),
    tax = Math.round(subtotal * 0.04);
  function adjust(r, n) {
    setCart((c) =>
      c
        .map((x) => (line(x) === line(r) ? { ...x, quantity: n } : x))
        .filter((x) => x.quantity > 0),
    );
  }
  function add(r) {
    const old = cart.find((x) => line(x) === line(r));
    show("cart");
    if (old) {
      if (old.quantity >= 12) return err("Limit reached for this size.");
      adjust(old, old.quantity + 1);
    } else setCart([...cart, r]);
  }
  const results = catalog.filter(
    (x) =>
      (cat === "All" || cat === x.category) &&
      (x.name + " " + x.detail + " " + x.category)
        .toLowerCase()
        .includes(q.trim().toLowerCase()),
  );
  function submit(e) {
    e.preventDefault();
    if (lock.current) return;
    const f = new FormData(e.currentTarget),
      table = view === "book";
    if (!String(f.get("name")).trim()) return err("Enter a sample name.");
    if (table && !(new Date(f.get("date") + "T" + f.get("time")) > new Date()))
      return err("Choose a future time.");
    if (!table && !cart.length) return;
    lock.current = true;
    setBusy(true);
    const result = table
      ? f.get("guests") +
        (f.get("guests") === "1" ? " guest · " : " guests · ") +
        f.get("date") +
        " · " +
        f.get("time")
      : count +
        " item" +
        (count === 1 ? "" : "s") +
        " · " +
        money(subtotal + tax);
    setReceipt(result);
    if (!table) setCart([]);
    show(table ? "reserved" : "done");
    lock.current = false;
    setBusy(false);
  }
  return (
    <CartContext.Provider value={{ add }}>
      <header>
        <div className="wrap bar">
          <a href="#top" className="brand">
            {"Pizz"}
            <em>{"App"}</em>
          </a>
          <nav>
            <a href="#catalog">{"Menu"}</a>
            {
              <button className="plain" onClick={() => show("book")}>
                Reserve
              </button>
            }
          </nav>
          <button className="bag" onClick={() => show("cart")}>
            {bag} <span>{count}</span>
          </button>
        </div>
      </header>
      <main id="top" className="wrap">
        <section className="hero">
          <div className="copy">
            <small>{"PIZZAPP   /   THE HOUSE MENU"}</small>
            <h1>
              Pizza, straight
              <br />
              from the oven.
            </h1>
            <p>{"Try a pickup order or a table reservation. Demo only."}</p>
            <div className="actions">
              <a
                className="cta"
                href="#catalog"
                onClick={() => {
                  setCat("All");
                  setQ("");
                }}
              >
                {"Explore menu"}　↘
              </a>
              {
                <button className="plain" onClick={() => show("book")}>
                  Book a table
                </button>
              }
            </div>
          </div>
          <img
            className="heroimg"
            alt={"Fresh vegetable pizza"}
            src={images["pizzahome"]}
          />
        </section>
        <section id="catalog">
          <div className="line title">
            <h2>{"Our menu"}</h2>
            <input
              type="search"
              aria-label="Search"
              placeholder={"Search the menu"}
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />
          </div>
          <div className="filters">
            {["All", ...new Set(catalog.map((x) => x.category))].map((x) => (
              <button
                key={x}
                aria-pressed={cat === x}
                onClick={() => setCat(x)}
              >
                {x}
              </button>
            ))}
          </div>
          <div className="grid">
            {results.map((x) => (
              <Product key={x.id} item={x} />
            ))}
          </div>
          {!results.length && (
            <p role="status">
              No matches.{" "}
              <button
                className="plain"
                onClick={() => {
                  setQ("");
                  setCat("All");
                }}
              >
                Clear filters
              </button>
            </p>
          )}
        </section>
        <footer>
          {brand}　 /　 Luis Paz Dev　 ·　 Interactive demo. Sample prices and
          products. No live transactions.
        </footer>
      </main>
      <dialog
        ref={dlg}
        aria-labelledby="dialogTitle"
        onClose={() => {
          err("");
          setView("");
        }}
      >
        <div className="line">
          <h2 id="dialogTitle">
            {
              {
                cart: "Your " + bag.toLowerCase(),
                book: "Book a table",
                checkout: "Pickup details",
                done: "Demo order complete",
                reserved: "Demo reservation",
              }[view]
            }
          </h2>
          <button
            aria-label="Close"
            className="close"
            onClick={() => dlg.current.close()}
          >
            ×
          </button>
        </div>
        {view === "cart" && (
          <>
            {!cart.length ? (
              <p>Your {bag.toLowerCase()} is empty.</p>
            ) : (
              cart.map((r) => (
                <div className="item" key={line(r)}>
                  <img alt="" src={images[get(r).img]} />
                  <div>
                    <b>{get(r).name}</b>
                    <p>
                      {""}
                      {r.option} · {money(price(r) * r.quantity)}
                    </p>
                    <div className="qty">
                      <button
                        aria-label="Decrease"
                        onClick={() => {
                          err("");
                          adjust(r, r.quantity - 1);
                        }}
                      >
                        −
                      </button>
                      {r.quantity}
                      <button
                        aria-label="Increase"
                        disabled={r.quantity >= 12}
                        onClick={() => adjust(r, r.quantity + 1)}
                      >
                        +
                      </button>
                      <button className="plain" onClick={() => adjust(r, 0)}>
                        Remove
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
            {!!cart.length && (
              <>
                <p>Subtotal　{money(subtotal)}</p>
                <p>Sample tax (4%)　{money(tax)}</p>
                <h3 className="line">
                  Total <span>{money(subtotal + tax)}</span>
                </h3>
                <button className="cta" onClick={() => show("checkout")}>
                  Demo checkout
                </button>
              </>
            )}
            <button className="plain more" onClick={() => dlg.current.close()}>
              Continue browsing
            </button>
            {!saved && <p>Storage unavailable. Cart lasts until refresh.</p>}
          </>
        )}
        {["book", "checkout"].includes(view) && (
          <form onSubmit={submit}>
            <p>Practice only. Use a fictional name. No data is sent.</p>
            <label>
              Sample name
              <input
                name="name"
                required
                maxLength="40"
                autoComplete="off"
                placeholder="Alex"
              />
            </label>
            {view === "book" ? (
              <>
                <label>
                  Date
                  <input name="date" required type="date" min={day()} />
                </label>
                <label>
                  Time (local)
                  <select name="time">
                    {["17:00", "18:00", "19:00", "20:00", "21:00"].map((t) => (
                      <option key={t}>{t}</option>
                    ))}
                  </select>
                </label>
                <label>
                  Guests
                  <select name="guests" defaultValue="2">
                    {[1, 2, 3, 4, 5, 6].map((t) => (
                      <option key={t}>{t}</option>
                    ))}
                  </select>
                </label>
              </>
            ) : (
              <p>
                {count} item{count === 1 ? "" : "s"} · {money(subtotal + tax)} ·
                No charge
              </p>
            )}
            <button disabled={busy} className="cta">
              Confirm simulation
            </button>
            {view === "checkout" && (
              <button
                type="button"
                className="plain more"
                onClick={() => show("cart")}
              >
                Back to {bag.toLowerCase()}
              </button>
            )}
          </form>
        )}
        {["done", "reserved"].includes(view) && (
          <>
            <h3>{receipt}</h3>
            <p>Simulation complete. Nothing was booked, charged or sent.</p>
            <button className="cta" onClick={() => dlg.current.close()}>
              Done
            </button>
          </>
        )}
        {error && <p role="alert">{error}</p>}
      </dialog>
    </CartContext.Provider>
  );
}
createRoot(document.getElementById("root")).render(<App />);
