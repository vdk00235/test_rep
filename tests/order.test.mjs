import test from "node:test";
import assert from "node:assert/strict";
import {
  payload,
  matches,
  privateEstimate,
  decimal,
  micros,
} from "../src/features/order.ts";
import fs from "node:fs";
test("Private estimate rounds half-up at six decimal places", () =>
  assert.equal(privateEstimate("0.000500", 1), "0.000001"));
test("Balance subtraction uses integer millionths", () =>
  assert.equal(decimal(micros("2.00") - micros("2.001")), "-0.001000"));
const s = { id: "test", currency: "USD" };
const form = new FormData();
form.set("quantity", "123");
form.set("link", "  https://example.org/  ");
form.set("opt", "false");
const b = payload(
  s,
  [
    { name: "link", type: "url", required: true },
    { name: "opt", type: "boolean" },
  ],
  form,
);
test("Quantity stays top-level when absent from service fields", () =>
  assert.deepEqual(b, {
    service_id: s.id,
    quantity: 123,
    currency: s.currency,
    input_data: { link: "https://example.org/", opt: false },
  }));
test("Quantity is forwarded when specified by input-fields", () =>
  assert.equal(
    payload(s, [{ name: "quantity", type: "integer" }], form).input_data
      .quantity,
    123,
  ));
test("Missing required field stops a quote", () =>
  assert.throws(() => payload(s, [{ name: "missing", required: true }], form)));
const q = {
  ...b,
  binding: true,
  quote_token: "test",
  expires_at: new Date(Date.now() + 60000).toISOString(),
};
test("Valid binding", () => assert.equal(matches(q, b), true));
for (const [key, value] of Object.entries({
  quantity: 1,
  currency: "EUR",
  service_id: "different",
  binding: false,
  quote_token: "",
  expires_at: "2020-01-01",
}))
  test("Reject mismatched " + key, () =>
    assert.equal(matches({ ...q, [key]: value }, b), false),
  );
test("All editorial articles have content and unique paths", () => {
  const { blog, faq } = JSON.parse(fs.readFileSync("public/content.json"));
  assert.equal(new Set(blog.map((x) => x.slug)).size, 22);
  assert.ok(blog.every((x) => x.ar.length >= 2));
  assert.equal(faq.length, 5);
});
