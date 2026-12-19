import test from "node:test";
import assert from "node:assert/strict";
import { orderProgress } from "../src/features/order-progress.ts";

test("Delivery is shown as a precise percentage and never rounds incomplete orders to 100", () => {
  assert.equal(orderProgress({ status: "processing", quantity: 1000, completed_quantity: 990, remaining_quantity: 10 }).percent, 99);
  assert.equal(orderProgress({ status: "processing", quantity: 1000000, completed_quantity: 999999, remaining_quantity: 1 }).percent, 99.99);
  assert.equal(orderProgress({ status: "processing", quantity: 100, completed_quantity: 57, remaining_quantity: 43 }).percent, 57);
});
test("Unknown counts are not presented as zero delivery", () => {
  for (const extra of [{}, { completed_quantity: null, remaining_quantity: null }, { completed_quantity: 990, remaining_quantity: -1 }, { completed_quantity: 999, remaining_quantity: 10 }]) {
    const progress = orderProgress({ status: "processing", quantity: 1000, ...extra });
    assert.equal(progress.known, false);
    assert.equal(progress.percent, null);
  }
});
test("Completion, unknown and failure hide the progress bar", () => {
  for (const status of ["completed", "failed", "submission_unknown", "unknown", "unrecognized"]) {
    assert.equal(orderProgress({ status, quantity: 1000 }).showBar, false);
  }
  for (const status of ["pending", "processing", "partial", "cancelled", "needs_review"]) {
    assert.equal(orderProgress({ status, quantity: 1000 }).showBar, true);
  }
  const failed = orderProgress({ status: "failed", quantity: 10, completed_quantity: 0, remaining_quantity: 10 });
  assert.equal(failed.known, true);
  assert.equal(failed.percent, 0);
  assert.equal(failed.showBar, false);
});
