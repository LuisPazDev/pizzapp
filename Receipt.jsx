import React from "react";
import { asEvent, get, line, price, totals } from "./orders.mjs";

const formatSlot = (value) =>
  new Date(value).toLocaleString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
const money = (cents) => "$" + (cents / 100).toFixed(2);

function download(receipt) {
  const event = asEvent(receipt);
  const url = URL.createObjectURL(
    new Blob([JSON.stringify(event, null, 2)], { type: "application/json" }),
  );
  const link = document.createElement("a");
  link.href = url;
  link.download = event.order_id + ".json";
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
}

export function Pickup({ choices }) {
  return (
    <label>
      Pickup time · local
      <select name="pickup" required>
        {choices.map((t) => (
          <option key={t} value={t}>
            {formatSlot(t)}
          </option>
        ))}
      </select>
    </label>
  );
}

export function Ticket({ receipt, reorder, empty, saved, clear }) {
  const { total, tax, subtotal } = totals(receipt.rows);
  return (
    <>
      <div className="ticket">
        <small>DEMO PICKUP · #{receipt.id.slice(-6)}</small>
        <strong>{formatSlot(receipt.pickup)} local</strong>
        <ul>
          {receipt.rows.map((r) => (
            <li key={line(r)}>
              <span>
                {r.quantity} × {get(r).name} · {r.option}
              </span>
              <b>{money(r.quantity * price(r))}</b>
            </li>
          ))}
        </ul>
        <div className="line">
          Subtotal <span>{money(subtotal)}</span>
        </div>
        <div className="line">
          Sample tax (4%) <span>{money(tax)}</span>
        </div>
        <h3 className="line">
          Total <span>{money(total)}</span>
        </h3>
      </div>
      <p className="fine">
        Simulated only. Nothing was sent or charged.{" "}
        {saved
          ? "Only the latest ticket is kept on this device."
          : "Ticket available until refresh."}
      </p>
      <button className="cta" onClick={() => download(receipt)}>
        Download order JSON ↓
      </button>
      <p className="fine">Sample event for a CRM import. No name included.</p>
      <button disabled={!empty} className="plain more" onClick={reorder}>
        {empty ? "Reorder these items" : "Empty cart to reorder"}
      </button>
      <button className="plain more" onClick={clear}>
        Forget this ticket
      </button>
    </>
  );
}
