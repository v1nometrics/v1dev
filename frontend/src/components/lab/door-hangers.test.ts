import { test } from "node:test";
import assert from "node:assert/strict";
import { people, receipts, replay, stops } from "./door-hangers";

test("two distinct door photos share a pin without losing either receipt", () => {
  const pins = stops(receipts);
  assert.equal(pins.length, 9);
  const pair = pins.find(pin => pin.length === 2);
  assert.deepEqual(pair?.map(row => row.id), ["03", "07"]);
  assert.deepEqual(pair?.map(row => row.person), ["Lia", "Tom"]);
  assert.equal(new Set(pins.flat().map(row => row.id)).size, 10);
});

test("filtering separates the shared pin and includes the person with no receipts", () => {
  const byPerson = people.map(person => receipts.filter(row => row.person === person));
  assert.deepEqual(byPerson.map(rows => rows.length), [6, 4, 0]);
  assert.deepEqual(byPerson.map(rows => stops(rows).length), [6, 4, 0]);
  assert.equal(receipts.length, 10);
});

test("retry uses the receipt ID and preserves the original time, author and daily count", () => {
  const saved = receipts[2];
  const retry = { ...saved, time: "00:01" };
  const again = replay(replay(receipts, retry), retry);
  assert.equal(again.length, 10);
  assert.deepEqual(again, receipts);
  assert.equal(again[2].time, "09:17");
  const next = replay([saved], receipts[6]);
  assert.deepEqual(next.map(row => row.id), ["03", "07"]);
  assert.equal(receipts.length, 10);
});
