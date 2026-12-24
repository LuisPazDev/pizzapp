import React, { useState, useEffect, useRef, useContext } from "react";
import { createRoot } from "react-dom/client";
import { CartContext } from "./CartContext.jsx";
import { Ticket, Pickup } from "./Receipt.jsx";
import {
  catalog,
  get,
  price,
  line,
  valid,
  totals,
  makeReceipt,
  restoreReceipt,
  slots,storeDay,instant,
} from "./orders.mjs";
const images = IMAGES,
  brand = "PizzApp",
  bag = "Cart",
  key = "lp.v3.PizzApp",
  receiptKey = key + ".receipt",
  money = (c) => "$" + (c / 100).toFixed(2);
function load() {
  try {
    const c = JSON.parse(localStorage.getItem(key));
    if (valid(c))
      return c.map(({ id, option, quantity }) => ({ id, option, quantity }));
  } catch {}
  return [];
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
        <b aria-live="polite">{money(price(r))}</b>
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
                {x === "16″" ? " +$4.50" : ""}
              </option>
            ))}
          </select>
        )}
        <button
          className="add"
          aria-label={(option ? "Add to cart ＋" : "Select size")+" for "+item.name}
          disabled={!option}
          onClick={() => add(r)}
        >
          {option ? "Add to " + bag.toLowerCase() + " ＋" : "Select size"}
        </button>
      </div>
    </article>
  );
}
function archive(){
 try{return JSON.parse(localStorage.getItem('pz.history.1')||'[]').map(r=>restoreReceipt(JSON.stringify(r))).filter(Boolean)}
 catch{return []}
}
function saveHistory(next){
 const past=archive().filter(r=>r.id!==next.id);
 const active=r=>Date.parse(r.pickup)>Date.now()&&localStorage.getItem('pizzapp.demo.kitchen.'+r.id)!=='Cancelled';
 const keep=[next,...past.filter((r,i)=>i<63||active(r))];
 localStorage.setItem('pz.history.1',JSON.stringify(keep))
}
function available(){
 return slots().filter(t=>!archive().some(r=>r.pickup===t&&localStorage.getItem('pizzapp.demo.kitchen.'+r.id)!=='Cancelled'))
}
function App() {
  const [cart, setCart] = useState(load),
    [cat, setCat] = useState("All"),
    [view, setView] = useState(""),
    [reservation, setReservation] = useState(""),
    [receipt, setReceipt] = useState(() => {
      try {
        return restoreReceipt(localStorage.getItem(receiptKey));
      } catch {
        return null;
      }
    }),
    [ticketSaved, setTicketSaved] = useState(true),
    [choices, setChoices] = useState([]),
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
  useEffect(() => {
    if (view && dlg.current.open) {
      dlg.current.scrollTop = 0;
      dlg.current.querySelector("h2").focus({ preventScroll: true });
    }
  }, [view]);
  function show(v) {
    if (v === "checkout") setChoices(available());
    if (v === "checkout" || v === "book") {
      lock.current = false;
      setBusy(false);
    }
    err("");
    setView(v);
    if (!dlg.current.open) dlg.current.showModal();
  }
  const { count, subtotal, tax } = totals(cart);
  function remember(next) {
    setReceipt(next);
    try {
      if (next) {
        localStorage.setItem(receiptKey, JSON.stringify(next));
        saveHistory(next)
      }
      else {
        localStorage.removeItem(receiptKey);
        if(receipt){
          localStorage.setItem("pz.history.1",JSON.stringify(archive().filter(r=>r.id!==receipt.id)));
          localStorage.removeItem("pizzapp.demo.kitchen."+receipt.id);
        }
      }
      setTicketSaved(true);
    } catch {
      setTicketSaved(false);
    }
  }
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
    if (table && !(instant(f.get("date"),f.get("time")) > new Date()))
      return err("Choose a future time.");
    if (!table && !cart.length) return;
    const now = new Date();
    const pickup = f.get("pickup");
    if (!table && !available().includes(pickup)) {
      setChoices(available());
      return err("That time is no longer available. Choose a new pickup time.");
    }
    lock.current = true;
    setBusy(true);
    if (table) {
      setReservation(
        f.get("guests") +
          (f.get("guests") === "1" ? " guest · " : " guests · ") +
          f.get("date") +
          " · " +
          f.get("time")+" Dallas",
      );
      show("reserved");
    } else {
      remember(makeReceipt(cart, pickup, now));
      setCart([]);
      show("done");
    }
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
          <div className="order-tools">
            {receipt && (
              <button
                className="plain ticket-link"
                onClick={() => show("done")}
              >
                Last order
              </button>
            )}
            <button className="bag" onClick={() => show("cart")}>
              {bag} <span aria-live="polite">{count}</span>
            </button>
          </div>
        </div>
      </header>
      <main id="top" className="wrap">
        <section className="hero">
          <div className="copy">
            <small>{"DALLAS PICKUP   /   11 AM – 9 PM"}</small>
            <h1>
              Pizza, straight
              <br />
              from the oven.
            </h1>
            <p>
              {
                "Choose your pie and a pickup time, or book a table. Interactive demo."
              }
            </p>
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
        {count > 0 && (
          <button className="dock" onClick={() => show("cart")}>
            <span>View cart · {count}</span>
            <b>{money(subtotal + tax)}</b>
          </button>
        )}
        <footer>
          {brand}　 /　 <a href="https://luispazdev.github.io/portfolio/#projects">Luis Paz Dev</a>　 ·　 Interactive demo. Sample prices and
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
          <h2 id="dialogTitle" tabIndex={-1}>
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
                    <div
                      className="qty"
                      role="group"
                      aria-label={get(r).name + " " + r.option}
                    >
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
                {cart.some((row) => row.id < 4) &&
                  !cart.some((row) => row.id === 5) && (
                    <div className="pair">
                      <img alt="" src={images.drinksmenu} />
                      <div>
                        <b>Citrus iced tea</b>
                        <br />
                        {money(catalog[4].price)}
                      </div>
                      <button
                        onClick={() =>
                          add({ id: 5, option: "Regular", quantity: 1 })
                        }
                      >
                        Add tea +
                      </button>
                    </div>
                  )}
                <p className="line">
                  Subtotal <span>{money(subtotal)}</span>
                </p>
                <p className="line">
                  Sample tax (4%) <span>{money(tax)}</span>
                </p>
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
                  <input name="date" required type="date" min={storeDay()} />
                </label>
                <label>
                  Time (Dallas)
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
              <>
                <Pickup choices={choices} />
                <small>One pickup per Dallas slot in this browser. Cancelling frees the slot.</small>
                <p className="fine">
                  Allow 30 minutes. Choose from the next three calendar days.
                </p>
                <p>
                  {count} item{count === 1 ? "" : "s"} · {money(subtotal + tax)}{" "}
                  · No charge
                </p>
              </>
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
        {view === "done" && receipt && (
          <Ticket
            receipt={receipt}
            empty={!cart.length}
            saved={ticketSaved}
            reorder={() => {
              if (!cart.length) {
                setCart(receipt.rows);
                show("cart");
              }
            }}
            clear={() => {
              remember(null);
              dlg.current.close();
            }}
          />
        )}
        {view === "reserved" && (
          <>
            <h3>{reservation}</h3>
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
