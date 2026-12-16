export function micros(amount: string) {
  const [whole, fraction = ""] = String(amount).split(".");
  return BigInt(whole) * 1000000n + BigInt(fraction.padEnd(6, "0").slice(0, 6));
}
export function decimal(value: bigint) {
  const abs = value < 0n ? -value : value;
  return (
    (value < 0n ? "-" : "") +
    (abs / 1000000n).toString() +
    "." +
    (abs % 1000000n).toString().padStart(6, "0")
  );
}
export function privateEstimate(rate: string, qty: number) {
  return decimal((micros(rate) * BigInt(qty) + 500n) / 1000n);
}
export type Field = {
  name: string;
  label?: string;
  type: string;
  required?: boolean;
  enum?: string[];
  multiline?: boolean;
  minimum?: number;
  maximum?: number;
  min_length?: number;
  max_length?: number;
  placeholder?: string;
};
export function payload(
  s: { id: string; currency: string },
  fields: Field[],
  f: FormData,
) {
  const input_data: Record<string, unknown> = {};
  for (const field of fields) {
    const raw = String(f.get(field.name) ?? "").trim();
    if (field.required && !raw) throw Error(field.label || field.name);
    if (raw)
      input_data[field.name] = ["integer", "number"].includes(field.type)
        ? Number(raw)
        : field.type === "boolean"
          ? raw === "true"
          : raw;
  }
  return {
    service_id: s.id,
    quantity: Number(f.get("quantity")),
    currency: s.currency,
    input_data,
  };
}
export function matches(q: any, b: ReturnType<typeof payload>) {
  return (
    q?.binding === true &&
    !!q.quote_token &&
    q.service_id === b.service_id &&
    q.quantity === b.quantity &&
    q.currency === b.currency &&
    Date.parse(q.expires_at) > Date.now()
  );
}
