import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { readMonths, scores } from "./selic";

const csv = readFileSync("public/blog/selic/predictions.csv", "utf8");
const months = readMonths(csv);
test("Selic errors agree with the R export in basis points", () => {
  for (const [sample, count, mae, rmse] of [
    ["all", 120, [26.46, 29.46, 28.47, 29.56, 11.33], [47.27, 43.47, 40.14, 40.92, 17.98]],
    ["decision", 73, [40.41, 34.91, 32.16, 34.27, 17.08], [58.81, 50.24, 44.94, 45.99, 21.78]],
    ["changed", 47, [67.55, 55.75, 49.38, 50.78, 19.77], [75.53, 65.01, 57.92, 59.11, 25.93]],
    ["unchanged", 73, [0, 12.53, 15.01, 15.90, 5.89], [0, 19.61, 22.12, 22.42, 9.92]],
    ["2025", 12, [22.92, 27.5, 27.37, 27.13, 10.21], [43.90, 41.39, 36.64, 35.31, 13.69]],
  ] as const) {
    for (const metric of ["mae", "rmse"] as const) {
      const result = scores(months, sample, metric);
      assert.equal(result.count, count);
      assert.deepEqual(result.errors.map(x => Number(x.toFixed(2))), metric === "mae" ? mae : rmse);
    }
  }
});
test("reject malformed or missing observations", () => {
  assert.throws(() => readMonths(csv.replace("2016-01,", "2016-02,")));
  assert.throws(() => readMonths(csv.replace(",14.25,", ",,")));
});

test("every annual selection covers twelve months and the shared scale bounds both measures", () => {
  for (let year = 2016; year <= 2025; year++) {
    const absolute = scores(months, String(year), "mae");
    const squared = scores(months, String(year), "rmse");
    assert.equal(absolute.count, 12);
    assert.ok(absolute.errors.every((error, i) => error <= squared.errors[i]));
  }
});

test("calendar differs from selecting months by outcome", () => {
  assert.equal(months.filter(m => m.decision && m.actual !== m.last).length, 43);
  assert.equal(months.filter(m => m.decision && m.actual === m.last).length, 30);
  assert.throws(() => readMonths(csv.replace("decision_window", "unknown")));
});
