export const catalog = [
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
export const get = (r) => catalog[r.id - 1],
  price = (r) => get(r).price + (r.option === "16″" ? 450 : 0),
  line = (r) => r.id + ":" + r.option;
export function valid(c) {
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

export function totals(rows) {
  if (!valid(rows)) throw new TypeError("Invalid cart");
  const count = rows.reduce((sum, row) => sum + row.quantity, 0);
  const subtotal = rows.reduce(
    (sum, row) => sum + price(row) * row.quantity,
    0,
  );
  const tax = Math.round((subtotal * 4) / 100);
  return { count, subtotal, tax, total: subtotal + tax };
}

const clock=new Intl.DateTimeFormat('en-US',{timeZone:'America/Chicago',year:'numeric',month:'2-digit',day:'2-digit',hourCycle:'h23',hour:'2-digit',minute:'2-digit'});
function civil(d){
 const parts=Object.fromEntries(clock.formatToParts(d).map(p=>[p.type,Number(p.value)]));
 return Date.UTC(parts.year,parts.month-1,parts.day,parts.hour,parts.minute)
}
export function storeDay(now=new Date()){return new Date(civil(now)).toISOString().slice(0,10)}
// Opening hours are outside the repeated/skipped early-morning DST hour.
export function instant(day,hhmm){
 const target=Date.parse(day+'T'+hhmm+':00Z');
 const probe=target+6*3600000;
 return new Date(probe+target-civil(new Date(probe)))
}
export function slots(now=new Date()){
 const opening=Date.parse(storeDay(now)+'T11:00:00Z'), results=[];
 for(let i=0;i<3;i++){
   const day=new Date(opening+86400000*i).toISOString().slice(0,10);
   const start=instant(day,'11:00').getTime();
   for(let n=0;n<=20;n++){
    const at=start+1800000*n;
    if(at-now>=1800000)results.push(new Date(at).toISOString())
   }
 }
 return results;
}
const validId = /^[A-F0-9]{16}$/;
const validInstant = (x) =>
  typeof x === "string" &&
  Number.isFinite(Date.parse(x)) &&
  new Date(x).toISOString() === x;
export function makeReceipt(rows, pickup, now = new Date()) {
  if (!rows.length || !valid(rows) || !slots(now).includes(pickup)) {
    throw new RangeError("Invalid pickup or cart");
  }
  const id = Array.from(crypto.getRandomValues(new Uint8Array(8)), (n) =>
    n.toString(16).padStart(2, "0"),
  )
    .join("")
    .toUpperCase();
  return {
    id,
    at: now.toISOString(),
    pickup,
    rows: rows.map(({ id, option, quantity }) => ({ id, option, quantity })),
    amount: totals(rows).total,
  };
}
export function restoreReceipt(raw) {
  try {
    const { id, at, pickup, rows, amount } = JSON.parse(raw);
    if (
      typeof id !== "string" ||
      !validId.test(id) ||
      !validInstant(at) ||
      !validInstant(pickup) ||
      !valid(rows) ||
      !rows.length ||
      amount !== totals(rows).total ||
      Date.parse(pickup) - Date.parse(at) < 30 * 60000 ||
      Date.parse(pickup) - Date.parse(at) > 74 * 3600000
    )
      return null;
    return {
      id,
      at,
      pickup,
      rows: rows.map(({ id, option, quantity }) => ({ id, option, quantity })),
      amount,
    };
  } catch {
    return null;
  }
}
export function asEvent(receipt) {
  const { id, at, rows } = receipt;
  const { tax, total } = totals(rows);
  return {
    event_id: "PZ-E-" + id,
    order_id: "PZ-" + id,
    customer_id: "PZ-DEMO-01",
    occurred_at: at,
    currency: "USD",
    total_cents: total,
    fee_cents: tax,
    items: rows.map((r) => ({
      sku:
        "PZ-" +
        r.id +
        "-" +
        (r.option === "Regular" ? "REG" : r.option.slice(0, 2)),
      quantity: r.quantity,
      unit_cents: price(r),
    })),
  };
}
