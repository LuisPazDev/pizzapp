process.env.TZ="America/Chicago";
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  asEvent,
  valid,
  slots,
  makeReceipt,
  restoreReceipt,
  totals,
} from "./orders.mjs";

const row = { id: 1, option: "12″", quantity: 1 };
const now = new Date(2026, 11, 23, 10, 30, 0);
const first = slots(now)[0];
const ticket = makeReceipt([row], first, now);

test("opening, closing and prep cutoff", () => {
  assert.equal(slots(now).length, 63);
  assert.equal(new Date(first).getHours(), 11);
  const late = new Date(2026, 11, 23, 20, 30, 1);
  assert.equal(slots(late).length, 42);
  assert.equal(new Date(slots(late)[0]).getDate(), 24);
  assert.throws(
    () => makeReceipt([row], first, new Date(now.getTime() + 1)),
    RangeError,
  );
});
test("spring and autumn calendar boundaries", () => {
  for (const d of [new Date(2026, 2, 7, 10), new Date(2026, 9, 31, 10)]) {
    const s = slots(d);
    assert.equal(s.length, 63);
    assert.equal(new Date(s[21]).getHours(), 11);
    assert.equal(new Date(s.at(-1)).getHours(), 21);
  }
});
test("unknown, ambiguous and out-of-range lines rejected", () => {
  for (const r of [
    [row, row],
    null,
    [{}],
    [{ ...row, quantity: 0 }],
    [{ ...row, quantity: 1.1 }],
    [{ ...row, quantity: 13 }],
    [{ ...row, id: 99 }],
    [{ ...row, option: "REG" }],
  ]) {
    assert.equal(valid(r), false);
    assert.throws(() => totals(r), TypeError);
  }
  assert.throws(() => makeReceipt([], first, now), RangeError);
});
test("malformed or inconsistent receipt rejected", () => {
  assert.equal(restoreReceipt("x"), null);
  for (const changed of [
    { amount: 5 },
    { rows: [row, row] },
    { id: "wrong" },
    { at: first },
    { pickup: "123" },
  ]) {
    assert.equal(
      restoreReceipt(JSON.stringify({ ...ticket, ...changed })),
      null,
    );
  }
});
test("replayed receipt exports stable identifiers and reconciles cents", () => {
  const rows = [row, { ...row, option: "16″" }];
  const r = makeReceipt(rows, first, now);
  assert.deepEqual(totals(rows), {
    count: 2,
    subtotal: 3750,
    tax: 150,
    total: 3900,
  });
  const restored = restoreReceipt(JSON.stringify(r));
  const e = asEvent(r);
  assert.deepEqual(asEvent(restored), e);
  assert.equal(
    e.total_cents,
    e.items.reduce((a, b) => a + b.quantity * b.unit_cents, e.fee_cents),
  );
  assert.notEqual(e.order_id, asEvent(makeReceipt(rows, first, now)).order_id);
});

test('Dallas date across visitors, cutoff and midnight',()=>{
 const when=new Date('2026-12-25T04:30:00Z');
 const expected=slots(when);
 try{
  for(const zone of ['Asia/Tokyo','America/Los_Angeles','Europe/London']){
   process.env.TZ=zone;
   assert.deepEqual(slots(when),expected);
   assert.equal(expected[0],'2026-12-25T17:00:00.000Z')
  }
 }finally{process.env.TZ='America/Chicago'}
});
