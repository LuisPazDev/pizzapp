import { slots } from "./orders.mjs";
export const pie = true,
  brand = "PizzApp",
  prefix = "PZ",
  stages = ["Received", "Preparing", "In oven", "Ready", "Delivered"];
export const times = (s) =>
  slots().filter(
    (t) =>
      +new Intl.DateTimeFormat("en-US", {
        hourCycle: "h23",
        hour: "2-digit",
        timeZone: "America/Chicago",
      }).format(new Date(t)) <= s.close,
  );
export const products = [
  ["Garden pie", 1650, 0, "Peppers, mushrooms, olives"],
  ["Classic pepperoni", 1800, 1, "Pepperoni"],
  ["Basil margherita", 1500, 2, "Tomatoes, basil"],
  ["Chocolate shake", 950, 6, "Cocoa, cream, cookie crumbs"],
  ["Citrus iced tea", 450, 7, "Lemon, mint, black tea"],
  ["Wild mushroom", 1850, 3, "Mushrooms, herbs"],
  ["BBQ chicken", 1950, 4, "Chicken, red onion"],
  ["Hot honey", 1900, 5, "Sausage, chili, honey"],
  ["Tiramisu", 750, 8, "Espresso, cocoa, mascarpone"],
].map(([name, price, tile, detail], i) => ({
  id: i + 1,
  name,
  price,
  tile,
  detail,
  sheet: 3,
  category: tile < 6 ? "Pizza" : tile === 7 ? "Drinks" : "Dessert",
  options: tile < 6 ? ["12″", "16″"] : ["Regular"],
}));
export const baseToppings = (p) =>
  p.category === "Pizza"
    ? [...p.detail.toLowerCase().split(", "), "mozzarella"]
    : [];
