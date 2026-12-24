import React from "react";
import { asEvent, get, line, price, totals } from "./orders.mjs";

const formatSlot = (value) =>
  new Date(value).toLocaleString("en-US", {
    timeZone:"America/Chicago",timeZoneName:"short",weekday: "short",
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
      Pickup time · Dallas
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
      <Kitchen key={receipt.id} receipt={receipt}/><div className="ticket">
        <small>DEMO PICKUP · #{receipt.id.slice(-6)}</small>
        <strong>{formatSlot(receipt.pickup)}</strong>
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
          ? "The latest receipt and demo kitchen states stay on this device."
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

function history(){
 try{return JSON.parse(localStorage.getItem('pz.history.1')||'[]').map(r=>[r.id,localStorage.getItem('pizzapp.demo.kitchen.'+r.id)||'Received',r])}catch{return []}
}
function Kitchen({receipt}){
 const key='pizzapp.demo.kitchen.'+receipt.id;
 const stages=['Received','Preparing','Ready','Collected'];
 const [stage,setStage]=React.useState(()=>{try{return localStorage.getItem(key)||'Received'}catch{return 'Received'}});
 const [notice,setNotice]=React.useState('Confirmation lost. Retry to check the ticket.');
 React.useEffect(()=>{try{if(!localStorage.getItem(key))localStorage.setItem(key,stage)}catch{setNotice('Storage unavailable. This preview is temporary.')}},[]);
 function move(value){
   try{const stored=localStorage.getItem(key)||stage;
    if(stored!==stage||value===stage){setStage(stored);setNotice('Existing ticket confirmed. No duplicate.');return}
    localStorage.setItem(key,value);setStage(value);setNotice('Kitchen updated.')
   }catch{setNotice('Update unavailable. Retry without closing.')}
 }
 const next=stages[stages.indexOf(stage)+1];
 return <section className="kitchen" aria-label="Kitchen simulation">
  <details><summary>Kitchen board · device history</summary>
  {history().filter(([id])=>id!==receipt.id).map(([id,status,r])=><p key={id}>#{id.slice(-6)} · {status} · {formatSlot(r.pickup)} · {money(r.amount)} · {r.rows.map(x=>x.quantity+" × "+get(x).name).join(", ")}</p>)}
  <p>#{receipt.id.slice(-6)} · {stage} · Current ticket</p></details>
  <b>Demo kitchen · 1 ticket · {stage}</b>
  <p role="status">{notice}</p>
  <button onClick={()=>move(stage)}>Retry sync</button>
  {next&&stage!=='Cancelled'&&<><button onClick={()=>move(next)}>Mark {next.toLowerCase()}</button><button onClick={()=>move('Cancelled')}>Cancel ticket</button></>}
 </section>
}
